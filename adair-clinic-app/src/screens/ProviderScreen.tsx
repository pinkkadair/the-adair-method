import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useCallback, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Linking from 'expo-linking';
import { MeshBackground } from '../components/MeshBackground';
import { useAuth } from '../context/AuthContext';
import { useAppState, type MockPatient } from '../context/AppStateContext';
import type { RootStackParamList } from '../navigation/types';
import { ProviderPatientDetailView } from './provider/ProviderPatientDetailView';
import { ProviderQueueView } from './provider/ProviderQueueView';
import { fonts } from '../theme/typography';
import { palette, spacing } from '../theme/tokens';

type Props = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'Provider'>;
};

type Workspace = 'queue' | 'detail';

export function ProviderScreen({ navigation }: Props) {
  const { userRole, isHydrating } = useAuth();
  const { selectedPatient, setSelectedPatient } = useAppState();
  const [workspace, setWorkspace] = useState<Workspace>('queue');

  const openDetail = useCallback(
    (p: MockPatient) => {
      setSelectedPatient(p);
      setWorkspace('detail');
    },
    [setSelectedPatient],
  );

  const backToQueue = useCallback(() => {
    setWorkspace('queue');
    setSelectedPatient(null);
  }, [setSelectedPatient]);

  const firstName = selectedPatient?.name?.split(' ')[0] ?? '';

  if (!isHydrating && userRole !== 'PROVIDER' && userRole !== 'ADMIN') {
    return (
      <View style={styles.root}>
        <MeshBackground />
        <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
          <View style={styles.deniedBox}>
            <Text style={styles.deniedTitle}>Provider access</Text>
            <Text style={styles.deniedBody}>
              This workspace is limited to clinic staff. Sign in with a provider account, or return to the home
              screen.
            </Text>
            <Pressable style={styles.deniedBtn} onPress={() => navigation.navigate('AccountAuth', {})}>
              <Text style={styles.deniedBtnText}>Staff sign in</Text>
            </Pressable>
            <Pressable style={styles.home} onPress={() => navigation.navigate('Home')}>
              <Text style={styles.homeText}>← Home</Text>
            </Pressable>
          </View>
        </SafeAreaView>
      </View>
    );
  }

  return (
    <View style={styles.root}>
      <MeshBackground />
      <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
        <View style={styles.top}>
          <View style={styles.headerText}>
            <Text style={styles.title}>Provider dashboard</Text>
            <Text style={styles.kicker}>
              Kris Adair, FNP-BC · Adair Clinic ·{' '}
              <Text style={styles.link} onPress={() => Linking.openURL('https://www.adairclinic.com')}>
                www.adairclinic.com
              </Text>
            </Text>
          </View>
          <View style={styles.switchRow}>
            <Pressable style={[styles.switchBtn, workspace === 'queue' && styles.switchBtnOn]} onPress={() => setWorkspace('queue')}>
              <Text style={[styles.switchLabel, workspace === 'queue' && styles.switchLabelOn]}>Patient queue</Text>
            </Pressable>
            <Pressable
              style={[styles.switchBtn, workspace === 'detail' && styles.switchBtnOn, !selectedPatient && styles.switchBtnDisabled]}
              disabled={!selectedPatient}
              onPress={() => selectedPatient && setWorkspace('detail')}
            >
              <Text style={[styles.switchLabel, workspace === 'detail' && styles.switchLabelOn]}>
                Patient detail{firstName ? ` — ${firstName}` : ''}
              </Text>
            </Pressable>
          </View>
        </View>

        <View style={styles.body}>
          {workspace === 'queue' ? (
            <ProviderQueueView onReviewPatient={openDetail} />
          ) : selectedPatient ? (
            <ProviderPatientDetailView onBackToQueue={backToQueue} />
          ) : (
            <Text style={styles.fallback}>Select a patient from the queue.</Text>
          )}
        </View>

        <Pressable style={styles.home} onPress={() => navigation.navigate('Home')}>
          <Text style={styles.homeText}>← Home</Text>
        </Pressable>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: palette.background },
  safe: { flex: 1 },
  top: { paddingHorizontal: spacing.md, paddingBottom: spacing.sm },
  headerText: { marginBottom: spacing.md },
  title: { fontFamily: fonts.display, fontSize: 28, color: palette.cream },
  kicker: { color: 'rgba(249,237,232,0.45)', fontSize: 12, marginTop: 4, fontFamily: fonts.body },
  link: { color: 'rgba(201,169,110,0.55)', textDecorationLine: 'underline' },
  switchRow: { flexDirection: 'row', gap: 8, flexWrap: 'wrap' },
  switchBtn: {
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: palette.gold,
    backgroundColor: 'transparent',
  },
  switchBtnOn: { backgroundColor: palette.gold },
  switchBtnDisabled: { opacity: 0.4 },
  switchLabel: { color: palette.gold, fontSize: 12, fontWeight: '600', fontFamily: fonts.bodySemi },
  switchLabelOn: { color: palette.background },
  body: { flex: 1, paddingHorizontal: spacing.md },
  fallback: { color: palette.creamMuted, fontSize: 15, textAlign: 'center', marginTop: 24 },
  home: { alignItems: 'center', paddingVertical: spacing.sm },
  homeText: { color: 'rgba(249,237,232,0.45)', fontSize: 14, fontFamily: fonts.body },
  deniedBox: { flex: 1, paddingHorizontal: spacing.md, justifyContent: 'center', gap: 16 },
  deniedTitle: { fontFamily: fonts.display, fontSize: 26, color: palette.cream, textAlign: 'center' },
  deniedBody: { fontFamily: fonts.body, fontSize: 15, lineHeight: 22, color: palette.creamMuted, textAlign: 'center' },
  deniedBtn: {
    alignSelf: 'center',
    marginTop: 8,
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: palette.borderGold,
    backgroundColor: 'rgba(201,169,110,0.12)',
  },
  deniedBtnText: { fontFamily: fonts.bodySemi, fontSize: 15, color: palette.gold },
});
