// Motion for Handoff. Everything here moves only transform and opacity, and everything checks the system's
// reduce-motion setting: with it on, each piece renders in its finished, resting state and nothing loops.
// Things that move or grow use springs; fades use easing curves, which never overshoot.
import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import {
  AccessibilityInfo, Animated, Easing, Platform, StyleSheet, View, type StyleProp, type ViewStyle,
} from 'react-native';
import * as Haptics from 'expo-haptics';
import { useTheme } from './theme';
import { motion, radius } from './tokens';

const ReduceMotion = createContext(true);
export const easeOut = Easing.bezier(...motion.easeOut);
export const easeInOut = Easing.bezier(...motion.easeInOut);
// The web has no native animation module; asking for it there only prints a warning.
export const nativeDriver = Platform.OS !== 'web';

export function spring(value: Animated.Value, toValue: number, kind: keyof typeof motion.spring = 'gentle') {
  return Animated.spring(value, { toValue, ...motion.spring[kind], useNativeDriver: nativeDriver });
}

export function MotionProvider({ children }: { children: ReactNode }) {
  const [reduced, setReduced] = useState(true);
  useEffect(() => {
    let active = true;
    let changed = false;
    const subscription = AccessibilityInfo.addEventListener('reduceMotionChanged', value => {
      changed = true;
      setReduced(value);
    });
    void AccessibilityInfo.isReduceMotionEnabled().then(value => {
      if (active && !changed) setReduced(value);
    }).catch(() => undefined);
    return () => {
      active = false;
      subscription.remove();
    };
  }, []);
  return <ReduceMotion.Provider value={reduced}>{children}</ReduceMotion.Provider>;
}

export function useReducedMotion() {
  return useContext(ReduceMotion);
}

/** Fades its children in and lets them settle into place on a soft spring, once, after `delay` milliseconds. */
export function Reveal({ children, style, distance = 12, delay = 0, duration = motion.medium }: {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  distance?: number;
  delay?: number;
  duration?: number;
}) {
  const reduced = useReducedMotion();
  const fade = useRef(new Animated.Value(reduced ? 1 : 0)).current;
  const lift = useRef(new Animated.Value(reduced ? 0 : distance)).current;
  useEffect(() => {
    if (reduced) {
      fade.setValue(1);
      lift.setValue(0);
      return;
    }
    const animation = Animated.parallel([
      Animated.timing(fade, { toValue: 1, duration, delay, easing: easeOut, useNativeDriver: nativeDriver }),
      Animated.sequence([Animated.delay(delay), spring(lift, 0)]),
    ]);
    animation.start();
    return () => animation.stop();
  }, [reduced, fade, lift, delay, duration]);

  return (
    <Animated.View style={[style, { opacity: fade, transform: [{ translateY: lift }] }]}>
      {children}
    </Animated.View>
  );
}

/** The delay for the nth item of a list entering in sequence; long lists stop staggering after eight. */
export const stagger = (index: number) => Math.min(index, 8) * motion.stagger;

/** A press that sinks a little and springs back. */
export function usePressMotion(depth = 0.96) {
  const reduced = useReducedMotion();
  const scale = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (reduced) {
      scale.stopAnimation();
      scale.setValue(1);
    }
    return () => scale.stopAnimation();
  }, [reduced, scale]);

  return {
    scale,
    pressIn: () => { if (!reduced) spring(scale, depth, 'press').start(); },
    pressOut: () => { if (!reduced) spring(scale, 1, 'bouncy').start(); },
  };
}

/**
 * A value that runs from 0 to 1 over `duration`, then waits `rest` milliseconds and starts again.
 * It holds at `resting` while motion is reduced or `active` is false.
 */
export function useLoop(duration: number, { rest = 0, active = true, resting = 0, delay = 0, easing = Easing.linear } = {}) {
  const reduced = useReducedMotion();
  const value = useRef(new Animated.Value(resting)).current;
  useEffect(() => {
    if (reduced || !active) {
      value.stopAnimation();
      value.setValue(resting);
      return;
    }
    value.setValue(0);
    const loop = Animated.loop(Animated.sequence([
      Animated.timing(value, { toValue: 1, duration, easing, useNativeDriver: nativeDriver }),
      Animated.delay(rest),
    ]), { iterations: -1, resetBeforeIteration: true });
    const start = setTimeout(() => loop.start(), delay);
    return () => {
      clearTimeout(start);
      loop.stop();
    };
  }, [reduced, active, duration, rest, resting, delay, value, easing]);
  return value;
}

/** A soft ring that breathes outward from the current step. Hidden entirely when motion is reduced. */
export function Halo({ size, tint, delay = 0 }: { size: number; tint: string; delay?: number }) {
  const reduced = useReducedMotion();
  const value = useLoop(motion.breathe, { delay, easing: easeOut });
  if (reduced) return null;
  return (
    <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, {
      alignItems: 'center', justifyContent: 'center',
      opacity: value.interpolate({ inputRange: [0, 0.15, 1], outputRange: [0, 0.45, 0] }),
      transform: [{ scale: value.interpolate({ inputRange: [0, 1], outputRange: [0.9, 1.9] }) }],
    }]}>
      <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: tint }} />
    </Animated.View>
  );
}

/** A gentle up-and-down drift for illustrations. Still when motion is reduced. */
export function Float({ children, distance = 5, delay = 0, style }: {
  children: ReactNode;
  distance?: number;
  delay?: number;
  style?: StyleProp<ViewStyle>;
}) {
  const value = useLoop(motion.float, { delay, easing: Easing.inOut(Easing.sin) });
  return (
    <Animated.View style={[style, { transform: [{ translateY: value.interpolate({
      inputRange: [0, 0.5, 1], outputRange: [0, -distance, 0] }) }] }]}>
      {children}
    </Animated.View>
  );
}

/** A placeholder block that glows gently while content loads. Static when motion is reduced. */
export function Skeleton({ width, height, round = radius.sm, style }: {
  width?: ViewStyle['width'];
  height: number;
  round?: number;
  style?: StyleProp<ViewStyle>;
}) {
  const { color } = useTheme();
  const value = useLoop(motion.shimmer * 2, { resting: 0.5 });
  return (
    <Animated.View accessible={false} style={[{ width: width ?? '100%', height, borderRadius: round, backgroundColor: color.tint,
      opacity: value.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0.5, 1, 0.5] }) }, style]} />
  );
}

/** Three dots hopping in turn, shown while records update. Three still dots when motion is reduced. */
export function LoadingDots({ tint }: { tint: string }) {
  const value = useLoop(motion.bounce, { rest: 240 });
  return (
    <View accessible={false} style={dots.row}>
      {[0, 1, 2].map(index => {
        const start = index * 0.22;
        return (
          <Animated.View key={index} style={[dots.dot, { backgroundColor: tint, transform: [{ translateY: value.interpolate({
            inputRange: [0, start, start + 0.2, start + 0.4, 1], outputRange: [0, 0, -5, 0, 0] }) }] }]} />
        );
      })}
    </View>
  );
}

/**
 * A small burst of confetti from the middle of its parent, once, when a loan is approved or comes back.
 * It is decoration only: with reduce motion on it draws nothing, and the screen is already complete without it.
 */
export function Celebration({ colors, size = 160 }: { colors: string[]; size?: number }) {
  const reduced = useReducedMotion();
  const value = useRef(new Animated.Value(0)).current;
  const [pieces] = useState(() => Array.from({ length: 18 }, (_, index) => {
    const angle = (index / 18) * Math.PI * 2 + (index % 3) * 0.21;
    const reach = size * (0.32 + ((index * 37) % 10) / 34);
    return {
      x: Math.cos(angle) * reach,
      y: Math.sin(angle) * reach * 0.8,
      spin: ((index * 53) % 360) - 180,
      round: index % 3 === 0,
      wide: index % 3 === 1,
      color: colors[index % colors.length],
    };
  }));
  useEffect(() => {
    if (reduced) return;
    const animation = Animated.timing(value, { toValue: 1, duration: motion.celebrate, easing: Easing.out(Easing.quad), useNativeDriver: nativeDriver });
    animation.start();
    return () => animation.stop();
  }, [reduced, value]);
  if (reduced) return null;
  return (
    <View pointerEvents="none" accessible={false} style={[StyleSheet.absoluteFill, dots.center]}>
      {pieces.map((piece, index) => (
        <Animated.View key={index} style={{
          position: 'absolute', width: piece.wide ? 12 : 8, height: piece.round ? 8 : 5, borderRadius: piece.round ? 4 : 1.5,
          backgroundColor: piece.color,
          opacity: value.interpolate({ inputRange: [0, 0.08, 0.7, 1], outputRange: [0, 1, 1, 0] }),
          transform: [
            { translateX: value.interpolate({ inputRange: [0, 1], outputRange: [0, piece.x] }) },
            { translateY: value.interpolate({ inputRange: [0, 0.6, 1], outputRange: [0, piece.y, piece.y + 26] }) },
            { rotate: value.interpolate({ inputRange: [0, 1], outputRange: ['0deg', `${piece.spin}deg`] }) },
            { scale: value.interpolate({ inputRange: [0, 0.15, 1], outputRange: [0.3, 1, 0.8] }) },
          ],
        }} />
      ))}
    </View>
  );
}

const dots = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 5, height: 16 },
  dot: { width: 7, height: 7, borderRadius: 4 },
  center: { alignItems: 'center', justifyContent: 'center' },
});

// Haptics mark the moments that change a loan. The web has none, and a phone without them is fine.
export const haptic = {
  tap() {
    if (Platform.OS !== 'web') void Haptics.selectionAsync().catch(() => undefined);
  },
  success() {
    if (Platform.OS !== 'web') void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => undefined);
  },
  warning() {
    if (Platform.OS !== 'web') void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(() => undefined);
  },
};
