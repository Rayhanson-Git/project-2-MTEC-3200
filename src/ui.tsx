import type { ReactNode } from 'react';
import { Animated, Platform, Pressable, StyleSheet, Text, TextInput, View, type KeyboardTypeOptions } from 'react-native';
import { Icon, type IconName } from './icons';
import { usePressMotion } from './motion';

export const colors = {
  background: '#09131B',
  surface: '#10262F',
  raised: '#163B43',
  line: '#355761',
  text: '#F8EFE1',
  muted: '#B8D0D2',
  accent: '#F2DFC3',
  accentPressed: '#DFC5A3',
  onAccent: '#172429',
  mint: '#A9E4D9',
  danger: '#FFD3D5',
  media: '#204651',
  mediaAlt: '#283950',
};

export function Heading({ title, detail }: { title: string; detail?: string }) {
  return (
    <View style={styles.heading}>
      <Text accessibilityRole="header" style={styles.title}>{title}</Text>
      {detail ? <Text style={styles.body}>{detail}</Text> : null}
    </View>
  );
}

export function SectionHeading({ children }: { children: ReactNode }) {
  return <Text accessibilityRole="header" style={styles.sectionHeading}>{children}</Text>;
}

export function Card({ children }: { children: ReactNode }) {
  return <View style={styles.card}>{children}</View>;
}

export function Action({ label, spokenLabel, icon, run, secondary = false, disabled = false }: {
  label: string;
  run: () => void;
  icon?: IconName;
  secondary?: boolean;
  spokenLabel?: string;
  disabled?: boolean;
}) {
  const { scale, pressIn, pressOut } = usePressMotion();
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={spokenLabel} accessibilityState={{ disabled }}
      disabled={disabled} onPress={run} onPressIn={pressIn} onPressOut={pressOut}
      style={[styles.button, disabled && styles.dim]}>
      {({ pressed }) => (
        <>
          <Animated.View pointerEvents="none" style={[styles.buttonPlate, secondary && styles.secondary,
            pressed && (secondary ? styles.secondaryPressed : styles.buttonPressed), { transform: [{ scale }] }]} />
          {icon && <Icon name={icon} color={secondary ? colors.mint : colors.onAccent} size={20} />}
          <Text style={[styles.buttonLabel, secondary && styles.secondaryLabel]}>{label}</Text>
        </>
      )}
    </Pressable>
  );
}

export function TextAction({ label, run, disabled = false }: { label: string; run: () => void; disabled?: boolean }) {
  return (
    <Pressable accessibilityRole="button" accessibilityState={{ disabled }} disabled={disabled} onPress={run}
      style={({ pressed }) => [styles.textButton, (pressed || disabled) && styles.dim]}>
      <Text style={styles.textButtonLabel}>{label}</Text>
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
  return (
    <Pressable accessibilityRole="radio" accessibilityLabel={label} accessibilityHint={detail}
      accessibilityState={{ checked: selected, disabled }} disabled={disabled} onPress={run}
      style={({ pressed }) => [styles.roleOption, selected && styles.roleSelected, pressed && styles.secondaryPressed]}>
      <Icon name={icon} color={selected ? colors.accent : colors.mint} />
      <View style={styles.rowCopy}>
        <Text style={styles.label}>{label}</Text>
        <Text style={styles.caption}>{detail}</Text>
      </View>
      <View style={[styles.radio, selected && styles.radioSelected]}>
        {selected && <View style={styles.radioDot} />}
      </View>
    </Pressable>
  );
}

type Tone = 'neutral' | 'positive' | 'waiting' | 'closed';

export function StatusTag({ label, tone = 'neutral' }: { label: string; tone?: Tone }) {
  const color = tone === 'waiting' ? colors.accent : tone === 'positive' ? colors.mint : colors.muted;
  return (
    <View style={[styles.statusTag, tone === 'positive' && styles.positiveTag, tone === 'waiting' && styles.waitingTag]}>
      <View style={[styles.tagDot, { backgroundColor: color }]} />
      <Text style={[styles.tagLabel, { color }]}>{label}</Text>
    </View>
  );
}

export function RecordRow({ title, detail, badge, tone, icon, thumbnail, action, run }: {
  title: string;
  detail?: string;
  badge?: string;
  tone?: Tone;
  icon: IconName;
  thumbnail?: ReactNode;
  action: string;
  run: () => void;
}) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={[action, title, detail, badge].filter(Boolean).join(', ')}
      onPress={run} style={({ pressed }) => [styles.record, pressed && styles.secondaryPressed]}>
      {thumbnail ?? <View style={styles.recordIcon}><Icon name={icon} color={colors.accent} size={24} /></View>}
      <View style={styles.rowCopy}>
        <Text style={styles.section}>{title}</Text>
        {detail ? <Text style={styles.caption}>{detail}</Text> : null}
        {badge ? <StatusTag label={badge} tone={tone} /> : null}
      </View>
      <Icon name="arrow" color={colors.muted} size={19} />
    </Pressable>
  );
}

export function InfoRow({ icon, label, value, emphasis = false }: {
  icon: IconName;
  label: string;
  value: string;
  emphasis?: boolean;
}) {
  return (
    <View style={styles.infoRow}>
      <View style={styles.infoIcon}><Icon name={icon} color={emphasis ? colors.accent : colors.mint} size={18} /></View>
      <View style={styles.rowCopy}>
        <Text style={styles.caption}>{label}</Text>
        <Text style={emphasis ? styles.section : styles.label}>{value}</Text>
      </View>
    </View>
  );
}

export function EmptyState({ title, detail }: { title: string; detail: string }) {
  return (
    <View style={styles.empty}>
      <View style={styles.recordIcon}><Icon name="equipment" color={colors.mint} /></View>
      <View style={styles.rowCopy}>
        <Text style={styles.label}>{title}</Text>
        <Text style={styles.body}>{detail}</Text>
      </View>
    </View>
  );
}

export function Field({ label, value, change, hint, multiline = false, maxLength = 240, keyboardType, disabled = false }: {
  label: string;
  value: string;
  change: (next: string) => void;
  hint?: string;
  multiline?: boolean;
  maxLength?: number;
  keyboardType?: KeyboardTypeOptions;
  disabled?: boolean;
}) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <TextInput accessibilityLabel={label} placeholder={hint} placeholderTextColor={colors.muted}
        style={[styles.input, multiline && styles.multiline, disabled && styles.dim]} value={value} onChangeText={change}
        editable={!disabled} accessibilityState={{ disabled }}
        multiline={multiline} maxLength={maxLength} keyboardType={keyboardType}
        autoCapitalize={keyboardType === 'email-address' ? 'none' : undefined}
        autoCorrect={keyboardType === 'email-address' ? false : undefined} />
    </View>
  );
}

export const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  scroll: { flex: 1 },
  page: { width: '100%', maxWidth: 590, alignSelf: 'center', minWidth: 0, paddingHorizontal: 18, paddingTop: 13, paddingBottom: 28, gap: 16 },
  heading: { gap: 6, paddingVertical: 2 },
  title: { color: colors.text, fontSize: 32, letterSpacing: -0.9,
    ...Platform.select({ ios: { fontFamily: 'AvenirNext-DemiBold' }, android: { fontFamily: 'sans-serif-condensed', fontWeight: '700' },
      default: { fontWeight: '800' } }) },
  section: { color: colors.text, fontSize: 17, fontWeight: '700', flexShrink: 1 },
  sectionHeading: { color: colors.text, fontSize: 21, fontWeight: '800', letterSpacing: -0.35, marginTop: 7 },
  label: { color: colors.text, fontSize: 15, fontWeight: '700' },
  body: { color: colors.muted, fontSize: 15, lineHeight: 22, flexShrink: 1 },
  caption: { color: colors.muted, fontSize: 13, lineHeight: 19, flexShrink: 1 },
  status: { color: colors.accent, fontSize: 16, fontWeight: '800' },
  statusTag: { maxWidth: '100%', alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: '#21333E', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6 },
  positiveTag: { backgroundColor: '#1F4548' },
  waitingTag: { backgroundColor: '#44352D' },
  tagDot: { width: 6, height: 6, borderRadius: 3 },
  tagLabel: { flexShrink: 1, fontSize: 12, lineHeight: 17, fontWeight: '700' },
  card: { backgroundColor: colors.surface, borderColor: colors.line, borderWidth: 1, borderRadius: 17, padding: 15, gap: 12 },
  record: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 70, padding: 12, borderRadius: 13, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line },
  recordIcon: { width: 43, height: 43, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.raised, borderRadius: 10 },
  rowCopy: { flex: 1, minWidth: 0, gap: 4 },
  infoRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 11, minWidth: 0 },
  infoIcon: { width: 32, height: 32, marginTop: 2, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.raised, borderRadius: 9 },
  empty: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.surface, borderColor: colors.line, borderWidth: 1, borderStyle: 'dashed', borderRadius: 13, padding: 12, gap: 11 },
  button: {
    minHeight: 50, flexDirection: 'row', justifyContent: 'center',
    alignItems: 'center', gap: 8, paddingHorizontal: 13, paddingVertical: 10,
  },
  buttonPlate: { ...StyleSheet.absoluteFill, borderRadius: 11, backgroundColor: colors.accent },
  buttonPressed: { backgroundColor: colors.accentPressed },
  buttonLabel: { color: colors.onAccent, fontSize: 15, fontWeight: '800', textAlign: 'center', flexShrink: 1 },
  secondary: { backgroundColor: colors.raised, borderColor: colors.line, borderWidth: 1 },
  secondaryPressed: { backgroundColor: '#28515B' },
  secondaryLabel: { color: colors.mint },
  dim: { opacity: 0.6 },
  field: { gap: 7, minWidth: 0 },
  input: { color: colors.text, backgroundColor: colors.background, borderWidth: 1, borderColor: colors.line, borderRadius: 9, minHeight: 49, padding: 11, fontSize: 16 },
  multiline: { minHeight: 84, textAlignVertical: 'top', paddingTop: Platform.OS === 'ios' ? 12 : 11 },
  loading: { flexDirection: 'row', alignItems: 'center', minHeight: 44, gap: 8, flexShrink: 1 },
  toolbar: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  textButton: { alignSelf: 'flex-start', minHeight: 48, maxWidth: '100%', justifyContent: 'center', paddingVertical: 7, paddingHorizontal: 4 },
  textButtonLabel: { color: colors.mint, fontSize: 14, lineHeight: 20, fontWeight: '700' },
  roleGroup: { gap: 8 },
  roleOption: {
    flexDirection: 'row', alignItems: 'center', minHeight: 60, gap: 11, padding: 12,
    borderWidth: 1, borderColor: colors.line, borderRadius: 12, backgroundColor: colors.surface,
  },
  roleSelected: { backgroundColor: colors.raised, borderColor: colors.accent },
  radio: { width: 20, height: 20, borderRadius: 10, borderWidth: 1.5, borderColor: colors.muted, alignItems: 'center', justifyContent: 'center' },
  radioSelected: { borderColor: colors.accent },
  radioDot: { width: 9, height: 9, borderRadius: 5, backgroundColor: colors.accent },
  checkRow: { flexDirection: 'row', gap: 10, alignItems: 'center', minHeight: 44 },
  feedback: { color: colors.mint, fontSize: 15, fontWeight: '700', lineHeight: 21 },
  banner: { backgroundColor: colors.raised, padding: 12, borderRadius: 9 },
  errorBanner: { backgroundColor: '#4B2934', color: colors.danger },
  notice: { color: colors.danger },
});
