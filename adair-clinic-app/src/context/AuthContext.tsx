import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { apiRequest } from '../lib/apiClient';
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
  login: (email: string, password: string) => Promise<void>;
  register: (fullName: string, email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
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

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [isHydrating, setIsHydrating] = useState(true);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [userRole, setUserRole] = useState<UserRole | null>(null);

  useEffect(() => {
    loadSession()
      .then((session) => {
        if (!session) return;
        setUserEmail(session.userEmail);
        setUserRole(session.userRole as UserRole);
      })
      .finally(() => setIsHydrating(false));
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const session = await apiRequest<AuthSession>('/api/auth/login', {
      method: 'POST',
      body: { email, password },
    });
    await persistAuthSession(session);
    setUserEmail(session.user.email);
    setUserRole(session.user.role);
  }, []);

  const register = useCallback(async (fullName: string, email: string, password: string) => {
    const session = await apiRequest<AuthSession>('/api/auth/register', {
      method: 'POST',
      body: { fullName, email, password },
    });
    await persistAuthSession(session);
    setUserEmail(session.user.email);
    setUserRole(session.user.role);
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
  }, []);

  const value = useMemo<AuthState>(
    () => ({
      isHydrating,
      isAuthenticated: Boolean(userEmail && userRole),
      userEmail,
      userRole,
      login,
      register,
      logout,
    }),
    [isHydrating, login, logout, register, userEmail, userRole],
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
