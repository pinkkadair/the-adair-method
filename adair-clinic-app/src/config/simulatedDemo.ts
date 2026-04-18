import AsyncStorage from '@react-native-async-storage/async-storage';

const SUPPRESS_KEY = 'adair.simulatedDemo.suppressed';

export type SimulatedDemoRole = 'PATIENT' | 'PROVIDER';

/**
 * When `EXPO_PUBLIC_SIMULATED_DEMO` is set to `patient`, `provider`, `1`, or `true`,
 * the app can run without a backend: synthetic sign-in and mocked API responses until a real session is stored.
 */
export function parseSimulatedDemoRole(): SimulatedDemoRole | null {
  const raw = process.env.EXPO_PUBLIC_SIMULATED_DEMO?.trim().toLowerCase();
  if (!raw) return null;
  if (raw === 'provider') return 'PROVIDER';
  if (raw === 'patient' || raw === '1' || raw === 'true' || raw === 'yes' || raw === 'on') return 'PATIENT';
  return 'PATIENT';
}

export async function isSimulatedDemoSuppressed(): Promise<boolean> {
  return (await AsyncStorage.getItem(SUPPRESS_KEY)) === '1';
}

export async function setSimulatedDemoSuppressed(suppressed: boolean): Promise<void> {
  if (suppressed) {
    await AsyncStorage.setItem(SUPPRESS_KEY, '1');
  } else {
    await AsyncStorage.removeItem(SUPPRESS_KEY);
  }
}
