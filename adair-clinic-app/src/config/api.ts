import Constants from 'expo-constants';
import { Platform } from 'react-native';

const DEFAULT_PORT = 4100;

function inferDevLanBaseUrl(): string | null {
  const hostUri = Constants.expoConfig?.hostUri;
  if (typeof hostUri === 'string' && hostUri.length > 0) {
    const host = hostUri.split(':')[0]?.trim();
    if (host && host !== 'localhost' && host !== '127.0.0.1') {
      return `http://${host}:${DEFAULT_PORT}`;
    }
  }
  const debuggerHost = (Constants as { manifest?: { debuggerHost?: string } }).manifest?.debuggerHost;
  if (typeof debuggerHost === 'string' && debuggerHost.includes(':')) {
    const host = debuggerHost.split(':')[0]?.trim();
    if (host && host !== 'localhost' && host !== '127.0.0.1') {
      return `http://${host}:${DEFAULT_PORT}`;
    }
  }
  return null;
}

/**
 * API origin for the clinic backend. Prefer `EXPO_PUBLIC_API_BASE_URL` when set.
 * In development, when unset, uses the Expo dev host (LAN IP) so physical devices can reach your machine.
 */
export const API_BASE_URL = (() => {
  const fromEnv = process.env.EXPO_PUBLIC_API_BASE_URL?.trim();
  if (fromEnv) return fromEnv;
  if (typeof __DEV__ !== 'undefined' && __DEV__) {
    const lan = inferDevLanBaseUrl();
    if (lan) return lan;
    if (Platform.OS === 'android') return `http://10.0.2.2:${DEFAULT_PORT}`;
  }
  return `http://localhost:${DEFAULT_PORT}`;
})();
