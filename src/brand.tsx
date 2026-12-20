// Handoff's mark, the welcome map and the glow behind every screen.
// The mark's geometry matches design/artwork.mjs, which draws the app icon and README art from the same numbers.
import { useState } from 'react';
import { Animated, StyleSheet, Text, View, type LayoutChangeEvent } from 'react-native';
import Svg, { Circle, Defs, G, Path, Pattern, RadialGradient, Rect, Stop } from 'react-native-svg';
import { useLoop, useReducedMotion } from './motion';
import { color, type } from './tokens';

// Two people, an item going out along the top arc and coming back along the bottom one.
export const markPaths = {
  lender: { cx: 130, cy: 280, r: 44 },
  borrower: { cx: 382, cy: 280, r: 44 },
  out: 'M184 246Q256 92 328 246',
  back: 'M328 314Q256 468 184 314',
  item: { x: 234, y: 147, size: 44 },
};

export function BrandMark({ size = 40 }: { size?: number }) {
  const { lender, borrower, item } = markPaths;
  return (
    <Svg width={size} height={size} viewBox="0 0 512 512">
      <Rect width={512} height={512} rx={116} fill={color.raised} stroke={color.rule} strokeWidth={6} />
      <G fill="none" strokeWidth={24} strokeLinecap="round" strokeLinejoin="round">
        <Circle {...lender} stroke={color.ink} />
        <Circle {...borrower} stroke={color.ink} />
        <Path d={markPaths.out} stroke={color.ink} />
        <Path d={markPaths.back} stroke={color.ice} />
      </G>
      <Rect x={item.x - 8} y={item.y - 8} width={item.size + 16} height={item.size + 16} rx={15} fill={color.raised} />
      <Rect x={item.x} y={item.y} width={item.size} height={item.size} rx={10} fill={color.signal} />
    </Svg>
  );
}

// ------------------------------------------------------------------ the welcome map
// Drawn on a 340 x 150 grid. A lender and a borrower, the item travelling out along the top arc and home along
// the bottom one, with tick rings around each person like the dials on an instrument.
const VW = 340, VH = 150;
const L = { x: 64, y: 78 }, R = { x: 276, y: 78 };
const outCurve = [{ x: 90, y: 66 }, { x: 170, y: 2 }, { x: 250, y: 66 }] as const;
const backCurve = [{ x: 250, y: 90 }, { x: 170, y: 154 }, { x: 90, y: 90 }] as const;
const at = (curve: readonly { x: number; y: number }[], t: number) => {
  const [a, b, c] = curve, u = 1 - t;
  return { x: u * u * a.x + 2 * u * t * b.x + t * t * c.x, y: u * u * a.y + 2 * u * t * b.y + t * t * c.y };
};
const smooth = (t: number) => t * t * (3 - 2 * t);
const path = (curve: readonly { x: number; y: number }[]) => `M${curve[0].x} ${curve[0].y}Q${curve[1].x} ${curve[1].y} ${curve[2].x} ${curve[2].y}`;

// The item's route over one loop: it rests on the lender's node, travels out, rests on the borrower's node and
// travels home, so the loop closes where it began.
const STEPS = 14;
const route = (() => {
  const input: number[] = [], xs: number[] = [], ys: number[] = [];
  const stop = (at: number, node: { x: number; y: number }) => { input.push(at); xs.push(node.x); ys.push(node.y); };
  const leg = (curve: typeof outCurve | typeof backCurve, from: number, to: number) => {
    for (let i = 0; i <= STEPS; i++) {
      const p = at(curve, smooth(i / STEPS));
      input.push(from + ((to - from) * i) / STEPS); xs.push(p.x); ys.push(p.y);
    }
  };
  stop(0, L);
  leg(outCurve, 0.06, 0.38);
  stop(0.42, R);
  leg(backCurve, 0.56, 0.88);
  stop(0.92, L);
  stop(1, L);
  return { input, xs, ys };
})();

function tickRing(cx: number, cy: number, r: number, count: number) {
  let d = '';
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2, long = i % 6 === 0 ? 5 : 2.5;
    d += `M${(cx + Math.cos(a) * r).toFixed(2)} ${(cy + Math.sin(a) * r).toFixed(2)}L${(cx + Math.cos(a) * (r + long)).toFixed(2)} ${(cy + Math.sin(a) * (r + long)).toFixed(2)}`;
  }
  return d;
}

export function HandoffMap() {
  const reduced = useReducedMotion();
  const [width, setWidth] = useState(0);
  const loop = useLoop(6400, { active: width > 0 });
  const k = width / VW;
  const rest = at(outCurve, 0.5);
  const flash = (peak: number) => loop.interpolate({ inputRange: [peak - 0.02, peak + 0.01, peak + 0.14], outputRange: [0, 0.9, 0], extrapolate: 'clamp' });
  const ITEM = 12;

  return (
    <View accessible={false} style={map.frame} onLayout={(event: LayoutChangeEvent) => setWidth(event.nativeEvent.layout.width)}>
      <Svg width="100%" height="100%" viewBox={`0 0 ${VW} ${VH}`} preserveAspectRatio="xMidYMid meet">
        <Defs>
          <Pattern id="dots" width={10} height={10} patternUnits="userSpaceOnUse">
            <Circle cx={1} cy={1} r={0.7} fill={color.ice} opacity={0.16} />
          </Pattern>
          <RadialGradient id="glow" cx="50%" cy="50%" r="55%">
            <Stop offset="0" stopColor={color.rule} stopOpacity={0.35} />
            <Stop offset="1" stopColor={color.rule} stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <Rect width={VW} height={VH} fill="url(#dots)" />
        <Rect width={VW} height={VH} fill="url(#glow)" />
        {/* viewfinder corners */}
        <Path d="M4 16V4h12M324 4h12v12M336 134v12h-12M16 146H4v-12" stroke={color.rule} strokeWidth={1} fill="none" />
        {/* crosshair rulers */}
        <Path d={`M4 ${L.y}H${L.x - 30}M${R.x + 30} ${L.y}H336`} stroke={color.hairline} strokeWidth={1} />
        <G stroke={color.rule} strokeWidth={1} fill="none">
          <Path d={tickRing(L.x, L.y, 26, 36)} />
          <Path d={tickRing(R.x, R.y, 26, 36)} />
        </G>
        <Path d={path(outCurve)} stroke={color.ink2} strokeWidth={1.4} fill="none" />
        <Path d={path(backCurve)} stroke={color.ice} strokeWidth={1.4} strokeDasharray="3 5" fill="none" />
        <Path d="M241 55L250 66L237 69" stroke={color.ink2} strokeWidth={1.4} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <Path d="M99 101L90 90L103 87" stroke={color.ice} strokeWidth={1.4} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        {[L, R].map(node => (
          <G key={node.x}>
            <Circle cx={node.x} cy={node.y} r={17} fill={color.ground} stroke={color.ink} strokeWidth={1.5} />
            <Circle cx={node.x} cy={node.y} r={4} fill={color.ink} />
          </G>
        ))}
      </Svg>
      {width > 0 && (
        <>
          {[{ node: L, peak: 0.91 }, { node: R, peak: 0.41 }].map(({ node, peak }) => !reduced && (
            <Animated.View key={node.x} pointerEvents="none" style={[map.flash, {
              left: node.x * k - 17 * k, top: node.y * k - 17 * k, width: 34 * k, height: 34 * k, borderRadius: 17 * k,
              opacity: flash(peak), transform: [{ scale: flash(peak).interpolate({ inputRange: [0, 0.9], outputRange: [1.8, 1.2] }) }],
            }]} />
          ))}
          <Animated.View pointerEvents="none" style={[map.item, {
            width: ITEM, height: ITEM, marginLeft: -ITEM / 2, marginTop: -ITEM / 2,
            transform: reduced
              ? [{ translateX: rest.x * k }, { translateY: rest.y * k }]
              : [
                { translateX: loop.interpolate({ inputRange: route.input, outputRange: route.xs.map(x => x * k) }) },
                { translateY: loop.interpolate({ inputRange: route.input, outputRange: route.ys.map(y => y * k) }) },
              ],
          }]}>
            <View style={map.itemGlow} />
            <View style={map.itemCore} />
          </Animated.View>
          <Text style={[map.label, { left: L.x * k - 50, top: (L.y + 34) * k }]}>Lender</Text>
          <Text style={[map.label, { left: R.x * k - 50, top: (R.y + 34) * k }]}>Borrower</Text>
          <Text style={[map.tiny, { left: 170 * k - 40, top: 34 * k - 22 }]}>Out</Text>
          <Text style={[map.tiny, { left: 170 * k - 40, top: 128 * k - 4 }]}>Back</Text>
        </>
      )}
    </View>
  );
}

/** The navy ground with a teal glow at the top and a faint crimson ember low on the left. */
export function Backdrop() {
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <Svg width="100%" height="100%" preserveAspectRatio="none" viewBox="0 0 100 100">
        <Defs>
          <RadialGradient id="teal" cx="88" cy="-6" r="70" gradientUnits="userSpaceOnUse">
            <Stop offset="0" stopColor={color.glow} stopOpacity={0.55} />
            <Stop offset="1" stopColor={color.glow} stopOpacity={0} />
          </RadialGradient>
          <RadialGradient id="ember" cx="-10" cy="108" r="46" gradientUnits="userSpaceOnUse">
            <Stop offset="0" stopColor={color.signalDeep} stopOpacity={0.12} />
            <Stop offset="1" stopColor={color.signalDeep} stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <Rect width={100} height={100} fill={color.ground} />
        <Rect width={100} height={100} fill="url(#teal)" />
        <Rect width={100} height={100} fill="url(#ember)" />
      </Svg>
    </View>
  );
}

const map = StyleSheet.create({
  frame: { width: '100%', aspectRatio: VW / VH },
  flash: { position: 'absolute', borderWidth: 1.5, borderColor: color.signal },
  item: { position: 'absolute', left: 0, top: 0, alignItems: 'center', justifyContent: 'center' },
  itemGlow: { position: 'absolute', width: 26, height: 26, borderRadius: 13, backgroundColor: color.signalDeep, opacity: 0.25 },
  itemCore: { width: 12, height: 12, borderRadius: 3, backgroundColor: color.signal },
  label: { position: 'absolute', width: 100, textAlign: 'center', ...type.mono, color: color.ice, textTransform: 'uppercase' },
  tiny: { position: 'absolute', width: 80, textAlign: 'center', ...type.mono, color: color.muted, textTransform: 'uppercase' },
});
