// Shared controls and text styles. Every value comes from src/tokens.ts.
import { useState, type ReactNode } from 'react';
import {
  Animated, Platform, Pressable, StyleSheet, Text, TextInput, View,
  type KeyboardTypeOptions, type NativeSyntheticEvent, type StyleProp, type TargetedEvent, type ViewStyle,
} from 'react-native';
import { Icon, type IconName } from './icons';
import { Reveal, haptic, usePressMotion } from './motion';
import { color, font, radius, space, stroke, touch, type } from './tokens';
import type { Tone } from './loan-stages';

export { color };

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

/** A short mono label in capitals, the way an instrument names a reading. */
export function Kicker({ children, tint = color.ice, live = false, style }: {
  children: ReactNode;
  tint?: string;
  live?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <View style={[styles.kickerRow, style]}>
      {live && <View style={styles.liveDot} />}
      <Text style={[styles.kicker, { color: tint }]}>{children}</Text>
    </View>
  );
}

export function Heading({ title, detail, kicker }: { title: string; detail?: string; kicker?: string }) {
  return (
    <View style={styles.heading}>
      {kicker ? <Kicker>{kicker}</Kicker> : null}
      <Text accessibilityRole="header" style={styles.title}>{title}</Text>
      {detail ? <Text style={styles.body}>{detail}</Text> : null}
    </View>
  );
}

/** A section title with a mono index and a hairline that runs to the edge, like a ruled chart. */
export function SectionHeading({ children, index, trailing }: { children: ReactNode; index?: string; trailing?: ReactNode }) {
  return (
    <View style={styles.sectionRow}>
      {index ? <Text style={styles.sectionIndex}>{index}</Text> : null}
      <Text accessibilityRole="header" style={styles.sectionHeading}>{children}</Text>
      <View style={styles.sectionRule} />
      {trailing}
    </View>
  );
}

export function Card({ children, tone = 'plain', style }: {
  children: ReactNode;
  tone?: 'plain' | 'raised' | 'outline';
  style?: StyleProp<ViewStyle>;
}) {
  return <View style={[styles.card, tone === 'raised' && styles.cardRaised, tone === 'outline' && styles.cardOutline, style]}>{children}</View>;
}

export function Action({ label, spokenLabel, icon, run, secondary = false, quiet = false, disabled = false, feedback = 'tap' }: {
  label: string;
  run: () => void;
  icon?: IconName;
  secondary?: boolean;
  /** A borderless action for the less important choice in a pair. */
  quiet?: boolean;
  spokenLabel?: string;
  disabled?: boolean;
  feedback?: 'tap' | 'none';
}) {
  const { scale, pressIn, pressOut } = usePressMotion();
  const ring = useFocusRing();
  const plain = secondary || quiet;
  const ink = plain ? color.ink : color.onInk;
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={spokenLabel} accessibilityState={{ disabled }}
      disabled={disabled} onPress={() => { if (feedback === 'tap') haptic.tap(); run(); }} onPressIn={pressIn} onPressOut={pressOut}
      onFocus={ring.onFocus} onBlur={ring.onBlur} style={[styles.button, disabled && styles.disabled]}>
      {({ pressed }) => (
        <>
          <Animated.View pointerEvents="none" style={[styles.buttonPlate, secondary && styles.secondary, quiet && styles.quiet,
            pressed && (plain ? styles.secondaryPressed : styles.buttonPressed), ring.focused && styles.focusRing,
            { transform: [{ scale }] }]} />
          {icon && <Icon name={icon} color={plain ? color.ice : color.onInk} size={19} />}
          <Text style={[styles.buttonLabel, { color: ink }]}>{label}</Text>
        </>
      )}
    </Pressable>
  );
}

export function TextAction({ label, spokenLabel, icon, run, disabled = false, tint = color.ice }: {
  label: string;
  spokenLabel?: string;
  icon?: IconName;
  run: () => void;
  disabled?: boolean;
  tint?: string;
}) {
  const ring = useFocusRing();
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={spokenLabel} accessibilityState={{ disabled }} disabled={disabled}
      onPress={run} onFocus={ring.onFocus} onBlur={ring.onBlur}
      style={({ pressed }) => [styles.textButton, ring.focused && styles.focusRing, (pressed || disabled) && styles.disabled]}>
      {icon && <Icon name={icon} color={tint} size={17} />}
      <Text style={[styles.textButtonLabel, { color: tint }]}>{label}</Text>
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
  const ring = useFocusRing();
  return (
    <Pressable accessibilityRole="radio" accessibilityLabel={label} accessibilityHint={detail}
      accessibilityState={{ checked: selected, disabled }} disabled={disabled}
      onPress={() => { haptic.tap(); run(); }} onFocus={ring.onFocus} onBlur={ring.onBlur}
      style={({ pressed }) => [styles.roleOption, selected && styles.roleSelected, pressed && styles.secondaryPressed,
        ring.focused && styles.focusRing]}>
      <View style={[styles.roleIcon, selected && styles.roleIconSelected]}>
        <Icon name={icon} color={selected ? color.ink : color.ice} size={20} />
      </View>
      <View style={styles.rowCopy}>
        <Text style={styles.label}>{label}</Text>
        <Text style={styles.caption}>{detail}</Text>
      </View>
      <View style={[styles.radio, selected && styles.radioSelected]}>
        {selected && <Reveal distance={0} duration={160}><View style={styles.radioDot} /></Reveal>}
      </View>
    </Pressable>
  );
}

const toneInk: Record<Tone, string> = {
  neutral: color.ice, positive: color.go, waiting: color.wait, closed: color.muted, declined: color.danger,
};
const toneSurface: Record<Tone, string> = {
  neutral: color.raised, positive: color.goSurface, waiting: color.waitSurface, closed: color.surface, declined: color.dangerSurface,
};

export function StatusTag({ label, tone = 'neutral' }: { label: string; tone?: Tone }) {
  const ink = toneInk[tone];
  return (
    <View style={[styles.statusTag, { backgroundColor: toneSurface[tone] }]}>
      <View style={[styles.tagDot, tone === 'closed' || tone === 'declined'
        ? { borderColor: ink, borderWidth: 1 } : { backgroundColor: ink }]} />
      <Text style={[styles.tagLabel, { color: ink }]}>{label}</Text>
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
  /** Extra content under the text, such as the loan's mini handoff line. */
  meta?: ReactNode;
  run: () => void;
}) {
  const { scale, pressIn, pressOut } = usePressMotion(0.985);
  const ring = useFocusRing();
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={[action, title, detail, badge].filter(Boolean).join(', ')}
      onPress={run} onPressIn={pressIn} onPressOut={pressOut} onFocus={ring.onFocus} onBlur={ring.onBlur}>
      {({ pressed }) => (
        <Animated.View style={[styles.record, pressed && styles.recordPressed, ring.focused && styles.focusRing, { transform: [{ scale }] }]}>
          {thumbnail ?? <View style={styles.recordIcon}><Icon name={icon} color={color.ice} size={22} /></View>}
          <View style={styles.rowCopy}>
            <Text style={styles.recordTitle} numberOfLines={2}>{title}</Text>
            {detail ? <Text style={styles.caption} numberOfLines={2}>{detail}</Text> : null}
            {badge ? <StatusTag label={badge} tone={tone} /> : null}
            {meta}
          </View>
          <Icon name="forward" color={color.muted} size={18} />
        </Animated.View>
      )}
    </Pressable>
  );
}

/** A labelled reading: a mono caption over its value, with an icon in a small ring. */
export function InfoRow({ icon, label, value, emphasis = false }: {
  icon: IconName;
  label: string;
  value: string;
  emphasis?: boolean;
}) {
  return (
    <View style={styles.infoRow}>
      <View style={[styles.infoIcon, emphasis && styles.infoIconEmphasis]}>
        <Icon name={icon} color={emphasis ? color.ink : color.ice} size={17} />
      </View>
      <View style={styles.rowCopy}>
        <Text style={styles.infoLabel}>{label}</Text>
        <Text style={emphasis ? styles.infoValueStrong : styles.infoValue}>{value}</Text>
      </View>
    </View>
  );
}

/** An empty state: a hollow node on a dashed line, waiting for something to arrive. */
export function EmptyState({ title, detail }: { title: string; detail: string }) {
  return (
    <View style={styles.empty}>
      <View style={styles.emptyMark}>
        <View style={styles.emptyLine} />
        <View style={styles.emptyNode} />
      </View>
      <View style={styles.rowCopy}>
        <Text style={styles.label}>{title}</Text>
        <Text style={styles.body}>{detail}</Text>
      </View>
    </View>
  );
}

/** A large number with a mono caption, for the counts on the desk and at home. */
export function Readout({ value, label, live = false }: { value: number; label: string; live?: boolean }) {
  return (
    <View accessible accessibilityLabel={`${value} ${label}`} style={styles.readout}>
      <View style={styles.readoutTop}>
        <Text style={[styles.readoutValue, value === 0 && styles.readoutZero]}>{String(value).padStart(2, '0')}</Text>
        {live && value > 0 ? <View style={styles.liveDot} /> : null}
      </View>
      <Text style={styles.readoutLabel}>{label}</Text>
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
  const [focused, setFocused] = useState(false);
  return (
    <View style={styles.field}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <TextInput accessibilityLabel={label} accessibilityHint={error} placeholder={hint} placeholderTextColor={color.muted}
        style={[styles.input, multiline && styles.multiline, focused && styles.inputFocused, error ? styles.inputError : null,
          disabled && styles.disabled]}
        value={value} onChangeText={change} onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}
        editable={!disabled} accessibilityState={{ disabled }} selectionColor={color.signal} cursorColor={color.ink}
        multiline={multiline} maxLength={maxLength} keyboardType={keyboardType}
        autoCapitalize={keyboardType === 'email-address' ? 'none' : undefined}
        autoCorrect={keyboardType === 'email-address' ? false : undefined} />
      {error ? <FieldError text={error} /> : null}
    </View>
  );
}

export function FieldError({ text }: { text: string }) {
  return (
    <View style={styles.fieldError}>
      <Icon name="alert" color={color.danger} size={15} />
      <Text accessibilityRole="alert" style={styles.fieldErrorText}>{text}</Text>
    </View>
  );
}

/** The message after a save or a failure, pinned to the top of the page. */
export function Banner({ text, error = false }: { text: string; error?: boolean }) {
  return (
    <View style={[styles.banner, error && styles.errorBanner]}>
      <View style={[styles.bannerIcon, error && styles.bannerIconError]}>
        <Icon name={error ? 'alert' : 'check'} color={error ? color.danger : color.go} size={16} weight={1.9} />
      </View>
      <Text accessibilityLiveRegion="polite" accessibilityRole={error ? 'alert' : 'text'}
        style={[styles.bannerText, error && styles.bannerTextError]}>{text}</Text>
    </View>
  );
}

const webInput = Platform.OS === 'web' ? { outlineWidth: 0 } : null;

export const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: color.ground },
  scroll: { flex: 1 },
  page: { width: '100%', maxWidth: 590, alignSelf: 'center', minWidth: 0, paddingHorizontal: space.lg, paddingTop: space.md, paddingBottom: space.xxxl, gap: space.lg },
  heading: { gap: space.sm, paddingTop: space.xs },
  title: { ...type.title, color: color.ink },
  section: { ...type.subheading, color: color.ink, flexShrink: 1 },
  sectionRow: { flexDirection: 'row', alignItems: 'center', gap: space.sm, marginTop: space.md, minHeight: 28 },
  sectionIndex: { ...type.mono, color: color.signal },
  sectionHeading: { ...type.heading, color: color.ink, flexShrink: 1 },
  sectionRule: { flex: 1, height: StyleSheet.hairlineWidth, backgroundColor: color.rule, opacity: 0.7, minWidth: space.md },
  label: { ...type.label, color: color.ink },
  body: { ...type.body, color: color.ice, flexShrink: 1 },
  bodyInk: { ...type.body, color: color.ink2, flexShrink: 1 },
  caption: { ...type.caption, color: color.ice, flexShrink: 1 },
  kickerRow: { flexDirection: 'row', alignItems: 'center', gap: space.sm, flexShrink: 1 },
  kicker: { ...type.mono, color: color.ice, textTransform: 'uppercase', flexShrink: 1 },
  liveDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: color.signal },
  statusTag: { maxWidth: '100%', alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 7,
    paddingHorizontal: space.sm, paddingVertical: 4, borderRadius: radius.xs },
  tagDot: { width: 6, height: 6, borderRadius: 3 },
  tagLabel: { ...type.mono, textTransform: 'uppercase', flexShrink: 1 },
  card: { backgroundColor: color.surface, borderColor: color.hairline, borderWidth: stroke.hair, borderRadius: radius.lg, padding: space.lg, gap: space.md },
  cardRaised: { backgroundColor: color.raised, borderColor: color.rule },
  cardOutline: { backgroundColor: 'transparent', borderColor: color.rule },
  record: { flexDirection: 'row', alignItems: 'center', gap: space.md, minHeight: 72, padding: space.md, borderRadius: radius.md,
    backgroundColor: color.surface, borderWidth: stroke.hair, borderColor: color.hairline },
  recordPressed: { backgroundColor: color.raised, borderColor: color.rule },
  recordTitle: { ...type.bodyStrong, color: color.ink, flexShrink: 1 },
  recordIcon: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center', backgroundColor: color.raised, borderRadius: radius.sm },
  rowCopy: { flex: 1, minWidth: 0, gap: 5 },
  infoRow: { flexDirection: 'row', alignItems: 'flex-start', gap: space.md, minWidth: 0 },
  infoIcon: { width: 32, height: 32, marginTop: 1, alignItems: 'center', justifyContent: 'center', borderRadius: 16,
    borderWidth: stroke.hair, borderColor: color.rule },
  infoIconEmphasis: { borderColor: color.ink2, backgroundColor: color.raised },
  infoLabel: { ...type.mono, color: color.muted, textTransform: 'uppercase' },
  infoValue: { ...type.label, color: color.ink2 },
  infoValueStrong: { ...type.subheading, color: color.ink },
  empty: { flexDirection: 'row', alignItems: 'center', borderColor: color.rule, borderWidth: stroke.hair, borderStyle: 'dashed',
    borderRadius: radius.md, padding: space.lg, gap: space.lg },
  emptyMark: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  emptyLine: { position: 'absolute', left: 0, right: 0, top: 19.5, height: 1, backgroundColor: color.rule },
  emptyNode: { width: 14, height: 14, borderRadius: 7, borderWidth: stroke.line, borderColor: color.ice, backgroundColor: color.ground },
  readout: { flex: 1, minWidth: 0, gap: space.xs, paddingVertical: space.md, paddingHorizontal: space.md,
    borderLeftWidth: stroke.hair, borderLeftColor: color.rule },
  readoutTop: { flexDirection: 'row', alignItems: 'flex-start', gap: space.xs },
  readoutValue: { ...type.readout, color: color.ink },
  readoutZero: { color: color.muted },
  readoutLabel: { ...type.mono, letterSpacing: 0.6, color: color.ice, textTransform: 'uppercase' },
  button: { minHeight: 52, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: space.sm,
    paddingHorizontal: space.lg, paddingVertical: space.md },
  buttonPlate: { ...StyleSheet.absoluteFill, borderRadius: radius.md, backgroundColor: color.ink },
  buttonPressed: { backgroundColor: color.inkPressed },
  buttonLabel: { ...type.button, textAlign: 'center', flexShrink: 1 },
  secondary: { backgroundColor: 'transparent', borderColor: color.rule, borderWidth: stroke.hair },
  quiet: { backgroundColor: 'transparent' },
  secondaryPressed: { backgroundColor: color.raised },
  disabled: { opacity: 0.45 },
  focusRing: { borderColor: color.ink, borderWidth: stroke.bold },
  field: { gap: space.sm, minWidth: 0 },
  fieldLabel: { ...type.mono, color: color.ice, textTransform: 'uppercase' },
  input: { ...type.body, color: color.ink, backgroundColor: color.sunken, borderWidth: stroke.hair, borderColor: color.rule,
    borderRadius: radius.sm, minHeight: 50, paddingHorizontal: space.md, paddingVertical: space.md, ...webInput },
  inputFocused: { borderColor: color.ink, backgroundColor: color.night },
  inputError: { borderColor: color.danger },
  multiline: { minHeight: 92, textAlignVertical: 'top', paddingTop: space.md },
  fieldError: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  fieldErrorText: { ...type.caption, color: color.danger, flexShrink: 1 },
  loading: { flexDirection: 'row', alignItems: 'center', minHeight: touch, gap: space.sm, flexShrink: 1 },
  toolbar: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: space.sm },
  textButton: { flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'flex-start', minHeight: touch, maxWidth: '100%',
    paddingVertical: space.sm, paddingHorizontal: space.xs, borderRadius: radius.sm, borderWidth: stroke.bold, borderColor: 'transparent' },
  textButtonLabel: { ...type.bodyStrong, fontSize: 14 },
  roleGroup: { gap: space.sm },
  roleOption: { flexDirection: 'row', alignItems: 'center', minHeight: 64, gap: space.md, padding: space.md,
    borderWidth: stroke.hair, borderColor: color.hairline, borderRadius: radius.md, backgroundColor: color.surface },
  roleSelected: { backgroundColor: color.raised, borderColor: color.ink2 },
  roleIcon: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center', borderWidth: stroke.hair, borderColor: color.rule },
  roleIconSelected: { borderColor: color.ink2 },
  radio: { width: 22, height: 22, borderRadius: 11, borderWidth: stroke.line, borderColor: color.muted, alignItems: 'center', justifyContent: 'center' },
  radioSelected: { borderColor: color.signal },
  radioDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: color.signal },
  banner: { flexDirection: 'row', alignItems: 'center', gap: space.md, backgroundColor: color.goSurface, borderColor: color.goLine,
    borderWidth: stroke.hair, paddingVertical: space.md, paddingHorizontal: space.md, borderRadius: radius.md },
  errorBanner: { backgroundColor: color.dangerSurface, borderColor: color.dangerLine },
  bannerIcon: { width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center', borderWidth: stroke.hair, borderColor: color.go },
  bannerIconError: { borderColor: color.danger },
  bannerText: { ...type.bodyStrong, color: color.go, flexShrink: 1 },
  bannerTextError: { color: color.danger },
  feedback: { ...type.bodyStrong, color: color.go },
  notice: { color: color.danger },
  mono: { ...type.mono, color: color.ice, textTransform: 'uppercase' },
  fontMono: { fontFamily: font.mono },
});
