import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

export const ink = '#142b25';
export const teal = '#174b3e';
export const muted = '#50645a';
export const paper = '#f1f5ee';

export function Heading({ title, detail }: { title: string; detail?: string }) {
  return (
    <View style={styles.heading}>
      <Text accessibilityRole="header" style={styles.title}>{title}</Text>
      {detail ? <Text style={styles.body}>{detail}</Text> : null}
    </View>
  );
}

export function Card({ children }: { children: ReactNode }) {
  return <View style={styles.card}>{children}</View>;
}

export function Action({ label, spokenLabel, run, secondary = false, disabled = false }: {
  label: string;
  run: () => void;
  secondary?: boolean;
  spokenLabel?: string;
  disabled?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={spokenLabel}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={run}
      style={({ pressed }) => [
        styles.button, secondary && styles.secondary,
        pressed && (secondary ? styles.secondaryPressed : styles.buttonPressed),
        disabled && styles.dim,
      ]}
    >
      <Text style={[styles.buttonLabel, secondary && styles.secondaryLabel]}>{label}</Text>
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

export function RoleOption({ label, detail, selected, disabled, run }: {
  label: string;
  detail: string;
  selected: boolean;
  disabled: boolean;
  run: () => void;
}) {
  return (
    <Pressable accessibilityRole="radio" accessibilityLabel={label} accessibilityHint={detail}
      accessibilityState={{ checked: selected, disabled }} disabled={disabled} onPress={run}
      style={({ pressed }) => [styles.roleOption, selected && styles.roleSelected, pressed && styles.secondaryPressed]}>
      <View style={[styles.radio, selected && styles.radioSelected]}>
        {selected && <View style={styles.radioDot} />}
      </View>
      <View style={styles.roleCopy}>
        <Text style={styles.label}>{label}</Text>
        <Text style={styles.caption}>{detail}</Text>
      </View>
    </Pressable>
  );
}

export function StatusTag({ label, tone = 'neutral' }: {
  label: string; tone?: 'neutral' | 'positive' | 'waiting' | 'closed';
}) {
  return (
    <View style={[styles.statusTag, tone === 'positive' && styles.positiveTag,
      tone === 'waiting' && styles.waitingTag, tone === 'closed' && styles.closedTag]}>
      <Text style={[styles.caption, styles.tagLabel]}>{label}</Text>
    </View>
  );
}

export function EmptyState({ title, detail }: { title: string; detail: string }) {
  return (
    <View style={styles.empty}>
      <Text style={styles.label}>{title}</Text>
      <Text style={styles.body}>{detail}</Text>
    </View>
  );
}

export function Field({ label, value, change, hint }: {
  label: string;
  value: string;
  change: (next: string) => void;
  hint?: string;
}) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        accessibilityLabel={label}
        placeholder={hint}
        placeholderTextColor={muted}
        style={styles.input}
        value={value}
        onChangeText={change}
        maxLength={240}
      />
    </View>
  );
}

export const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: paper },
  page: { width: '100%', maxWidth: 580, alignSelf: 'center', padding: 20, paddingBottom: 38, gap: 14 },
  heading: { gap: 5, marginVertical: 3 },
  title: { color: ink, fontSize: 34, lineHeight: 39, fontWeight: '800', letterSpacing: -1 },
  section: { color: ink, fontSize: 20, lineHeight: 25, fontWeight: '700' },
  label: { color: ink, fontSize: 15, fontWeight: '700' },
  body: { color: muted, fontSize: 15, lineHeight: 22 },
  caption: { color: muted, fontSize: 14, lineHeight: 19 },
  status: { color: teal, fontSize: 14, fontWeight: '800' },
  statusTag: { alignSelf: 'flex-start', backgroundColor: '#e8ede7', paddingHorizontal: 9, paddingVertical: 4, borderRadius: 6 },
  positiveTag: { backgroundColor: '#d8ebd3' },
  waitingTag: { backgroundColor: '#f4e6bf' },
  closedTag: { backgroundColor: '#e9e5e3' },
  tagLabel: { color: ink, fontWeight: '700' },
  card: { backgroundColor: '#fbfdf9', borderColor: '#d8e3d8', borderWidth: 1, borderRadius: 16, padding: 15, gap: 10 },
  empty: { backgroundColor: '#e6eee4', borderRadius: 12, padding: 15, gap: 4 },
  button: {
    backgroundColor: teal, borderRadius: 11, minHeight: 49, justifyContent: 'center', alignItems: 'center',
    borderWidth: 1, borderColor: '#143e34', paddingHorizontal: 13, paddingVertical: 10,
  },
  buttonPressed: { backgroundColor: '#10362d', transform: [{ scale: 0.985 }] },
  buttonLabel: { color: '#fff', fontSize: 15, lineHeight: 20, fontWeight: '700', textAlign: 'center' },
  secondary: { backgroundColor: '#e3ece2', borderColor: '#b9cdbf' },
  secondaryPressed: { backgroundColor: '#d5e3d5' },
  secondaryLabel: { color: teal },
  dim: { opacity: 0.6 },
  field: { gap: 6, minWidth: 0 },
  input: { color: ink, backgroundColor: '#f4f8f2', borderWidth: 1, borderColor: '#b9cabc', borderRadius: 9, minHeight: 48, padding: 11, fontSize: 16 },
  toolbar: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 0, columnGap: 8 },
  textButton: { alignSelf: 'flex-start', minHeight: 44, maxWidth: '100%', justifyContent: 'center', paddingVertical: 6, paddingHorizontal: 4 },
  textButtonLabel: { color: teal, fontSize: 14, lineHeight: 20, fontWeight: '700' },
  roleGroup: { gap: 8 },
  roleOption: {
    flexDirection: 'row', alignItems: 'center', minHeight: 59, gap: 10, padding: 11,
    borderWidth: 1, borderColor: '#c4d3c7', borderRadius: 11, backgroundColor: '#fbfdf9',
  },
  roleSelected: { backgroundColor: '#e0ecdc', borderColor: '#508068' },
  roleCopy: { flex: 1, gap: 2 },
  radio: { width: 20, height: 20, borderRadius: 10, borderWidth: 1.5, borderColor: '#718679', alignItems: 'center', justifyContent: 'center' },
  radioSelected: { borderColor: teal },
  radioDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: teal },
  checkRow: { flexDirection: 'row', gap: 10, alignItems: 'center', minHeight: 44 },
  feedback: { color: teal, fontSize: 15, fontWeight: '700', lineHeight: 21 },
  banner: { backgroundColor: '#deedd9', padding: 12, borderRadius: 9 },
  errorBanner: { backgroundColor: '#f8e5df', color: '#802e27' },
  notice: { color: '#802e27' },
});
