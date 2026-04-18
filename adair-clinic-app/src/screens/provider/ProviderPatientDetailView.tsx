import { useMemo, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useAppState } from '../../context/AppStateContext';
import { ORGAN_INFO } from '../../data/organInfo';
import {
  ADAIR_NUTRITION,
  CLINICAL_CHECKLIST_ITEMS,
  FOLLOWUP_PERIODS,
  PROVIDER_LABS,
  PROVIDER_SUPPLEMENT_NAMES,
  type NutritionSectionKey,
} from '../../data/providerData';
import { MOCK_MESSAGES } from '../../data/generated/MOCK_MESSAGES';
import { fonts } from '../../theme/typography';
import { palette, spacing } from '../../theme/tokens';

const gold = palette.gold;

const TABS = [
  { key: 'checklist', label: 'Checklist' },
  { key: 'rx', label: 'Rx' },
  { key: 'supplements', label: 'Supplements' },
  { key: 'nutrition', label: 'Nutrition' },
  { key: 'labs', label: 'Labs' },
  { key: 'followup', label: 'Follow-Up' },
  { key: 'messages', label: 'Messages' },
  { key: 'care-plan', label: 'Care Plans' },
] as const;

type TabKey = (typeof TABS)[number]['key'];

type RxForm = {
  estrogen: string;
  progesterone: string;
  testosterone: string;
  dhea: string;
  other: string;
  notes: string;
};

const emptyRx: RxForm = { estrogen: '', progesterone: '', testosterone: '', dhea: '', other: '', notes: '' };

type Props = {
  onBackToQueue: () => void;
};

export function ProviderPatientDetailView({ onBackToQueue }: Props) {
  const { selectedPatient } = useAppState();
  const [tab, setTab] = useState<TabKey>('checklist');
  const [checklist, setChecklist] = useState<Record<string, boolean>>({});
  const [selectedSupps, setSelectedSupps] = useState<Record<string, boolean>>({});
  const [selectedLabs, setSelectedLabs] = useState<Record<string, boolean>>({});
  const [selectedFollowup, setSelectedFollowup] = useState<string | null>(null);
  const [rxForm, setRxForm] = useState<RxForm>(emptyRx);
  const [nutritionSection, setNutritionSection] = useState<NutritionSectionKey>('foundations');
  const [selectedNutrition, setSelectedNutrition] = useState<Record<string, boolean>>({});
  const [messages, setMessages] = useState(MOCK_MESSAGES);
  const [newMsg, setNewMsg] = useState('');
  const [providerCarePlan, setProviderCarePlan] = useState('');
  const [patientCarePlan, setPatientCarePlan] = useState('');

  const activeSuppCount = useMemo(() => Object.values(selectedSupps).filter(Boolean).length, [selectedSupps]);
  const activeLabCount = useMemo(() => Object.values(selectedLabs).filter(Boolean).length, [selectedLabs]);
  const activeNutritionCount = useMemo(() => Object.values(selectedNutrition).filter(Boolean).length, [selectedNutrition]);

  const toggleCheck = (item: string) => setChecklist((c) => ({ ...c, [item]: !c[item] }));
  const toggleSupp = (name: string) => setSelectedSupps((s) => ({ ...s, [name]: !s[name] }));
  const toggleLab = (lab: string) => setSelectedLabs((s) => ({ ...s, [lab]: !s[lab] }));
  const toggleNut = (key: string) => setSelectedNutrition((s) => ({ ...s, [key]: !s[key] }));

  const generatePlans = () => {
    if (!selectedPatient) return;
    const rxLines = [
      rxForm.estrogen && `• Estrogen: ${rxForm.estrogen}`,
      rxForm.progesterone && `• Progesterone: ${rxForm.progesterone}`,
      rxForm.testosterone && `• Testosterone: ${rxForm.testosterone}`,
      rxForm.dhea && `• DHEA: ${rxForm.dhea}`,
      rxForm.other && `• Other: ${rxForm.other}`,
    ]
      .filter(Boolean)
      .join('\n');
    const suppLines =
      Object.entries(selectedSupps)
        .filter(([, v]) => v)
        .map(([k]) => `• ${k}`)
        .join('\n') || '• None selected';
    const labLines =
      Object.entries(selectedLabs)
        .filter(([, v]) => v)
        .map(([k]) => `• ${k}`)
        .join('\n') || '• None selected';
    const nutLines =
      Object.entries(selectedNutrition)
        .filter(([, v]) => v)
        .map(([k]) => `• ${k}`)
        .join('\n') || '• Foundation diet per handout';
    const done = Object.values(checklist).filter(Boolean).length;
    setProviderCarePlan(
      `CLINICAL CARE PLAN — PROVIDER\n${selectedPatient.name} (Age ${selectedPatient.age})\nPRIMARY: ${selectedPatient.primaryConcern}\nSCORE: ${selectedPatient.score}/100\n\nRX:\n${rxLines || '• None'}\n\nSUPPLEMENTS:\n${suppLines}\n\nNUTRITION:\n${nutLines}\n\nLABS:\n${labLines}\n\nFOLLOW-UP: ${selectedFollowup ?? 'Not set'}\n\nNOTES:\n${rxForm.notes || '—'}\n\nChecklist: ${done}/11`,
    );
    setPatientCarePlan(
      `YOUR CARE PLAN (PATIENT COPY)\n${selectedPatient.name}\n\nMedications and supplements as discussed. Follow-up: ${selectedFollowup ?? 'scheduled at visit'}.\n\nContact Adair Clinic 602-567-7856 for questions.`,
    );
  };

  const sendMsg = () => {
    if (!newMsg.trim() || !selectedPatient) return;
    setMessages((m) => [
      ...m,
      {
        id: m.length + 1,
        from: 'provider' as const,
        sender: 'Kris Adair, FNP-BC',
        text: newMsg.trim(),
        time: 'Just now',
        read: true,
      },
    ]);
    setNewMsg('');
  };

  if (!selectedPatient) return null;

  const checklistDone = Object.values(checklist).filter(Boolean).length;

  return (
    <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
      <View style={styles.header}>
        <View style={{ flex: 1 }}>
          <Text style={styles.h1}>
            {selectedPatient.name}, {selectedPatient.age}
          </Text>
          <Text style={styles.sub}>
            {selectedPatient.primaryConcern} · Score{' '}
            <Text style={{ color: gold, fontWeight: '700' }}>{selectedPatient.score}/100</Text>
          </Text>
        </View>
        <View style={styles.sysRow}>
          {selectedPatient.systems.map((s) => (
            <Text key={s} style={styles.sysChip}>
              {ORGAN_INFO[s as keyof typeof ORGAN_INFO]?.name?.split('/')[0] ?? s}
            </Text>
          ))}
        </View>
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tabBar}>
        {TABS.map((t) => {
          const count =
            t.key === 'supplements' ? activeSuppCount : t.key === 'labs' ? activeLabCount : t.key === 'nutrition' ? activeNutritionCount : 0;
          const on = tab === t.key;
          return (
            <Pressable key={t.key} style={[styles.tab, on && styles.tabOn]} onPress={() => setTab(t.key)}>
              <Text style={[styles.tabText, on && styles.tabTextOn]}>
                {t.label}
                {count > 0 ? ` (${count})` : ''}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      {tab === 'checklist' && (
        <View style={styles.card}>
          <View style={styles.cardHead}>
            <Text style={styles.cardTitle}>Clinical visit checklist</Text>
            <Text style={styles.cardMeta}>
              {checklistDone}/{CLINICAL_CHECKLIST_ITEMS.length} complete
            </Text>
          </View>
          {CLINICAL_CHECKLIST_ITEMS.map((item) => (
            <Pressable key={item} style={styles.checkRow} onPress={() => toggleCheck(item)}>
              <View style={[styles.checkBox, checklist[item] && styles.checkBoxOn]}>
                {checklist[item] ? <Text style={styles.checkMark}>✓</Text> : null}
              </View>
              <Text style={[styles.checkLabel, checklist[item] && styles.checkDone]}>{item}</Text>
            </Pressable>
          ))}
        </View>
      )}

      {tab === 'rx' && (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Prescription hormones</Text>
          {(
            [
              ['estrogen', 'Estrogen', 'e.g. Estradiol patch'] as const,
              ['progesterone', 'Progesterone', 'e.g. Micronized 100mg HS'] as const,
              ['testosterone', 'Testosterone', 'e.g. compounded cream'] as const,
              ['dhea', 'DHEA', 'e.g. 10mg AM'] as const,
            ] as const
          ).map(([k, label, ph]) => (
            <View key={k} style={styles.field}>
              <Text style={styles.label}>{label}</Text>
              <TextInput
                style={styles.input}
                placeholder={ph}
                placeholderTextColor="rgba(249,237,232,0.35)"
                value={rxForm[k]}
                onChangeText={(v) => setRxForm((p) => ({ ...p, [k]: v }))}
              />
            </View>
          ))}
          <View style={styles.field}>
            <Text style={styles.label}>Other compounded</Text>
            <TextInput
              style={styles.input}
              placeholder="Pregnenolone, LDN, etc."
              placeholderTextColor="rgba(249,237,232,0.35)"
              value={rxForm.other}
              onChangeText={(v) => setRxForm((p) => ({ ...p, other: v }))}
            />
          </View>
          <View style={styles.field}>
            <Text style={styles.label}>Clinical notes</Text>
            <TextInput
              style={[styles.input, styles.textarea]}
              multiline
              placeholder="Monitoring, consent, contraindications…"
              placeholderTextColor="rgba(249,237,232,0.35)"
              value={rxForm.notes}
              onChangeText={(v) => setRxForm((p) => ({ ...p, notes: v }))}
            />
          </View>
        </View>
      )}

      {tab === 'supplements' && (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Supplement protocol ({activeSuppCount})</Text>
          {PROVIDER_SUPPLEMENT_NAMES.map((name) => (
            <Pressable key={name} style={styles.suppRow} onPress={() => toggleSupp(name)}>
              <View style={[styles.miniCb, selectedSupps[name] && styles.miniCbOn]}>
                {selectedSupps[name] ? <Text style={styles.miniCbMark}>✓</Text> : null}
              </View>
              <Text style={[styles.suppName, selectedSupps[name] && { color: gold, fontWeight: '600' }]}>{name}</Text>
            </Pressable>
          ))}
        </View>
      )}

      {tab === 'labs' && (
        <View style={styles.card}>
          <View style={styles.cardHead}>
            <Text style={styles.cardTitle}>Lab orders</Text>
            <View style={styles.labActions}>
              <Pressable
                style={styles.linkBtn}
                onPress={() => {
                  const all: Record<string, boolean> = {};
                  PROVIDER_LABS.forEach((l) => {
                    all[l] = true;
                  });
                  setSelectedLabs(all);
                }}
              >
                <Text style={styles.linkBtnText}>Select all</Text>
              </Pressable>
              <Pressable style={styles.linkBtn} onPress={() => setSelectedLabs({})}>
                <Text style={styles.mutedLink}>Clear</Text>
              </Pressable>
            </View>
          </View>
          {PROVIDER_LABS.map((lab) => (
            <Pressable key={lab} style={styles.labRow} onPress={() => toggleLab(lab)}>
              <View style={[styles.miniCb, selectedLabs[lab] && styles.miniCbLab]}>
                {selectedLabs[lab] ? <Text style={styles.miniCbMark}>✓</Text> : null}
              </View>
              <Text style={[styles.labName, selectedLabs[lab] && { color: '#A0C4FF', fontWeight: '600' }]}>{lab}</Text>
            </Pressable>
          ))}
        </View>
      )}

      {tab === 'followup' && (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Follow-up schedule</Text>
          <View style={styles.followGrid}>
            {FOLLOWUP_PERIODS.map((period) => {
              const on = selectedFollowup === period;
              return (
                <Pressable key={period} style={[styles.followChip, on && styles.followChipOn]} onPress={() => setSelectedFollowup(on ? null : period)}>
                  <Text style={[styles.followText, on && styles.followTextOn]}>{period}</Text>
                  {on ? <Text style={styles.followCheck}>✓ Selected</Text> : null}
                </Pressable>
              );
            })}
          </View>
          {selectedFollowup ? (
            <Text style={styles.followNote}>Selected: {selectedFollowup}</Text>
          ) : null}
        </View>
      )}

      {tab === 'nutrition' && (
        <View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.nutTabs}>
            {(Object.keys(ADAIR_NUTRITION) as NutritionSectionKey[]).map((key) => {
              const on = nutritionSection === key;
              const sec = ADAIR_NUTRITION[key];
              return (
                <Pressable key={key} style={[styles.nutTab, on && styles.nutTabOn]} onPress={() => setNutritionSection(key)}>
                  <Text style={[styles.nutTabText, on && styles.nutTabTextOn]} numberOfLines={1}>
                    {sec.label.split(' ').slice(0, 3).join(' ')}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>
          {(() => {
            const section = ADAIR_NUTRITION[nutritionSection];
            return (
              <View style={styles.card}>
                <Text style={styles.nutTitle}>{section.label}</Text>
                <Text style={styles.nutDesc}>{section.desc}</Text>
                {section.items.map((item) => {
                  const itemKey = `${nutritionSection}:${item.name}`;
                  const checked = selectedNutrition[itemKey];
                  return (
                    <Pressable key={item.name} style={styles.nutItem} onPress={() => toggleNut(itemKey)}>
                      <View style={[styles.miniCb, checked && styles.miniCbNut]}>
                        {checked ? <Text style={styles.miniCbMark}>✓</Text> : null}
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.nutItemTitle}>
                          {item.icon} {item.name}
                        </Text>
                        <Text style={styles.nutItemDetail}>{item.detail}</Text>
                      </View>
                    </Pressable>
                  );
                })}
                <Text style={styles.nutFooter}>{activeNutritionCount} items selected</Text>
              </View>
            );
          })()}
        </View>
      )}

      {tab === 'messages' && (
        <View style={styles.card}>
          {messages.map((m) => (
            <View
              key={m.id}
              style={[styles.msg, m.from === 'patient' ? styles.msgPatient : styles.msgProv]}
            >
              <Text style={styles.msgMeta}>
                {m.sender} · {m.time}
              </Text>
              <Text style={styles.msgBody}>{m.text}</Text>
            </View>
          ))}
          <TextInput
            style={[styles.input, { marginTop: 12 }]}
            placeholder="Reply as provider…"
            placeholderTextColor="rgba(249,237,232,0.35)"
            value={newMsg}
            onChangeText={setNewMsg}
          />
          <Pressable style={styles.sendBtn} onPress={sendMsg}>
            <Text style={styles.sendBtnText}>Send</Text>
          </Pressable>
        </View>
      )}

      {tab === 'care-plan' && (
        <View style={styles.card}>
          <Pressable style={styles.genBtn} onPress={generatePlans}>
            <Text style={styles.genBtnText}>Generate care plans from tabs</Text>
          </Pressable>
          <Text style={styles.planLabel}>Provider copy</Text>
          <Text style={styles.planBox}>{providerCarePlan || 'Tap generate after filling Rx, supplements, labs, follow-up.'}</Text>
          <Text style={styles.planLabel}>Patient copy</Text>
          <Text style={styles.planBox}>{patientCarePlan || '—'}</Text>
        </View>
      )}

      <Pressable style={styles.back} onPress={onBackToQueue}>
        <Text style={styles.backText}>← Patient queue</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { paddingBottom: spacing.xl * 2 },
  header: {
    borderWidth: 1,
    borderColor: gold,
    borderRadius: 14,
    padding: 16,
    marginBottom: 12,
    backgroundColor: palette.surface,
  },
  h1: { fontFamily: fonts.display, fontSize: 24, color: palette.cream },
  sub: { color: 'rgba(249,237,232,0.55)', fontSize: 14, marginTop: 4, fontFamily: fonts.body },
  sysRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 10 },
  sysChip: {
    borderWidth: 1,
    borderColor: 'rgba(201,169,110,0.3)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 10,
    fontSize: 11,
    color: gold,
  },
  tabBar: { gap: 6, paddingVertical: 8, marginBottom: 12 },
  tab: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    backgroundColor: 'rgba(255,255,255,0.02)',
    borderWidth: 1,
    borderColor: 'rgba(201,169,110,0.15)',
  },
  tabOn: { backgroundColor: gold },
  tabText: { fontSize: 11, color: 'rgba(249,237,232,0.55)', fontWeight: '500', fontFamily: fonts.body },
  tabTextOn: { color: palette.background, fontWeight: '700' },
  card: {
    borderWidth: 1,
    borderColor: 'rgba(201,169,110,0.25)',
    borderRadius: 14,
    padding: 16,
    marginBottom: 14,
    backgroundColor: 'rgba(3,7,18,0.6)',
  },
  cardHead: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 },
  cardTitle: { color: gold, fontSize: 14, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.5, fontFamily: fonts.bodySemi },
  cardMeta: { color: 'rgba(249,237,232,0.45)', fontSize: 12 },
  checkRow: { flexDirection: 'row', gap: 10, paddingVertical: 10, alignItems: 'flex-start' },
  checkBox: {
    width: 20,
    height: 20,
    borderRadius: 4,
    borderWidth: 2,
    borderColor: 'rgba(201,169,110,0.4)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkBoxOn: { backgroundColor: '#4CAF82', borderColor: '#4CAF82' },
  checkMark: { color: palette.background, fontSize: 11, fontWeight: '800' },
  checkLabel: { flex: 1, color: palette.cream, fontSize: 13, lineHeight: 20, fontFamily: fonts.body },
  checkDone: { color: 'rgba(249,237,232,0.45)', textDecorationLine: 'line-through' },
  field: { marginBottom: 12 },
  label: { color: 'rgba(249,237,232,0.55)', fontSize: 11, fontWeight: '600', marginBottom: 6, textTransform: 'uppercase' },
  input: {
    borderWidth: 1,
    borderColor: 'rgba(201,169,110,0.35)',
    borderRadius: 8,
    padding: 10,
    color: palette.cream,
    fontFamily: fonts.body,
    fontSize: 14,
    backgroundColor: 'rgba(255,255,255,0.05)',
  },
  textarea: { minHeight: 100, textAlignVertical: 'top' },
  suppRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 8, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: 'rgba(255,255,255,0.06)' },
  suppName: { flex: 1, color: 'rgba(249,237,232,0.85)', fontSize: 13, fontFamily: fonts.body },
  miniCb: {
    width: 18,
    height: 18,
    borderRadius: 4,
    borderWidth: 2,
    borderColor: 'rgba(201,169,110,0.35)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  miniCbOn: { backgroundColor: gold, borderColor: gold },
  miniCbLab: { backgroundColor: '#A0C4FF', borderColor: '#A0C4FF' },
  miniCbNut: { backgroundColor: '#98C9A3', borderColor: '#98C9A3' },
  miniCbMark: { color: palette.background, fontSize: 9, fontWeight: '800' },
  labActions: { flexDirection: 'row', gap: 10, alignItems: 'center' },
  linkBtn: { padding: 4 },
  linkBtnText: { color: gold, fontSize: 12, fontWeight: '600' },
  mutedLink: { color: 'rgba(249,237,232,0.4)', fontSize: 12 },
  labRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 8 },
  labName: { flex: 1, color: 'rgba(249,237,232,0.8)', fontSize: 13 },
  followGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  followChip: {
    paddingVertical: 12,
    paddingHorizontal: 10,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: 'rgba(201,169,110,0.25)',
    minWidth: '28%',
    alignItems: 'center',
  },
  followChipOn: { borderColor: gold, backgroundColor: gold },
  followText: { color: gold, fontSize: 13 },
  followTextOn: { fontWeight: '700', color: palette.background },
  followCheck: { fontSize: 10, color: palette.background, marginTop: 2, fontWeight: '500' },
  followNote: { marginTop: 12, color: gold, fontSize: 13 },
  nutTabs: { gap: 8, marginBottom: 10 },
  nutTab: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(152,201,163,0.25)',
  },
  nutTabOn: { backgroundColor: 'rgba(152,201,163,0.12)', borderColor: '#98C9A3' },
  nutTabText: { color: 'rgba(249,237,232,0.45)', fontSize: 11, fontWeight: '600' },
  nutTabTextOn: { color: '#98C9A3' },
  nutTitle: { color: '#98C9A3', fontSize: 16, fontWeight: '700', marginBottom: 6, fontFamily: fonts.displaySemi },
  nutDesc: { color: 'rgba(249,237,232,0.45)', fontSize: 12, marginBottom: 14, lineHeight: 18 },
  nutItem: { flexDirection: 'row', gap: 10, paddingVertical: 10, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: 'rgba(255,255,255,0.06)' },
  nutItemTitle: { color: palette.cream, fontWeight: '600', fontSize: 14, marginBottom: 4 },
  nutItemDetail: { color: 'rgba(249,237,232,0.5)', fontSize: 12, lineHeight: 18 },
  nutFooter: { marginTop: 12, color: 'rgba(249,237,232,0.45)', fontSize: 12 },
  msg: { padding: 12, borderRadius: 10, marginBottom: 8, borderWidth: 1 },
  msgProv: { borderColor: 'rgba(201,169,110,0.3)', backgroundColor: 'rgba(201,169,110,0.06)' },
  msgPatient: { borderColor: 'rgba(255,255,255,0.08)', marginLeft: 16, backgroundColor: 'rgba(255,255,255,0.03)' },
  msgMeta: { color: gold, fontSize: 11, marginBottom: 4, fontFamily: fonts.bodySemi },
  msgBody: { color: palette.cream, fontSize: 14, lineHeight: 20 },
  sendBtn: { backgroundColor: gold, padding: 12, borderRadius: 8, alignItems: 'center', marginTop: 8 },
  sendBtnText: { color: palette.background, fontWeight: '700', fontFamily: fonts.bodySemi },
  genBtn: { backgroundColor: gold, padding: 14, borderRadius: 10, alignItems: 'center', marginBottom: 16 },
  genBtnText: { color: palette.background, fontWeight: '700', fontFamily: fonts.bodySemi },
  planLabel: { color: 'rgba(249,237,232,0.45)', fontSize: 11, marginBottom: 6, textTransform: 'uppercase' },
  planBox: {
    color: palette.creamMuted,
    fontSize: 13,
    lineHeight: 20,
    marginBottom: 16,
    fontFamily: fonts.body,
  },
  back: { marginTop: 8, marginBottom: 24, alignItems: 'center' },
  backText: { color: 'rgba(249,237,232,0.5)', fontSize: 15 },
});
