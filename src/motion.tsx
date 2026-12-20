// Motion for Handoff. Everything here moves only transform and opacity, and everything checks the system's
// reduce-motion setting: with it on, each piece renders in its finished, resting state and nothing loops.
import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import {
  AccessibilityInfo, Animated, Easing, Platform, StyleSheet, View, type StyleProp, type ViewStyle,
} from 'react-native';
import * as Haptics from 'expo-haptics';
import { color, motion, radius } from './tokens';

const ReduceMotion = createContext(true);
export const easeOut = Easing.bezier(...motion.easeOut);
export const easeInOut = Easing.bezier(...motion.easeInOut);
export const easeHop = Easing.bezier(...motion.easeHop);
// The web has no native animation module; asking for it there only prints a warning.
export const nativeDriver = Platform.OS !== 'web';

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

/** Fades and lifts its children into place once, after `delay` milliseconds. */
export function Reveal({ children, style, distance = 10, delay = 0, duration = motion.medium }: {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  distance?: number;
  delay?: number;
  duration?: number;
}) {
  const reduced = useReducedMotion();
  const value = useRef(new Animated.Value(reduced ? 1 : 0)).current;
  useEffect(() => {
    if (reduced) {
      value.setValue(1);
      return;
    }
    const animation = Animated.timing(value, { toValue: 1, duration, delay, easing: easeOut, useNativeDriver: nativeDriver });
    animation.start();
    return () => animation.stop();
  }, [reduced, value, delay, duration]);

  return (
    <Animated.View style={[style, {
      opacity: value.interpolate({ inputRange: [0, 1], outputRange: [0, 1] }),
      transform: [{ translateY: value.interpolate({ inputRange: [0, 1], outputRange: [distance, 0] }) }],
    }]}>
      {children}
    </Animated.View>
  );
}

/** The delay for the nth item of a list entering in sequence; long lists stop staggering after eight. */
export const stagger = (index: number) => Math.min(index, 8) * motion.stagger;

export function usePressMotion(depth = 0.97) {
  const reduced = useReducedMotion();
  const scale = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (reduced) {
      scale.stopAnimation();
      scale.setValue(1);
    }
    return () => scale.stopAnimation();
  }, [reduced, scale]);

  function animate(toValue: number, duration: number, easing = easeOut) {
    if (!reduced) Animated.timing(scale, { toValue, duration, easing, useNativeDriver: nativeDriver }).start();
  }

  return {
    scale,
    pressIn: () => animate(depth, motion.micro),
    pressOut: () => animate(1, motion.short, easeHop),
  };
}

/**
 * A value that runs from 0 to 1 over `duration`, then waits `rest` milliseconds and starts again.
 * It holds at `resting` while motion is reduced or `active` is false.
 */
export function useLoop(duration: number, { rest = 0, active = true, resting = 0, delay = 0 } = {}) {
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
      Animated.timing(value, { toValue: 1, duration, easing: Easing.linear, useNativeDriver: nativeDriver }),
      Animated.delay(rest),
    ]), { iterations: -1, resetBeforeIteration: true });
    const start = setTimeout(() => loop.start(), delay);
    return () => {
      clearTimeout(start);
      loop.stop();
    };
  }, [reduced, active, duration, rest, resting, delay, value]);
  return value;
}

/** A soft ring that breathes outward from a node. Hidden entirely when motion is reduced. */
export function Halo({ size, tint = color.signal, delay = 0 }: { size: number; tint?: string; delay?: number }) {
  const reduced = useReducedMotion();
  const value = useLoop(motion.breathe, { delay });
  if (reduced) return null;
  return (
    <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, {
      alignItems: 'center', justifyContent: 'center',
      opacity: value.interpolate({ inputRange: [0, 0.15, 1], outputRange: [0, 0.55, 0] }),
      transform: [{ scale: value.interpolate({ inputRange: [0, 1], outputRange: [0.8, 2.4] }) }],
    }]}>
      <View style={{ width: size, height: size, borderRadius: size / 2, borderWidth: 1.5, borderColor: tint }} />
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
  const value = useLoop(motion.shimmer * 2, { resting: 0.5 });
  return (
    <Animated.View accessible={false} style={[{ width: width ?? '100%', height, borderRadius: round, backgroundColor: color.raised,
      opacity: value.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0.45, 0.9, 0.45] }) }, style]} />
  );
}

/** A thin line with a short bright segment sweeping across it, shown while records update. */
export function ScanLine({ width = 64 }: { width?: number }) {
  const reduced = useReducedMotion();
  const value = useLoop(motion.shimmer, { rest: 200 });
  const segment = Math.round(width * 0.35);
  return (
    <View style={{ width, height: 2, borderRadius: 1, backgroundColor: color.hairline, overflow: 'hidden' }}>
      <Animated.View style={{ width: segment, height: 2, borderRadius: 1, backgroundColor: color.signal,
        transform: [{ translateX: reduced ? (width - segment) / 2
          : value.interpolate({ inputRange: [0, 1], outputRange: [-segment, width] }) }] }} />
    </View>
  );
}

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
