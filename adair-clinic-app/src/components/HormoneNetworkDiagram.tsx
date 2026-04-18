import { useState } from 'react';
import { ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Svg, { Circle, Ellipse, G, Line, Text as SvgText } from 'react-native-svg';
import { HORMONE_NETWORK, SYSTEM_NODES, gold } from '../data/generated/hormoneNetworkLanding';
import { fonts } from '../theme/typography';
import { palette, spacing } from '../theme/tokens';

/** Uniform badge size (viewBox units): wide ellipse so full hormone names fit on one line. */
const BADGE_RX = 48;
const BADGE_RY = 26;
const BADGE_RX_ACTIVE = 52;
const BADGE_RY_ACTIVE = 28;

export function HormoneNetworkDiagram() {
  const { width } = useWindowDimensions();
  const svgW = Math.min(Math.max(width - spacing.md * 2, 300), 520);
  const svgH = svgW;
  const [activeHormone, setActiveHormone] = useState<string | null>(null);
  const hormone = activeHormone ? HORMONE_NETWORK.find((h) => h.id === activeHormone) : null;

  return (
    <View style={styles.wrap}>
      <Svg width={svgW} height={svgH} viewBox="0 0 400 400" style={styles.svg}>
        <Circle cx="200" cy="200" r="155" fill="none" stroke="rgba(201,169,110,0.12)" strokeWidth={1} />
        <Circle cx="200" cy="200" r="100" fill="none" stroke="rgba(201,169,110,0.08)" strokeWidth={1} />
        <Circle cx="200" cy="200" r="50" fill="none" stroke="rgba(201,169,110,0.06)" strokeWidth={1} />
        <Circle cx="200" cy="200" r="12" fill={gold} opacity={0.9} />
        <SvgText x="200" y="198" textAnchor="middle" fill="#0F0F1A" fontSize="10" fontWeight="700">
          HPO
        </SvgText>
        <SvgText x="200" y="211" textAnchor="middle" fill="#0F0F1A" fontSize="8" fontWeight="600">
          AXIS
        </SvgText>

        {HORMONE_NETWORK.map((h) => (
          <Line
            key={`l-${h.id}`}
            x1="200"
            y1="200"
            x2={h.position.x}
            y2={h.position.y}
            stroke={h.color}
            strokeWidth={1}
            opacity={0.15}
          />
        ))}

        {hormone &&
          hormone.systems.map((sys) => {
            const node = SYSTEM_NODES[sys as keyof typeof SYSTEM_NODES];
            if (!node) return null;
            return (
              <Line
                key={sys}
                x1={hormone.position.x}
                y1={hormone.position.y}
                x2={node.x}
                y2={node.y}
                stroke={hormone.color}
                strokeWidth={2}
                opacity={0.7}
                strokeDasharray="4 3"
              />
            );
          })}

        {Object.entries(SYSTEM_NODES).map(([sys, node]) => {
          const isAffected = !!(hormone && hormone.systems.includes(sys));
          return (
            <G key={sys}>
              {isAffected && (
                <Circle cx={node.x} cy={node.y} r="17" fill={hormone!.color} opacity={0.15} />
              )}
              <Circle
                cx={node.x}
                cy={node.y}
                r="9"
                fill={isAffected ? hormone!.color : 'rgba(201,169,110,0.3)'}
                stroke={isAffected ? hormone!.color : 'rgba(201,169,110,0.45)'}
                strokeWidth={1.75}
              />
              <SvgText
                x={node.x}
                y={node.y + 20}
                textAnchor="middle"
                fill={isAffected ? hormone!.color : 'rgba(249,237,232,0.55)'}
                fontSize="11"
                fontWeight={isAffected ? '700' : '500'}
              >
                {node.label}
              </SvgText>
            </G>
          );
        })}

        {HORMONE_NETWORK.map((h) => {
          const isActive = activeHormone === h.id;
          const isDimmed = !!activeHormone && activeHormone !== h.id;
          const rx = isActive ? BADGE_RX_ACTIVE : BADGE_RX;
          const ry = isActive ? BADGE_RY_ACTIVE : BADGE_RY;
          const nameFill = isActive ? '#0F0F1A' : h.color;
          return (
            <G
              key={h.id}
              opacity={isDimmed ? 0.4 : 1}
              onPress={() => setActiveHormone(isActive ? null : h.id)}
            >
              {isActive && (
                <Ellipse
                  cx={h.position.x}
                  cy={h.position.y}
                  rx={rx + 5}
                  ry={ry + 4}
                  fill={h.color}
                  opacity={0.14}
                />
              )}
              <Ellipse
                cx={h.position.x}
                cy={h.position.y}
                rx={rx}
                ry={ry}
                fill={isActive ? h.color : 'rgba(15,15,26,0.92)'}
                stroke={h.color}
                strokeWidth={isActive ? 2.75 : 1.85}
              />
              <SvgText
                x={h.position.x}
                y={h.position.y - 8}
                textAnchor="middle"
                fill={isActive ? '#0F0F1A' : h.color}
                fontSize={isActive ? 16 : 14}
                fontWeight="700"
              >
                {h.symbol}
              </SvgText>
              <SvgText
                x={h.position.x}
                y={h.position.y + 10}
                textAnchor="middle"
                fill={nameFill}
                fontSize="9"
                fontWeight="600"
              >
                {h.name}
              </SvgText>
            </G>
          );
        })}
      </Svg>

      {hormone ? (
        <View style={[styles.card, { borderColor: hormone.color, backgroundColor: `${hormone.color}14` }]}>
          <View style={styles.cardHeader}>
            <View style={[styles.dot, { backgroundColor: hormone.color }]} />
            <Text style={[styles.cardTitle, { color: hormone.color }]}>{hormone.name}</Text>
          </View>
          <ScrollView style={styles.cardScroll} nestedScrollEnabled showsVerticalScrollIndicator={false}>
            <Text style={styles.cardBody}>{hormone.description}</Text>
            <Text style={[styles.cardEffect, { color: hormone.color }]}>{hormone.effect}</Text>
          </ScrollView>
        </View>
      ) : (
        <Text style={styles.hint}>Tap a hormone (colored ring) to see how it signals through your body</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center', gap: 12, width: '100%' },
  svg: { maxWidth: 520, alignSelf: 'center' },
  card: {
    maxWidth: 420,
    width: '100%',
    maxHeight: 168,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 10,
  },
  cardScroll: { maxHeight: 118 },
  cardHeader: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 8 },
  dot: { width: 12, height: 12, borderRadius: 6 },
  cardTitle: { fontFamily: fonts.displaySemi, fontSize: 16, flex: 1 },
  cardBody: { color: palette.creamMuted, fontFamily: fonts.body, fontSize: 13, lineHeight: 20, marginBottom: 8 },
  cardEffect: { fontFamily: fonts.body, fontSize: 12, fontStyle: 'italic', lineHeight: 18 },
  hint: {
    color: 'rgba(249,237,232,0.55)',
    fontSize: 15,
    lineHeight: 22,
    textAlign: 'center',
    maxWidth: 340,
    fontFamily: fonts.body,
    paddingHorizontal: spacing.sm,
  },
});
