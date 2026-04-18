import { useMemo } from 'react';
import { Dimensions, Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, {
  Circle,
  Defs,
  Ellipse,
  G,
  Line,
  LinearGradient,
  Path,
  RadialGradient,
  Rect,
  Stop,
  Text as SvgText,
} from 'react-native-svg';
import type { OrganKey } from '../data/organInfo';
import { ORGAN_INFO, ORGAN_SYMPTOMS } from '../data/organInfo';
import {
  ORGAN_COLORS,
  ORGAN_MAP,
  ORGAN_TO_SYSTEM,
  SYSTEM_TO_ORGANS,
  bodyLinksValid,
  bodyNodes,
  organData,
} from '../data/generated/organAtlas';
import { palette } from '../theme/tokens';

type Sev = 'none' | 'mild' | 'moderate' | 'critical';

type Props = {
  activeOrganSystem?: OrganKey | null;
  hoveredOrganSystem?: OrganKey | null;
  pulse?: number;
  getSev?: (organ: OrganKey | null) => Sev;
  onOrganClick?: (organ: OrganKey) => void;
  onOrganHover?: (organ: OrganKey | null) => void;
  showLabels?: boolean;
};

export function FemaleBodyAtlas({
  activeOrganSystem = null,
  hoveredOrganSystem = null,
  pulse = 0,
  getSev,
  onOrganClick,
  onOrganHover: _onOrganHover,
  showLabels = true,
}: Props) {
  const w = Math.min(Dimensions.get('window').width - 24, 460);
  const h = (1450 / 800) * w;

  const activeOrgIds = activeOrganSystem ? SYSTEM_TO_ORGANS[activeOrganSystem] ?? [] : [];
  const hoveredOrgIds = hoveredOrganSystem ? SYSTEM_TO_ORGANS[hoveredOrganSystem] ?? [] : [];

  const getOrganAlpha = (orgId: string) => {
    const sys = ORGAN_TO_SYSTEM[orgId] as OrganKey | undefined;
    const sev = sys && getSev ? getSev(sys) : 'none';
    const isActive = activeOrgIds.includes(orgId) || hoveredOrgIds.includes(orgId);
    if (sev === 'critical') return isActive ? 1.0 : 0.85;
    if (sev === 'moderate') return isActive ? 1.0 : 0.75;
    if (sev === 'mild') return isActive ? 0.95 : 0.6;
    return isActive ? 0.8 : 0.22;
  };

  const organBySystem = useMemo(() => {
    const m: Partial<Record<OrganKey, (typeof organData)[0]>> = {};
    organData.forEach((o) => {
      const sid = o.systemId as OrganKey;
      if (!m[sid]) m[sid] = o;
    });
    return m;
  }, []);

  return (
    <View style={styles.wrap}>
      <Svg width={w} height={h} viewBox="0 0 800 1450">
        <Defs>
          <RadialGradient id="bodyAura2" cx="50%" cy="32%" rx="65%" ry="65%">
            <Stop offset="0%" stopColor="rgba(150,190,255,0.18)" />
            <Stop offset="60%" stopColor="rgba(95,145,255,0.08)" />
            <Stop offset="100%" stopColor="rgba(0,0,0,0)" />
          </RadialGradient>
          <LinearGradient id="bodyShell2" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0%" stopColor="rgba(240,250,255,0.1)" />
            <Stop offset="50%" stopColor="rgba(160,210,255,0.06)" />
            <Stop offset="100%" stopColor="rgba(120,170,255,0.04)" />
          </LinearGradient>
        </Defs>
        <Rect width="800" height="1450" fill="#030712" />
        <Ellipse cx="400" cy="690" rx="285" ry="610" fill="url(#bodyAura2)" />
        <Path
          d="M400 62 C346 62 300 85 270 127 C241 167 232 219 243 273 C215 313 194 364 181 427 C168 492 165 561 171 636 C176 716 189 796 210 877 C230 953 258 1030 292 1109 C317 1167 328 1228 325 1290 C323 1327 322 1361 322 1394 L478 1394 C478 1361 477 1327 475 1290 C472 1228 483 1167 508 1109 C542 1030 570 953 590 877 C611 796 624 716 629 636 C635 561 632 492 619 427 C606 364 585 313 557 273 C568 219 559 167 530 127 C500 85 454 62 400 62 Z"
          fill="url(#bodyShell2)"
          stroke="rgba(170,210,255,0.34)"
          strokeWidth={2}
        />
        <G stroke="rgba(148,180,255,0.22)" strokeWidth={1.2}>
          {bodyLinksValid.map(([a, b], i) => {
            const p1 = bodyNodes[a];
            const p2 = bodyNodes[b];
            if (!p1 || !p2) return null;
            const [x1, y1] = p1;
            const [x2, y2] = p2;
            return <Line key={`${a}-${b}-${i}`} x1={x1} y1={y1} x2={x2} y2={y2} />;
          })}
        </G>
        <G>
          {bodyNodes.map(([x, y], i) => (
            <Circle
              key={i}
              cx={x}
              cy={y}
              r={i % 7 === 0 ? 4.5 : i % 5 === 0 ? 3.2 : 2.2}
              fill={i % 6 === 0 ? '#f3f8ff' : i % 4 === 0 ? '#85c6ff' : '#6fa9ff'}
              opacity={i % 8 === 0 ? 0.9 : 0.55}
            />
          ))}
        </G>
        <G stroke="rgba(255,255,255,0.18)" strokeWidth={2} fill="none" opacity={0.55}>
          <Path d="M273 918c20 17 40 30 61 39" />
          <Path d="M527 918c-20 17-40 30-61 39" />
          <Path d="M328 1161c-14 44-26 89-34 134" />
          <Path d="M472 1161c14 44 26 89 34 134" />
        </G>

        {organData.map((organ) => {
          const sys = ORGAN_TO_SYSTEM[organ.id] as OrganKey | undefined;
          const alpha = getOrganAlpha(organ.id);
          const isActive = activeOrgIds.includes(organ.id) || hoveredOrgIds.includes(organ.id);
          return (
            <G
              key={organ.id}
              opacity={alpha}
              onPress={() => sys && onOrganClick?.(sys)}
            >
              {organ.paths.map((d, idx) => {
                const isLine = d.includes(' L') && !d.toLowerCase().includes('c') && !d.includes('Z');
                return (
                  <Path
                    key={idx}
                    d={d}
                    fill={isLine ? 'none' : organ.color}
                    stroke={organ.color}
                    strokeWidth={isLine ? 3 : 1.5}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                );
              })}
              {isActive && (
                <Ellipse
                  cx={organ.cx}
                  cy={organ.cy}
                  rx={organ.rx + 18 + (pulse % 16)}
                  ry={organ.ry + 18 + (pulse % 16)}
                  fill="none"
                  stroke={organ.color}
                  strokeWidth={1.5}
                  opacity={Math.max(0, 0.55 - (pulse % 16) * 0.034)}
                />
              )}
            </G>
          );
        })}

        {showLabels &&
          Object.entries(ORGAN_MAP).map(([sys, m]) => {
            if (!m.lx || sys === 'skin' || sys === 'bones') return null;
            const sev = getSev ? getSev(sys as OrganKey) : 'none';
            const col = organBySystem[sys as OrganKey]?.color ?? ORGAN_COLORS[sys as OrganKey] ?? palette.gold;
            const isActive = sys === activeOrganSystem || sys === hoveredOrganSystem;
            if (sev === 'none' && !isActive) return null;
            return (
              <G key={`lbl-${sys}`}>
                <Line
                  x1={m.lox}
                  y1={m.loy}
                  x2={m.lx + (m.anchor === 'end' ? 14 : -14)}
                  y2={m.ly}
                  stroke={col}
                  strokeWidth={1.5}
                  strokeOpacity={0.55}
                  strokeDasharray="5 6"
                />
                <Circle cx={m.lox} cy={m.loy} r={4.5} fill={col} opacity={0.8} />
                <SvgText
                  x={m.lx}
                  y={m.ly + 8}
                  textAnchor={m.anchor as 'start' | 'end' | 'middle'}
                  fill={col}
                  fontSize={24}
                  fontWeight="800"
                >
                  {m.label.trim()}
                </SvgText>
              </G>
            );
          })}

        {getSev && getSev('bones') !== 'none' && (
          <SvgText x={552} y={685} textAnchor="start" fill="#c8e6ff" fontSize={22} fontWeight="800">
            Spine / Bones
          </SvgText>
        )}
      </Svg>
    </View>
  );
}

export function OrganDetailCard({
  selectedOrgan,
  scores,
  onClose,
  onShowPathway,
}: {
  selectedOrgan: OrganKey;
  scores: { systemScores: Record<OrganKey, number> };
  onClose: () => void;
  /** Opens animated hormone pathway view (parent provides navigation/modal). */
  onShowPathway?: () => void;
}) {
  const getSev = (organ: OrganKey | null): Sev => {
    if (!organ) return 'none';
    const s = scores.systemScores[organ] || 0;
    if (s >= 8) return 'critical';
    if (s >= 4) return 'moderate';
    if (s >= 1) return 'mild';
    return 'none';
  };
  const col = organData.find((o) => o.systemId === selectedOrgan)?.color ?? ORGAN_COLORS[selectedOrgan];
  const info = ORGAN_INFO[selectedOrgan];
  const sym = ORGAN_SYMPTOMS[selectedOrgan];
  const sev = getSev(selectedOrgan);

  return (
    <View style={[styles.detail, { borderColor: `${col}88` }]}>
      <View style={styles.detailHeader}>
        {sev !== 'none' && (
          <View style={[styles.sevPill, { borderColor: `${col}55` }]}>
            <View style={[styles.badgeDot, { backgroundColor: col }]} />
            <Text style={[styles.sevText, { color: col }]}>
              {sev.charAt(0).toUpperCase() + sev.slice(1)} imbalance detected
            </Text>
          </View>
        )}
        <Pressable onPress={onClose} hitSlop={12} style={styles.closeBtn}>
          <Text style={styles.closeBtnText}>✕</Text>
        </Pressable>
      </View>
      <Text style={styles.detailTitle}>{info.name}</Text>
      <Text style={[styles.detailHormones, { color: col }]}>{info.hormones}</Text>
      <View style={styles.quote}>
        <Text style={styles.quoteLabel}>What&apos;s happening</Text>
        <Text style={styles.quoteText}>{info.what}</Text>
      </View>
      <View style={styles.quote2}>
        <Text style={styles.quoteLabel}>What this means for you</Text>
        <Text style={styles.quoteText}>{info.meaning}</Text>
      </View>
      {sym && (
        <View style={styles.symSection}>
          <Text style={styles.symLabel}>Symptoms</Text>
          <View style={styles.chipRow}>
            {sym.symptoms.map((s) => (
              <View key={s} style={[styles.chip, { borderColor: `${col}33`, backgroundColor: `${col}18` }]}>
                <Text style={styles.chipText}>{s}</Text>
              </View>
            ))}
          </View>
        </View>
      )}
      {onShowPathway && (
        <Pressable
          onPress={onShowPathway}
          style={[styles.pathwayBtn, { borderColor: `${col}66`, backgroundColor: `${col}14` }]}
        >
          <Text style={[styles.pathwayBtnText, { color: col }]}>View hormone pathway animation</Text>
          <Text style={styles.pathwayBtnHint}>See signaling routes and body effects</Text>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center' },
  detail: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 16,
    backgroundColor: 'rgba(15,15,26,0.92)',
  },
  detailHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  sevPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    alignSelf: 'flex-start',
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 999,
    borderWidth: 1,
  },
  badgeDot: { width: 8, height: 8, borderRadius: 4 },
  sevText: { fontSize: 11, fontWeight: '800' },
  closeBtn: { padding: 4 },
  closeBtnText: { color: 'rgba(255,255,255,0.55)', fontSize: 18, fontWeight: '600' },
  detailTitle: { color: '#f5f7ff', fontSize: 20, fontWeight: '800', marginBottom: 4 },
  detailHormones: { fontSize: 12, fontWeight: '600', marginBottom: 12 },
  quote: { marginBottom: 12 },
  quote2: { marginBottom: 12 },
  quoteLabel: { color: 'rgba(255,255,255,0.45)', fontSize: 10, fontWeight: '800', letterSpacing: 0.6, marginBottom: 4 },
  quoteText: { color: 'rgba(245,247,255,0.88)', fontSize: 13, lineHeight: 20 },
  symSection: { marginBottom: 4 },
  symLabel: { color: 'rgba(255,255,255,0.45)', fontSize: 10, fontWeight: '800', marginBottom: 8 },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  chip: { paddingVertical: 4, paddingHorizontal: 8, borderRadius: 8, borderWidth: 1 },
  chipText: { color: 'rgba(245,247,255,0.9)', fontSize: 11 },
  pathwayBtn: {
    marginTop: 14,
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
  },
  pathwayBtnText: { fontSize: 14, fontWeight: '800' },
  pathwayBtnHint: { marginTop: 4, fontSize: 11, color: 'rgba(255,255,255,0.45)', fontWeight: '600' },
});
