import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import type { Equipment } from './demo';
import { Icon, type IconName } from './icons';
import { categoryLabels } from './listing-data';
import { MemberAvatar } from './account';
import { PhotoPanel } from './listing-photo';
import { listingArt } from './illustrations';
import { usePressMotion } from './motion';
import { colors, StatusTag, styles as ui } from './ui';

export function FilterChip({ label, icon, selected = false, expanded, disabled = false, run }: {
  label: string;
  icon?: IconName;
  selected?: boolean;
  expanded?: boolean;
  disabled?: boolean;
  run: () => void;
}) {
  return (
    <Pressable accessibilityRole="button" accessibilityState={{ selected, expanded, disabled }} disabled={disabled}
      onPress={run} style={({ pressed }) => [styles.chip, selected && styles.chipSelected, (pressed || disabled) && ui.dim]}>
      {icon && <Icon name={icon} size={16} color={selected ? colors.mint : colors.muted} />}
      <Text style={[styles.chipLabel, selected && styles.chipLabelSelected]}>{label}</Text>
    </Pressable>
  );
}

export function CatalogCard({ item, availability, compact, list, open }: {
  item: Equipment;
  availability: string;
  compact: boolean;
  list?: boolean;
  open: () => void;
}) {
  const { scale, pressIn, pressOut } = usePressMotion();
  const department = item.department === item.lender ? undefined : item.department;
  const identity = department ? `${department}, ${item.lender}` : item.lender;

  return (
    <Pressable accessibilityRole="button" accessibilityLabel={`${item.name}, lent by ${identity}, pickup at ${item.pickupLocation}, ${availability}`}
      onPress={open} onPressIn={pressIn} onPressOut={pressOut} style={styles.cardTarget}>
      <Animated.View style={[styles.card, list && styles.listCard, { transform: [{ scale }] }]}>
        <View style={list ? styles.listImage : styles.cover}>
          <PhotoPanel source={item.photos?.[0]?.source} height={list ? 98 : compact ? 142 : 172} crop edgeToEdge={!list}
            art={listingArt(item.category)}
            backdrop={item.category === 'audio' ? colors.mediaAlt : colors.media} />
          {!list && <View style={styles.coverBadge}>
            <StatusTag label={availability} tone={availability === 'Available' ? 'positive' : 'neutral'} />
          </View>}
        </View>
        <View style={styles.cardBody}>
          <Text style={ui.section} numberOfLines={2}>{item.name}</Text>
          {item.category && list ? <Text style={styles.category}>{categoryLabels[item.category]}</Text> : null}
          <Text style={ui.caption} numberOfLines={1}>{department ?? item.lender}</Text>
          <View style={styles.pickupLine}>
            <Icon name="pin" color={colors.mint} size={15} />
            <Text style={[ui.caption, styles.wrap]} numberOfLines={2}>{item.pickupLocation}</Text>
          </View>
          {list && <StatusTag label={availability} tone={availability === 'Available' ? 'positive' : 'neutral'} />}
        </View>
      </Animated.View>
    </Pressable>
  );
}

export function ListingSource({ item }: { item: Equipment }) {
  const affiliation = item.lenderProfile?.affiliation || item.department;
  return (
    <View style={styles.source}>
      <View style={styles.sourceRow}>
        <MemberAvatar name={item.lender} source={item.lenderProfile?.avatar} size={44} />
        <View style={ui.rowCopy}>
          <Text style={ui.caption}>Lender</Text>
          <Text style={ui.label}>{item.lender}</Text>
          {affiliation && affiliation !== item.lender ? <Text style={ui.caption}>{affiliation}</Text> : null}
          {item.lenderProfile?.bio ? <Text style={ui.body}>{item.lenderProfile.bio}</Text> : null}
        </View>
      </View>
      <View style={[styles.sourceRow, styles.divider]}>
        <Icon name="pin" color={colors.mint} />
        <View style={ui.rowCopy}>
          <Text style={ui.caption}>Pickup location</Text>
          <Text style={ui.label}>{item.pickupLocation}</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  chip: { maxWidth: '100%', flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: 44, paddingHorizontal: 11,
    paddingVertical: 6, borderRadius: 9, borderColor: colors.line, borderWidth: 1, backgroundColor: colors.surface },
  chipSelected: { backgroundColor: colors.raised, borderColor: colors.mint },
  chipLabel: { fontSize: 13, fontWeight: '700', color: colors.muted, flexShrink: 1 },
  chipLabelSelected: { color: colors.mint },
  cardTarget: { flex: 1, minWidth: 0 },
  card: { flex: 1, backgroundColor: colors.surface, borderColor: colors.line, borderWidth: 1, borderRadius: 15, overflow: 'hidden' },
  cover: { position: 'relative' },
  coverBadge: { position: 'absolute', top: 7, left: 7, right: 7, alignItems: 'flex-start' },
  listCard: { flexDirection: 'row', alignItems: 'center' },
  listImage: { width: 98, marginLeft: 10 },
  cardBody: { flex: 1, minWidth: 0, gap: 5, padding: 11 },
  category: { color: colors.mint, fontSize: 13, fontWeight: '700' },
  pickupLine: { flexDirection: 'row', alignItems: 'flex-start', gap: 5, marginTop: 2 },
  wrap: { flex: 1, minWidth: 0 },
  source: { borderTopWidth: 1, borderBottomWidth: 1, borderColor: colors.line },
  sourceRow: { flexDirection: 'row', gap: 11, alignItems: 'center', paddingHorizontal: 4, paddingVertical: 11 },
  divider: { borderTopColor: colors.line, borderTopWidth: StyleSheet.hairlineWidth },
});
