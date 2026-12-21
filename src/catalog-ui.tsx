import { Animated, Pressable, Text, View } from 'react-native';
import type { Equipment } from './demo';
import { Icon, type IconName } from './icons';
import { categoryLabels } from './listing-data';
import { MemberAvatar } from './account';
import { PhotoPanel } from './listing-photo';
import { listingArt, listingTile } from './illustrations';
import { haptic, usePressMotion } from './motion';
import { makeStyles, useTheme } from './theme';
import { StatusTag, useFocusRing, useUi } from './ui';
import type { Tone } from './loan-stages';
import { radius, space, stroke, touch, type } from './tokens';

export function FilterChip({ label, icon, selected = false, expanded, disabled = false, spokenLabel, run }: {
  label: string;
  icon?: IconName;
  selected?: boolean;
  expanded?: boolean;
  disabled?: boolean;
  spokenLabel?: string;
  run: () => void;
}) {
  const s = useStyles();
  const ui = useUi();
  const { color } = useTheme();
  const ring = useFocusRing();
  const { scale, pressIn, pressOut } = usePressMotion(0.95);
  const ink = selected ? color.brandInk : color.ink2;
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={spokenLabel} accessibilityState={{ selected, expanded, disabled }} disabled={disabled}
      onPress={() => { haptic.tap(); run(); }} onPressIn={pressIn} onPressOut={pressOut} onFocus={ring.onFocus} onBlur={ring.onBlur}
      style={disabled && ui.disabled}>
      {({ pressed }) => (
        <Animated.View style={[s.chip, selected && s.chipSelected, pressed && !selected && s.chipPressed, ring.focused && ui.focusRing,
          { transform: [{ scale }] }]}>
          {selected && !icon ? <Icon name="check" size={15} color={ink} weight={2.8} /> : null}
          {icon && <Icon name={icon} size={16} color={ink} />}
          <Text style={[s.chipLabel, { color: selected ? color.brandInk : color.ink }]}>{label}</Text>
          {expanded !== undefined && <Icon name={expanded ? 'close' : 'forward'} size={14} color={color.muted} />}
        </Animated.View>
      )}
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
  const s = useStyles();
  const ui = useUi();
  const { color } = useTheme();
  const { scale, pressIn, pressOut } = usePressMotion(0.97);
  const ring = useFocusRing();
  const department = item.department === item.lender ? undefined : item.department;
  const identity = department ? `${department}, ${item.lender}` : item.lender;
  const { tone, icon } = availabilityTone(availability);
  const category = item.category ? categoryLabels[item.category] : undefined;

  return (
    <Pressable accessibilityRole="button" accessibilityLabel={`${item.name}, lent by ${identity}, pickup at ${item.pickupLocation}, ${availability}`}
      onPress={open} onPressIn={pressIn} onPressOut={pressOut} onFocus={ring.onFocus} onBlur={ring.onBlur} style={s.cardTarget}>
      {({ pressed }) => (
        <Animated.View style={[s.card, list && s.listCard, pressed && s.cardPressed, ring.focused && ui.focusRing,
          { transform: [{ scale }] }]}>
          <View style={list ? s.listImage : s.cover}>
            <PhotoPanel source={item.photos?.[0]?.source} height={list ? 88 : compact ? 128 : 172} crop round={list ? radius.md : radius.lg - 8}
              art={listingArt(item.category)} backdrop={listingTile(item.category)} />
          </View>
          <View style={s.cardBody}>
            {category && list ? <Text style={[ui.small, { color: color.brandInk }]}>{category}</Text> : null}
            <Text style={s.name} numberOfLines={2}>{item.name}</Text>
            <Text style={ui.caption} numberOfLines={1}>{department ?? item.lender}</Text>
            <View style={s.pickupLine}>
              <Icon name="pin" color={color.muted} size={15} />
              <Text style={[s.pickup, s.wrap]} numberOfLines={2}>{item.pickupLocation}</Text>
            </View>
            <View style={s.tag}><StatusTag label={availability} tone={tone} icon={icon} /></View>
          </View>
        </Animated.View>
      )}
    </Pressable>
  );
}

/** How a listing's availability reads: free to borrow, spoken for, or not lending right now. */
export function availabilityTone(availability: string): { tone: Tone; icon: IconName } {
  if (availability === 'Available') return { tone: 'positive', icon: 'check' };
  if (availability === 'Unavailable') return { tone: 'closed', icon: 'pause' };
  return { tone: 'out', icon: 'box' };
}

export function ListingSource({ item }: { item: Equipment }) {
  const s = useStyles();
  const ui = useUi();
  const { color } = useTheme();
  const affiliation = item.lenderProfile?.affiliation || item.department;
  return (
    <View style={s.source}>
      <View style={s.sourceRow}>
        <MemberAvatar name={item.lender} source={item.lenderProfile?.avatar} size={52} />
        <View style={ui.rowCopy}>
          <Text style={ui.small}>Lent by</Text>
          <Text style={ui.section}>{item.lender}</Text>
          {affiliation && affiliation !== item.lender ? <Text style={ui.caption}>{affiliation}</Text> : null}
          {item.lenderProfile?.bio ? <Text style={ui.body}>{item.lenderProfile.bio}</Text> : null}
        </View>
      </View>
      <View style={[s.sourceRow, s.pickupRow]}>
        <View style={s.pinRing}><Icon name="pin" color={color.onSun} size={22} /></View>
        <View style={ui.rowCopy}>
          <Text style={ui.small}>Pick it up at</Text>
          <Text style={ui.labelStrong}>{item.pickupLocation}</Text>
        </View>
      </View>
    </View>
  );
}

const useStyles = makeStyles((color, { shadow }) => ({
  chip: { maxWidth: '100%', flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: touch, paddingHorizontal: space.lg,
    paddingVertical: 6, borderRadius: radius.pill, borderColor: color.line, borderWidth: stroke.line, backgroundColor: color.surface },
  chipSelected: { backgroundColor: color.tint, borderColor: color.brand },
  chipPressed: { backgroundColor: color.sunken },
  chipLabel: { ...type.label, fontSize: 15, flexShrink: 1 },
  cardTarget: { flex: 1, minWidth: 0 },
  card: { flex: 1, backgroundColor: color.surface, borderRadius: radius.lg, padding: space.sm - stroke.bold, boxShadow: shadow.card,
    borderWidth: stroke.bold, borderColor: 'transparent' },
  cardPressed: { backgroundColor: color.sunken },
  cover: { position: 'relative' },
  listCard: { flexDirection: 'row', alignItems: 'center', gap: space.xs },
  listImage: { width: 88 },
  cardBody: { flex: 1, minWidth: 0, gap: 4, paddingHorizontal: space.sm, paddingTop: space.sm, paddingBottom: space.xs },
  name: { ...type.bodyStrong, color: color.ink },
  pickupLine: { flexDirection: 'row', alignItems: 'flex-start', gap: 4 },
  pickup: { ...type.caption, fontSize: 13, lineHeight: 18, color: color.ink2 },
  wrap: { flex: 1, minWidth: 0 },
  tag: { marginTop: 4 },
  source: { gap: space.sm },
  sourceRow: { flexDirection: 'row', gap: space.md, alignItems: 'center', padding: space.md, borderRadius: radius.lg - 4,
    backgroundColor: color.surface, boxShadow: shadow.card },
  pickupRow: { backgroundColor: color.sunSoft, boxShadow: [] },
  pinRing: { width: 52, height: 52, borderRadius: 26, alignItems: 'center', justifyContent: 'center', backgroundColor: color.sun },
}));
