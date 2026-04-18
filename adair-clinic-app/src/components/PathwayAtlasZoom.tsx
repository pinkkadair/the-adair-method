import { useEffect, useState } from 'react';
import { Animated, Easing, Image, LayoutChangeEvent, StyleSheet, View } from 'react-native';
import Svg, { Circle, Defs, Line, LinearGradient, Stop } from 'react-native-svg';
import type { OrganKey } from '../data/organInfo';
import { ORGAN_COLORS } from '../data/generated/organAtlas';
import { getPathwayZoomLayout } from '../data/pathwayFocus';
import {
  ATLAS_VIEW_H,
  ATLAS_VIEW_W,
  atlasCoordToScreenZoomed,
  getAtlasContainLayout,
  zoomedAtlasImageStyle,
} from '../lib/atlasLayout';
import { palette } from '../theme/tokens';

const atlasImage = require('../../assets/images/female-body-atlas.png');

type Props = {
  sourceOrgan: OrganKey;
  targetOrgan: OrganKey | null;
  edgeActive: boolean;
};

const AnimatedLine = Animated.createAnimatedComponent(Line);

export function PathwayAtlasZoom({ sourceOrgan, targetOrgan, edgeActive }: Props) {
  const [viewW, setViewW] = useState(320);
  const viewH = 216;
  const pulse = useState(() => new Animated.Value(0))[0];

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 1, duration: 1400, easing: Easing.inOut(Easing.quad), useNativeDriver: false }),
        Animated.timing(pulse, { toValue: 0, duration: 1400, easing: Easing.inOut(Easing.quad), useNativeDriver: false }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [pulse]);

  const onLayout = (e: LayoutChangeEvent) => {
    const w = e.nativeEvent.layout.width;
    if (w > 0) setViewW(w);
  };

  const layout = getAtlasContainLayout(atlasImage, viewW, viewH);
  const uX = layout.drawW / ATLAS_VIEW_W;
  const uY = layout.drawH / ATLAS_VIEW_H;

  const { focusX, focusY, zoom, lineFrom, lineTo } = getPathwayZoomLayout(
    sourceOrgan,
    targetOrgan,
    viewW,
    viewH,
    uX,
    uY,
  );

  const img = zoomedAtlasImageStyle(layout, viewW, viewH, focusX, focusY, zoom);
  const p1 = atlasCoordToScreenZoomed(lineFrom.x, lineFrom.y, layout, viewW, viewH, focusX, focusY, zoom);
  const p2 = atlasCoordToScreenZoomed(lineTo.x, lineTo.y, layout, viewW, viewH, focusX, focusY, zoom);

  const srcCol = ORGAN_COLORS[sourceOrgan] ?? palette.gold;
  const tgtCol = targetOrgan ? ORGAN_COLORS[targetOrgan] ?? palette.gold : srcCol;

  const dashOffset = pulse.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 22],
  });

  return (
    <View style={styles.clip} onLayout={onLayout}>
      <View style={[styles.stage, { width: viewW, height: viewH }]}>
        <Image
          source={atlasImage}
          accessibilityIgnoresInvertColors
          style={{ position: 'absolute', left: img.left, top: img.top, width: img.width, height: img.height }}
          resizeMode="stretch"
        />
        <Svg width={viewW} height={viewH} style={StyleSheet.absoluteFill}>
          <Defs>
            <LinearGradient id="pathPulse" x1="0" y1="0" x2="1" y2="0">
              <Stop offset="0%" stopColor={srcCol} stopOpacity={0.95} />
              <Stop offset="100%" stopColor={tgtCol} stopOpacity={0.85} />
            </LinearGradient>
          </Defs>
          {targetOrgan && (
            <AnimatedLine
              x1={p1.x}
              y1={p1.y}
              x2={p2.x}
              y2={p2.y}
              stroke="url(#pathPulse)"
              strokeWidth={edgeActive ? 3.2 : 2}
              strokeOpacity={edgeActive ? 0.95 : 0.55}
              strokeDasharray="10 8"
              strokeDashoffset={dashOffset}
              strokeLinecap="round"
            />
          )}
          <Circle cx={p1.x} cy={p1.y} r={edgeActive ? 11 : 8} fill={srcCol} opacity={0.45} />
          <Circle cx={p1.x} cy={p1.y} r={edgeActive ? 7 : 5} stroke={srcCol} strokeWidth={2} fill="rgba(8,10,20,0.75)" />
          {targetOrgan && (
            <>
              <Circle cx={p2.x} cy={p2.y} r={edgeActive ? 11 : 8} fill={tgtCol} opacity={0.45} />
              <Circle cx={p2.x} cy={p2.y} r={edgeActive ? 7 : 5} stroke={tgtCol} strokeWidth={2} fill="rgba(8,10,20,0.75)" />
            </>
          )}
        </Svg>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  clip: { width: '100%', borderRadius: 14, overflow: 'hidden', borderWidth: 1, borderColor: 'rgba(201,169,110,0.22)' },
  stage: { position: 'relative', alignSelf: 'center', backgroundColor: '#030712' },
});
