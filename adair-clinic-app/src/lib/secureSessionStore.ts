import * as SecureStore from 'expo-secure-store';

const ACCESS_TOKEN_KEY = 'adair.accessToken';
const REFRESH_TOKEN_KEY = 'adair.refreshToken';
const USER_ROLE_KEY = 'adair.userRole';
const USER_EMAIL_KEY = 'adair.userEmail';

export type StoredSession = {
  accessToken: string;
  refreshToken: string;
  userRole: string;
  userEmail: string;
};

export async function saveSession(session: StoredSession) {
  await Promise.all([
    SecureStore.setItemAsync(ACCESS_TOKEN_KEY, session.accessToken),
    SecureStore.setItemAsync(REFRESH_TOKEN_KEY, session.refreshToken),
    SecureStore.setItemAsync(USER_ROLE_KEY, session.userRole),
    SecureStore.setItemAsync(USER_EMAIL_KEY, session.userEmail),
  ]);
}

export async function clearSession() {
  await Promise.all([
    SecureStore.deleteItemAsync(ACCESS_TOKEN_KEY),
    SecureStore.deleteItemAsync(REFRESH_TOKEN_KEY),
    SecureStore.deleteItemAsync(USER_ROLE_KEY),
    SecureStore.deleteItemAsync(USER_EMAIL_KEY),
  ]);
}

export async function loadSession(): Promise<StoredSession | null> {
  const [accessToken, refreshToken, userRole, userEmail] = await Promise.all([
    SecureStore.getItemAsync(ACCESS_TOKEN_KEY),
    SecureStore.getItemAsync(REFRESH_TOKEN_KEY),
    SecureStore.getItemAsync(USER_ROLE_KEY),
    SecureStore.getItemAsync(USER_EMAIL_KEY),
  ]);

  if (!accessToken || !refreshToken || !userRole || !userEmail) {
    return null;
  }

  return { accessToken, refreshToken, userRole, userEmail };
}
