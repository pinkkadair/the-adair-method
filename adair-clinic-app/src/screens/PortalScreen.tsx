import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import * as Linking from 'expo-linking';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { LineChart } from 'react-native-gifted-charts';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MeshBackground } from '../components/MeshBackground';
import { useAuth } from '../context/AuthContext';
import { useAppState } from '../context/AppStateContext';
import { apiRequest } from '../lib/apiClient';
import { CHECK_IN_QUESTIONS } from '../data/generated/CHECK_IN_QUESTIONS';
import { labData } from '../data/generated/labData';
import { MOCK_MESSAGES } from '../data/generated/MOCK_MESSAGES';
import { SUPPLEMENT_DATA } from '../data/generated/SUPPLEMENT_DATA';
import type { RootStackParamList } from '../navigation/types';
import { fonts } from '../theme/typography';
import { palette, spacing } from '../theme/tokens';

type Props = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'Portal'>;
};

type BookingRow = {
  id: string;
  requestedFor: string;
  notes: string | null;
  status: string;
  createdAt: string;
};

const TABS = [
  { id: 'dashboard', label: 'Home' },
  { id: 'checkin', label: 'Check-in' },
  { id: 'messages', label: 'Messages' },
  { id: 'labs', label: 'Labs' },
  { id: 'supplements', label: 'Care plan' },
] as const;

export function PortalScreen({ navigation }: Props) {
  const { width } = useWindowDimensions();
  const chartW = Math.min(width - spacing.md * 2, 360);
  const { isHydrating, isAuthenticated, userRole, logout } = useAuth();
  const canAccessPortal = isAuthenticated && userRole === 'PATIENT';
  const { activePortalTab, setActivePortalTab, patientName, accountForm, scores } = useAppState();
  const [checkIn, setCheckIn] = useState<Record<string, number>>({});
  const [expandedSupp, setExpandedSupp] = useState<number | null>(0);
  const [bookings, setBookings] = useState<BookingRow[]>([]);
  const [bookingsLoading, setBookingsLoading] = useState(false);

  useEffect(() => {
    if (!canAccessPortal || activePortalTab !== 'dashboard') return;
    let cancelled = false;
    setBookingsLoading(true);
    void apiRequest<BookingRow[]>('/api/bookings/mine', { auth: true })
      .then((rows) => {
        if (!cancelled) setBookings(rows);
      })
      .catch(() => {
        if (!cancelled) setBookings([]);
      })
      .finally(() => {
        if (!cancelled) setBookingsLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [activePortalTab, canAccessPortal]);

  const greeting = patientName || accountForm.name || 'there';

  const lineData = labData.map((d) => ({
    value: d.estradiol,
    label: d.month,
    dataPointText: `${d.estradiol}`,
  }));

  return (
    <View style={styles.root}>
      <MeshBackground />
      <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
        <View style={styles.headerBlock}>
          <Text style={styles.title}>My care portal</Text>
          <Text style={styles.subtitle}>
            Messaging, labs, check-ins, and your protocol — switch sections with the row below.
          </Text>
        </View>

        {isHydrating ? (
          <View style={styles.gateCenter}>
            <ActivityIndicator color={palette.gold} size="large" />
          </View>
        ) : !canAccessPortal ? (
          <ScrollView contentContainerStyle={styles.gateScroll} keyboardShouldPersistTaps="handled">
            {isAuthenticated && userRole !== 'PATIENT' ? (
              <>
                <Text style={styles.gateTitle}>Patient accounts only</Text>
                <Text style={styles.gateBody}>
                  This portal is for people in care as patients. Clinical staff should use Provider access instead.
                </Text>
                <Pressable style={styles.primaryBtn} onPress={() => navigation.navigate('Provider')}>
                  <Text style={styles.primaryBtnText}>Open provider tools</Text>
                </Pressable>
                <Pressable style={styles.outlineBtn} onPress={() => void logout()}>
                  <Text style={styles.outlineBtnText}>Sign out</Text>
                </Pressable>
              </>
            ) : (
              <>
                <Text style={styles.gateTitle}>Sign in required</Text>
                <Text style={styles.gateBody}>
                  Your care dashboard, messages, labs, and protocol are available after you sign in with your patient
                  account.
                </Text>
                <Pressable style={styles.primaryBtn} onPress={() => navigation.navigate('AccountAuth', { returnTo: 'Portal' })}>
                  <Text style={styles.primaryBtnText}>Sign in to portal</Text>
                </Pressable>
                <Text style={styles.gateHint}>New to the app? On the next screen, choose “Create account” to register as a patient.</Text>
              </>
            )}
            <Pressable style={styles.back} onPress={() => navigation.navigate('Home')}>
              <Text style={styles.backText}>← Back to landing</Text>
            </Pressable>
          </ScrollView>
        ) : (
          <>
        <View style={styles.tabBar}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.tabRow}
            style={styles.tabScroller}
          >
            {TABS.map((t) => {
              const on = activePortalTab === t.id;
              return (
                <Pressable
                  key={t.id}
                  style={[styles.tab, on && styles.tabOn]}
                  onPress={() => setActivePortalTab(t.id)}
                >
                  <Text style={[styles.tabText, on && styles.tabTextOn]} numberOfLines={1}>
                    {t.label}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>
        </View>

        <ScrollView
          contentContainerStyle={styles.scroll}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {activePortalTab === 'dashboard' && (
            <View style={styles.panel}>
              <Text style={styles.panelTitle}>Welcome back, {greeting}</Text>
              <Text style={styles.panelBody}>
                Your latest imbalance index from in-app assessments is{' '}
                <Text style={styles.emph}>{scores.imbalanceScore}</Text>.
              </Text>
              <Text style={styles.panelLabel}>Top systems this week</Text>
              <View style={styles.sysRow}>
                {(scores.affectedSystems.length ? scores.affectedSystems.slice(0, 6) : ['—']).map((s) => (
                  <View key={s} style={styles.sysChip}>
                    <Text style={styles.sysChipText}>{s}</Text>
                  </View>
                ))}
              </View>
              <Pressable style={styles.primaryBtn} onPress={() => navigation.navigate('Visualization')}>
                <Text style={styles.primaryBtnText}>Open body map</Text>
              </Pressable>
              <Pressable style={styles.outlineBtn} onPress={() => navigation.navigate('Booking')}>
                <Text style={styles.outlineBtnText}>Request a visit</Text>
              </Pressable>
              <View style={styles.bookingSection}>
                <Text style={styles.panelLabel}>Your visit requests</Text>
                {bookingsLoading ? (
                  <ActivityIndicator color={palette.gold} style={{ marginVertical: 12 }} />
                ) : bookings.length === 0 ? (
                  <Text style={styles.panelBody}>No submitted requests yet. Use “Request a visit” to send one.</Text>
                ) : (
                  bookings.map((b) => (
                    <View key={b.id} style={styles.bookingCard}>
                      <Text style={styles.bookingStatus}>{b.status}</Text>
                      <Text style={styles.bookingWhen}>
                        {new Date(b.requestedFor).toLocaleString(undefined, {
                          weekday: 'short',
                          month: 'short',
                          day: 'numeric',
                          hour: 'numeric',
                          minute: '2-digit',
                        })}
                      </Text>
                      {b.notes ? <Text style={styles.bookingNotes}>{b.notes}</Text> : null}
                    </View>
                  ))
                )}
              </View>
              <Pressable style={styles.link} onPress={() => Linking.openURL('https://www.adairclinic.com')}>
                <Text style={styles.linkText}>adairclinic.com</Text>
              </Pressable>
            </View>
          )}

          {activePortalTab === 'checkin' && (
            <View style={styles.panel}>
              <Text style={styles.panelTitle}>Weekly check-in</Text>
              {CHECK_IN_QUESTIONS.map((q) => (
                <View key={q.id} style={styles.checkBlock}>
                  <Text style={styles.checkIcon}>{q.icon}</Text>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.checkLabel}>{q.label}</Text>
                    <Text style={styles.checkDesc}>{q.desc}</Text>
                    <Text style={styles.checkScale}>{q.scale}</Text>
                    <View style={styles.scaleRow}>
                      {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => {
                        const sel = checkIn[q.id] === n;
                        return (
                          <Pressable key={n} style={[styles.scaleChip, sel && styles.scaleChipOn]} onPress={() => setCheckIn((c) => ({ ...c, [q.id]: n }))}>
                            <Text style={[styles.scaleChipText, sel && styles.scaleChipTextOn]}>{n}</Text>
                          </Pressable>
                        );
                      })}
                    </View>
                  </View>
                </View>
              ))}
            </View>
          )}

          {activePortalTab === 'messages' && (
            <View style={styles.panel}>
              {MOCK_MESSAGES.map((m) => (
                <View
                  key={m.id}
                  style={[
                    styles.msg,
                    m.from === 'patient' ? styles.msgPatient : styles.msgProvider,
                  ]}
                >
                  <Text style={styles.msgMeta}>
                    {m.sender} · {m.time}
                  </Text>
                  <Text style={styles.msgText}>{m.text}</Text>
                </View>
              ))}
            </View>
          )}

          {activePortalTab === 'labs' && (
            <View style={styles.panel}>
              <Text style={styles.panelTitle}>Hormone trends (demo)</Text>
              <Text style={styles.panelBody}>Estradiol pg/mL — last six draws</Text>
              <View style={styles.chartBox}>
                <LineChart
                  data={lineData}
                  width={chartW}
                  height={200}
                  spacing={42}
                  initialSpacing={12}
                  color={palette.gold}
                  thickness={2}
                  hideDataPoints={false}
                  textColor1="rgba(249,237,232,0.55)"
                  xAxisColor="rgba(201,169,110,0.25)"
                  yAxisColor="rgba(201,169,110,0.25)"
                  yAxisTextStyle={{ color: 'rgba(249,237,232,0.45)', fontSize: 10 }}
                  xAxisLabelTextStyle={{ color: 'rgba(249,237,232,0.45)', fontSize: 10 }}
                  rulesColor="rgba(201,169,110,0.12)"
                  yAxisThickness={1}
                  xAxisThickness={1}
                />
              </View>
              {labData.slice(-1).map((row) => (
                <View key={row.month} style={styles.labRow}>
                  <Text style={styles.labKey}>Last month ({row.month})</Text>
                  <Text style={styles.labVal}>
                    E2 {row.estradiol} · P4 {row.progesterone} · Cortisol {row.cortisol} · TSH {row.tsh}
                  </Text>
                </View>
              ))}
            </View>
          )}

          {activePortalTab === 'supplements' && (
            <View style={styles.panel}>
              <Text style={styles.panelTitle}>Personalized protocol</Text>
              {SUPPLEMENT_DATA.map((s, idx) => {
                const open = expandedSupp === idx;
                return (
                  <Pressable key={s.name} style={styles.suppCard} onPress={() => setExpandedSupp(open ? null : idx)}>
                    <View style={[styles.suppAccent, { backgroundColor: s.color }]} />
                    <View style={{ flex: 1 }}>
                      <Text style={styles.suppName}>{s.name}</Text>
                      <Text style={styles.suppCat}>{s.category}</Text>
                      {open && (
                        <>
                          <Text style={styles.suppDose}>
                            {s.dose} · {s.timing}
                          </Text>
                          <Text style={styles.suppBody}>{s.description}</Text>
                          <Text style={styles.suppSection}>Benefits</Text>
                          {s.benefits.map((b) => (
                            <Text key={b} style={styles.suppBullet}>
                              • {b}
                            </Text>
                          ))}
                          <Text style={styles.suppSection}>Evidence</Text>
                          <Text style={styles.suppBody}>{s.evidence}</Text>
                          <Text style={styles.suppSection}>Caution</Text>
                          <Text style={styles.suppBody}>{s.caution}</Text>
                        </>
                      )}
                    </View>
                  </Pressable>
                );
              })}
            </View>
          )}

          <Pressable style={styles.back} onPress={() => navigation.navigate('Home')}>
            <Text style={styles.backText}>← Back to landing</Text>
          </Pressable>
        </ScrollView>
          </>
        )}
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: palette.background },
  safe: { flex: 1 },
  headerBlock: {
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.sm,
  },
  title: {
    fontFamily: fonts.display,
    fontSize: 26,
    color: palette.cream,
    marginBottom: spacing.xs,
    flexShrink: 1,
  },
  subtitle: {
    fontFamily: fonts.body,
    fontSize: 13,
    lineHeight: 19,
    color: palette.creamMuted,
    flexShrink: 1,
  },
  tabBar: {
    maxHeight: 44,
    marginBottom: spacing.sm,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: palette.borderGold,
  },
  tabScroller: { maxHeight: 44 },
  tabRow: {
    paddingHorizontal: spacing.md,
    alignItems: 'center',
    gap: 8,
    paddingVertical: 6,
    flexGrow: 0,
  },
  tab: {
    height: 34,
    paddingHorizontal: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(201,169,110,0.35)',
    marginRight: 8,
    justifyContent: 'center',
    alignItems: 'center',
    alignSelf: 'center',
  },
  tabOn: { borderColor: palette.gold, backgroundColor: 'rgba(201,169,110,0.15)' },
  tabText: { fontFamily: fonts.bodySemi, fontSize: 12, color: palette.creamMuted },
  tabTextOn: { color: palette.gold },
  scroll: { paddingHorizontal: spacing.md, paddingBottom: spacing.xl * 2 },
  panel: { marginBottom: spacing.lg },
  panelTitle: { fontFamily: fonts.displaySemi, fontSize: 20, color: palette.cream, marginBottom: spacing.sm },
  panelBody: { fontFamily: fonts.body, fontSize: 14, lineHeight: 21, color: palette.creamMuted, marginBottom: spacing.sm },
  panelLabel: {
    fontFamily: fonts.bodySemi,
    fontSize: 11,
    letterSpacing: 1,
    textTransform: 'uppercase',
    color: 'rgba(249,237,232,0.45)',
    marginBottom: 8,
  },
  sysRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: spacing.md },
  sysChip: {
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(201,169,110,0.35)',
    backgroundColor: 'rgba(201,169,110,0.08)',
  },
  sysChipText: { fontFamily: fonts.bodySemi, fontSize: 12, color: palette.gold, textTransform: 'capitalize' },
  emph: { color: palette.gold, fontFamily: fonts.bodySemi },
  primaryBtn: {
    backgroundColor: palette.gold,
    paddingVertical: spacing.md,
    borderRadius: 10,
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  primaryBtnText: { fontFamily: fonts.bodySemi, fontSize: 16, color: palette.background },
  outlineBtn: {
    paddingVertical: spacing.md,
    borderRadius: 10,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: palette.gold,
    marginBottom: spacing.sm,
  },
  outlineBtnText: { fontFamily: fonts.bodySemi, fontSize: 16, color: palette.gold },
  link: { alignItems: 'center', paddingVertical: spacing.sm },
  linkText: { fontFamily: fonts.body, fontSize: 14, color: 'rgba(201,169,110,0.65)' },
  checkBlock: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: spacing.lg,
    paddingBottom: spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: palette.borderGold,
  },
  checkIcon: { fontSize: 22 },
  checkLabel: { fontFamily: fonts.bodySemi, fontSize: 16, color: palette.cream, marginBottom: 4 },
  checkDesc: { fontFamily: fonts.body, fontSize: 14, color: palette.creamMuted, marginBottom: 4 },
  checkScale: { fontFamily: fonts.body, fontSize: 12, color: 'rgba(249,237,232,0.45)', marginBottom: 8 },
  scaleRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  scaleChip: {
    minWidth: 32,
    paddingVertical: 6,
    paddingHorizontal: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(201,169,110,0.35)',
    alignItems: 'center',
  },
  scaleChipOn: { backgroundColor: palette.gold, borderColor: palette.gold },
  scaleChipText: { fontFamily: fonts.bodySemi, fontSize: 12, color: palette.gold },
  scaleChipTextOn: { color: palette.background },
  msg: {
    padding: spacing.md,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: spacing.sm,
  },
  msgProvider: {
    alignSelf: 'stretch',
    borderColor: 'rgba(201,169,110,0.35)',
    backgroundColor: 'rgba(201,169,110,0.08)',
  },
  msgPatient: {
    alignSelf: 'stretch',
    marginLeft: spacing.lg,
    borderColor: 'rgba(255,255,255,0.12)',
    backgroundColor: 'rgba(255,255,255,0.04)',
  },
  msgMeta: { fontFamily: fonts.bodySemi, fontSize: 12, color: palette.gold, marginBottom: 6 },
  msgText: { fontFamily: fonts.body, fontSize: 15, lineHeight: 22, color: palette.cream },
  chartBox: { alignItems: 'center', marginVertical: spacing.md },
  labRow: { marginTop: spacing.sm },
  labKey: { fontFamily: fonts.bodySemi, fontSize: 13, color: palette.gold, marginBottom: 4 },
  labVal: { fontFamily: fonts.body, fontSize: 14, color: palette.creamMuted, lineHeight: 20 },
  suppCard: {
    flexDirection: 'row',
    borderWidth: 1,
    borderColor: palette.borderGold,
    borderRadius: 14,
    overflow: 'hidden',
    marginBottom: spacing.md,
    backgroundColor: palette.surface,
  },
  suppAccent: { width: 4 },
  suppName: { fontFamily: fonts.displaySemi, fontSize: 17, color: palette.cream, marginTop: spacing.md, paddingRight: spacing.md },
  suppCat: { fontFamily: fonts.body, fontSize: 13, color: palette.gold, marginBottom: spacing.sm, paddingRight: spacing.md },
  suppDose: { fontFamily: fonts.bodySemi, fontSize: 13, color: palette.creamMuted, marginBottom: spacing.sm, paddingRight: spacing.md },
  suppBody: { fontFamily: fonts.body, fontSize: 14, lineHeight: 21, color: palette.creamMuted, paddingRight: spacing.md, marginBottom: spacing.sm },
  suppSection: { fontFamily: fonts.bodySemi, fontSize: 12, letterSpacing: 1, textTransform: 'uppercase', color: 'rgba(249,237,232,0.45)', marginTop: spacing.sm, marginBottom: 4 },
  suppBullet: { fontFamily: fonts.body, fontSize: 13, color: palette.creamMuted, lineHeight: 20, paddingRight: spacing.md },
  back: { marginTop: spacing.lg, alignItems: 'center' },
  backText: { fontFamily: fonts.body, fontSize: 15, color: palette.creamMuted },
  gateCenter: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingVertical: spacing.xl * 2 },
  gateScroll: {
    paddingHorizontal: spacing.md,
    paddingTop: spacing.md,
    paddingBottom: spacing.xl * 2,
    maxWidth: 480,
    width: '100%',
    alignSelf: 'center',
  },
  gateTitle: {
    fontFamily: fonts.displaySemi,
    fontSize: 22,
    color: palette.cream,
    marginBottom: spacing.sm,
    textAlign: 'center',
  },
  gateBody: {
    fontFamily: fonts.body,
    fontSize: 15,
    lineHeight: 22,
    color: palette.creamMuted,
    marginBottom: spacing.lg,
    textAlign: 'center',
  },
  gateHint: {
    fontFamily: fonts.body,
    fontSize: 14,
    lineHeight: 20,
    color: 'rgba(249,237,232,0.45)',
    textAlign: 'center',
    marginBottom: spacing.md,
  },
  bookingSection: { marginTop: spacing.md },
  bookingCard: {
    borderWidth: 1,
    borderColor: 'rgba(201,169,110,0.3)',
    borderRadius: 10,
    padding: spacing.md,
    marginBottom: spacing.sm,
    backgroundColor: 'rgba(255,255,255,0.03)',
  },
  bookingStatus: { fontFamily: fonts.bodySemi, fontSize: 12, color: palette.gold, textTransform: 'uppercase', marginBottom: 4 },
  bookingWhen: { fontFamily: fonts.bodySemi, fontSize: 15, color: palette.cream, marginBottom: 4 },
  bookingNotes: { fontFamily: fonts.body, fontSize: 13, lineHeight: 19, color: palette.creamMuted },
});
