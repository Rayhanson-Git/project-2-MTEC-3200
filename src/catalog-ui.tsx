import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import type { Equipment } from './demo';
import { Icon, type IconName } from './icons';
import { categoryLabels } from './listing-data';
import { MemberAvatar } from './account';
import { PhotoPanel } from './listing-photo';
import { listingArt } from './illustrations';
import { haptic, usePressMotion } from './motion';
import { StatusTag, styles as ui, useFocusRing } from './ui';
import { color, radius, space, stroke, touch, type } from './tokens';

export function FilterChip({ label, icon, selected = false, expanded, disabled = false, spokenLabel, run }: {
  label: string;
  icon?: IconName;
  selected?: boolean;
  expanded?: boolean;
  disabled?: boolean;
  spokenLabel?: string;
  run: () => void;
}) {
  const ring = useFocusRing();
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={spokenLabel} accessibilityState={{ selected, expanded, disabled }} disabled={disabled}
      onPress={() => { haptic.tap(); run(); }} onFocus={ring.onFocus} onBlur={ring.onBlur}
      style={({ pressed }) => [styles.chip, selected && styles.chipSelected, pressed && styles.chipPressed,
        ring.focused && ui.focusRing, disabled && ui.disabled]}>
      {selected && !icon ? <View style={styles.chipNode} /> : null}
      {icon && <Icon name={icon} size={16} color={selected ? color.ink : color.ice} />}
      <Text style={[styles.chipLabel, selected && styles.chipLabelSelected]}>{label}</Text>
      {expanded !== undefined && <Icon name={expanded ? 'close' : 'forward'} size={14} color={color.muted} />}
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
  const ring = useFocusRing();
  const department = item.department === item.lender ? undefined : item.department;
  const identity = department ? `${department}, ${item.lender}` : item.lender;
  const tone = availability === 'Available' ? 'positive' : 'closed';
  const category = item.category ? categoryLabels[item.category] : undefined;

  return (
    <Pressable accessibilityRole="button" accessibilityLabel={`${item.name}, lent by ${identity}, pickup at ${item.pickupLocation}, ${availability}`}
      onPress={open} onPressIn={pressIn} onPressOut={pressOut} onFocus={ring.onFocus} onBlur={ring.onBlur} style={styles.cardTarget}>
      {({ pressed }) => (
        <Animated.View style={[styles.card, list && styles.listCard, pressed && styles.cardPressed, ring.focused && ui.focusRing,
          { transform: [{ scale }] }]}>
          <View style={list ? styles.listImage : styles.cover}>
            <PhotoPanel source={item.photos?.[0]?.source} height={list ? 92 : compact ? 132 : 172} crop edgeToEdge={!list} frame={!list && !compact}
              art={listingArt(item.category)} backdrop={item.category === 'audio' ? color.mediaAlt : color.media} />
            {!list && <View style={styles.coverBadge}><StatusTag label={availability} tone={tone} /></View>}
          </View>
          <View style={styles.cardBody}>
            {category && list ? <Text style={ui.kicker}>{category}</Text> : null}
            <Text style={styles.name} numberOfLines={2}>{item.name}</Text>
            <Text style={ui.caption} numberOfLines={1}>{department ?? item.lender}</Text>
            <View style={styles.pickupLine}>
              <Icon name="pin" color={color.ice} size={15} />
              <Text style={[ui.caption, styles.wrap]} numberOfLines={2}>{item.pickupLocation}</Text>
            </View>
            {list && <StatusTag label={availability} tone={tone} />}
          </View>
        </Animated.View>
      )}
    </Pressable>
  );
}

export function ListingSource({ item }: { item: Equipment }) {
  const affiliation = item.lenderProfile?.affiliation || item.department;
  return (
    <View style={styles.source}>
      <View style={styles.sourceRow}>
        <MemberAvatar name={item.lender} source={item.lenderProfile?.avatar} size={48} />
        <View style={ui.rowCopy}>
          <Text style={ui.infoLabel}>Lender</Text>
          <Text style={ui.section}>{item.lender}</Text>
          {affiliation && affiliation !== item.lender ? <Text style={ui.caption}>{affiliation}</Text> : null}
          {item.lenderProfile?.bio ? <Text style={ui.body}>{item.lenderProfile.bio}</Text> : null}
        </View>
      </View>
      <View style={[styles.sourceRow, styles.divider]}>
        <View style={styles.pinRing}><Icon name="pin" color={color.ink} size={20} /></View>
        <View style={ui.rowCopy}>
          <Text style={ui.infoLabel}>Pickup location</Text>
          <Text style={ui.label}>{item.pickupLocation}</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  chip: { maxWidth: '100%', flexDirection: 'row', alignItems: 'center', gap: 7, minHeight: touch, paddingHorizontal: space.md,
    paddingVertical: 6, borderRadius: radius.sm, borderColor: color.hairline, borderWidth: stroke.hair, backgroundColor: color.surface },
  chipSelected: { backgroundColor: color.raised, borderColor: color.ink2 },
  chipPressed: { backgroundColor: color.raised },
  chipNode: { width: 6, height: 6, borderRadius: 3, backgroundColor: color.signal },
  chipLabel: { ...type.label, fontSize: 14, color: color.ice, flexShrink: 1 },
  chipLabelSelected: { color: color.ink },
  cardTarget: { flex: 1, minWidth: 0 },
  card: { flex: 1, backgroundColor: color.surface, borderColor: color.hairline, borderWidth: stroke.hair, borderRadius: radius.md, overflow: 'hidden' },
  cardPressed: { borderColor: color.rule, backgroundColor: color.raised },
  cover: { position: 'relative' },
  coverBadge: { position: 'absolute', top: space.sm, left: space.sm, right: space.sm, alignItems: 'flex-start' },
  listCard: { flexDirection: 'row', alignItems: 'center', paddingLeft: space.md },
  listImage: { width: 92 },
  cardBody: { flex: 1, minWidth: 0, gap: 5, padding: space.md },
  name: { ...type.bodyStrong, color: color.ink },
  pickupLine: { flexDirection: 'row', alignItems: 'flex-start', gap: 5, marginTop: 2 },
  wrap: { flex: 1, minWidth: 0 },
  source: { borderTopWidth: stroke.hair, borderBottomWidth: stroke.hair, borderColor: color.hairline },
  sourceRow: { flexDirection: 'row', gap: space.md, alignItems: 'center', paddingHorizontal: space.xs, paddingVertical: space.md },
  divider: { borderTopColor: color.hairline, borderTopWidth: StyleSheet.hairlineWidth },
  pinRing: { width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center', borderWidth: stroke.hair, borderColor: color.rule },
});
