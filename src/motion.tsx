import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { AccessibilityInfo, Animated, Easing, type StyleProp, type ViewStyle } from 'react-native';

const ReduceMotion = createContext(true);
const easeOut = Easing.bezier(0.16, 1, 0.3, 1);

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

export function Reveal({ children, style, distance = 8 }: {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  distance?: number;
}) {
  const reduced = useContext(ReduceMotion);
  const value = useRef(new Animated.Value(reduced ? 1 : 0)).current;
  useEffect(() => {
    if (reduced) {
      value.setValue(1);
      return;
    }
    const animation = Animated.timing(value, { toValue: 1, duration: 220, easing: easeOut, useNativeDriver: true });
    animation.start();
    return () => animation.stop();
  }, [reduced, value]);

  return (
    <Animated.View style={[style, {
      opacity: value.interpolate({ inputRange: [0, 1], outputRange: [0.84, 1] }),
      transform: [{ translateY: value.interpolate({ inputRange: [0, 1], outputRange: [distance, 0] }) }],
    }]}>
      {children}
    </Animated.View>
  );
}

export function usePressMotion() {
  const reduced = useContext(ReduceMotion);
  const scale = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (reduced) {
      scale.stopAnimation();
      scale.setValue(1);
    }
    return () => scale.stopAnimation();
  }, [reduced, scale]);

  function animate(toValue: number, duration: number) {
    if (!reduced) Animated.timing(scale, { toValue, duration, easing: easeOut, useNativeDriver: true }).start();
  }

  return {
    scale,
    pressIn: () => animate(0.968, 105),
    pressOut: () => animate(1, 155),
  };
}
