import { API_BASE_URL } from '../config/api';
import { parseSimulatedDemoRole } from '../config/simulatedDemo';
import { loadSession, saveSession } from './secureSessionStore';

type RequestOptions = {
  method?: 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE';
  body?: unknown;
  auth?: boolean;
};

type RefreshResponse = { accessToken: string };

async function readErrorDetail(response: Response): Promise<string> {
  const text = await response.text();
  try {
    const parsedUnknown: unknown = JSON.parse(text);
    if (parsedUnknown && typeof parsedUnknown === 'object' && 'message' in parsedUnknown) {
      const message = (parsedUnknown as { message?: unknown }).message;
      if (typeof message === 'string') {
        return message;
      }
    }
  } catch {
    // fall through
  }
  if (text.trim()) return text.trim();
  return `API request failed with status ${response.status}`;
}

async function refreshAccessToken(): Promise<string | null> {
  const session = await loadSession();
  if (!session?.refreshToken) return null;

  const response = await fetch(`${API_BASE_URL}/api/auth/refresh`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ refreshToken: session.refreshToken }),
  });

  if (!response.ok) return null;

  const payload = (await response.json()) as RefreshResponse;
  await saveSession({ ...session, accessToken: payload.accessToken });
  return payload.accessToken;
}

type BookingMineRow = {
  id: string;
  requestedFor: string;
  notes: string | null;
  status: string;
  createdAt: string;
};

async function trySimulatedDemoMock<T>(path: string, options: RequestOptions): Promise<T | null> {
  if (!parseSimulatedDemoRole()) return null;
  const method = options.method ?? 'GET';
  const session = await loadSession();
  if (options.auth && session?.accessToken) return null;

  if (path === '/api/bookings/mine' && method === 'GET') {
    const now = new Date();
    const sample: BookingMineRow[] = [
      {
        id: 'demo-visit-1',
        requestedFor: new Date(now.getTime() + 86400000 * 3).toISOString(),
        notes: 'Simulated demo · follow-up hormone review',
        status: 'PENDING',
        createdAt: now.toISOString(),
      },
    ];
    return sample as T;
  }

  if (path === '/api/bookings' && method === 'POST') {
    return { id: `demo-booking-${Date.now()}` } as T;
  }

  if (path === '/api/questionnaire/submissions' && method === 'POST') {
    return {} as T;
  }

  if (path === '/api/auth/logout' && method === 'POST') {
    return {} as T;
  }

  return null;
}

export async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const mocked = await trySimulatedDemoMock<T>(path, options);
  if (mocked !== null) return mocked;

  const method = options.method ?? 'GET';
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  let token = '';

  if (options.auth) {
    const session = await loadSession();
    token = session?.accessToken ?? '';
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    method,
    headers,
    body: options.body ? JSON.stringify(options.body) : undefined,
  });

  if (response.status === 401 && options.auth) {
    const newToken = await refreshAccessToken();
    if (newToken) {
      const retryHeaders = { ...headers, Authorization: `Bearer ${newToken}` };
      const retryResponse = await fetch(`${API_BASE_URL}${path}`, {
        method,
        headers: retryHeaders,
        body: options.body ? JSON.stringify(options.body) : undefined,
      });
      if (!retryResponse.ok) {
        const detail = await readErrorDetail(retryResponse);
        throw new Error(detail);
      }
      return (await retryResponse.json()) as T;
    }
  }

  if (!response.ok) {
    const detail = await readErrorDetail(response);
    throw new Error(detail);
  }

  if (response.status === 204) {
    return {} as T;
  }

  return (await response.json()) as T;
}
