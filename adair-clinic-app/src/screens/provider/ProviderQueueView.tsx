import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { PopulationBrainMap } from '../../components/PopulationBrainMap';
import type { MockPatient } from '../../context/AppStateContext';
import { ORGAN_INFO } from '../../data/organInfo';
import { mockPatients } from '../../data/generated/mockPatients';
import { fonts } from '../../theme/typography';
import { palette, spacing } from '../../theme/tokens';

const gold = palette.gold;

type Props = {
  onReviewPatient: (p: MockPatient) => void;
};

export function ProviderQueueView({ onReviewPatient }: Props) {
  const stats = [
    { label: 'Total Patients', val: mockPatients.length, color: gold },
    {
      label: 'Active Protocols',
      val: mockPatients.filter((p) => p.status === 'Under Care' || p.status === 'Protocol Started').length,
      color: '#4CAF82',
    },
    {
      label: 'Awaiting Labs',
      val: mockPatients.filter((p) => p.status === 'Awaiting Labs').length,
      color: '#FFD166',
    },
    { label: 'Urgent Reviews', val: mockPatients.filter((p) => p.urgent).length, color: '#E8956D' },
  ];

  return (
    <ScrollView
      contentContainerStyle={styles.scroll}
      showsVerticalScrollIndicator={false}
      nestedScrollEnabled
      keyboardShouldPersistTaps="handled"
      removeClippedSubviews={false}
    >
      <PopulationBrainMap patients={mockPatients} onSelectPatient={onReviewPatient} />

      <View style={styles.statGrid}>
        {stats.map((s) => (
          <View key={s.label} style={[styles.statCard, { borderColor: `${s.color}44` }]}>
            <Text style={styles.statLabel}>{s.label}</Text>
            <Text style={[styles.statVal, { color: s.color }]}>{s.val}</Text>
          </View>
        ))}
      </View>

      <View style={styles.tableCard}>
        <View style={styles.tableHead}>
          {['Patient', 'Age', 'Score', 'Systems', 'Status', ''].map((h) => (
            <Text key={h || 'action'} style={[styles.th, h === '' && styles.thAction]}>
              {h === '' ? 'Action' : h}
            </Text>
          ))}
        </View>
        {mockPatients.map((patient) => (
          <View key={patient.id} style={styles.tr}>
            <Text style={styles.tdName}>{patient.name}</Text>
            <Text style={styles.td}>{patient.age}</Text>
            <Text style={[styles.tdScore, { color: patient.score >= 75 ? '#E8956D' : patient.score >= 50 ? gold : '#4CAF82' }]}>
              {patient.score}
            </Text>
            <View style={styles.tdSys}>
              {patient.systems.map((s) => (
                <Text key={s} style={styles.sysPill}>
                  {ORGAN_INFO[s as keyof typeof ORGAN_INFO]?.name?.split('/')[0] ?? s}
                </Text>
              ))}
            </View>
            <View style={styles.tdStatus}>
              <Text style={[styles.statusBadge, patient.urgent ? styles.statusUrgent : styles.statusOk]}>{patient.status}</Text>
            </View>
            <Pressable style={styles.reviewBtn} onPress={() => onReviewPatient(patient)}>
              <Text style={styles.reviewBtnText}>Review →</Text>
            </Pressable>
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { paddingBottom: spacing.xl * 2 },
  statGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginBottom: 16 },
  statCard: {
    flexGrow: 1,
    minWidth: '42%',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    backgroundColor: palette.surface,
  },
  statLabel: {
    color: 'rgba(249,237,232,0.5)',
    fontSize: 11,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 6,
    fontFamily: fonts.bodySemi,
  },
  statVal: { fontSize: 28, fontWeight: '700', fontFamily: fonts.display },
  tableCard: {
    borderWidth: 1,
    borderColor: gold,
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: 'rgba(3,7,18,0.5)',
  },
  tableHead: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    backgroundColor: 'rgba(201,169,110,0.08)',
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: 'rgba(201,169,110,0.3)',
    paddingVertical: 10,
    paddingHorizontal: 8,
  },
  th: {
    color: gold,
    fontSize: 10,
    fontWeight: '600',
    textTransform: 'uppercase',
    flex: 1,
    minWidth: '14%',
    fontFamily: fonts.bodySemi,
  },
  thAction: { minWidth: 70, maxWidth: 80 },
  tr: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: 'rgba(201,169,110,0.08)',
    paddingVertical: 12,
    paddingHorizontal: 8,
    alignItems: 'center',
  },
  td: { flex: 1, minWidth: '12%', color: 'rgba(249,237,232,0.6)', fontSize: 13, fontFamily: fonts.body },
  tdName: { flex: 1.2, minWidth: '28%', color: palette.cream, fontWeight: '600', fontSize: 14, fontFamily: fonts.bodySemi },
  tdScore: { flex: 0.8, minWidth: '10%', fontWeight: '700', fontSize: 14 },
  tdSys: { flex: 2, minWidth: '35%', flexDirection: 'row', flexWrap: 'wrap', gap: 4 },
  sysPill: {
    backgroundColor: 'rgba(201,169,110,0.1)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 8,
    fontSize: 10,
    color: gold,
    overflow: 'hidden',
  },
  tdStatus: { flex: 1, minWidth: '22%' },
  statusBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    fontSize: 11,
    fontWeight: '600',
    overflow: 'hidden',
  },
  statusOk: { backgroundColor: 'rgba(76,175,130,0.15)', color: '#4CAF82', borderWidth: 1, borderColor: '#4CAF8244' },
  statusUrgent: { backgroundColor: 'rgba(232,149,109,0.15)', color: '#E8956D', borderWidth: 1, borderColor: '#E8956D44' },
  reviewBtn: {
    backgroundColor: gold,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 6,
    minWidth: 72,
    alignItems: 'center',
  },
  reviewBtnText: { color: palette.background, fontWeight: '700', fontSize: 11, fontFamily: fonts.bodySemi },
});
