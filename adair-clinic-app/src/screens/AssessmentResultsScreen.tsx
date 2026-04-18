import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useEffect, useMemo } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MeshBackground } from '../components/MeshBackground';
import { useAuth } from '../context/AuthContext';
import { useAppState } from '../context/AppStateContext';
import { ORGAN_INFO } from '../data/organInfo';
import { getScoreInterpretation } from '../lib/interpretation';
import type { RootStackParamList } from '../navigation/types';
import { fonts } from '../theme/typography';
import { palette, spacing } from '../theme/tokens';

type Props = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'AssessmentResults'>;
};

const RING_R = 70;
const RING_C = 2 * Math.PI * RING_R;

export function AssessmentResultsScreen({ navigation }: Props) {
  const { isAuthenticated } = useAuth();
  const { scores, syncLatestAssessment } = useAppState();
  const interp = useMemo(() => getScoreInterpretation(scores.imbalanceScore), [scores.imbalanceScore]);

  useEffect(() => {
    if (!isAuthenticated) return;
    void syncLatestAssessment().catch(() => undefined);
  }, [isAuthenticated, syncLatestAssessment]);

  const topSystems = scores.affectedSystems.slice(0, 2);
  const narrativeSystems = topSystems.map((s) => ORGAN_INFO[s]?.name ?? s).filter(Boolean);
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
          <Text style={styles.kicker}>Integrated results</Text>
          {!scores.questionnaireComplete && scores.expectedCount > 0 && (
            <Text style={styles.incompleteBanner}>
              Score uses your answers so far ({scores.answeredCount} of {scores.expectedCount} items). The imbalance
              index is relative to the full questionnaire length.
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

          <Text style={styles.headline}>Patterns in your responses</Text>
          <Text style={styles.body}>
            Your answers point to hormone imbalance patterns involving {narrative}. This view combines the screener and
            full questionnaire when both are completed.
          </Text>

          <View style={styles.systemsBox}>
            <Text style={styles.systemsLabel}>Systems weighted highest</Text>
            <Text style={styles.systemsText}>{systemsLine}</Text>
          </View>

          <Pressable style={styles.primaryBtn} onPress={() => navigation.navigate('Visualization')}>
            <Text style={styles.primaryBtnText}>Explore interactive body map</Text>
          </Pressable>

          <Pressable style={styles.secondaryBtn} onPress={() => navigation.navigate('Booking')}>
            <Text style={styles.secondaryBtnText}>Book with Adair Clinic</Text>
          </Pressable>

          <Pressable style={styles.secondaryBtn} onPress={() => navigation.navigate('Portal')}>
            <Text style={styles.secondaryBtnText}>Open patient portal</Text>
          </Pressable>

          <Pressable style={styles.textBtn} onPress={() => navigation.navigate('Home')}>
            <Text style={styles.textBtnLabel}>Return home</Text>
          </Pressable>

          <Text style={styles.disclaimer}>
            Educational only — not a diagnosis. Your clinician interprets this alongside labs, exam, and history.
          </Text>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: palette.background },
  safe: { flex: 1 },
  scroll: { padding: spacing.md, paddingBottom: spacing.xl * 2, alignItems: 'center' },
  kicker: {
    fontFamily: fonts.bodySemi,
    fontSize: 13,
    letterSpacing: 2,
    textTransform: 'uppercase',
    color: palette.gold,
    alignSelf: 'flex-start',
    marginBottom: spacing.sm,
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
  scoreNum: { fontFamily: fonts.display, fontSize: 44, color: palette.gold },
  scoreLabel: { fontFamily: fonts.body, fontSize: 12, color: 'rgba(249,237,232,0.6)', marginTop: 4 },
  badge: {
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.lg,
    borderRadius: 24,
    borderWidth: 1,
    marginBottom: spacing.sm,
  },
  badgeLabel: { fontFamily: fonts.bodySemi, fontSize: 14 },
  interpDesc: {
    fontFamily: fonts.body,
    fontSize: 16,
    color: palette.creamMuted,
    textAlign: 'center',
    marginBottom: spacing.lg,
  },
  headline: {
    fontFamily: fonts.display,
    fontSize: 28,
    color: palette.cream,
    marginBottom: spacing.sm,
    textAlign: 'center',
  },
  body: {
    fontFamily: fonts.body,
    fontSize: 16,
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
  systemsText: { fontFamily: fonts.body, fontSize: 16, color: palette.cream },
  primaryBtn: {
    width: '100%',
    backgroundColor: palette.gold,
    paddingVertical: spacing.md,
    borderRadius: 10,
    alignItems: 'center',
  },
  primaryBtnText: { fontFamily: fonts.bodySemi, fontSize: 16, color: palette.background },
  secondaryBtn: { width: '100%', marginTop: spacing.md, alignItems: 'center', paddingVertical: spacing.sm },
  secondaryBtnText: { fontFamily: fonts.bodySemi, fontSize: 16, color: palette.gold },
  textBtn: { marginTop: spacing.md, paddingVertical: spacing.sm },
  textBtnLabel: { fontFamily: fonts.body, fontSize: 15, color: palette.creamMuted },
  disclaimer: {
    fontFamily: fonts.body,
    fontSize: 12,
    lineHeight: 18,
    color: 'rgba(249,237,232,0.4)',
    textAlign: 'center',
    marginTop: spacing.lg,
  },
});
