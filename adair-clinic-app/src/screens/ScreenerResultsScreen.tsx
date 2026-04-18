import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useEffect, useMemo, useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MeshBackground } from '../components/MeshBackground';
import { useAppState } from '../context/AppStateContext';
import { ORGAN_INFO } from '../data/organInfo';
import { getScoreInterpretation } from '../lib/interpretation';
import { calculateScores } from '../lib/scoring';
import type { RootStackParamList } from '../navigation/types';
import { fonts } from '../theme/typography';
import { palette, spacing } from '../theme/tokens';

type Props = NativeStackScreenProps<RootStackParamList, 'ScreenerResults'>;

const RING_R = 70;
const RING_C = 2 * Math.PI * RING_R;

export function ScreenerResultsScreen({ navigation, route }: Props) {
  const { responses } = route.params;
  const { setScreenerResponses, setPatientName, setAccountForm } = useAppState();
  const scores = useMemo(() => calculateScores(responses), [responses]);

  useEffect(() => {
    setScreenerResponses(responses);
  }, [responses, setScreenerResponses]);
  const interp = getScoreInterpretation(scores.imbalanceScore);
  const [modalOpen, setModalOpen] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');

  const topSystems = scores.affectedSystems.slice(0, 2);
  const narrativeSystems = topSystems
    .map((s) => ORGAN_INFO[s]?.name ?? s)
    .filter(Boolean);
  const narrative =
    narrativeSystems.length >= 2
      ? `${narrativeSystems[0]} and ${narrativeSystems[1]}`
      : narrativeSystems.length === 1
        ? narrativeSystems[0]
        : 'core hormone systems';

  const systemsLine = scores.affectedSystems.map((s) => ORGAN_INFO[s]?.name ?? s).join(', ') || '—';

  const dashOffset = RING_C - (scores.imbalanceScore / 100) * RING_C;

  return (
    <View style={styles.root}>
      <MeshBackground />
      <SafeAreaView style={styles.safe}>
        <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
          {!scores.questionnaireComplete && scores.expectedCount > 0 && (
            <Text style={styles.incompleteBanner}>
              Incomplete responses ({scores.answeredCount}/{scores.expectedCount}). Scores may not reflect a full
              picture — retake the screener and answer every question.
            </Text>
          )}
          <View style={styles.chartWrap}>
            <Svg width={180} height={180} viewBox="0 0 160 160" style={StyleSheet.absoluteFill}>
              <Circle cx="80" cy="80" r={RING_R} fill="none" stroke="rgba(201,169,110,0.2)" strokeWidth="8" />
              <Circle
                cx="80"
                cy="80"
                r={RING_R}
                fill="none"
                stroke={palette.gold}
                strokeWidth="8"
                strokeDasharray={`${RING_C}`}
                strokeDashoffset={dashOffset}
                strokeLinecap="round"
                transform="rotate(-90 80 80)"
              />
            </Svg>
            <View style={styles.chartCenter} pointerEvents="none">
              <Text style={styles.scoreNum}>{scores.imbalanceScore}</Text>
              <Text style={styles.scoreLabel}>Imbalance score</Text>
            </View>
          </View>

          <View style={[styles.badge, { borderColor: interp.color, backgroundColor: `${interp.color}22` }]}>
            <Text style={[styles.badgeLabel, { color: interp.color }]}>{interp.label}</Text>
          </View>
          <Text style={styles.interpDesc}>{interp.desc}</Text>

          <Text style={styles.headline}>Assessment complete</Text>
          <Text style={styles.body}>
            Your responses suggest patterns consistent with hormone imbalance affecting {narrative}.
          </Text>

          <View style={styles.systemsBox}>
            <Text style={styles.systemsLabel}>Systems identified</Text>
            <Text style={styles.systemsText}>{systemsLine}</Text>
          </View>

          <Pressable style={styles.primaryBtn} onPress={() => setModalOpen(true)}>
            <Text style={styles.primaryBtnText}>Save & continue at the clinic</Text>
          </Pressable>

          <Pressable style={styles.outlineBtn} onPress={() => navigation.navigate('FullQuestionnaire')}>
            <Text style={styles.outlineBtnText}>Continue to full clinical questionnaire</Text>
          </Pressable>

          <Pressable style={styles.outlineBtn} onPress={() => navigation.navigate('Visualization')}>
            <Text style={styles.outlineBtnText}>Explore interactive body map</Text>
          </Pressable>

          <Pressable style={styles.textBtn} onPress={() => navigation.navigate('AssessmentResults')}>
            <Text style={styles.textBtnLabel}>View integrated results (screener + full)</Text>
          </Pressable>

          <Pressable style={styles.textBtn} onPress={() => navigation.navigate('Home')}>
            <Text style={styles.textBtnLabel}>Return home</Text>
          </Pressable>

          <Text style={styles.disclaimer}>
            This snapshot does not diagnose or treat any condition. Adair Clinic clinicians interpret results in
            context of your history and labs.
          </Text>
        </ScrollView>
      </SafeAreaView>

      <Modal visible={modalOpen} animationType="fade" transparent onRequestClose={() => setModalOpen(false)}>
        <View style={styles.modalBackdrop}>
          <Pressable style={styles.modalScrim} onPress={() => setModalOpen(false)} />
          <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
            keyboardVerticalOffset={24}
            style={styles.modalCenter}
          >
            <View style={styles.modalCard}>
              <Text style={styles.modalTitle}>Stay connected</Text>
              <Text style={styles.modalHint}>
                Share your name and email so the clinic team can match this snapshot to your chart (optional for now).
              </Text>
              <TextInput
                style={styles.input}
                placeholder="Your name"
                placeholderTextColor="rgba(249,237,232,0.35)"
                value={name}
                onChangeText={setName}
              />
              <TextInput
                style={styles.input}
                placeholder="Your email"
                placeholderTextColor="rgba(249,237,232,0.35)"
                keyboardType="email-address"
                autoCapitalize="none"
                value={email}
                onChangeText={setEmail}
              />
              <Pressable
                style={styles.primaryBtn}
                onPress={() => {
                  setPatientName(name.trim());
                  setAccountForm({ name: name.trim(), email: email.trim() });
                  setModalOpen(false);
                  navigation.navigate('Portal');
                }}
              >
                <Text style={styles.primaryBtnText}>Continue</Text>
              </Pressable>
              <Pressable style={styles.textBtn} onPress={() => setModalOpen(false)}>
                <Text style={styles.textBtnLabel}>Cancel</Text>
              </Pressable>
            </View>
          </KeyboardAvoidingView>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: palette.background,
  },
  safe: {
    flex: 1,
  },
  scroll: {
    padding: spacing.md,
    paddingBottom: spacing.xl * 2,
    alignItems: 'center',
  },
  incompleteBanner: {
    fontFamily: fonts.body,
    fontSize: 13,
    lineHeight: 19,
    color: 'rgba(249,237,232,0.65)',
    backgroundColor: 'rgba(201,169,110,0.12)',
    borderWidth: 1,
    borderColor: 'rgba(201,169,110,0.35)',
    borderRadius: 10,
    padding: spacing.sm,
    marginBottom: spacing.md,
    width: '100%',
    maxWidth: 420,
  },
  chartWrap: {
    position: 'relative',
    width: 180,
    height: 180,
    marginBottom: spacing.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chartCenter: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scoreNum: {
    fontFamily: fonts.display,
    fontSize: 44,
    color: palette.gold,
  },
  scoreLabel: {
    fontFamily: fonts.body,
    fontSize: 12,
    color: 'rgba(249,237,232,0.6)',
    marginTop: 4,
  },
  badge: {
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.lg,
    borderRadius: 24,
    borderWidth: 1,
    marginBottom: spacing.sm,
  },
  badgeLabel: {
    fontFamily: fonts.bodySemi,
    fontSize: 14,
  },
  interpDesc: {
    fontFamily: fonts.body,
    fontSize: 16,
    color: palette.creamMuted,
    textAlign: 'center',
    marginBottom: spacing.lg,
  },
  headline: {
    fontFamily: fonts.display,
    fontSize: 30,
    color: palette.cream,
    marginBottom: spacing.sm,
    textAlign: 'center',
  },
  body: {
    fontFamily: fonts.body,
    fontSize: 17,
    lineHeight: 24,
    color: palette.creamMuted,
    textAlign: 'center',
    marginBottom: spacing.lg,
  },
  systemsBox: {
    width: '100%',
    padding: spacing.lg,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: palette.gold,
    backgroundColor: 'rgba(201,169,110,0.08)',
    marginBottom: spacing.lg,
  },
  systemsLabel: {
    fontFamily: fonts.bodySemi,
    fontSize: 13,
    letterSpacing: 1,
    textTransform: 'uppercase',
    color: palette.gold,
    marginBottom: spacing.xs,
  },
  systemsText: {
    fontFamily: fonts.body,
    fontSize: 16,
    color: palette.cream,
  },
  outlineBtn: {
    width: '100%',
    marginTop: spacing.md,
    paddingVertical: spacing.md,
    borderRadius: 10,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: palette.gold,
    backgroundColor: 'transparent',
  },
  outlineBtnText: {
    fontFamily: fonts.bodySemi,
    fontSize: 15,
    color: palette.gold,
    textAlign: 'center',
  },
  primaryBtn: {
    width: '100%',
    backgroundColor: palette.gold,
    paddingVertical: spacing.md,
    borderRadius: 10,
    alignItems: 'center',
  },
  primaryBtnText: {
    fontFamily: fonts.bodySemi,
    fontSize: 16,
    color: palette.background,
  },
  textBtn: {
    marginTop: spacing.md,
    paddingVertical: spacing.sm,
  },
  textBtnLabel: {
    fontFamily: fonts.body,
    fontSize: 15,
    color: palette.creamMuted,
  },
  disclaimer: {
    fontFamily: fonts.body,
    fontSize: 12,
    lineHeight: 18,
    color: 'rgba(249,237,232,0.4)',
    textAlign: 'center',
    marginTop: spacing.lg,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.65)',
    justifyContent: 'center',
    padding: spacing.lg,
  },
  modalScrim: {
    ...StyleSheet.absoluteFillObject,
  },
  modalCenter: {
    width: '100%',
    alignItems: 'center',
  },
  modalCard: {
    width: '100%',
    maxWidth: 460,
    backgroundColor: 'rgba(22,23,40,0.98)',
    borderRadius: 16,
    padding: spacing.lg,
    borderWidth: 1.5,
    borderColor: 'rgba(201,169,110,0.88)',
    shadowColor: '#000',
    shadowOpacity: 0.42,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 10 },
    elevation: 14,
  },
  modalTitle: {
    fontFamily: fonts.display,
    fontSize: 26,
    color: palette.cream,
    marginBottom: spacing.sm,
  },
  modalHint: {
    fontFamily: fonts.body,
    fontSize: 14,
    color: palette.creamMuted,
    marginBottom: spacing.md,
  },
  input: {
    borderWidth: 1,
    borderColor: palette.gold,
    borderRadius: 10,
    padding: spacing.md,
    color: palette.cream,
    fontFamily: fonts.body,
    fontSize: 16,
    marginBottom: spacing.md,
    backgroundColor: 'rgba(255,255,255,0.05)',
  },
});
