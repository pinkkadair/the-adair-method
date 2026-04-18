import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { apiRequest } from '../lib/apiClient';
import { isSimulatedDemoSuppressed, parseSimulatedDemoRole, setSimulatedDemoSuppressed } from '../config/simulatedDemo';
import { clearSession, loadSession, saveSession } from '../lib/secureSessionStore';

type UserRole = 'PATIENT' | 'PROVIDER' | 'ADMIN';

type AuthSession = {
  accessToken: string;
  refreshToken: string;
  user: {
    id: string;
    email: string;
    role: UserRole;
  };
};

type AuthState = {
  isHydrating: boolean;
  isAuthenticated: boolean;
  userEmail: string | null;
  userRole: UserRole | null;
  isSimulatedDemo: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (fullName: string, email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  resumeSimulatedDemo: () => Promise<void>;
};

const AuthContext = createContext<AuthState | null>(null);

async function persistAuthSession(session: AuthSession) {
  await saveSession({
    accessToken: session.accessToken,
    refreshToken: session.refreshToken,
    userRole: session.user.role,
    userEmail: session.user.email,
  });
}

function demoEmailForRole(role: UserRole): string {
  if (role === 'PROVIDER' || role === 'ADMIN') return 'demo-provider@adair.local';
  return 'demo-patient@adair.local';
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [isHydrating, setIsHydrating] = useState(true);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [userRole, setUserRole] = useState<UserRole | null>(null);
  const [isSimulatedDemo, setIsSimulatedDemo] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const session = await loadSession();
        if (cancelled) return;
        if (session?.accessToken) {
          setUserEmail(session.userEmail);
          setUserRole(session.userRole as UserRole);
          setIsSimulatedDemo(false);
          return;
        }

        const demoRole = parseSimulatedDemoRole();
        const suppressed = await isSimulatedDemoSuppressed();
        if (cancelled) return;
        if (demoRole && !suppressed) {
          setUserEmail(demoEmailForRole(demoRole));
          setUserRole(demoRole);
          setIsSimulatedDemo(true);
        }
      } finally {
        if (!cancelled) setIsHydrating(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const session = await apiRequest<AuthSession>('/api/auth/login', {
      method: 'POST',
      body: { email, password },
    });
    await persistAuthSession(session);
    setUserEmail(session.user.email);
    setUserRole(session.user.role);
    setIsSimulatedDemo(false);
    await setSimulatedDemoSuppressed(false);
  }, []);

  const register = useCallback(async (fullName: string, email: string, password: string) => {
    const session = await apiRequest<AuthSession>('/api/auth/register', {
      method: 'POST',
      body: { fullName, email, password },
    });
    await persistAuthSession(session);
    setUserEmail(session.user.email);
    setUserRole(session.user.role);
    setIsSimulatedDemo(false);
    await setSimulatedDemoSuppressed(false);
  }, []);

  const logout = useCallback(async () => {
    const existingSession = await loadSession();
    if (existingSession?.refreshToken) {
      await apiRequest('/api/auth/logout', {
        method: 'POST',
        body: { refreshToken: existingSession.refreshToken },
      }).catch(() => undefined);
    }
    await clearSession();
    setUserEmail(null);
    setUserRole(null);
    setIsSimulatedDemo(false);
    if (parseSimulatedDemoRole()) {
      await setSimulatedDemoSuppressed(true);
    }
  }, []);

  const resumeSimulatedDemo = useCallback(async () => {
    const demoRole = parseSimulatedDemoRole();
    if (!demoRole) return;
    await setSimulatedDemoSuppressed(false);
    setUserEmail(demoEmailForRole(demoRole));
    setUserRole(demoRole);
    setIsSimulatedDemo(true);
  }, []);

  const value = useMemo<AuthState>(
    () => ({
      isHydrating,
      isAuthenticated: Boolean(userEmail && userRole),
      userEmail,
      userRole,
      isSimulatedDemo,
      login,
      register,
      logout,
      resumeSimulatedDemo,
    }),
    [isHydrating, isSimulatedDemo, login, logout, register, resumeSimulatedDemo, userEmail, userRole],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
}
