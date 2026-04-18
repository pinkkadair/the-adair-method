import type { RouteProp } from '@react-navigation/native';
import { useRoute } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MeshBackground } from '../components/MeshBackground';
import { parseSimulatedDemoRole } from '../config/simulatedDemo';
import { useAuth } from '../context/AuthContext';
import type { RootStackParamList } from '../navigation/types';
import { fonts } from '../theme/typography';
import { palette, spacing } from '../theme/tokens';

type Props = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'AccountAuth'>;
};

type Mode = 'login' | 'register';

export function AccountAuthScreen({ navigation }: Props) {
  const route = useRoute<RouteProp<RootStackParamList, 'AccountAuth'>>();
  const returnTo = route.params?.returnTo;
  const { login, register, logout, resumeSimulatedDemo, isAuthenticated, userEmail, isSimulatedDemo } = useAuth();
  const demoRoleConfigured = Boolean(parseSimulatedDemoRole());
  const [mode, setMode] = useState<Mode>('login');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);

  const onSubmit = useCallback(async () => {
    if (!email.trim() || !password) {
      Alert.alert('Missing fields', 'Enter email and password.');
      return;
    }
    if (mode === 'register' && fullName.trim().length < 2) {
      Alert.alert('Missing name', 'Enter your full name to create an account.');
      return;
    }
    setBusy(true);
    try {
      if (mode === 'login') {
        await login(email.trim(), password);
      } else {
        await register(fullName.trim(), email.trim(), password);
      }
      if (returnTo === 'Portal') {
        navigation.navigate('Portal');
      } else {
        navigation.navigate('Home');
      }
    } catch (e) {
      const message = e instanceof Error ? e.message : 'Something went wrong';
      Alert.alert(mode === 'login' ? 'Sign in failed' : 'Sign up failed', message);
    } finally {
      setBusy(false);
    }
  }, [email, fullName, login, mode, navigation, password, register, returnTo]);

  return (
    <View style={styles.root}>
      <MeshBackground />
      <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.flex}
          keyboardVerticalOffset={24}
        >
          <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
            <Text style={styles.title}>Account</Text>
            <Text style={styles.sub}>
              Sign in to sync questionnaire results and bookings with the clinic backend. New accounts are patient
              accounts; staff access is provisioned separately.
            </Text>
            {typeof __DEV__ !== 'undefined' && __DEV__ ? (
              <Text style={styles.devHint}>
                Local backend: run `npm run dev` in `backend/` and `npm run prisma:seed` once. Try patient@adairclinic.com
                / PatientPass123! or provider@adairclinic.com / ProviderPass123!
              </Text>
            ) : null}

            {demoRoleConfigured && (isSimulatedDemo || !isAuthenticated) ? (
              <Text style={styles.demoBanner}>
                Simulated demo: set EXPO_PUBLIC_SIMULATED_DEMO to `patient` or `provider` in `.env`, restart Expo. No
                backend required. End simulated demo ends the session until you tap resume below.
              </Text>
            ) : null}

            {demoRoleConfigured && !isAuthenticated ? (
              <Pressable style={styles.primaryBtn} onPress={() => void resumeSimulatedDemo()}>
                <Text style={styles.primaryBtnText}>Resume simulated demo</Text>
              </Pressable>
            ) : null}

            {isAuthenticated && userEmail ? (
              <View style={styles.card}>
                <Text style={styles.signedLabel}>{isSimulatedDemo ? 'Simulated demo' : 'Signed in'}</Text>
                <Text style={styles.signedEmail}>{userEmail}</Text>
                {isSimulatedDemo ? (
                  <Text style={styles.demoInCard}>
                    API calls for visits and questionnaire sync use local mocks. Use a real account after unsetting
                    EXPO_PUBLIC_SIMULATED_DEMO.
                  </Text>
                ) : null}
                <Pressable style={styles.primaryBtn} onPress={() => navigation.goBack()}>
                  <Text style={styles.primaryBtnText}>Done</Text>
                </Pressable>
                <Pressable style={styles.textBtn} onPress={() => void logout()}>
                  <Text style={styles.textBtnLabel}>{isSimulatedDemo ? 'End simulated demo' : 'Sign out'}</Text>
                </Pressable>
              </View>
            ) : (
              <>
                <View style={styles.segment}>
                  <Pressable style={[styles.segmentBtn, mode === 'login' && styles.segmentBtnOn]} onPress={() => setMode('login')}>
                    <Text style={[styles.segmentText, mode === 'login' && styles.segmentTextOn]}>Sign in</Text>
                  </Pressable>
                  <Pressable
                    style={[styles.segmentBtn, mode === 'register' && styles.segmentBtnOn]}
                    onPress={() => setMode('register')}
                  >
                    <Text style={[styles.segmentText, mode === 'register' && styles.segmentTextOn]}>Create account</Text>
                  </Pressable>
                </View>

                <View style={styles.card}>
                  {mode === 'register' && (
                    <TextInput
                      value={fullName}
                      onChangeText={setFullName}
                      placeholder="Full name"
                      placeholderTextColor="rgba(249,237,232,0.35)"
                      autoCapitalize="words"
                      style={styles.input}
                    />
                  )}
                  <TextInput
                    value={email}
                    onChangeText={setEmail}
                    placeholder="Email"
                    placeholderTextColor="rgba(249,237,232,0.35)"
                    autoCapitalize="none"
                    keyboardType="email-address"
                    style={styles.input}
                  />
                  <TextInput
                    value={password}
                    onChangeText={setPassword}
                    placeholder="Password (min 8 characters)"
                    placeholderTextColor="rgba(249,237,232,0.35)"
                    secureTextEntry
                    style={styles.input}
                  />

                  <Pressable style={[styles.primaryBtn, busy && styles.primaryBtnDisabled]} onPress={() => void onSubmit()} disabled={busy}>
                    {busy ? <ActivityIndicator color={palette.background} /> : <Text style={styles.primaryBtnText}>{mode === 'login' ? 'Sign in' : 'Create account'}</Text>}
                  </Pressable>
                </View>
              </>
            )}

            <Pressable style={styles.back} onPress={() => navigation.goBack()}>
              <Text style={styles.backText}>← Back</Text>
            </Pressable>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: palette.background },
  safe: { flex: 1 },
  flex: { flex: 1 },
  scroll: {
    padding: spacing.md,
    paddingBottom: spacing.xl * 2,
    maxWidth: 480,
    width: '100%',
    alignSelf: 'center',
  },
  title: { fontFamily: fonts.display, fontSize: 28, color: palette.cream, marginBottom: spacing.sm },
  sub: { fontFamily: fonts.body, fontSize: 14, lineHeight: 21, color: palette.creamMuted, marginBottom: spacing.sm },
  devHint: {
    fontFamily: fonts.body,
    fontSize: 12,
    lineHeight: 18,
    color: 'rgba(201,169,110,0.85)',
    marginBottom: spacing.sm,
    padding: spacing.sm,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(201,169,110,0.35)',
    backgroundColor: 'rgba(201,169,110,0.08)',
  },
  demoBanner: {
    fontFamily: fonts.body,
    fontSize: 13,
    lineHeight: 19,
    color: palette.creamMuted,
    marginBottom: spacing.md,
    padding: spacing.sm,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(129, 200, 255, 0.35)',
    backgroundColor: 'rgba(129, 200, 255, 0.08)',
  },
  demoInCard: {
    fontFamily: fonts.body,
    fontSize: 13,
    lineHeight: 19,
    color: palette.creamMuted,
    marginBottom: spacing.sm,
  },
  segment: { flexDirection: 'row', gap: 8, marginBottom: spacing.md },
  segmentBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: palette.borderGold,
    alignItems: 'center',
  },
  segmentBtnOn: { backgroundColor: 'rgba(201,169,110,0.18)' },
  segmentText: { fontFamily: fonts.bodySemi, fontSize: 13, color: palette.creamMuted },
  segmentTextOn: { color: palette.gold },
  card: {
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(201,169,110,0.35)',
    backgroundColor: 'rgba(15,15,26,0.92)',
    padding: spacing.md,
    gap: 12,
  },
  input: {
    borderWidth: 1,
    borderColor: 'rgba(201,169,110,0.25)',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 12,
    color: palette.cream,
    fontFamily: fonts.body,
    fontSize: 15,
  },
  primaryBtn: {
    marginTop: 4,
    backgroundColor: palette.gold,
    paddingVertical: spacing.md,
    borderRadius: 10,
    alignItems: 'center',
  },
  primaryBtnDisabled: { opacity: 0.7 },
  primaryBtnText: { fontFamily: fonts.bodySemi, fontSize: 16, color: palette.background },
  textBtn: { alignItems: 'center', paddingVertical: spacing.sm },
  textBtnLabel: { fontFamily: fonts.bodySemi, fontSize: 15, color: palette.gold },
  signedLabel: { fontFamily: fonts.bodySemi, fontSize: 12, color: palette.creamMuted, textTransform: 'uppercase', letterSpacing: 1 },
  signedEmail: { fontFamily: fonts.bodySemi, fontSize: 16, color: palette.cream },
  back: { marginTop: spacing.lg, alignItems: 'center' },
  backText: { fontFamily: fonts.body, fontSize: 15, color: 'rgba(249,237,232,0.45)' },
});
