// The handoff line: Handoff's signature. A loan's five stages drawn as nodes on one thin line, like a readout.
// Stages behind it are filled, stages ahead are hollow, and the current stage is the one crimson node in the app.
// While a loan is live, a point of light travels down the line to where it is now, and the current node breathes.
// When a loan steps forward while you watch, the line grows to the new node and the node lands with a ring.
import { useEffect, useRef, useState } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';
import type { Status } from './demo';
import { loanStages, stageIndex, stageReadout } from './loan-stages';
import { Halo, easeHop, easeInOut, haptic, nativeDriver, useLoop, useReducedMotion } from './motion';
import { color, motion, radius, space, stroke, type } from './tokens';

const ROW = 46;
const COLUMN = 28;
const LAST = loanStages.length - 1;

// The status each loan was last drawn at, so the line can grow from there when the loan steps forward.
const seen = new Map<string, Status>();

/** Remembers a loan's status for the next visit and returns the status it was last drawn at, if any. */
export function usePreviousStatus(loanId: string, status: Status) {
  const previous = useRef(seen.get(loanId)).current;
  useEffect(() => { seen.set(loanId, status); }, [loanId, status]);
  return previous;
}

/** The full line, top to bottom, with every stage named. */
export function HandoffTrack({ status, from }: { status: Status; from?: Status }) {
  const reduced = useReducedMotion();
  const current = Math.max(0, stageIndex(status));
  const closed = status === 'returned';
  const live = !closed && status !== 'declined';
  const start = from && stageIndex(from) >= 0 && stageIndex(from) <= current ? stageIndex(from) : current;
  const stepped = start < current;
  const progress = useRef(new Animated.Value(reduced ? current : start)).current;
  const land = useRef(new Animated.Value(reduced || !stepped ? 1 : 0)).current;
  const [arrived, setArrived] = useState(reduced || !stepped);

  useEffect(() => {
    if (reduced || !stepped) {
      progress.setValue(current);
      land.setValue(1);
      setArrived(true);
      return;
    }
    const animation = Animated.sequence([
      Animated.delay(motion.short),
      Animated.timing(progress, { toValue: current, duration: motion.long, easing: easeInOut, useNativeDriver: nativeDriver }),
      Animated.timing(land, { toValue: 1, duration: motion.medium, easing: easeHop, useNativeDriver: nativeDriver }),
    ]);
    const buzz = setTimeout(() => haptic.success(), motion.short + motion.long);
    animation.start(({ finished }) => { if (finished) setArrived(true); });
    return () => { animation.stop(); clearTimeout(buzz); };
  }, [reduced, stepped, current, progress, land]);

  const span = LAST * ROW;
  const fill = progress.interpolate({ inputRange: [0, LAST], outputRange: [0.001, 1] });
  const shift = progress.interpolate({ inputRange: [0, LAST], outputRange: [-span / 2, 0] });
  const pulse = useLoop(Math.max(1, current) * 520, { rest: 1400, active: live && current > 0 && arrived, delay: 400 });

  return (
    <View accessible accessibilityRole="progressbar" accessibilityLabel={`Loan progress. ${stageReadout(status)}`}
      accessibilityValue={{ min: 1, max: loanStages.length, now: current + 1 }} style={track.frame}>
      {/* the base line, its ruler ticks, and the filled part behind the current stage */}
      <View style={[track.base, { height: span }]} />
      {Array.from({ length: LAST * 4 + 1 }, (_, tick) => (
        <View key={tick} style={[track.tick, tick % 4 === 0 && track.tickMajor, { top: ROW / 2 + (tick * ROW) / 4 }]} />
      ))}
      <Animated.View style={[track.fill, { height: span, transform: [{ translateY: shift }, { scaleY: fill }] }]} />
      {live && current > 0 && !reduced && (
        <Animated.View pointerEvents="none" style={[track.pulse, {
          opacity: pulse.interpolate({ inputRange: [0, 0.1, 0.85, 1], outputRange: [0, 1, 1, 0] }),
          transform: [{ translateY: pulse.interpolate({ inputRange: [0, 1], outputRange: [0, current * ROW] }) }],
        }]}>
          <View style={track.pulseGlow} />
          <View style={track.pulseCore} />
        </Animated.View>
      )}
      {loanStages.map((stage, index) => {
        const reached = index < current || (closed && index === current);
        const now = index === current && !closed;
        return (
          <View key={stage.status} style={track.row}>
            <View style={track.nodeColumn}>
              {now ? (
                <Animated.View style={[track.current, { transform: [{ scale: land.interpolate({ inputRange: [0, 1], outputRange: [0.3, 1] }) }] }]}>
                  {arrived && live && <Halo size={16} />}
                  {stepped && !reduced && <Burst value={land} />}
                  <View style={track.currentCore} />
                </Animated.View>
              ) : (
                <View style={[track.node, reached ? track.reached : track.ahead, closed && index === LAST && track.final]} />
              )}
            </View>
            <Text style={[track.label, reached && track.labelReached, now && track.labelNow]} numberOfLines={1}>{stage.label}</Text>
            {now ? <Text style={track.now}>Now</Text> : null}
            <Text style={[track.index, now && track.indexNow]}>{String(index + 1).padStart(2, '0')}</Text>
          </View>
        );
      })}
    </View>
  );
}

/** A ring that bursts out of a node as it lands. */
function Burst({ value }: { value: Animated.Value }) {
  return (
    <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, track.center, {
      opacity: value.interpolate({ inputRange: [0, 0.2, 1], outputRange: [0, 0.8, 0] }),
      transform: [{ scale: value.interpolate({ inputRange: [0, 1], outputRange: [0.6, 3.2] }) }],
    }]}>
      <View style={track.burst} />
    </Animated.View>
  );
}

/** The line in miniature, for rows in My activity and on the lending desk. */
export function HandoffMini({ status }: { status: Status }) {
  const declined = status === 'declined';
  const closed = status === 'returned';
  const current = declined ? 0 : stageIndex(status);
  const fraction = current / LAST;
  return (
    <View accessible={false} style={mini.frame}>
      <View style={mini.track}>
        <View style={[mini.base, declined && mini.cut]} />
        {!declined && <View style={[mini.fill, { width: `${fraction * 100}%` }]} />}
        {loanStages.map((stage, index) => {
          const reached = index < current || (closed && index === current) || (declined && index === 0);
          const now = index === current && !closed && !declined;
          return (
            <View key={stage.status} style={[mini.slot, { left: `${(index / LAST) * 100}%` }]}>
              <View style={[mini.node, reached && mini.reached, now && mini.now, declined && index > 0 && mini.dim]} />
            </View>
          );
        })}
        {declined && <Text style={mini.slash}>//</Text>}
      </View>
      <Text style={[mini.count, isLive(status) && mini.countLive]}>
        {declined ? 'Declined' : `${String(current + 1).padStart(2, '0')}/${String(loanStages.length).padStart(2, '0')}`}
      </Text>
    </View>
  );
}

const isLive = (status: Status) => status !== 'returned' && status !== 'declined';

/** The torn edge between two parts of the pass: two half-circle notches and a dashed line between them. */
export function Perforation() {
  return (
    <View accessible={false} style={perf.row}>
      <View style={[perf.notch, perf.left]} />
      <View style={perf.dashes}>
        {Array.from({ length: 26 }, (_, dash) => <View key={dash} style={perf.dash} />)}
      </View>
      <View style={[perf.notch, perf.right]} />
    </View>
  );
}

const track = StyleSheet.create({
  frame: { position: 'relative', paddingVertical: 0 },
  row: { height: ROW, flexDirection: 'row', alignItems: 'center', gap: space.md },
  nodeColumn: { width: COLUMN, height: ROW, alignItems: 'center', justifyContent: 'center' },
  base: { position: 'absolute', left: COLUMN / 2 - stroke.line / 2, top: ROW / 2, width: stroke.line, backgroundColor: color.hairline },
  tick: { position: 'absolute', left: COLUMN / 2 + 5, width: 4, height: 1, backgroundColor: color.hairline },
  tickMajor: { width: 0 },
  fill: { position: 'absolute', left: COLUMN / 2 - stroke.line / 2, top: ROW / 2, width: stroke.line, backgroundColor: color.ice },
  pulse: { position: 'absolute', left: COLUMN / 2 - 9, top: ROW / 2 - 9, width: 18, height: 18, alignItems: 'center', justifyContent: 'center' },
  pulseGlow: { position: 'absolute', width: 18, height: 18, borderRadius: 9, backgroundColor: color.signalDeep, opacity: 0.28 },
  pulseCore: { width: 6, height: 6, borderRadius: 3, backgroundColor: color.signal },
  node: { width: 11, height: 11, borderRadius: 6 },
  reached: { backgroundColor: color.ice },
  ahead: { borderWidth: stroke.line, borderColor: color.rule, backgroundColor: color.ground },
  final: { width: 14, height: 14, borderRadius: 7, backgroundColor: color.ink },
  center: { alignItems: 'center', justifyContent: 'center' },
  current: { width: 20, height: 20, borderRadius: 10, borderWidth: stroke.line, borderColor: color.signal, alignItems: 'center',
    justifyContent: 'center', backgroundColor: color.ground },
  currentCore: { width: 8, height: 8, borderRadius: 4, backgroundColor: color.signal },
  burst: { width: 20, height: 20, borderRadius: 10, borderWidth: stroke.line, borderColor: color.signal },
  label: { ...type.body, color: color.muted, flex: 1, minWidth: 0 },
  labelReached: { color: color.ink2 },
  labelNow: { ...type.bodyStrong, color: color.ink },
  now: { ...type.mono, color: color.signal, textTransform: 'uppercase' },
  index: { ...type.mono, color: color.muted, width: 22, textAlign: 'right' },
  indexNow: { color: color.ink },
});

const mini = StyleSheet.create({
  frame: { flexDirection: 'row', alignItems: 'center', gap: space.md, marginTop: 3 },
  track: { flex: 1, maxWidth: 132, height: 12, marginHorizontal: 5, justifyContent: 'center' },
  base: { position: 'absolute', left: 0, right: 0, height: 1, backgroundColor: color.rule },
  cut: { right: '72%' },
  fill: { position: 'absolute', left: 0, height: 1.5, backgroundColor: color.ice },
  slot: { position: 'absolute', width: 0, alignItems: 'center' },
  node: { width: 7, height: 7, borderRadius: 4, borderWidth: 1, borderColor: color.rule, backgroundColor: color.ground },
  reached: { backgroundColor: color.ice, borderColor: color.ice },
  now: { width: 9, height: 9, borderRadius: 5, backgroundColor: color.signal, borderColor: color.signal },
  dim: { opacity: 0.4 },
  slash: { position: 'absolute', left: '28%', top: -3, fontSize: 11, lineHeight: 16, color: color.muted, fontFamily: type.mono.fontFamily },
  count: { ...type.mono, color: color.muted, textTransform: 'uppercase' },
  countLive: { color: color.ink2 },
});

const perf = StyleSheet.create({
  row: { height: 20, flexDirection: 'row', alignItems: 'center', marginHorizontal: -space.lg },
  notch: { width: 20, height: 20, borderRadius: radius.pill, backgroundColor: color.ground, borderWidth: stroke.hair, borderColor: color.rule },
  left: { marginLeft: -11 },
  right: { marginRight: -11 },
  dashes: { flex: 1, flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: space.sm },
  dash: { width: 5, height: 1, backgroundColor: color.rule },
});

