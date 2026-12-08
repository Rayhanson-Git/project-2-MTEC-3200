import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { Role, Route } from './demo';
import { Icon, type IconName } from './icons';
import { colors } from './ui';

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
      { label: 'Equipment', icon: 'equipment', route: { page: 'equipment' } },
      { label: 'My activity', icon: 'activity', route: { page: 'activity' } },
    );
  } else {
    destinations.push({ label: role === 'lender' ? 'Lending desk' : 'Handoffs', icon: 'desk', route: { page: 'desk', role } });
  }

  return (
    <View style={styles.bar} accessibilityRole="tablist">
      {destinations.map(destination => {
        const selected = destination.route.page === page;
        return (
          <Pressable key={destination.label} accessibilityRole="tab"
            accessibilityState={{ selected, disabled }} disabled={disabled}
            onPress={() => { if (!selected) open(destination.route); }}
            style={({ pressed }) => [styles.tab, selected && styles.selected, pressed && styles.pressed]}>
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
    width: '100%', maxWidth: 590, alignSelf: 'center', flexDirection: 'row', paddingHorizontal: 12,
    paddingTop: 6, paddingBottom: 4, gap: 6, borderTopWidth: 1, borderColor: colors.line, backgroundColor: colors.background,
  },
  tab: { flex: 1, minWidth: 0, minHeight: 54, paddingHorizontal: 4, paddingVertical: 6, alignItems: 'center', justifyContent: 'center', gap: 3, borderRadius: 9 },
  selected: { backgroundColor: colors.raised },
  pressed: { opacity: 0.76 },
  label: { fontSize: 12, fontWeight: '700', textAlign: 'center', color: colors.muted },
  selectedLabel: { color: colors.accent },
});
