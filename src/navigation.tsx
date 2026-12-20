import { useEffect, useRef, useState } from 'react';
import { Animated, Pressable, StyleSheet, Text, View, type LayoutChangeEvent } from 'react-native';
import type { Role, Route } from './demo';
import { Icon, type IconName } from './icons';
import { easeOut, haptic, nativeDriver, useReducedMotion } from './motion';
import { styles as ui, useFocusRing } from './ui';
import { color, motion, radius, space, stroke, type } from './tokens';

type Destination = { label: string; icon: IconName; route: Route };
const PAD = 4;

export function Navigation({ role, page, disabled, open }: {
  role: Role;
  page: Route['page'];
  disabled: boolean;
  open: (route: Route) => void;
}) {
  const destinations: Destination[] = [{ label: 'Home', icon: 'home', route: { page: 'home' } }];
  if (role === 'borrower') {
    destinations.push(
      { label: 'Browse', icon: 'search', route: { page: 'equipment' } },
      { label: 'My activity', icon: 'activity', route: { page: 'activity' } },
    );
  } else {
    destinations.push({ label: role === 'lender' ? 'Lending desk' : 'Handoffs', icon: 'desk', route: { page: 'desk', role } });
  }
  destinations.push({ label: 'Account', icon: 'account', route: { page: 'account' } });

  const reduced = useReducedMotion();
  const [width, setWidth] = useState(0);
  const selected = Math.max(0, destinations.findIndex(destination => destination.route.page === page));
  const slot = width > 0 ? (width - PAD * 2) / destinations.length : 0;
  const position = useRef(new Animated.Value(selected)).current;

  useEffect(() => {
    if (reduced) {
      position.setValue(selected);
      return;
    }
    const animation = Animated.timing(position, { toValue: selected, duration: motion.medium, easing: easeOut, useNativeDriver: nativeDriver });
    animation.start();
    return () => animation.stop();
  }, [selected, reduced, position]);

  const translateX = position.interpolate({ inputRange: [0, Math.max(1, destinations.length - 1)],
    outputRange: [0, slot * Math.max(1, destinations.length - 1)] });

  return (
    <View style={styles.dock}>
      <View style={styles.bar} accessibilityRole="tablist" onLayout={(event: LayoutChangeEvent) => setWidth(event.nativeEvent.layout.width)}>
        {slot > 0 && (
          <Animated.View pointerEvents="none" style={[styles.indicator, { width: slot, transform: [{ translateX }] }]}>
            <View style={styles.indicatorPlate} />
            <View style={styles.indicatorMark} />
          </Animated.View>
        )}
        {destinations.map((destination, index) => (
          <Tab key={destination.label} destination={destination} selected={index === selected} disabled={disabled}
            open={() => { if (index !== selected) { haptic.tap(); open(destination.route); } }} />
        ))}
      </View>
    </View>
  );
}

function Tab({ destination, selected, disabled, open }: { destination: Destination; selected: boolean; disabled: boolean; open: () => void }) {
  const ring = useFocusRing();
  return (
    <Pressable accessibilityRole="tab" accessibilityState={{ selected, disabled }} disabled={disabled}
      onPress={open} onFocus={ring.onFocus} onBlur={ring.onBlur}
      style={({ pressed }) => [styles.tab, pressed && styles.pressed, ring.focused && ui.focusRing]}>
      <Icon name={destination.icon} color={selected ? color.ink : color.muted} size={21} />
      <Text style={[styles.label, selected && styles.selectedLabel]} numberOfLines={1}>{destination.label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  dock: { paddingHorizontal: space.md, paddingTop: space.xs, paddingBottom: space.sm },
  bar: {
    width: '100%', alignSelf: 'center', maxWidth: 562, flexDirection: 'row', padding: PAD,
    borderWidth: stroke.hair, borderRadius: radius.xl, borderColor: color.rule, backgroundColor: color.night,
  },
  indicator: { position: 'absolute', left: PAD, top: PAD, bottom: PAD, alignItems: 'center' },
  indicatorPlate: { ...StyleSheet.absoluteFill, borderRadius: radius.xl - PAD, backgroundColor: color.raised },
  indicatorMark: { width: 18, height: 2, borderRadius: 1, marginTop: 3, backgroundColor: color.signal },
  tab: { flex: 1, minWidth: 0, minHeight: 56, paddingHorizontal: 2, paddingVertical: 7, alignItems: 'center', justifyContent: 'center',
    gap: 4, borderRadius: radius.xl - PAD, borderWidth: stroke.bold, borderColor: 'transparent' },
  pressed: { opacity: 0.7 },
  label: { ...type.caption, fontFamily: type.label.fontFamily, fontSize: 12, lineHeight: 15, textAlign: 'center', color: color.muted },
  selectedLabel: { color: color.ink },
});
