import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MeshBackground } from '../components/MeshBackground';
import type { RootStackParamList } from '../navigation/types';
import { fonts } from '../theme/typography';
import { palette, spacing } from '../theme/tokens';

type Props = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'ScreenerIntro'>;
};

const HIGHLIGHTS = [
  { emoji: '⏱', label: '3 minutes', detail: 'to complete' },
  { emoji: '🔒', label: 'Private', detail: 'your responses stay on device until you choose to share' },
  { emoji: '📊', label: '12 questions', detail: 'across 4 sections' },
  { emoji: '✓', label: 'Free', detail: 'no account required for the snapshot' },
];

export function ScreenerIntroScreen({ navigation }: Props) {
  return (
    <View style={styles.root}>
      <MeshBackground />
      <SafeAreaView style={styles.safe}>
        <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
          <View style={styles.badge}>
            <Text style={styles.badgeText}>Free hormone screener</Text>
          </View>
          <Text style={styles.title}>Your 3-minute hormone health snapshot</Text>
          <Text style={styles.body}>
            This screener evaluates four areas — Energy & Mind, Body & Cycles, Vitality & Desire, and Family
            History — to identify patterns consistent with hormone imbalance. Answer based on how you have felt
            over the past 3–6 months.
          </Text>

          <View style={styles.grid}>
            {HIGHLIGHTS.map((item) => (
              <View key={item.label} style={styles.gridItem}>
                <Text style={styles.emoji}>{item.emoji}</Text>
                <View style={styles.gridText}>
                  <Text style={styles.gridLabel}>{item.label}</Text>
                  <Text style={styles.gridDetail}>{item.detail}</Text>
                </View>
              </View>
            ))}
          </View>

          <Pressable
            style={({ pressed }) => [styles.primaryBtn, pressed && { opacity: 0.92 }]}
            onPress={() => navigation.navigate('ScreenerQuestions')}
          >
            <Text style={styles.primaryBtnText}>Begin screener</Text>
          </Pressable>

          <Pressable style={styles.back} onPress={() => navigation.goBack()}>
            <Text style={styles.backText}>Back to home</Text>
          </Pressable>

          <Text style={styles.disclaimer}>
            Results are for informational purposes only and do not constitute medical advice.
          </Text>
        </ScrollView>
      </SafeAreaView>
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
  },
  badge: {
    alignSelf: 'center',
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.md,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: palette.gold,
    backgroundColor: 'rgba(201,169,110,0.12)',
    marginBottom: spacing.lg,
  },
  badgeText: {
    fontFamily: fonts.bodySemi,
    fontSize: 12,
    letterSpacing: 2,
    textTransform: 'uppercase',
    color: palette.gold,
  },
  title: {
    fontFamily: fonts.display,
    fontSize: 30,
    lineHeight: 36,
    color: palette.cream,
    textAlign: 'center',
    marginBottom: spacing.md,
  },
  body: {
    fontFamily: fonts.body,
    fontSize: 16,
    lineHeight: 24,
    color: palette.creamMuted,
    textAlign: 'center',
    marginBottom: spacing.lg,
  },
  grid: {
    gap: spacing.md,
    marginBottom: spacing.xl,
  },
  gridItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(201,169,110,0.2)',
    backgroundColor: 'rgba(201,169,110,0.06)',
  },
  emoji: {
    fontSize: 22,
  },
  gridText: {
    flex: 1,
  },
  gridLabel: {
    fontFamily: fonts.bodySemi,
    fontSize: 15,
    color: palette.gold,
  },
  gridDetail: {
    fontFamily: fonts.body,
    fontSize: 13,
    color: 'rgba(249,237,232,0.5)',
    marginTop: 2,
  },
  primaryBtn: {
    backgroundColor: palette.gold,
    paddingVertical: spacing.md,
    borderRadius: 10,
    alignItems: 'center',
  },
  primaryBtnText: {
    fontFamily: fonts.bodySemi,
    fontSize: 17,
    color: palette.background,
  },
  back: {
    marginTop: spacing.md,
    alignItems: 'center',
    paddingVertical: spacing.sm,
  },
  backText: {
    fontFamily: fonts.body,
    fontSize: 15,
    color: palette.creamMuted,
  },
  disclaimer: {
    fontFamily: fonts.body,
    fontSize: 12,
    color: 'rgba(249,237,232,0.35)',
    textAlign: 'center',
    marginTop: spacing.lg,
  },
});
