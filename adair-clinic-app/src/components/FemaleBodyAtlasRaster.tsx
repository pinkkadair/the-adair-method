import { useMemo, useState, type ReactNode } from 'react';
import { Image, LayoutChangeEvent, Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Line } from 'react-native-svg';
import type { OrganKey } from '../data/organInfo';
import {
  ORGAN_MAP,
  ORGAN_TO_SYSTEM,
  SYSTEM_TO_ORGANS,
  organData,
} from '../data/generated/organAtlas';
import {
  ATLAS_VIEW_H,
  ATLAS_VIEW_W,
  atlasCoordToScreen,
  getAtlasContainLayout,
} from '../lib/atlasLayout';
import { palette } from '../theme/tokens';

const LABEL_MAX_W = 128;
const LABEL_INSET = 6;

function clampLabelLeft(rawLeft: number, stageWidth: number) {
  const maxLeft = Math.max(LABEL_INSET, stageWidth - LABEL_INSET - LABEL_MAX_W);
  return Math.min(Math.max(rawLeft, LABEL_INSET), maxLeft);
}

/** Text anchor: `start` = lx is left edge of label; `end` = lx is right edge of label (atlas space). */
function labelTextLeft(screenX: number, anchor: string | undefined, stageWidth: number): number {
  if (anchor === 'end') {
    return clampLabelLeft(screenX - LABEL_MAX_W, stageWidth);
  }
  if (anchor === 'middle') {
    return clampLabelLeft(screenX - LABEL_MAX_W / 2, stageWidth);
  }
  return clampLabelLeft(screenX, stageWidth);
}

type Sev = 'none' | 'mild' | 'moderate' | 'critical';

export type AtlasLayoutCtx = {
  width: number;
  height: number;
  offsetX: number;
  offsetY: number;
  /** Pixels per atlas unit (letterboxed draw rect). */
  atlasUnitX: number;
  atlasUnitY: number;
};

type Props = {
  activeOrganSystem?: OrganKey | null;
  /** Temporary organ pre-highlight before detail modal opens. */
  previewOrganSystem?: OrganKey | null;
  /** 0..1 flash phase used during pre-open pulse. */
  previewFlash?: number;
  pulse?: number;
  getSev?: (organ: OrganKey | null) => Sev;
  onOrganClick?: (organ: OrganKey) => void;
  showLabels?: boolean;
  /** Extra overlay nodes (e.g. provider patient dots) in atlas coordinates */
  renderOverlay?: (ctx: AtlasLayoutCtx) => ReactNode;
  /** Patient map vs provider population view */
  variant?: 'patient' | 'provider';
  /** When variant is provider: patient count per organ system (primary tags) */
  systemPatientCounts?: Partial<Record<OrganKey, number>>;
  /** Total patients in cohort (for labels) */
  patientTotal?: number;
};

const atlasImage = require('../../assets/images/female-body-atlas.png');
const HOTSPOT_OFFSETS: Partial<Record<OrganKey, { dx: number; dy: number }>> = {
  /** Nudge brain sparkle cephalad so it reads clearly above the pituitary hotspot. */
  brain: { dx: 0, dy: -30 },
  pituitary: { dx: 2, dy: 8 },
  liver: { dx: 18, dy: -22 },
  pancreas: { dx: -18, dy: 6 },
  adrenal: { dx: -26, dy: -18 },
  bones: { dx: 24, dy: 12 },
};

export function FemaleBodyAtlasRaster({
  activeOrganSystem = null,
  previewOrganSystem = null,
  previewFlash = 0,
  pulse = 0,
  getSev,
  onOrganClick,
  showLabels = true,
  renderOverlay,
  variant = 'patient',
  systemPatientCounts,
  patientTotal = 0,
}: Props) {
  const [contentW, setContentW] = useState(0);
  const contentH = contentW > 0 ? (ATLAS_VIEW_H / ATLAS_VIEW_W) * contentW : 0;
  const layout = useMemo(
    () => (contentW > 0 && contentH > 0 ? getAtlasContainLayout(atlasImage, contentW, contentH) : null),
    [contentW, contentH],
  );

  const onLayout = (e: LayoutChangeEvent) => {
    const w = e.nativeEvent.layout.width;
    if (w > 0) setContentW(w);
  };

  const activeOrgIds = activeOrganSystem ? SYSTEM_TO_ORGANS[activeOrganSystem] ?? [] : [];
  const previewOrgIds = previewOrganSystem ? SYSTEM_TO_ORGANS[previewOrganSystem] ?? [] : [];

  const getOrganAlpha = (orgId: string) => {
    if (variant === 'provider') {
      const sys = ORGAN_TO_SYSTEM[orgId] as OrganKey | undefined;
      const isActive = sys && activeOrganSystem === sys;
      return isActive ? 0.16 : 0.1;
    }
    const sys = ORGAN_TO_SYSTEM[orgId] as OrganKey | undefined;
    const sev = sys && getSev ? getSev(sys) : 'none';
    const isActive = activeOrgIds.includes(orgId);
    let a: number;
    if (sev === 'critical') a = isActive ? 0.22 : 0.14;
    else if (sev === 'moderate') a = isActive ? 0.18 : 0.11;
    else if (sev === 'mild') a = isActive ? 0.14 : 0.08;
    else a = isActive ? 0.12 : 0.04;
    return Math.max(a, 0.1);
  };

  const labelEntries = useMemo(
    () =>
      Object.entries(ORGAN_MAP).filter(([sys, m]) => {
        if (!m.lx || sys === 'skin') return false;
        return true;
      }),
    [],
  );

  const resolvedLabels = useMemo(() => {
    if (!layout) return [] as Array<{
      sys: string;
      m: (typeof ORGAN_MAP)[keyof typeof ORGAN_MAP];
      col: string;
      left: number;
      top: number;
      text: string;
      lineStartX: number;
      lineStartY: number;
      lineEndX: number;
      lineEndY: number;
    }>;

    const base = labelEntries.map(([sys, m]) => {
      const col = organData.find((o) => o.systemId === sys)?.color ?? palette.gold;
      const labelAnchor = atlasCoordToScreen(m.lx, m.ly, layout);
      const left = labelTextLeft(labelAnchor.x, m.anchor, contentW);
      const text = variant === 'provider'
        ? `${m.label.trim()} (${systemPatientCounts?.[sys as OrganKey] ?? 0})`
        : m.label.trim();
      const lineStartX = m.anchor === 'end' ? labelAnchor.x - 2 : m.anchor === 'middle' ? labelAnchor.x : labelAnchor.x + 2;
      return {
        sys,
        m,
        col,
        left,
        top: labelAnchor.y,
        text,
        lineStartX,
        lineStartY: labelAnchor.y + 12,
        lineEndX: labelAnchor.x,
        lineEndY: labelAnchor.y,
      };
    });

    const minGap = 34;
    const groups = {
      left: base.filter((e) => e.m.anchor === 'end').sort((a, b) => a.top - b.top),
      right: base.filter((e) => e.m.anchor !== 'end').sort((a, b) => a.top - b.top),
    };

    (Object.keys(groups) as Array<keyof typeof groups>).forEach((side) => {
      let prevTop = -9999;
      groups[side].forEach((entry) => {
        entry.top = Math.max(entry.top, prevTop + minGap);
        prevTop = entry.top;
      });
    });

    return [...groups.left, ...groups.right].map((entry) => {
      const organBase = atlasCoordToScreen(entry.m.cx, entry.m.cy, layout);
      const offset = HOTSPOT_OFFSETS[entry.sys as OrganKey] ?? { dx: 0, dy: 0 };
      return {
        ...entry,
        lineStartY: entry.top + 12,
        lineEndX: organBase.x + offset.dx,
        lineEndY: organBase.y + offset.dy,
      };
    });
  }, [contentW, labelEntries, layout, systemPatientCounts, variant]);

  return (
    <View style={styles.wrap} onLayout={onLayout}>
      {contentW > 0 && layout && (
        <View style={[styles.stage, { width: contentW, height: contentH }]}>
          <View style={[styles.imageUnderlay, { width: contentW, height: contentH }]} pointerEvents="none">
            <Image source={atlasImage} style={[styles.image, { width: contentW, height: contentH }]} resizeMode="contain" />
          </View>

          {organData.map((organ) => {
            const sys = ORGAN_TO_SYSTEM[organ.id] as OrganKey | undefined;
            if (!sys) return null;
            const alpha = getOrganAlpha(organ.id);
            const isActive = activeOrgIds.includes(organ.id);
            const isPreview = previewOrgIds.includes(organ.id);
            const center = atlasCoordToScreen(organ.cx, organ.cy, layout);
            const rw = (organ.rx / ATLAS_VIEW_W) * layout.drawW;
            const rh = (organ.ry / ATLAS_VIEW_H) * layout.drawH;
            const ow = Math.max(rw * 2, 40);
            const oh = Math.max(rh * 2, 40);
            const stackW = ow;
            const left = center.x - ow / 2;
            const top = center.y - oh / 2;
            const stackH = oh;
            return (
              <Pressable
                key={organ.id}
                accessibilityLabel={`${organ.label}, ${sys} system`}
                accessibilityHint="Opens detail and pathway options"
                style={[styles.hitStack, styles.hitLayer, { left, top, width: stackW, minHeight: stackH }]}
                onPress={() => onOrganClick?.(sys)}
              >
                <View
                  style={[
                    styles.hit,
                    {
                      width: ow,
                      height: oh,
                      alignSelf: 'center',
                      borderColor: organ.color,
                      backgroundColor: organ.color,
                      opacity: isPreview
                        ? Math.min(0.88, alpha + 0.28 + previewFlash * 0.42)
                        : alpha,
                      borderWidth: isPreview ? 4 : isActive ? 3.2 : 2,
                    },
                  ]}
                />
              </Pressable>
            );
          })}

          {variant === 'patient' &&
            (Object.entries(ORGAN_MAP) as [OrganKey, (typeof ORGAN_MAP)[OrganKey]][]).map(([sys, m]) => {
              if (!m.lx || sys === 'skin') return null;
              const col = organData.find((o) => o.systemId === sys)?.color ?? palette.gold;
              const base = atlasCoordToScreen(m.cx, m.cy, layout);
              const offset = HOTSPOT_OFFSETS[sys] ?? { dx: 0, dy: 0 };
              const x = base.x + offset.dx;
              const y = base.y + offset.dy;
                const isActive = activeOrganSystem === sys;
                const isPreview = previewOrganSystem === sys;
                const starLift = isPreview || isActive ? 1.12 + previewFlash * 0.14 : 1;
                return (
                  <Pressable
                    key={`patient-star-${sys}`}
                    accessibilityLabel={`Open ${m.label}`}
                    accessibilityHint="Opens detail and pathway options"
                    style={[
                      styles.sparkleCue,
                      styles.sparkleLayer,
                      {
                        left: x - 14,
                        top: y - 14,
                        width: 28,
                        height: 28,
                        borderRadius: 14,
                        borderColor: isPreview || isActive ? `${col}FF` : `${col}DD`,
                        borderWidth: isPreview ? 2.4 : isActive ? 2 : 1.6,
                        backgroundColor: isPreview || isActive ? 'rgba(8,12,24,0.55)' : 'rgba(3,7,18,0.82)',
                        shadowColor: col,
                        shadowOpacity: isPreview || isActive ? 0.95 : 0.75,
                        shadowRadius: isPreview ? 16 : 12,
                        opacity: isPreview ? 1 : isActive ? 0.98 : 0.92,
                        transform: [{ scale: starLift }],
                      },
                    ]}
                    hitSlop={12}
                    onPress={() => onOrganClick?.(sys)}
                  >
                    <Text style={[styles.sparkleText, { color: isPreview || isActive ? '#FFF8F0' : col }]}>✦</Text>
                  </Pressable>
                );
            })}

          {variant === 'provider' &&
            (Object.entries(ORGAN_MAP) as [OrganKey, (typeof ORGAN_MAP)[OrganKey]][]).map(([sys, m]) => {
              if (!m.lx || sys === 'skin') return null;
              const col = organData.find((o) => o.systemId === sys)?.color ?? palette.gold;
              const base = atlasCoordToScreen(m.cx, m.cy, layout);
              const offset = HOTSPOT_OFFSETS[sys] ?? { dx: 0, dy: 0 };
              const isActive = activeOrganSystem === sys;
              return (
                <Pressable
                  key={`provider-star-${sys}`}
                  accessibilityLabel={`Filter ${m.label}`}
                  accessibilityHint="Filters patient list by organ system"
                  hitSlop={12}
                  onPress={() => onOrganClick?.(sys)}
                  style={[
                    styles.sparkleCue,
                    styles.sparkleLayer,
                    styles.providerSparkleCue,
                    {
                      left: base.x + offset.dx - 14,
                      top: base.y + offset.dy - 14,
                      width: 28,
                      height: 28,
                      borderRadius: 14,
                      borderColor: isActive ? `${col}FF` : `${col}DD`,
                      borderWidth: isActive ? 2.2 : 1.6,
                      backgroundColor: isActive ? 'rgba(8,12,24,0.55)' : 'rgba(3,7,18,0.82)',
                      opacity: isActive ? 1 : 0.9,
                      transform: [{ scale: isActive ? 1.12 : 1 }],
                      shadowColor: col,
                      shadowOpacity: isActive ? 0.95 : 0.78,
                      shadowRadius: isActive ? 16 : 11,
                    },
                  ]}
                >
                  <Text style={[styles.sparkleText, { color: isActive ? '#FFF8F0' : col }]}>✦</Text>
                </Pressable>
              );
            })}

          {variant === 'patient' &&
            activeOrganSystem &&
            organData
              .filter((o) => ORGAN_TO_SYSTEM[o.id] === activeOrganSystem)
              .map((organ) => {
                const center = atlasCoordToScreen(organ.cx, organ.cy, layout);
                const rw = (organ.rx / ATLAS_VIEW_W) * layout.drawW;
                const rh = (organ.ry / ATLAS_VIEW_H) * layout.drawH;
                const ringW = rw * 2 + 22 + (pulse % 14) * 2.5;
                const ringH = rh * 2 + 22 + (pulse % 14) * 2.5;
                return (
                  <View
                    key={`pulse-${organ.id}`}
                    pointerEvents="none"
                    style={[
                      styles.pulseRing,
                      {
                        left: center.x - ringW / 2,
                        top: center.y - ringH / 2,
                        width: ringW,
                        height: ringH,
                        borderColor: organ.color,
                        borderWidth: 2.25,
                        opacity: 0.62 + (pulse % 8) * 0.04,
                      },
                    ]}
                  />
                );
              })}

          {showLabels && (
            <Svg
              width={contentW}
              height={contentH}
              style={[StyleSheet.absoluteFill, styles.svgLayer]}
              pointerEvents="none"
            >
              {resolvedLabels.map((entry) => {
                return (
                  <Line
                    key={`leader-${entry.sys}`}
                    x1={entry.lineStartX}
                    y1={entry.lineStartY}
                    x2={entry.lineEndX}
                    y2={entry.lineEndY}
                    stroke={entry.col}
                    strokeWidth={1.2}
                    strokeDasharray="3 3"
                    strokeOpacity={0.75}
                  />
                );
              })}
            </Svg>
          )}

          {showLabels &&
            resolvedLabels.map((entry) => {
              const labelFontSize = contentW < 340 ? 10 : 11;
              return (
                <View
                  key={`lbl-${entry.sys}`}
                  pointerEvents="none"
                  style={[
                    styles.labelBubble,
                    styles.labelLayer,
                    {
                      left: entry.left,
                      top: entry.top,
                      maxWidth: LABEL_MAX_W + 10,
                      borderColor: `${entry.col}AA`,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.label,
                      {
                        color: entry.col,
                        fontSize: labelFontSize,
                        textAlign: entry.m.anchor === 'end' ? 'right' : 'left',
                      },
                    ]}
                    numberOfLines={2}
                  >
                    {variant === 'provider' ? entry.m.label.trim() : entry.text}
                  </Text>
                </View>
              );
            })}

          {renderOverlay?.({
            width: contentW,
            height: contentH,
            offsetX: layout.offsetX,
            offsetY: layout.offsetY,
            atlasUnitX: layout.drawW / ATLAS_VIEW_W,
            atlasUnitY: layout.drawH / ATLAS_VIEW_H,
          })}
        </View>
      )}
      <Text style={styles.caption}>
        {variant === 'provider'
          ? `Population map · numbers = patients with that primary system (${patientTotal} in cohort) · tap a region to filter`
          : 'Leader lines connect each organ name to its sparkle hotspot · tap the sparkle or highlighted region for details'}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { width: '100%', alignItems: 'center' },
  stage: { position: 'relative', alignSelf: 'center' },
  imageUnderlay: { position: 'absolute', left: 0, top: 0, zIndex: 0 },
  image: {},
  hitStack: {
    position: 'absolute',
  },
  hitLayer: { zIndex: 2 },
  sparkleLayer: { zIndex: 4 },
  svgLayer: { zIndex: 3 },
  labelLayer: { zIndex: 3 },
  hit: {
    borderRadius: 999,
  },
  sparkleCue: {
    position: 'absolute',
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 1.6,
    backgroundColor: 'rgba(3,7,18,0.78)',
    alignItems: 'center',
    justifyContent: 'center',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.75,
    shadowRadius: 12,
  },
  sparkleText: {
    fontSize: 15,
    fontWeight: '900',
    lineHeight: 16,
    textShadowColor: 'rgba(0,0,0,0.85)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
  },
  providerSparkleCue: {
    opacity: 0.78,
  },
  pulseRing: {
    position: 'absolute',
    borderRadius: 999,
    borderWidth: 2,
    opacity: 0.58,
  },
  labelBubble: {
    position: 'absolute',
    paddingHorizontal: 6,
    paddingVertical: 5,
    borderRadius: 8,
    borderWidth: 1,
    backgroundColor: 'rgba(3,7,18,0.72)',
  },
  label: {
    fontSize: 11,
    fontWeight: '800',
    maxWidth: LABEL_MAX_W,
    textShadowColor: 'rgba(0,0,0,0.75)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  caption: {
    marginTop: 10,
    fontSize: 10,
    color: 'rgba(249,237,232,0.38)',
    textAlign: 'center',
    paddingHorizontal: 12,
    lineHeight: 15,
  },
});
