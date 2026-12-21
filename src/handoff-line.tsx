// The loan's five stages, as the pass draws them: a short vertical stepper of round badges joined by a thick, soft
// track. Stages behind are ticked, the current stage wears its status colour and breathes gently, and stages ahead
// wait in grey with their number. When a loan steps forward while you watch, the track grows to the new stage and
// its badge springs into place with a ring. With reduce motion on, the stepper is drawn finished and still.
import { useEffect, useRef, useState } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';
import type { Status } from './demo';
import { Icon, type IconName } from './icons';
import { loanStages, stageIndex, stageReadout, statusTone } from './loan-stages';
import { Halo, easeOut, haptic, nativeDriver, spring, useReducedMotion } from './motion';
import { makeStyles, useTheme } from './theme';
import { motion, radius, space, type } from './tokens';
import { toneColors } from './ui';

const ROW = 52;
const BADGE = 32;
const LAST = loanStages.length - 1;
const stageIcons: IconName[] = ['note', 'calendar', 'box', 'return', 'checkCircle'];

/** The full stepper, top to bottom, with every stage named. */
export function HandoffTrack({ status, from }: { status: Status; from?: Status }) {
  const s = useTrackStyles();
  const { color } = useTheme();
  const reduced = useReducedMotion();
  const current = Math.max(0, stageIndex(status));
  const closed = status === 'returned';
  const live = !closed && status !== 'declined';
  const tone = toneColors(color, statusTone(status));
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
      Animated.timing(progress, { toValue: current, duration: motion.long, easing: easeOut, useNativeDriver: nativeDriver }),
      spring(land, 1, 'bouncy'),
    ]);
    const buzz = setTimeout(() => haptic.success(), motion.short + motion.long);
    animation.start(({ finished }) => { if (finished) setArrived(true); });
    return () => { animation.stop(); clearTimeout(buzz); };
  }, [reduced, stepped, current, progress, land]);

  const span = LAST * ROW;
  const fill = progress.interpolate({ inputRange: [0, LAST], outputRange: [0.001, 1] });
  const shift = progress.interpolate({ inputRange: [0, LAST], outputRange: [-span / 2, 0] });

  return (
    <View accessible accessibilityRole="progressbar" accessibilityLabel={`Loan progress. ${stageReadout(status)}`}
      accessibilityValue={{ min: 1, max: loanStages.length, now: current + 1 }}>
      <View style={[s.track, { height: span }]} />
      <View style={[s.trackClip, { height: span }]}>
        <Animated.View style={[s.fill, { height: span, transform: [{ translateY: shift }, { scaleY: fill }] }]} />
      </View>
      {loanStages.map((stage, index) => {
        const done = index < current || closed;
        const now = index === current && !closed;
        return (
          <View key={stage.status} style={s.row}>
            <View style={s.badgeColumn}>
              {now ? (
                <Animated.View style={[s.badge, { backgroundColor: tone.ink, transform: [{ scale: land.interpolate({ inputRange: [0, 1], outputRange: [0.4, 1] }) }] }]}>
                  {arrived && live && <Halo size={BADGE} tint={tone.ink} />}
                  {stepped && !reduced && <Burst value={land} tint={tone.ink} />}
                  <Icon name={stageIcons[index]} color={tone.surface} size={17} weight={2.4} />
                </Animated.View>
              ) : done ? (
                <View style={[s.badge, s.badgeDone, closed && index === LAST && s.badgeFinal]}>
                  <Icon name="check" color={closed && index === LAST ? color.onBrand : color.brandInk} size={16} weight={2.8} />
                </View>
              ) : (
                <View style={[s.badge, s.badgeAhead]}><Text style={s.number}>{index + 1}</Text></View>
              )}
            </View>
            <Text style={[s.label, done && s.labelDone, now && s.labelNow]} numberOfLines={2}>{stage.label}</Text>
            {now ? <View style={[s.now, { backgroundColor: tone.surface }]}><Text style={[s.nowText, { color: tone.ink }]}>Now</Text></View> : null}
          </View>
        );
      })}
    </View>
  );
}

/** A ring that bursts out of a badge as it lands. */
function Burst({ value, tint }: { value: Animated.Value; tint: string }) {
  return (
    <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, { alignItems: 'center', justifyContent: 'center',
      opacity: value.interpolate({ inputRange: [0, 0.3, 1], outputRange: [0, 0.7, 0], extrapolate: 'clamp' }),
      transform: [{ scale: value.interpolate({ inputRange: [0, 1], outputRange: [0.8, 2.6], extrapolate: 'clamp' }) }],
    }]}>
      <View style={{ width: BADGE, height: BADGE, borderRadius: BADGE / 2, borderWidth: 3, borderColor: tint }} />
    </Animated.View>
  );
}

/** The stages as five soft segments, for rows in My activity, on the desk and at home. */
export function HandoffProgress({ status }: { status: Status }) {
  const s = useMiniStyles();
  const { color } = useTheme();
  const declined = status === 'declined';
  const current = declined ? 0 : stageIndex(status);
  const tone = toneColors(color, statusTone(status));
  return (
    <View accessible={false} style={s.bar}>
      {loanStages.map((stage, index) => {
        const filled = index <= current;
        return <View key={stage.status} style={[s.segment, filled && { backgroundColor: tone.ink }]} />;
      })}
    </View>
  );
}

const useTrackStyles = makeStyles(color => ({
  track: { position: 'absolute', left: BADGE / 2 - 2, top: ROW / 2, width: 4, borderRadius: 2, backgroundColor: color.line },
  trackClip: { position: 'absolute', left: BADGE / 2 - 2, top: ROW / 2, width: 4, borderRadius: 2, overflow: 'hidden' },
  fill: { width: 4, backgroundColor: color.brand, opacity: 0.55 },
  row: { height: ROW, flexDirection: 'row', alignItems: 'center', gap: space.md },
  badgeColumn: { width: BADGE, height: BADGE, alignItems: 'center', justifyContent: 'center' },
  badge: { width: BADGE, height: BADGE, borderRadius: BADGE / 2, alignItems: 'center', justifyContent: 'center' },
  badgeDone: { backgroundColor: color.tint },
  badgeFinal: { backgroundColor: color.brand },
  badgeAhead: { backgroundColor: color.sunken, borderWidth: 2, borderColor: color.line },
  number: { ...type.small, color: color.muted },
  label: { ...type.body, color: color.muted, flex: 1, minWidth: 0 },
  labelDone: { color: color.ink2 },
  labelNow: { ...type.bodyStrong, color: color.ink },
  now: { paddingHorizontal: 10, paddingVertical: 3, borderRadius: radius.pill },
  nowText: { ...type.small },
}));

const useMiniStyles = makeStyles(color => ({
  bar: { flexDirection: 'row', gap: 4, maxWidth: 170, marginTop: 4 },
  segment: { flex: 1, height: 6, borderRadius: 3, backgroundColor: color.line },
}));
