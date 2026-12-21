import { useEffect, useRef, useState } from 'react';
import { Animated, Pressable, Text, View, type LayoutChangeEvent } from 'react-native';
import type { Role, Route } from './demo';
import { Icon, type IconName } from './icons';
import { haptic, spring, useReducedMotion } from './motion';
import { makeStyles, useTheme } from './theme';
import { useFocusRing, useUi } from './ui';
import { radius, space, stroke, type } from './tokens';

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

  const styles = useStyles();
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
    const animation = spring(position, selected, 'gentle');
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
  const styles = useStyles();
  const ui = useUi();
  const { color } = useTheme();
  const ring = useFocusRing();
  return (
    <Pressable accessibilityRole="tab" accessibilityState={{ selected, disabled }} disabled={disabled}
      onPress={open} onFocus={ring.onFocus} onBlur={ring.onBlur}
      style={({ pressed }) => [styles.tab, pressed && styles.pressed, ring.focused && ui.focusRing]}>
      <Icon name={destination.icon} color={selected ? color.brandInk : color.muted} size={22} weight={selected ? 2.4 : 2} />
      <Text style={[styles.label, selected && styles.selectedLabel]} numberOfLines={1}>{destination.label}</Text>
    </Pressable>
  );
}

const useStyles = makeStyles((color, { shadow }) => ({
  dock: { paddingHorizontal: space.md, paddingTop: space.xs, paddingBottom: space.sm },
  bar: {
    width: '100%', alignSelf: 'center', maxWidth: 562, flexDirection: 'row', padding: PAD,
    borderRadius: radius.xl, backgroundColor: color.surface, boxShadow: shadow.float,
  },
  indicator: { position: 'absolute', left: PAD, top: PAD, bottom: PAD, alignItems: 'center' },
  indicatorPlate: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, borderRadius: radius.xl - PAD, backgroundColor: color.tint },
  tab: { flex: 1, minWidth: 0, minHeight: 58, paddingHorizontal: 2, paddingVertical: 7, alignItems: 'center', justifyContent: 'center',
    gap: 3, borderRadius: radius.xl - PAD, borderWidth: stroke.bold, borderColor: 'transparent' },
  pressed: { opacity: 0.7 },
  label: { ...type.small, fontSize: 12, lineHeight: 15, textAlign: 'center', color: color.muted },
  selectedLabel: { color: color.brandInk },
}));
