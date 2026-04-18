import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import * as Linking from 'expo-linking';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { HormoneNetworkDiagram } from '../components/HormoneNetworkDiagram';
import { MeshBackground } from '../components/MeshBackground';
import { useAuth } from '../context/AuthContext';
import type { RootStackParamList } from '../navigation/types';
import { fonts } from '../theme/typography';
import { palette, spacing } from '../theme/tokens';

type Props = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'Home'>;
};

const PILLARS = [
  {
    title: 'Precision Diagnostics',
    description: 'Advanced hormone analysis with specialized testing tailored to female physiology.',
  },
  {
    title: 'Bioidentical HRT',
    description: 'Plant-derived hormones matched to your individual needs and physiology.',
  },
  {
    title: 'Whole-System Approach',
    description: 'Root-cause care across brain, thyroid, adrenal, liver, and reproductive systems.',
  },
];

export function HomeScreen({ navigation }: Props) {
  const { isAuthenticated, userRole } = useAuth();
  const canOpenPortal = isAuthenticated && userRole === 'PATIENT';

  const onPressPortal = () => {
    if (canOpenPortal) {
      navigation.navigate('Portal');
    } else {
      navigation.navigate('AccountAuth', { returnTo: 'Portal' });
    }
  };

  return (
    <View style={styles.root}>
      <MeshBackground />
      <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
        <View style={styles.topBar}>
          <Text style={styles.brand}>The Adair Method</Text>
          <View style={styles.topLinks}>
            <Pressable onPress={onPressPortal} hitSlop={8}>
              <Text style={styles.link}>Portal</Text>
            </Pressable>
            <Pressable onPress={() => navigation.navigate('Provider')} hitSlop={8}>
              <Text style={styles.link}>Provider</Text>
            </Pressable>
            <Pressable onPress={() => navigation.navigate('AccountAuth', {})} hitSlop={8}>
              <Text style={styles.link}>Sign in</Text>
            </Pressable>
          </View>
        </View>
        <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
          <Text style={styles.heroTitle}>The Adair Method</Text>
          <Text style={styles.heroSubtitle}>
            The first precision hormone health system designed for the female body — care at Adair Clinic.
          </Text>

          <View style={styles.networkSection}>
            <Text style={styles.networkKicker}>How your hormones connect</Text>
            <Text style={styles.networkLead}>
              Each gold ring is a hormone. Tap one to see how it signals to organs and systems across the body.
            </Text>
            <View style={styles.networkBlock}>
              <HormoneNetworkDiagram />
            </View>
          </View>

          {PILLARS.map((pillar) => (
            <View key={pillar.title} style={styles.pillarCard}>
              <View style={styles.pillarAccent} />
              <Text style={styles.pillarTitle}>{pillar.title}</Text>
              <Text style={styles.pillarBody}>{pillar.description}</Text>
            </View>
          ))}

          <Pressable
            style={({ pressed }) => [styles.primaryBtn, pressed && styles.primaryBtnPressed]}
            onPress={() => navigation.navigate('ScreenerIntro')}
          >
            <Text style={styles.primaryBtnText}>Begin free assessment</Text>
          </Pressable>

          <Pressable
            style={styles.secondaryBtn}
            onPress={() => Linking.openURL('tel:+16025677856')}
          >
            <Text style={styles.secondaryBtnText}>602-567-7856</Text>
          </Pressable>
          <Pressable onPress={() => Linking.openURL('https://www.adairclinic.com')}>
            <Text style={styles.url}>adairclinic.com</Text>
          </Pressable>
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
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.sm,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: palette.borderGold,
  },
  brand: {
    fontFamily: fonts.displaySemi,
    fontSize: 18,
    color: palette.cream,
  },
  topLinks: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  link: {
    fontFamily: fonts.bodySemi,
    fontSize: 14,
    color: palette.gold,
  },
  scroll: {
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.xl * 2,
    maxWidth: 520,
    alignSelf: 'center',
    width: '100%',
  },
  heroTitle: {
    fontFamily: fonts.display,
    fontSize: 36,
    lineHeight: 42,
    color: palette.cream,
    textAlign: 'center',
    marginTop: spacing.lg,
  },
  heroSubtitle: {
    fontFamily: fonts.body,
    fontSize: 17,
    lineHeight: 26,
    color: palette.creamMuted,
    textAlign: 'center',
    marginTop: spacing.md,
    marginBottom: spacing.lg,
  },
  networkSection: {
    marginVertical: spacing.lg,
    width: '100%',
  },
  networkKicker: {
    fontFamily: fonts.displaySemi,
    fontSize: 22,
    lineHeight: 28,
    color: palette.cream,
    textAlign: 'center',
    marginBottom: spacing.sm,
  },
  networkLead: {
    fontFamily: fonts.body,
    fontSize: 16,
    lineHeight: 24,
    color: palette.creamMuted,
    textAlign: 'center',
    marginBottom: spacing.md,
    paddingHorizontal: spacing.xs,
  },
  networkBlock: {
    alignItems: 'center',
    width: '100%',
  },
  pillarCard: {
    backgroundColor: palette.surface,
    borderWidth: 1,
    borderColor: palette.borderGold,
    borderRadius: 16,
    padding: spacing.lg,
    marginBottom: spacing.md,
    overflow: 'hidden',
  },
  pillarAccent: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: 4,
    backgroundColor: palette.gold,
    opacity: 0.7,
  },
  pillarTitle: {
    fontFamily: fonts.displaySemi,
    fontSize: 20,
    color: palette.gold,
    marginBottom: spacing.sm,
  },
  pillarBody: {
    fontFamily: fonts.body,
    fontSize: 15,
    lineHeight: 22,
    color: palette.creamMuted,
  },
  primaryBtn: {
    backgroundColor: palette.gold,
    paddingVertical: spacing.md,
    borderRadius: 10,
    marginTop: spacing.lg,
    alignItems: 'center',
  },
  primaryBtnPressed: {
    opacity: 0.92,
  },
  primaryBtnText: {
    fontFamily: fonts.bodySemi,
    fontSize: 17,
    color: palette.background,
  },
  secondaryBtn: {
    marginTop: spacing.md,
    alignItems: 'center',
    paddingVertical: spacing.sm,
  },
  secondaryBtnText: {
    fontFamily: fonts.bodySemi,
    fontSize: 16,
    color: palette.gold,
  },
  url: {
    fontFamily: fonts.body,
    fontSize: 13,
    color: 'rgba(201,169,110,0.65)',
    textAlign: 'center',
    marginTop: spacing.xs,
  },
});
