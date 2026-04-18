import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { FemaleBodyAtlasRaster } from '../components/FemaleBodyAtlasRaster';
import { OrganDetailCard } from '../components/FemaleBodyAtlas';
import { HormonePathwayPanel } from '../components/HormonePathwayPanel';
import { MeshBackground } from '../components/MeshBackground';
import { useAppState } from '../context/AppStateContext';
import type { OrganKey } from '../data/organInfo';
import type { RootStackParamList } from '../navigation/types';
import { fonts } from '../theme/typography';
import { palette, spacing } from '../theme/tokens';

type Props = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'Visualization'>;
};

type Sev = 'none' | 'mild' | 'moderate' | 'critical';

export function VisualizationScreen({ navigation }: Props) {
  const { scores } = useAppState();
  const [selected, setSelected] = useState<OrganKey | null>(null);
  const [previewOrgan, setPreviewOrgan] = useState<OrganKey | null>(null);
  const [previewFlash, setPreviewFlash] = useState(0);
  const [pathwayOpen, setPathwayOpen] = useState(false);
  const [pulse, setPulse] = useState(0);
  const panelAnim = useRef(new Animated.Value(0)).current;
  const previewTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const previewIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    const id = setInterval(() => setPulse((p) => (p + 1) % 32), 120);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    return () => {
      if (previewTimeoutRef.current) clearTimeout(previewTimeoutRef.current);
      if (previewIntervalRef.current) clearInterval(previewIntervalRef.current);
    };
  }, []);

  const getSev = useCallback(
    (organ: OrganKey | null): Sev => {
      if (!organ) return 'none';
      const s = scores.systemScores[organ] || 0;
      if (s >= 8) return 'critical';
      if (s >= 4) return 'moderate';
      if (s >= 1) return 'mild';
      return 'none';
    },
    [scores.systemScores],
  );

  const topSystems = useMemo(() => scores.affectedSystems.slice(0, 4), [scores.affectedSystems]);

  useEffect(() => {
    if (!selected) return;
    setPathwayOpen(false);
    panelAnim.setValue(0);
    Animated.spring(panelAnim, {
      toValue: 1,
      friction: 9,
      tension: 64,
      useNativeDriver: true,
    }).start();
  }, [selected, panelAnim]);

  const closeOrganModal = useCallback(() => {
    setPathwayOpen(false);
    setSelected(null);
  }, []);

  const openOrganWithPreview = useCallback((organ: OrganKey) => {
    if (selected === organ) {
      closeOrganModal();
      return;
    }
    if (previewTimeoutRef.current) clearTimeout(previewTimeoutRef.current);
    if (previewIntervalRef.current) clearInterval(previewIntervalRef.current);

    setPathwayOpen(false);
    setSelected(null);
    setPreviewOrgan(organ);
    setPreviewFlash(0);

    let tick = 0;
    previewIntervalRef.current = setInterval(() => {
      tick += 1;
      const wave = (Math.sin((tick / 3.5) * Math.PI) + 1) / 2;
      setPreviewFlash(wave);
    }, 80);

    previewTimeoutRef.current = setTimeout(() => {
      if (previewIntervalRef.current) {
        clearInterval(previewIntervalRef.current);
        previewIntervalRef.current = null;
      }
      setPreviewOrgan(null);
      setPreviewFlash(0);
      setSelected(organ);
    }, 2000);
  }, [closeOrganModal, selected]);

  return (
    <View style={styles.root}>
      <MeshBackground />
      <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
        <ScrollView
          contentContainerStyle={styles.scroll}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          removeClippedSubviews={false}
        >
          <Text style={styles.title}>Your hormone map</Text>
          <Text style={styles.subtitle}>
            Tap a sparkle hotspot on the organ (or the tinted area). The organ gently flashes first, then detail opens.
            Margin labels name each system.
          </Text>

          {topSystems.length > 0 && (
            <View style={styles.chipRow}>
              {topSystems.map((s) => (
                <Pressable key={s} style={styles.chip} onPress={() => openOrganWithPreview(s)}>
                  <Text style={styles.chipText}>{s}</Text>
                </Pressable>
              ))}
            </View>
          )}

          <FemaleBodyAtlasRaster
            activeOrganSystem={selected}
            previewOrganSystem={previewOrgan}
            previewFlash={previewFlash}
            pulse={pulse}
            getSev={getSev}
            onOrganClick={openOrganWithPreview}
            showLabels
          />

          <Pressable style={styles.primaryBtn} onPress={() => navigation.navigate('AssessmentResults')}>
            <Text style={styles.primaryBtnText}>View pathway recommendations</Text>
          </Pressable>
          <Pressable style={styles.secondaryBtn} onPress={() => navigation.navigate('Booking')}>
            <Text style={styles.secondaryBtnText}>Request a visit</Text>
          </Pressable>
          <Pressable style={styles.textBtn} onPress={() => navigation.navigate('Home')}>
            <Text style={styles.textBtnLabel}>Home</Text>
          </Pressable>
        </ScrollView>
      </SafeAreaView>

      <Modal visible={selected !== null} transparent animationType="fade" onRequestClose={closeOrganModal}>
        <View style={styles.modalRoot}>
          <Pressable style={styles.modalBackdrop} onPress={closeOrganModal} accessibilityRole="button" />
          <Animated.View
            style={[
              styles.modalCard,
              {
                opacity: panelAnim,
                transform: [
                  {
                    scale: panelAnim.interpolate({
                      inputRange: [0, 1],
                      outputRange: [0.92, 1],
                    }),
                  },
                ],
              },
            ]}
          >
            <ScrollView
              showsVerticalScrollIndicator={false}
              contentContainerStyle={styles.modalScrollInner}
              keyboardShouldPersistTaps="handled"
            >
              {selected && pathwayOpen ? (
                <HormonePathwayPanel organ={selected} onBack={() => setPathwayOpen(false)} />
              ) : selected ? (
                <OrganDetailCard
                  selectedOrgan={selected}
                  scores={scores}
                  onClose={closeOrganModal}
                  onShowPathway={() => setPathwayOpen(true)}
                />
              ) : null}
            </ScrollView>
          </Animated.View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: palette.background },
  safe: { flex: 1 },
  scroll: {
    padding: spacing.md,
    paddingBottom: spacing.xl * 2,
    maxWidth: 520,
    width: '100%',
    alignSelf: 'center',
  },
  title: {
    fontFamily: fonts.display,
    fontSize: 26,
    color: palette.cream,
    marginBottom: spacing.sm,
  },
  subtitle: {
    fontFamily: fonts.body,
    fontSize: 14,
    lineHeight: 21,
    color: palette.creamMuted,
    marginBottom: spacing.md,
  },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: spacing.md },
  chip: {
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: palette.borderGold,
    backgroundColor: 'rgba(201,169,110,0.12)',
  },
  chipText: { fontFamily: fonts.bodySemi, fontSize: 12, color: palette.gold, textTransform: 'capitalize' },
  primaryBtn: {
    marginTop: spacing.lg,
    backgroundColor: palette.gold,
    paddingVertical: spacing.md,
    borderRadius: 10,
    alignItems: 'center',
  },
  primaryBtnText: { fontFamily: fonts.bodySemi, fontSize: 16, color: palette.background },
  secondaryBtn: { marginTop: spacing.md, alignItems: 'center', paddingVertical: spacing.sm },
  secondaryBtnText: { fontFamily: fonts.bodySemi, fontSize: 16, color: palette.gold },
  textBtn: { marginTop: spacing.sm, alignItems: 'center' },
  textBtnLabel: { fontFamily: fonts.body, fontSize: 15, color: palette.creamMuted },
  modalRoot: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.lg,
  },
  modalBackdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(3,7,18,0.82)',
  },
  modalCard: {
    maxWidth: 520,
    width: '100%',
    alignSelf: 'center',
    maxHeight: '88%',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: 'rgba(201,169,110,0.35)',
    backgroundColor: 'rgba(15,15,26,0.98)',
    overflow: 'hidden',
  },
  modalScrollInner: { padding: spacing.md, paddingBottom: spacing.lg },
});
