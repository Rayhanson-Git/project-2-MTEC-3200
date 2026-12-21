// Handoff's mark, the welcome illustration and the soft wash behind every screen.
// The mark's geometry matches design/artwork.mjs, which draws the app icon and README art from the same numbers:
// a parcel handed from one person to another, each with their own sleeve colour.
import { useId } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle, ClipPath, Defs, Ellipse, G, Path, RadialGradient, Rect, Stop } from 'react-native-svg';
import { Float } from './motion';
import { useTheme } from './theme';

export const markArt = {
  tileRadius: 120,
  giverSleeve: 'M-20 520 L196 330',
  giverHand: 'M120 398 L214 318',
  takerSleeve: 'M560 214 L382 256',
  takerHand: 'M440 242 L356 262',
  giverThumb: 'M236 330 L262 300',
  takerThumb: 'M336 236 L322 206',
  parcel: { x: 166, y: 156, width: 184, height: 156, rx: 30, band: 48, lid: 206, turn: -8 },
  colors: { brand: '#C8461F', hand: '#FFFFFF', giver: '#BDEBD6', taker: '#E6E1FF', parcel: '#FFC53D', band: '#F2A516' },
};

/** The parcel passing between two hands, without the tile. Drawn on the 512-unit grid. */
function Handover() {
  const { giverSleeve, giverHand, takerSleeve, takerHand, giverThumb, takerThumb, parcel: p, colors: c } = markArt;
  const arm = (d: string, width: number, stroke: string) => (
    <Path d={d} stroke={stroke} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" fill="none" />
  );
  return (
    <>
      {arm(giverSleeve, 104, c.giver)}
      {arm(giverHand, 92, c.hand)}
      {arm(takerSleeve, 104, c.taker)}
      {arm(takerHand, 92, c.hand)}
      <G transform={`rotate(${p.turn} 256 236)`}>
        <Rect x={p.x} y={p.y} width={p.width} height={p.height} rx={p.rx} fill={c.parcel} />
        <Rect x={p.x + (p.width - p.band) / 2} y={p.y} width={p.band} height={p.height} fill={c.band} />
        <Path d={`M${p.x} ${p.lid}H${p.x + p.width}`} stroke={c.band} strokeWidth={14} />
      </G>
      {arm(giverThumb, 40, c.hand)}
      {arm(takerThumb, 40, c.hand)}
    </>
  );
}

// At small sizes the mark zooms in on the parcel and hands, so it still reads at 40 points.
const SMALL_ZOOM = 'scale(1.3763) translate(-70 -60)';

export function BrandMark({ size = 40 }: { size?: number }) {
  const id = useId().replace(/[^A-Za-z0-9_-]/g, '');
  return (
    <Svg width={size} height={size} viewBox="0 0 512 512">
      <Defs>
        <ClipPath id={`tile${id}`}><Rect width={512} height={512} rx={markArt.tileRadius} /></ClipPath>
      </Defs>
      <G clipPath={`url(#tile${id})`}>
        <Rect width={512} height={512} fill={markArt.colors.brand} />
        <G transform={size <= 64 ? SMALL_ZOOM : undefined}><Handover /></G>
      </G>
    </Svg>
  );
}

/**
 * The welcome illustration: the handover on a warm sun, with a few things people borrow drifting around it.
 * Decorative; the drifting stops when motion is reduced.
 */
export function WelcomeArt() {
  const { color } = useTheme();
  const id = useId().replace(/[^A-Za-z0-9_-]/g, '');
  return (
    <View accessible={false} style={art.frame}>
      <Svg width="100%" height="100%" viewBox="0 0 340 220" preserveAspectRatio="xMidYMid meet">
        <Defs>
          <ClipPath id={`scene${id}`}><Rect width={340} height={220} rx={28} /></ClipPath>
        </Defs>
        <G clipPath={`url(#scene${id})`}>
          <Rect width={340} height={220} fill={color.tint} />
          <Circle cx={170} cy={128} r={92} fill={color.sunSoft} />
          <Circle cx={170} cy={128} r={64} fill={color.sun} opacity={0.35} />
          <Ellipse cx={170} cy={214} rx={150} ry={22} fill={color.tintStrong} />
          <G transform="translate(78 40) scale(0.36)">
            <Handover />
          </G>
        </G>
      </Svg>
      <Float style={[art.bit, { left: '9%', top: '14%' }]} distance={6}>
        <Svg width={46} height={46} viewBox="0 0 46 46">
          <Rect x={4} y={10} width={38} height={28} rx={8} fill={color.surface} />
          <Rect x={14} y={5} width={14} height={8} rx={3} fill={color.surface} />
          <Circle cx={23} cy={24} r={8.5} fill={color.outInk} />
          <Circle cx={23} cy={24} r={4} fill={color.outSurface} />
        </Svg>
      </Float>
      <Float style={[art.bit, { left: '7%', top: '56%' }]} distance={7} delay={900}>
        <Svg width={40} height={48} viewBox="0 0 40 48">
          <Rect x={11} y={3} width={18} height={28} rx={9} fill={color.surface} />
          <Path d="M5 22a15 15 0 0 0 30 0M20 37v7M12 45h16" stroke={color.surface} strokeWidth={4.5} strokeLinecap="round" fill="none" />
          <Path d="M15 12h10M15 18h10" stroke={color.goInk} strokeWidth={3} strokeLinecap="round" />
        </Svg>
      </Float>
      <Float style={[art.bit, { right: '14%', top: '10%' }]} distance={4} delay={1600}>
        <Svg width={28} height={28} viewBox="0 0 24 24">
          <Path d="M12 2c.7 4.8 2.5 6.6 7.3 7.3-4.8.7-6.6 2.5-7.3 7.3-.7-4.8-2.5-6.6-7.3-7.3C9.5 8.6 11.3 6.8 12 2Z" fill={color.sun} />
        </Svg>
      </Float>
      <Float style={[art.bit, { right: '12%', bottom: '18%' }]} distance={5} delay={500}>
        <Svg width={18} height={18} viewBox="0 0 18 18"><Circle cx={9} cy={9} r={7} fill={color.declinedInk} opacity={0.55} /></Svg>
      </Float>
    </View>
  );
}

/** The warm ground with a soft peach glow at the top right and a little sunshine at the top left. */
export function Backdrop() {
  const { color } = useTheme();
  const id = useId().replace(/[^A-Za-z0-9_-]/g, '');
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <Svg width="100%" height="100%" preserveAspectRatio="none" viewBox="0 0 100 100">
        <Defs>
          <RadialGradient id={`peach${id}`} cx="96" cy="-4" r="62" gradientUnits="userSpaceOnUse">
            <Stop offset="0" stopColor={color.tintStrong} stopOpacity={0.7} />
            <Stop offset="1" stopColor={color.tintStrong} stopOpacity={0} />
          </RadialGradient>
          <RadialGradient id={`sun${id}`} cx="-6" cy="4" r="44" gradientUnits="userSpaceOnUse">
            <Stop offset="0" stopColor={color.sunSoft} stopOpacity={0.9} />
            <Stop offset="1" stopColor={color.sunSoft} stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <Rect width={100} height={100} fill={color.ground} />
        <Rect width={100} height={100} fill={`url(#peach${id})`} />
        <Rect width={100} height={100} fill={`url(#sun${id})`} />
      </Svg>
    </View>
  );
}

const art = StyleSheet.create({
  frame: { width: '100%', aspectRatio: 340 / 220 },
  bit: { position: 'absolute' },
});
