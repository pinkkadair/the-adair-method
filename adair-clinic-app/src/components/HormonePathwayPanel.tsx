import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import type { OrganKey } from '../data/organInfo';
import { ORGAN_INFO } from '../data/organInfo';
import { ORGAN_COLORS } from '../data/generated/organAtlas';
import { getPathwayEdges } from '../data/hormonePathways';
import { PathwayAtlasZoom } from './PathwayAtlasZoom';
import { fonts } from '../theme/typography';
import { palette } from '../theme/tokens';

type Props = {
  organ: OrganKey;
  onBack: () => void;
};

export function HormonePathwayPanel({ organ, onBack }: Props) {
  const edges = getPathwayEdges(organ);
  const [step, setStep] = useState(0);

  useEffect(() => {
    setStep(0);
  }, [organ]);

  useEffect(() => {
    if (edges.length <= 1) return undefined;
    const id = setInterval(() => setStep((s) => (s + 1) % edges.length), 2800);
    return () => clearInterval(id);
  }, [edges.length, organ]);

  const currentTarget = edges.length > 0 ? edges[step % edges.length]?.target ?? null : null;
  const edgeActive = edges.length > 0;

  const centerColor = ORGAN_COLORS[organ] ?? palette.gold;
  const info = ORGAN_INFO[organ];

  return (
    <View style={styles.root}>
      <View style={styles.topRow}>
        <Pressable onPress={onBack} hitSlop={12} style={styles.backBtn}>
          <Text style={styles.backText}>← Overview</Text>
        </Pressable>
        <Text style={styles.kicker}>Pathway animation</Text>
      </View>

      <Text style={styles.title}>{info.name}</Text>
      <Text style={[styles.hormoneLine, { color: centerColor }]}>{info.hormones}</Text>

      <PathwayAtlasZoom
        key={`${organ}-${step}-${currentTarget ?? 'solo'}`}
        sourceOrgan={organ}
        targetOrgan={currentTarget}
        edgeActive={edgeActive}
      />
      <Text style={styles.zoomHint}>
        Zoomed map of where signaling travels · the dashed line matches the highlighted card
      </Text>

      <ScrollView style={styles.edgeScroll} showsVerticalScrollIndicator={false}>
        {edges.length === 0 ? (
          <Text style={styles.edgeFallback}>
            This system connects broadly across the hormone network. Your clinician maps labs and symptoms to specific
            targets (often liver, gut, brain, and ovaries) on your plan.
          </Text>
        ) : (
          edges.map((e, i) => (
            <View
              key={`${e.target}-${i}`}
              style={[styles.edgeCard, step === i && { borderColor: `${ORGAN_COLORS[e.target] ?? palette.gold}88` }]}
            >
              <Text style={styles.edgeArrow}>
                {info.name.split('/')[0].trim()} → {ORGAN_INFO[e.target]?.name?.split('/')[0] ?? e.target}
              </Text>
              <Text style={styles.edgeSignal}>{e.signal}</Text>
            </View>
          ))
        )}
      </ScrollView>

      <Text style={styles.footerHint}>Cards cycle to show each downstream route on the figure</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { width: '100%' },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  backBtn: { paddingVertical: 4 },
  backText: { color: palette.gold, fontSize: 14, fontFamily: fonts.bodySemi },
  kicker: { fontSize: 10, letterSpacing: 1.2, color: 'rgba(249,237,232,0.4)', textTransform: 'uppercase' },
  title: { fontFamily: fonts.displaySemi, fontSize: 20, color: palette.cream, marginBottom: 4 },
  hormoneLine: { fontSize: 12, fontFamily: fonts.bodySemi, marginBottom: 12 },
  zoomHint: {
    fontSize: 11,
    lineHeight: 16,
    color: 'rgba(249,237,232,0.42)',
    fontFamily: fonts.body,
    marginTop: 8,
    marginBottom: 12,
    textAlign: 'center',
  },
  edgeScroll: { maxHeight: 220 },
  edgeCard: {
    borderWidth: 1,
    borderColor: 'rgba(201,169,110,0.25)',
    borderRadius: 10,
    padding: 10,
    marginBottom: 8,
    backgroundColor: 'rgba(255,255,255,0.03)',
  },
  edgeArrow: { color: palette.cream, fontFamily: fonts.bodySemi, fontSize: 13, marginBottom: 4 },
  edgeSignal: { color: palette.creamMuted, fontSize: 12, lineHeight: 18, fontFamily: fonts.body },
  edgeFallback: { color: palette.creamMuted, fontSize: 13, lineHeight: 20, fontFamily: fonts.body },
  footerHint: {
    marginTop: 8,
    fontSize: 10,
    color: 'rgba(249,237,232,0.35)',
    textAlign: 'center',
    lineHeight: 15,
  },
});
