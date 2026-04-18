import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useMemo, useState } from 'react';
import { ActivityIndicator, Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MeshBackground } from '../components/MeshBackground';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../lib/apiClient';
import type { RootStackParamList } from '../navigation/types';
import { fonts } from '../theme/typography';
import { palette, spacing } from '../theme/tokens';

type Props = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'Booking'>;
};

const VISIT_TYPES = ['New patient consult', 'Follow-up', 'Lab review', 'Urgent symptom check-in'] as const;

const TIME_PREFS = [
  { id: 'morning', label: 'Morning', sub: '8–11 AM' },
  { id: 'midday', label: 'Midday', sub: '11–2 PM' },
  { id: 'afternoon', label: 'Afternoon', sub: '2–5 PM' },
] as const;

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'] as const;

/** Demo openings — selectable like scheduling tiles (not free-text). */
const SAMPLE_SLOTS = [
  { id: 's1', label: 'Wed · 9:30 AM' },
  { id: 's2', label: 'Wed · 2:00 PM' },
  { id: 's3', label: 'Thu · 10:15 AM' },
  { id: 's4', label: 'Thu · 4:00 PM' },
  { id: 's5', label: 'Fri · 8:45 AM' },
  { id: 's6', label: 'Fri · 1:30 PM' },
] as const;

const ABBR_TO_DOW: Record<string, number> = {
  Mon: 1,
  Tue: 2,
  Wed: 3,
  Thu: 4,
  Fri: 5,
};

function nextOccurrenceOfWeekday(targetDow: number, hour24: number, minute: number): Date {
  const d = new Date();
  d.setSeconds(0, 0);
  const today = d.getDay();
  let add = (targetDow - today + 7) % 7;
  if (add === 0) add = 7;
  d.setDate(d.getDate() + add);
  d.setHours(hour24, minute, 0, 0);
  return d;
}

/** Maps a demo slot label like `Wed · 9:30 AM` to the next matching weekday/time (ISO). */
function slotLabelToRequestedFor(label: string): string {
  const m = label.match(/^(Mon|Tue|Wed|Thu|Fri)\s*\u00B7\s*(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
  if (!m) {
    const d = new Date();
    d.setDate(d.getDate() + 14);
    d.setHours(10, 0, 0, 0);
    return d.toISOString();
  }
  const abbr = `${m[1].charAt(0).toUpperCase()}${m[1].slice(1).toLowerCase()}`;
  const targetDow = ABBR_TO_DOW[abbr] ?? 3;
  let hh = Number.parseInt(m[2], 10);
  const mm = Number.parseInt(m[3], 10);
  const ap = m[4].toUpperCase();
  if (ap === 'PM' && hh !== 12) hh += 12;
  if (ap === 'AM' && hh === 12) hh = 0;
  return nextOccurrenceOfWeekday(targetDow, hh, mm).toISOString();
}

function buildBookingNotes(params: {
  visitType: string | null;
  timePref: string | null;
  selectedDays: string;
  selectedSlot: string;
}): string {
  const lines = [
    `Visit type: ${params.visitType ?? '—'}`,
    `Time of day preference: ${params.timePref ?? '—'}`,
    `Preferred days: ${params.selectedDays}`,
    `Selected opening: ${params.selectedSlot}`,
  ];
  const text = lines.join('\n');
  return text.length > 1000 ? `${text.slice(0, 997)}...` : text;
}

export function BookingScreen({ navigation }: Props) {
  const { isAuthenticated } = useAuth();
  const [step, setStep] = useState(0);
  const [visitType, setVisitType] = useState<(typeof VISIT_TYPES)[number] | null>(null);
  const [timePref, setTimePref] = useState<string | null>(null);
  const [days, setDays] = useState<Record<string, boolean>>({});
  const [slotId, setSlotId] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const selectedDays = useMemo(
    () => WEEKDAYS.filter((d) => days[d]).join(', ') || '—',
    [days],
  );
  const selectedSlot = SAMPLE_SLOTS.find((s) => s.id === slotId)?.label ?? '—';

  const toggleDay = (d: (typeof WEEKDAYS)[number]) => {
    setDays((prev) => ({ ...prev, [d]: !prev[d] }));
  };

  return (
    <View style={styles.root}>
      <MeshBackground />
      <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          <Text style={styles.title}>Schedule care</Text>
          <Text style={styles.body}>
            Choose visit type, timing preferences, and a sample opening. When you are signed in, confirming sends a
            visit request to the clinic backend; the care team still confirms by phone or portal.
          </Text>

          {step === 0 && (
            <View style={styles.card}>
              <Text style={styles.stepLabel}>Step 1 — Visit type</Text>
              {VISIT_TYPES.map((v) => (
                <Pressable
                  key={v}
                  style={[styles.choice, visitType === v && styles.choiceOn]}
                  onPress={() => setVisitType(v)}
                >
                  <Text style={[styles.choiceText, visitType === v && styles.choiceTextOn]}>{v}</Text>
                </Pressable>
              ))}
            </View>
          )}

          {step === 1 && (
            <View style={styles.card}>
              <Text style={styles.stepLabel}>Step 2 — Timing preferences</Text>
              <Text style={styles.fieldLabel}>Time of day</Text>
              <View style={styles.chipRow}>
                {TIME_PREFS.map((t) => {
                  const on = timePref === t.id;
                  return (
                    <Pressable
                      key={t.id}
                      style={[styles.timeChip, on && styles.timeChipOn]}
                      onPress={() => setTimePref(on ? null : t.id)}
                    >
                      <Text style={[styles.timeChipTitle, on && styles.timeChipTitleOn]}>{t.label}</Text>
                      <Text style={[styles.timeChipSub, on && styles.timeChipSubOn]}>{t.sub}</Text>
                    </Pressable>
                  );
                })}
              </View>

              <Text style={styles.fieldLabel}>Preferred days (tap all that apply)</Text>
              <View style={styles.chipRow}>
                {WEEKDAYS.map((d) => {
                  const on = !!days[d];
                  return (
                    <Pressable key={d} style={[styles.dayChip, on && styles.dayChipOn]} onPress={() => toggleDay(d)}>
                      <Text style={[styles.dayChipText, on && styles.dayChipTextOn]}>{d}</Text>
                    </Pressable>
                  );
                })}
              </View>

              <Text style={styles.fieldLabel}>Example openings (demo)</Text>
              <View style={styles.slotGrid}>
                {SAMPLE_SLOTS.map((s) => {
                  const on = slotId === s.id;
                  return (
                    <Pressable
                      key={s.id}
                      style={[styles.slotBox, on && styles.slotBoxOn]}
                      onPress={() => setSlotId(on ? null : s.id)}
                    >
                      <Text style={[styles.slotText, on && styles.slotTextOn]}>{s.label}</Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>
          )}

          {step === 2 && (
            <View style={styles.card}>
              <Text style={styles.stepLabel}>Step 3 — Review</Text>
              <Text style={styles.reviewLine}>
                <Text style={styles.reviewKey}>Visit: </Text>
                {visitType ?? '—'}
              </Text>
              <Text style={styles.reviewLine}>
                <Text style={styles.reviewKey}>Time of day: </Text>
                {timePref
                  ? TIME_PREFS.find((t) => t.id === timePref)?.label ?? '—'
                  : '—'}
              </Text>
              <Text style={styles.reviewLine}>
                <Text style={styles.reviewKey}>Days: </Text>
                {selectedDays}
              </Text>
              <Text style={styles.reviewLine}>
                <Text style={styles.reviewKey}>Selected slot: </Text>
                {selectedSlot}
              </Text>
              <Text style={styles.confirmHint}>
                Final times are confirmed by the clinic (602-567-7856 or adairclinic.com). Tap submit request to send
                your preferences{isAuthenticated ? '' : ' (sign in first)'}.
              </Text>
            </View>
          )}

          <View style={styles.navRow}>
            {step > 0 && (
              <Pressable style={[styles.navBtn, styles.navGhost]} onPress={() => setStep((s) => Math.max(0, s - 1))}>
                <Text style={styles.navGhostText}>Back</Text>
              </Pressable>
            )}
            {step < 2 && (
              <Pressable
                style={[
                  styles.navBtn,
                  styles.navPrimary,
                  step === 0 && !visitType && styles.navDisabled,
                  step === 1 && (!timePref || !slotId) && styles.navDisabled,
                ]}
                onPress={() => {
                  if (step === 0 && !visitType) return;
                  if (step === 1 && (!timePref || !slotId)) return;
                  setStep((s) => s + 1);
                }}
                disabled={step === 0 ? !visitType : !timePref || !slotId}
              >
                <Text style={styles.navPrimaryText}>Continue</Text>
              </Pressable>
            )}
            {step === 2 && (
              <Pressable
                style={[styles.navBtn, styles.navPrimary, submitting && styles.navDisabled]}
                disabled={submitting}
                onPress={() => {
                  if (!isAuthenticated) {
                    Alert.alert('Sign in required', 'Sign in to send a visit request to the clinic.', [
                      { text: 'Cancel', style: 'cancel' },
                      { text: 'Sign in', onPress: () => navigation.navigate('AccountAuth', {}) },
                    ]);
                    return;
                  }
                  const slotLabel = SAMPLE_SLOTS.find((s) => s.id === slotId)?.label ?? SAMPLE_SLOTS[0].label;
                  const requestedFor = slotLabelToRequestedFor(slotLabel);
                  const notes = buildBookingNotes({
                    visitType,
                    timePref,
                    selectedDays,
                    selectedSlot: slotLabel,
                  });
                  setSubmitting(true);
                  void apiRequest<{ id: string }>('/api/bookings', {
                    method: 'POST',
                    auth: true,
                    body: { requestedFor, notes },
                  })
                    .then(() => {
                      Alert.alert('Request sent', 'The clinic will follow up to confirm your visit.');
                      navigation.navigate('Home');
                    })
                    .catch((err: unknown) => {
                      const message = err instanceof Error ? err.message : 'Request failed';
                      Alert.alert('Could not submit', message);
                    })
                    .finally(() => setSubmitting(false));
                }}
              >
                {submitting ? (
                  <ActivityIndicator color={palette.background} />
                ) : (
                  <Text style={styles.navPrimaryText}>Submit request</Text>
                )}
              </Pressable>
            )}
          </View>

          <Pressable style={styles.link} onPress={() => navigation.goBack()}>
            <Text style={styles.linkText}>Cancel</Text>
          </Pressable>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: palette.background },
  safe: { flex: 1 },
  scroll: { padding: spacing.md, paddingBottom: spacing.xl * 2, maxWidth: 520, width: '100%', alignSelf: 'center' },
  title: { fontFamily: fonts.display, fontSize: 28, color: palette.cream, marginBottom: spacing.sm },
  body: {
    fontFamily: fonts.body,
    fontSize: 14,
    lineHeight: 21,
    color: palette.creamMuted,
    marginBottom: spacing.lg,
  },
  card: {
    borderWidth: 1,
    borderColor: palette.borderGold,
    borderRadius: 14,
    padding: spacing.lg,
    backgroundColor: palette.surface,
    marginBottom: spacing.lg,
  },
  stepLabel: {
    fontFamily: fonts.bodySemi,
    fontSize: 13,
    color: palette.gold,
    marginBottom: spacing.md,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  choice: {
    padding: spacing.md,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(201,169,110,0.35)',
    marginBottom: spacing.sm,
  },
  choiceOn: { borderColor: palette.gold, backgroundColor: 'rgba(201,169,110,0.15)' },
  choiceText: { fontFamily: fonts.body, fontSize: 15, color: palette.creamMuted },
  choiceTextOn: { color: palette.cream, fontFamily: fonts.bodySemi },
  fieldLabel: {
    fontFamily: fonts.bodySemi,
    fontSize: 12,
    color: 'rgba(249,237,232,0.5)',
    marginBottom: 8,
    marginTop: 4,
  },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: spacing.sm },
  timeChip: {
    minWidth: '30%',
    flexGrow: 1,
    paddingVertical: 10,
    paddingHorizontal: 8,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(201,169,110,0.35)',
    alignItems: 'center',
  },
  timeChipOn: { borderColor: palette.gold, backgroundColor: 'rgba(201,169,110,0.12)' },
  timeChipTitle: { fontFamily: fonts.bodySemi, fontSize: 14, color: palette.cream },
  timeChipTitleOn: { color: palette.gold },
  timeChipSub: { fontFamily: fonts.body, fontSize: 11, color: 'rgba(249,237,232,0.45)', marginTop: 2 },
  timeChipSubOn: { color: 'rgba(249,237,232,0.65)' },
  dayChip: {
    width: 44,
    height: 40,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(201,169,110,0.35)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayChipOn: { backgroundColor: palette.gold, borderColor: palette.gold },
  dayChipText: { fontFamily: fonts.bodySemi, fontSize: 13, color: palette.creamMuted },
  dayChipTextOn: { color: palette.background },
  slotGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  slotBox: {
    width: '48%',
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(201,169,110,0.35)',
    alignItems: 'center',
  },
  slotBoxOn: { borderColor: palette.gold, backgroundColor: 'rgba(201,169,110,0.12)' },
  slotText: { fontFamily: fonts.bodySemi, fontSize: 13, color: palette.cream, textAlign: 'center' },
  slotTextOn: { color: palette.gold },
  reviewLine: { fontFamily: fonts.body, fontSize: 14, color: palette.cream, marginBottom: spacing.sm, flexWrap: 'wrap' },
  reviewKey: { color: palette.gold, fontFamily: fonts.bodySemi },
  confirmHint: {
    fontFamily: fonts.body,
    fontSize: 13,
    lineHeight: 20,
    color: 'rgba(249,237,232,0.55)',
    marginTop: spacing.md,
  },
  navRow: { flexDirection: 'row', gap: spacing.md, marginTop: spacing.sm },
  navBtn: { flex: 1, paddingVertical: spacing.md, borderRadius: 10, alignItems: 'center' },
  navPrimary: { backgroundColor: palette.gold },
  navPrimaryText: { fontFamily: fonts.bodySemi, fontSize: 16, color: palette.background },
  navGhost: { backgroundColor: 'rgba(201,169,110,0.2)' },
  navGhostText: { fontFamily: fonts.bodySemi, fontSize: 16, color: palette.gold },
  navDisabled: { opacity: 0.45 },
  link: { marginTop: spacing.lg, alignItems: 'center' },
  linkText: { fontFamily: fonts.body, fontSize: 15, color: palette.creamMuted },
});
