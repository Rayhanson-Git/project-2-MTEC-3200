import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { Role, Route } from './demo';
import { Icon, type IconName } from './icons';
import { colors } from './ui';
import { Reveal } from './motion';

type Destination = { label: string; icon: IconName; route: Route };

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

  return (
    <View style={styles.bar} accessibilityRole="tablist">
      {destinations.map(destination => {
        const selected = destination.route.page === page;
        return (
          <Pressable key={destination.label} accessibilityRole="tab"
            accessibilityState={{ selected, disabled }} disabled={disabled}
            onPress={() => { if (!selected) open(destination.route); }}
            style={({ pressed }) => [styles.tab, selected && styles.selected, pressed && styles.pressed]}>
            {selected && <Reveal style={styles.indicator} distance={3}><View style={styles.indicatorMark} /></Reveal>}
            <Icon name={destination.icon} color={selected ? colors.accent : colors.muted} />
            <Text style={[styles.label, selected && styles.selectedLabel]}>{destination.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    width: '94%', alignSelf: 'center', maxWidth: 562, marginTop: 3, marginBottom: 5,
    flexDirection: 'row', padding: 4, gap: 3, borderWidth: 1, borderRadius: 22,
    borderColor: colors.line, backgroundColor: colors.surface,
  },
  tab: { flex: 1, minWidth: 0, minHeight: 54, paddingHorizontal: 3, paddingVertical: 6, alignItems: 'center', justifyContent: 'center', gap: 3, borderRadius: 17 },
  selected: { backgroundColor: colors.raised },
  pressed: { opacity: 0.76 },
  indicator: { position: 'absolute', top: 1, left: 0, right: 0, alignItems: 'center' },
  indicatorMark: { width: 16, height: 2, borderRadius: 1, backgroundColor: colors.accent },
  label: { fontSize: 12, fontWeight: '700', textAlign: 'center', color: colors.muted },
  selectedLabel: { color: colors.accent },
});
