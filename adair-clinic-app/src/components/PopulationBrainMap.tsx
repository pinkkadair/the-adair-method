import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import type { MockPatient } from '../context/AppStateContext';
import { ORGAN_INFO } from '../data/organInfo';
import { ORGAN_COLORS, ORGAN_MAP } from '../data/generated/organAtlas';
import { FemaleBodyAtlasRaster } from './FemaleBodyAtlasRaster';
import { fonts } from '../theme/typography';
import { palette } from '../theme/tokens';
import type { OrganKey } from '../data/organInfo';

type FilterTier = 'all' | 'critical' | 'high' | 'low';

type Props = {
  patients: MockPatient[];
  onSelectPatient: (p: MockPatient) => void;
};

const gold = palette.gold;

function scoreColor(score: number) {
  if (score >= 75) return '#E8456D';
  if (score >= 55) return '#E8956D';
  if (score >= 35) return gold;
  return '#4CAF82';
}

export function PopulationBrainMap({ patients, onSelectPatient }: Props) {
  const [filterTier, setFilterTier] = useState<FilterTier>('all');
  const [selectedOrgan, setSelectedOrgan] = useState<OrganKey | null>(null);
  const [previewOrgan, setPreviewOrgan] = useState<OrganKey | null>(null);
  const [previewFlash, setPreviewFlash] = useState(0);
  const [organModalVisible, setOrganModalVisible] = useState(false);
  const [pulse, setPulse] = useState(0);
  const organModalAnim = useRef(new Animated.Value(0)).current;
  const previewTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const previewIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    const id = setInterval(() => setPulse((p) => (p + 1) % 120), 55);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    return () => {
      if (previewTimeoutRef.current) clearTimeout(previewTimeoutRef.current);
      if (previewIntervalRef.current) clearInterval(previewIntervalRef.current);
    };
  }, []);

  const displayPatients = useMemo(() => {
    if (filterTier === 'critical') return patients.filter((p) => p.score >= 75);
    if (filterTier === 'high') return patients.filter((p) => p.score >= 55 && p.score < 75);
    if (filterTier === 'low') return patients.filter((p) => p.score < 55);
    return patients;
  }, [patients, filterTier]);

  const getSev = useCallback(
    (organ: OrganKey | null) => {
      if (!organ) return 'none' as const;
      const pct = patients.filter((p) => p.systems.includes(organ)).length / Math.max(1, patients.length);
      if (pct >= 0.6) return 'critical' as const;
      if (pct >= 0.35) return 'moderate' as const;
      if (pct > 0) return 'mild' as const;
      return 'none' as const;
    },
    [patients],
  );

  const systemCounts: Partial<Record<OrganKey, number>> = {};
  patients.forEach((p) => {
    p.systems.forEach((s) => {
      if (s in ORGAN_MAP) {
        const k = s as OrganKey;
        systemCounts[k] = (systemCounts[k] ?? 0) + 1;
      }
    });
  });

  const patientDots = useMemo(() => {
    return displayPatients.map((p, idx) => {
      const raw = p.systems[0];
      const m = ORGAN_MAP[raw as keyof typeof ORGAN_MAP] || ORGAN_MAP.brain;
      const angle = idx * 2.399 * Math.PI;
      const spread = Math.min((m.rx ?? 40) * 0.55, 52);
      const sy = Math.max((m.ry ?? 40) * 0.55, 22);
      return {
        patient: p,
        dotX: m.cx + Math.cos(angle) * spread,
        dotY: m.cy + Math.sin(angle) * sy,
      };
    });
  }, [displayPatients]);

  const activeOrgan = selectedOrgan;
  const openOrganWithPreview = useCallback((organ: OrganKey) => {
    if (previewTimeoutRef.current) clearTimeout(previewTimeoutRef.current);
    if (previewIntervalRef.current) clearInterval(previewIntervalRef.current);

    setOrganModalVisible(false);
    setPreviewOrgan(organ);
    setPreviewFlash(0);

    let tick = 0;
    previewIntervalRef.current = setInterval(() => {
      tick += 1;
      const wave = (Math.sin((tick / 6) * Math.PI) + 1) / 2;
      setPreviewFlash(wave);
    }, 120);

    previewTimeoutRef.current = setTimeout(() => {
      if (previewIntervalRef.current) {
        clearInterval(previewIntervalRef.current);
        previewIntervalRef.current = null;
      }
      setPreviewOrgan(null);
      setPreviewFlash(0);
      setSelectedOrgan(organ);
      setOrganModalVisible(true);
      organModalAnim.setValue(0);
      Animated.spring(organModalAnim, {
        toValue: 1,
        friction: 9,
        tension: 64,
        useNativeDriver: true,
      }).start();
    }, 2000);
  }, [organModalAnim]);

  const closeOrganModal = useCallback(() => setOrganModalVisible(false), []);

  return (
    <View style={styles.card}>
      <View style={styles.headRow}>
        <View style={{ flex: 1 }}>
          <Text style={styles.h2}>Population body atlas</Text>
          <Text style={styles.sub}>
            Count badges show how many patients list each primary system. Tap an organ region to review that system,
            then use chips/table to open a patient chart.
          </Text>
        </View>
        <View style={styles.filterRow}>
          {(
            [
              ['all', 'All'],
              ['critical', '75+'],
              ['high', '55–74'],
              ['low', '<55'],
            ] as const
          ).map(([k, label]) => (
            <Pressable
              key={k}
              style={[styles.filterChip, filterTier === k && styles.filterChipOn]}
              onPress={() => setFilterTier(k)}
            >
              <Text style={[styles.filterText, filterTier === k && styles.filterTextOn]}>{label}</Text>
            </Pressable>
          ))}
        </View>
      </View>

      <View style={styles.grid}>
        <View style={styles.side}>
          <View style={styles.miniStats}>
            {[
              { icon: '👩', l: 'Patients', v: String(patients.length), c: gold },
              {
                icon: '📊',
                l: 'Avg score',
                v: String(Math.round(patients.reduce((s, p) => s + p.score, 0) / Math.max(1, patients.length))),
                c: '#E8956D',
                s: '/100',
              },
              {
                icon: '💊',
                l: 'Active Rx',
                v: String(patients.filter((p) => p.status === 'Under Care' || p.status === 'Protocol Started').length),
                c: '#4CAF82',
              },
              { icon: '⚠️', l: 'Urgent', v: String(patients.filter((p) => p.urgent).length), c: '#E8456D' },
            ].map((s, i) => (
              <View key={i} style={[styles.miniCell, { borderColor: `${s.c}33` }]}>
                <Text style={styles.miniIcon}>{s.icon}</Text>
                <Text style={[styles.miniVal, { color: s.c }]}>
                  {s.v}
                  {s.s ?? ''}
                </Text>
                <Text style={styles.miniLbl}>{s.l}</Text>
              </View>
            ))}
          </View>

          {activeOrgan ? (
            <View style={[styles.orgBox, { borderColor: `${ORGAN_COLORS[activeOrgan] || gold}55` }]}>
              <Text style={[styles.orgTitle, { color: ORGAN_COLORS[activeOrgan] || gold }]}>
                {ORGAN_MAP[activeOrgan]?.label ?? activeOrgan}
              </Text>
              <Text style={styles.orgSub}>{ORGAN_INFO[activeOrgan]?.hormones}</Text>
              <Text style={styles.orgCount}>
                {patients.filter((p) => p.systems.includes(activeOrgan)).length} of {patients.length} patients
              </Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.ptRow}>
                {patients
                  .filter((p) => p.systems.includes(activeOrgan))
                  .map((p) => (
                    <Pressable
                      key={p.id}
                      style={[styles.ptChip, { borderColor: `${scoreColor(p.score)}55` }]}
                      onPress={() => onSelectPatient(p)}
                    >
                      <Text style={[styles.ptChipText, { color: scoreColor(p.score) }]}>
                        {p.name.split(' ')[0]} {p.score}
                      </Text>
                    </Pressable>
                  ))}
              </ScrollView>
            </View>
          ) : (
            <View style={styles.hintBox}>
              <Text style={styles.hintText}>
                Tap an organ on the figure to focus that system. Brighter tissue = more patients affected.
              </Text>
            </View>
          )}

          <Text style={styles.barLabel}>By system</Text>
          {Object.entries(systemCounts)
            .filter(([, c]) => c > 0)
            .sort((a, b) => b[1] - a[1])
            .map(([sys, cnt]) => {
              const col = ORGAN_COLORS[sys as OrganKey] || gold;
              const sel = selectedOrgan === sys;
              return (
                <Pressable
                  key={sys}
                  style={styles.barRow}
                  onPress={() => (sel ? (setSelectedOrgan(null), setOrganModalVisible(false)) : openOrganWithPreview(sys as OrganKey))}
                >
                  <View style={styles.barTop}>
                    <Text style={[styles.barName, sel && { color: col }]}>{ORGAN_MAP[sys as keyof typeof ORGAN_MAP]?.label ?? sys}</Text>
                    <Text style={[styles.barCnt, { color: col }]}>{cnt}</Text>
                  </View>
                  <View style={styles.barTrack}>
                    <View style={[styles.barFill, { width: `${(cnt / patients.length) * 100}%`, backgroundColor: col }]} />
                  </View>
                </Pressable>
              );
            })}
        </View>

        <View style={styles.atlasWrap}>
          <FemaleBodyAtlasRaster
            variant="provider"
            systemPatientCounts={systemCounts}
            patientTotal={patients.length}
            activeOrganSystem={selectedOrgan}
            previewOrganSystem={previewOrgan}
            previewFlash={previewFlash}
            pulse={pulse}
            getSev={getSev}
            onOrganClick={openOrganWithPreview}
            showLabels
            renderOverlay={({ offsetX, offsetY, atlasUnitX, atlasUnitY }) => (
              <>
                {patientDots.map(({ patient, dotX, dotY }) => (
                  <View
                    key={patient.id}
                    pointerEvents="none"
                    style={[
                      styles.dot,
                      {
                        left: offsetX + dotX * atlasUnitX - 14,
                        top: offsetY + dotY * atlasUnitY - 14,
                        borderColor: scoreColor(patient.score),
                        backgroundColor: `${scoreColor(patient.score)}33`,
                      },
                    ]}
                  >
                    <Text style={[styles.dotText, { color: scoreColor(patient.score) }]}>{patient.score}</Text>
                  </View>
                ))}
              </>
            )}
          />
        </View>
      </View>

      <Modal visible={organModalVisible} transparent animationType="fade" onRequestClose={closeOrganModal}>
        <View style={styles.modalRoot}>
          <Pressable style={styles.modalBackdrop} onPress={closeOrganModal} />
          {selectedOrgan ? (
            <Animated.View
              style={[
                styles.modalCard,
                {
                  opacity: organModalAnim,
                  transform: [
                    {
                      scale: organModalAnim.interpolate({
                        inputRange: [0, 1],
                        outputRange: [0.92, 1],
                      }),
                    },
                  ],
                },
              ]}
            >
              <Text style={[styles.modalTitle, { color: ORGAN_COLORS[selectedOrgan] || gold }]}>
                {ORGAN_MAP[selectedOrgan]?.label ?? selectedOrgan}
              </Text>
              <Text style={styles.modalHormones}>{ORGAN_INFO[selectedOrgan]?.hormones}</Text>
              <Text style={styles.modalWhat}>{ORGAN_INFO[selectedOrgan]?.what}</Text>
              <Text style={styles.modalCount}>
                {patients.filter((p) => p.systems.includes(selectedOrgan)).length} of {patients.length} patients affected
              </Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.modalPtRow}>
                {patients
                  .filter((p) => p.systems.includes(selectedOrgan))
                  .map((p) => (
                    <Pressable key={p.id} style={styles.modalPtChip} onPress={() => onSelectPatient(p)}>
                      <Text style={styles.modalPtChipText}>
                        {p.name.split(' ')[0]} {p.score}
                      </Text>
                    </Pressable>
                  ))}
              </ScrollView>
              <Pressable style={styles.modalCloseBtn} onPress={closeOrganModal}>
                <Text style={styles.modalCloseText}>Close</Text>
              </Pressable>
            </Animated.View>
          ) : null}
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    borderColor: 'rgba(201,169,110,0.2)',
    borderRadius: 14,
    padding: 14,
    backgroundColor: 'rgba(3,7,18,0.96)',
    marginBottom: 16,
  },
  headRow: { marginBottom: 12 },
  h2: { color: palette.cream, fontSize: 17, fontFamily: fonts.displaySemi, marginBottom: 4 },
  sub: { color: 'rgba(249,237,232,0.38)', fontSize: 11, lineHeight: 16 },
  filterRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 10 },
  filterChip: {
    paddingVertical: 4,
    paddingHorizontal: 9,
    borderRadius: 5,
    borderWidth: 1,
    borderColor: 'rgba(201,169,110,0.2)',
  },
  filterChipOn: { backgroundColor: 'rgba(201,169,110,0.12)', borderColor: gold },
  filterText: { color: 'rgba(249,237,232,0.4)', fontSize: 10, fontWeight: '600' },
  filterTextOn: { color: gold },
  grid: { flexDirection: 'column', gap: 14 },
  side: { width: '100%' },
  atlasWrap: { width: '100%' },
  miniStats: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 10 },
  miniCell: {
    width: '47%',
    padding: 8,
    borderRadius: 7,
    borderWidth: 1,
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.02)',
  },
  miniIcon: { fontSize: 14 },
  miniVal: { fontSize: 16, fontWeight: '800' },
  miniLbl: { color: 'rgba(249,237,232,0.32)', fontSize: 8, textTransform: 'uppercase' },
  orgBox: {
    padding: 11,
    borderRadius: 9,
    borderWidth: 1,
    marginBottom: 10,
    backgroundColor: 'rgba(255,255,255,0.02)',
  },
  orgTitle: { fontWeight: '700', fontSize: 13, marginBottom: 4 },
  orgSub: { color: 'rgba(249,237,232,0.45)', fontSize: 10, marginBottom: 6 },
  orgCount: { color: gold, fontSize: 11, fontWeight: '600', marginBottom: 8 },
  ptRow: { gap: 6 },
  ptChip: {
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 4,
    borderWidth: 1,
    marginRight: 6,
  },
  ptChipText: { fontSize: 10, fontWeight: '700' },
  hintBox: {
    padding: 11,
    borderRadius: 9,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
    marginBottom: 10,
  },
  hintText: { color: 'rgba(249,237,232,0.35)', fontSize: 10, lineHeight: 16 },
  barLabel: { color: 'rgba(249,237,232,0.28)', fontSize: 8, letterSpacing: 1.2, marginBottom: 6, textTransform: 'uppercase' },
  barRow: { marginBottom: 6 },
  barTop: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 2 },
  barName: { color: 'rgba(249,237,232,0.5)', fontSize: 9 },
  barCnt: { fontSize: 9, fontWeight: '700' },
  barTrack: { height: 3, borderRadius: 2, backgroundColor: 'rgba(255,255,255,0.04)' },
  barFill: { height: '100%', borderRadius: 2 },
  dot: {
    position: 'absolute',
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dotText: { fontSize: 9, fontWeight: '800' },
  modalRoot: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 16,
  },
  modalBackdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(3,7,18,0.82)',
  },
  modalCard: {
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(201,169,110,0.4)',
    backgroundColor: 'rgba(14,18,34,0.98)',
    padding: 14,
  },
  modalTitle: { fontSize: 18, fontFamily: fonts.displaySemi, marginBottom: 6 },
  modalHormones: { color: 'rgba(249,237,232,0.65)', fontSize: 12, marginBottom: 8 },
  modalWhat: { color: palette.creamMuted, fontSize: 13, lineHeight: 19, marginBottom: 10 },
  modalCount: { color: gold, fontSize: 12, fontWeight: '700', marginBottom: 8 },
  modalPtRow: { gap: 6 },
  modalPtChip: {
    borderWidth: 1,
    borderColor: 'rgba(201,169,110,0.35)',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 6,
    marginRight: 6,
    backgroundColor: 'rgba(201,169,110,0.1)',
  },
  modalPtChipText: { color: gold, fontSize: 11, fontFamily: fonts.bodySemi },
  modalCloseBtn: {
    marginTop: 10,
    alignSelf: 'flex-end',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(201,169,110,0.45)',
  },
  modalCloseText: { color: gold, fontSize: 12, fontFamily: fonts.bodySemi },
});
