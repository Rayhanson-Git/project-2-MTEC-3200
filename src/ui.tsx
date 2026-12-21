// Shared controls and text styles. Every value comes from src/tokens.ts, through the current appearance.
import { useState, type ReactNode } from 'react';
import {
  Animated, Platform, Pressable, Text, TextInput, View,
  type KeyboardTypeOptions, type NativeSyntheticEvent, type StyleProp, type TargetedEvent, type ViewStyle,
} from 'react-native';
import Svg, { Circle, Path, Rect } from 'react-native-svg';
import { Icon, type IconName } from './icons';
import { Reveal, haptic, usePressMotion } from './motion';
import { makeStyles, useTheme } from './theme';
import { radius, space, stroke, touch, type, type Palette } from './tokens';
import type { Tone } from './loan-stages';
import type { Status } from './demo';

/**
 * Keyboard focus, shown as a ring. On the web it follows :focus-visible, so a mouse click does not light it.
 */
export function useFocusRing() {
  const [focused, setFocused] = useState(false);
  return {
    focused,
    onFocus: (event: NativeSyntheticEvent<TargetedEvent>) => {
      const target = event?.target as unknown as { matches?: (query: string) => boolean } | undefined;
      setFocused(Platform.OS === 'web' ? Boolean(target?.matches?.(':focus-visible')) : true);
    },
    onBlur: () => setFocused(false),
  };
}

/** A short line over a title that says where you are, in plain sentence case. */
export function Eyebrow({ children, icon, tint, style }: {
  children: ReactNode;
  icon?: IconName;
  tint?: string;
  style?: StyleProp<ViewStyle>;
}) {
  const ui = useUi();
  const { color } = useTheme();
  const ink = tint ?? color.brandInk;
  return (
    <View style={[ui.eyebrowRow, style]}>
      {icon && <Icon name={icon} color={ink} size={16} weight={2.2} />}
      <Text style={[ui.eyebrow, { color: ink }]}>{children}</Text>
    </View>
  );
}

export function Heading({ title, detail, eyebrow }: { title: string; detail?: string; eyebrow?: string }) {
  const ui = useUi();
  return (
    <View style={ui.heading}>
      {eyebrow ? <Eyebrow>{eyebrow}</Eyebrow> : null}
      <Text accessibilityRole="header" style={ui.title}>{title}</Text>
      {detail ? <Text style={ui.body}>{detail}</Text> : null}
    </View>
  );
}

/** A section title, with an optional count in a small bubble or another control at the end. */
export function SectionHeading({ children, count, trailing }: { children: ReactNode; count?: number; trailing?: ReactNode }) {
  const ui = useUi();
  return (
    <View style={ui.sectionRow}>
      <Text accessibilityRole="header" style={ui.sectionHeading}>{children}</Text>
      {count !== undefined ? <View style={ui.countBubble}><Text style={ui.countText}>{count}</Text></View> : null}
      <View style={ui.flex} />
      {trailing}
    </View>
  );
}

export function Card({ children, tone = 'plain', style }: {
  children: ReactNode;
  tone?: 'plain' | 'tint' | 'sunny' | 'outline';
  style?: StyleProp<ViewStyle>;
}) {
  const ui = useUi();
  return (
    <View style={[ui.card, tone === 'tint' && ui.cardTint, tone === 'sunny' && ui.cardSunny, tone === 'outline' && ui.cardOutline, style]}>
      {children}
    </View>
  );
}

export function Action({ label, spokenLabel, icon, run, secondary = false, quiet = false, disabled = false, feedback = 'tap' }: {
  label: string;
  run: () => void;
  icon?: IconName;
  /** A softer, tinted button for the second choice. */
  secondary?: boolean;
  /** A borderless action for the least important choice. */
  quiet?: boolean;
  spokenLabel?: string;
  disabled?: boolean;
  feedback?: 'tap' | 'none';
}) {
  const ui = useUi();
  const { color } = useTheme();
  const { scale, pressIn, pressOut } = usePressMotion();
  const ring = useFocusRing();
  const plain = secondary || quiet;
  const ink = plain ? color.brandInk : color.onBrand;
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={spokenLabel} accessibilityState={{ disabled }}
      disabled={disabled} onPress={() => { if (feedback === 'tap') haptic.tap(); run(); }} onPressIn={pressIn} onPressOut={pressOut}
      onFocus={ring.onFocus} onBlur={ring.onBlur} style={[ui.button, disabled && ui.disabled]}>
      {({ pressed }) => (
        <>
          <Animated.View pointerEvents="none" style={[ui.buttonPlate, secondary && ui.secondary, quiet && ui.quiet,
            pressed && (secondary ? ui.secondaryPressed : quiet ? ui.quietPressed : ui.buttonPressed), ring.focused && ui.focusRing,
            { transform: [{ scale }] }]} />
          {icon && <Icon name={icon} color={ink} size={20} weight={2.2} />}
          <Text style={[ui.buttonLabel, { color: ink }]}>{label}</Text>
        </>
      )}
    </Pressable>
  );
}

export function TextAction({ label, spokenLabel, icon, run, disabled = false, tint }: {
  label: string;
  spokenLabel?: string;
  icon?: IconName;
  run: () => void;
  disabled?: boolean;
  tint?: string;
}) {
  const ui = useUi();
  const { color } = useTheme();
  const ink = tint ?? color.brandInk;
  const ring = useFocusRing();
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={spokenLabel} accessibilityState={{ disabled }} disabled={disabled}
      onPress={run} onFocus={ring.onFocus} onBlur={ring.onBlur}
      style={({ pressed }) => [ui.textButton, pressed && ui.textButtonPressed, ring.focused && ui.focusRing, disabled && ui.disabled]}>
      {icon && <Icon name={icon} color={ink} size={18} weight={2.2} />}
      <Text style={[ui.textButtonLabel, { color: ink }]}>{label}</Text>
    </Pressable>
  );
}

export function RoleOption({ label, detail, icon, selected, disabled, run }: {
  label: string;
  detail: string;
  icon: IconName;
  selected: boolean;
  disabled: boolean;
  run: () => void;
}) {
  const ui = useUi();
  const { color } = useTheme();
  const ring = useFocusRing();
  const { scale, pressIn, pressOut } = usePressMotion(0.98);
  return (
    <Pressable accessibilityRole="radio" accessibilityLabel={label} accessibilityHint={detail}
      accessibilityState={{ checked: selected, disabled }} disabled={disabled}
      onPress={() => { haptic.tap(); run(); }} onPressIn={pressIn} onPressOut={pressOut} onFocus={ring.onFocus} onBlur={ring.onBlur}>
      <Animated.View style={[ui.roleOption, selected && ui.roleSelected, ring.focused && ui.focusRing, { transform: [{ scale }] }]}>
        <View style={[ui.roleIcon, selected && ui.roleIconSelected]}>
          <Icon name={icon} color={selected ? color.onBrand : color.brandInk} size={22} />
        </View>
        <View style={ui.rowCopy}>
          <Text style={ui.labelStrong}>{label}</Text>
          <Text style={ui.caption}>{detail}</Text>
        </View>
        <View style={[ui.radio, selected && ui.radioSelected]}>
          {selected && <Reveal distance={0} duration={160}><Icon name="check" color={color.onBrand} size={14} weight={3} /></Reveal>}
        </View>
      </Animated.View>
    </Pressable>
  );
}

export function toneColors(color: Palette, tone: Tone) {
  const map: Record<Tone, { ink: string; surface: string; icon: IconName }> = {
    neutral: { ink: color.ink2, surface: color.sunken, icon: 'account' },
    positive: { ink: color.goInk, surface: color.goSurface, icon: 'check' },
    waiting: { ink: color.waitInk, surface: color.waitSurface, icon: 'hourglass' },
    out: { ink: color.outInk, surface: color.outSurface, icon: 'box' },
    closed: { ink: color.doneInk, surface: color.doneSurface, icon: 'checkCircle' },
    declined: { ink: color.declinedInk, surface: color.declinedSurface, icon: 'close' },
  };
  return map[tone];
}

/** The icon that leads a loan's headline: what the borrower or the desk is waiting for at this stage. */
export const statusIcons: Record<Status, IconName> = {
  pending: 'hourglass', approved: 'calendar', onLoan: 'box', returnReported: 'return', returned: 'checkCircle', declined: 'close',
};

/** A status in a soft pill: its own colour, an icon and a word, so colour is never the only signal. */
export function StatusTag({ label, tone = 'neutral', icon }: { label: string; tone?: Tone; icon?: IconName }) {
  const ui = useUi();
  const { color } = useTheme();
  const colors = toneColors(color, tone);
  return (
    <View style={[ui.statusTag, { backgroundColor: colors.surface }, (tone === 'closed' || tone === 'neutral') && { borderColor: color.line, borderWidth: stroke.hair }]}>
      <Icon name={icon ?? colors.icon} color={colors.ink} size={14} weight={2.4} />
      <Text style={[ui.tagLabel, { color: colors.ink }]}>{label}</Text>
    </View>
  );
}

export function RecordRow({ title, detail, badge, tone, icon, thumbnail, action, meta, run }: {
  title: string;
  detail?: string;
  badge?: string;
  tone?: Tone;
  icon: IconName;
  thumbnail?: ReactNode;
  action: string;
  /** Extra content under the text, such as the loan's progress bar. */
  meta?: ReactNode;
  run: () => void;
}) {
  const ui = useUi();
  const { color } = useTheme();
  const { scale, pressIn, pressOut } = usePressMotion(0.98);
  const ring = useFocusRing();
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={[action, title, detail, badge].filter(Boolean).join(', ')}
      onPress={run} onPressIn={pressIn} onPressOut={pressOut} onFocus={ring.onFocus} onBlur={ring.onBlur}>
      {({ pressed }) => (
        <Animated.View style={[ui.record, pressed && ui.recordPressed, ring.focused && ui.focusRing, { transform: [{ scale }] }]}>
          {thumbnail ?? <View style={ui.recordIcon}><Icon name={icon} color={color.brandInk} size={22} /></View>}
          <View style={ui.rowCopy}>
            <Text style={ui.recordTitle} numberOfLines={2}>{title}</Text>
            {detail ? <Text style={ui.caption} numberOfLines={2}>{detail}</Text> : null}
            {badge ? <StatusTag label={badge} tone={tone} /> : null}
            {meta}
          </View>
          <View style={ui.chevron}><Icon name="forward" color={color.muted} size={18} /></View>
        </Animated.View>
      )}
    </Pressable>
  );
}

/** A labelled fact: an icon in a soft circle, a small label and its value. */
export function InfoRow({ icon, label, value, emphasis = false, tint }: {
  icon: IconName;
  label: string;
  value: string;
  emphasis?: boolean;
  /** The circle behind the icon, when the row sits on a coloured card. */
  tint?: string;
}) {
  const ui = useUi();
  const { color } = useTheme();
  return (
    <View style={ui.infoRow}>
      <View style={[ui.infoIcon, tint ? { backgroundColor: tint } : null]}>
        <Icon name={icon} color={emphasis ? color.ink : color.brandInk} size={18} />
      </View>
      <View style={ui.rowCopy}>
        <Text style={ui.infoLabel}>{label}</Text>
        <Text style={emphasis ? ui.infoValueStrong : ui.infoValue}>{value}</Text>
      </View>
    </View>
  );
}

/** An empty state: a small open box with a sparkle, waiting for something to arrive. */
export function EmptyState({ title, detail, children }: { title: string; detail: string; children?: ReactNode }) {
  const ui = useUi();
  const { color } = useTheme();
  return (
    <View style={ui.empty}>
      <Svg width={88} height={72} viewBox="0 0 88 72">
        <Rect x={6} y={58} width={76} height={8} rx={4} fill={color.tint} />
        <Path d="M20 30 44 22l24 8v26l-24 8-24-8Z" fill={color.tintStrong} />
        <Path d="M44 38v26l24-8V30Z" fill={color.tint} />
        <Path d="M20 30 44 38l24-8" stroke={color.brandInk} strokeWidth={2.5} strokeLinejoin="round" fill="none" />
        <Path d="M20 30 10 21l24-8 10 9M68 30l10-9-24-8-10 9" fill={color.surface} stroke={color.brandInk} strokeWidth={2.5} strokeLinejoin="round" />
        <Path d="M66 4c.6 3.6 2 5 5.6 5.6-3.6.6-5 2-5.6 5.6-.6-3.6-2-5-5.6-5.6C64 9 65.4 7.6 66 4Z" fill={color.sun} />
        <Circle cx={18} cy={12} r={3} fill={color.sun} />
      </Svg>
      <View style={ui.emptyCopy}>
        <Text style={ui.emptyTitle}>{title}</Text>
        <Text style={ui.emptyDetail}>{detail}</Text>
      </View>
      {children}
    </View>
  );
}

/** A count in a soft tile, for the desk and home: a large rounded number over a short label. */
export function Stat({ value, label, tone = 'neutral', icon }: { value: number; label: string; tone?: Tone; icon?: IconName }) {
  const ui = useUi();
  const { color } = useTheme();
  const colors = toneColors(color, tone);
  const quiet = value === 0;
  return (
    <View accessible accessibilityLabel={`${value} ${label}`}
      style={[ui.stat, { backgroundColor: quiet ? color.sunken : colors.surface }]}>
      <View style={ui.statTop}>
        <Text style={[ui.statValue, { color: quiet ? color.muted : colors.ink }]}>{value}</Text>
        <Icon name={icon ?? colors.icon} color={quiet ? color.muted : colors.ink} size={18} weight={2.2} />
      </View>
      <Text style={[ui.statLabel, { color: quiet ? color.muted : colors.ink }]}>{label}</Text>
    </View>
  );
}

export function Field({ label, value, change, hint, multiline = false, maxLength = 240, keyboardType, disabled = false, error }: {
  label: string;
  value: string;
  change: (next: string) => void;
  hint?: string;
  multiline?: boolean;
  maxLength?: number;
  keyboardType?: KeyboardTypeOptions;
  disabled?: boolean;
  /** Shown under the field, and the field's edge turns to the error colour. */
  error?: string;
}) {
  const ui = useUi();
  const { color } = useTheme();
  const [focused, setFocused] = useState(false);
  return (
    <View style={ui.field}>
      <Text style={ui.fieldLabel}>{label}</Text>
      <TextInput accessibilityLabel={label} accessibilityHint={error} placeholder={hint} placeholderTextColor={color.muted}
        style={[ui.input, multiline && ui.multiline, focused && ui.inputFocused, error ? ui.inputError : null,
          disabled && ui.disabled]}
        value={value} onChangeText={change} onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}
        editable={!disabled} accessibilityState={{ disabled }} selectionColor={color.brand} cursorColor={color.brand}
        multiline={multiline} maxLength={maxLength} keyboardType={keyboardType}
        autoCapitalize={keyboardType === 'email-address' ? 'none' : undefined}
        autoCorrect={keyboardType === 'email-address' ? false : undefined} />
      {error ? <FieldError text={error} /> : null}
    </View>
  );
}

export function FieldError({ text }: { text: string }) {
  const ui = useUi();
  const { color } = useTheme();
  return (
    <View style={ui.fieldError}>
      <Icon name="alert" color={color.danger} size={16} />
      <Text accessibilityRole="alert" style={ui.fieldErrorText}>{text}</Text>
    </View>
  );
}

/** The message after a save or a failure, at the top of the page. */
export function Banner({ text, error = false }: { text: string; error?: boolean }) {
  const ui = useUi();
  const { color } = useTheme();
  return (
    <View style={[ui.banner, error && ui.errorBanner]}>
      <View style={[ui.bannerIcon, { backgroundColor: error ? color.danger : color.goInk }]}>
        <Icon name={error ? 'alert' : 'check'} color={error ? color.dangerSurface : color.goSurface} size={16} weight={2.6} />
      </View>
      <Text accessibilityLiveRegion="polite" accessibilityRole={error ? 'alert' : 'text'}
        style={[ui.bannerText, error && ui.bannerTextError]}>{text}</Text>
    </View>
  );
}

const webInput = Platform.OS === 'web' ? { outlineWidth: 0 } : null;

export const useUi = makeStyles((color, { shadow }) => ({
  safe: { flex: 1, backgroundColor: color.ground },
  scroll: { flex: 1 },
  flex: { flex: 1 },
  page: { width: '100%', maxWidth: 590, alignSelf: 'center', minWidth: 0, paddingHorizontal: space.lg, paddingTop: space.sm, paddingBottom: space.xxxl, gap: space.lg },
  heading: { gap: space.xs, paddingTop: space.xs },
  title: { ...type.title, color: color.ink },
  section: { ...type.subheading, color: color.ink, flexShrink: 1 },
  sectionRow: { flexDirection: 'row', alignItems: 'center', gap: space.sm, marginTop: space.sm, minHeight: 28 },
  sectionHeading: { ...type.heading, fontSize: 20, lineHeight: 26, color: color.ink, flexShrink: 1 },
  countBubble: { minWidth: 26, height: 26, paddingHorizontal: space.sm, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center', backgroundColor: color.tint },
  countText: { ...type.small, color: color.brandInk },
  label: { ...type.label, color: color.ink },
  labelStrong: { ...type.bodyStrong, color: color.ink },
  body: { ...type.body, color: color.ink2, flexShrink: 1 },
  bodyInk: { ...type.body, color: color.ink, flexShrink: 1 },
  caption: { ...type.caption, color: color.ink2, flexShrink: 1 },
  small: { ...type.small, color: color.muted },
  eyebrowRow: { flexDirection: 'row', alignItems: 'center', gap: 6, flexShrink: 1 },
  eyebrow: { ...type.small, fontSize: 14, color: color.brandInk, flexShrink: 1 },
  statusTag: { maxWidth: '100%', alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 5,
    paddingLeft: 8, paddingRight: 10, paddingVertical: 4, borderRadius: radius.pill },
  tagLabel: { ...type.small, flexShrink: 1 },
  card: { backgroundColor: color.surface, borderRadius: radius.lg, padding: space.lg, gap: space.md, boxShadow: shadow.card },
  cardTint: { backgroundColor: color.tint, boxShadow: [] },
  cardSunny: { backgroundColor: color.sunSoft, boxShadow: [] },
  cardOutline: { backgroundColor: 'transparent', borderWidth: stroke.line, borderColor: color.line, boxShadow: [] },
  record: { flexDirection: 'row', alignItems: 'center', gap: space.md, minHeight: 76, padding: space.md - stroke.bold, borderRadius: radius.lg - 4,
    backgroundColor: color.surface, boxShadow: shadow.card, borderWidth: stroke.bold, borderColor: 'transparent' },
  recordPressed: { backgroundColor: color.sunken },
  recordTitle: { ...type.bodyStrong, color: color.ink, flexShrink: 1 },
  recordIcon: { width: 52, height: 52, alignItems: 'center', justifyContent: 'center', backgroundColor: color.tint, borderRadius: radius.md },
  chevron: { width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center', backgroundColor: color.sunken },
  rowCopy: { flex: 1, minWidth: 0, gap: 5 },
  infoRow: { flexDirection: 'row', alignItems: 'center', gap: space.md, minWidth: 0 },
  infoIcon: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center', borderRadius: 20, backgroundColor: color.tint },
  infoLabel: { ...type.small, color: color.muted },
  infoValue: { ...type.label, color: color.ink },
  infoValueStrong: { ...type.subheading, color: color.ink },
  empty: { alignItems: 'center', gap: space.md, paddingVertical: space.xl, paddingHorizontal: space.lg, borderRadius: radius.lg,
    backgroundColor: color.sunken },
  emptyCopy: { alignItems: 'center', gap: space.xs, maxWidth: 320 },
  emptyTitle: { ...type.subheading, color: color.ink, textAlign: 'center' },
  emptyDetail: { ...type.caption, color: color.ink2, textAlign: 'center' },
  stat: { flex: 1, minWidth: 0, gap: 2, paddingVertical: space.md, paddingHorizontal: space.md, borderRadius: radius.md + 2 },
  statTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: space.xs },
  statValue: { ...type.stat },
  statLabel: { ...type.small },
  button: { minHeight: 52, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: space.sm,
    paddingHorizontal: space.xl, paddingVertical: space.md },
  buttonPlate: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, borderRadius: radius.pill, backgroundColor: color.brand,
    borderWidth: stroke.bold, borderColor: 'transparent', boxShadow: shadow.button },
  buttonPressed: { backgroundColor: color.brandPressed },
  buttonLabel: { ...type.button, textAlign: 'center', flexShrink: 1 },
  secondary: { backgroundColor: color.tint, boxShadow: [] },
  secondaryPressed: { backgroundColor: color.tintStrong },
  quiet: { backgroundColor: 'transparent', boxShadow: [] },
  quietPressed: { backgroundColor: color.tint },
  disabled: { opacity: 0.45 },
  focusRing: { borderColor: color.focus, borderWidth: stroke.bold },
  field: { gap: space.sm, minWidth: 0 },
  fieldLabel: { ...type.small, fontSize: 14, color: color.ink2 },
  input: { ...type.body, color: color.ink, backgroundColor: color.field, borderWidth: stroke.line, borderColor: color.edge,
    borderRadius: radius.md, minHeight: 52, paddingHorizontal: space.lg, paddingVertical: space.md, ...webInput },
  inputFocused: { borderColor: color.brand, borderWidth: stroke.bold, paddingHorizontal: space.lg - 0.5 },
  inputError: { borderColor: color.danger },
  multiline: { minHeight: 100, textAlignVertical: 'top', paddingTop: space.md },
  fieldError: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  fieldErrorText: { ...type.caption, fontFamily: type.small.fontFamily, color: color.danger, flexShrink: 1 },
  loading: { flexDirection: 'row', alignItems: 'center', minHeight: touch, gap: space.sm, flexShrink: 1, paddingHorizontal: space.xs },
  loadingText: { ...type.small, color: color.ink2 },
  toolbar: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: space.sm },
  textButton: { flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'flex-start', minHeight: touch, maxWidth: '100%',
    paddingVertical: space.sm, paddingHorizontal: space.md, borderRadius: radius.pill, borderWidth: stroke.bold, borderColor: 'transparent' },
  textButtonPressed: { backgroundColor: color.tint },
  textButtonLabel: { ...type.bodyStrong, fontSize: 15 },
  roleGroup: { gap: space.sm },
  roleOption: { flexDirection: 'row', alignItems: 'center', minHeight: 72, gap: space.md, padding: space.md,
    borderWidth: stroke.bold, borderColor: 'transparent', borderRadius: radius.lg - 4, backgroundColor: color.surface, boxShadow: shadow.card },
  roleSelected: { borderColor: color.brand, backgroundColor: color.tint, boxShadow: [] },
  roleIcon: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', backgroundColor: color.tint },
  roleIconSelected: { backgroundColor: color.brand },
  radio: { width: 24, height: 24, borderRadius: 12, borderWidth: stroke.bold, borderColor: color.edge, alignItems: 'center', justifyContent: 'center' },
  radioSelected: { borderColor: color.brand, backgroundColor: color.brand },
  banner: { flexDirection: 'row', alignItems: 'center', gap: space.md, backgroundColor: color.goSurface,
    paddingVertical: space.md, paddingHorizontal: space.md, borderRadius: radius.md + 2 },
  errorBanner: { backgroundColor: color.dangerSurface },
  bannerIcon: { width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  bannerText: { ...type.bodyStrong, color: color.goInk, flexShrink: 1 },
  bannerTextError: { color: color.danger },
}));
