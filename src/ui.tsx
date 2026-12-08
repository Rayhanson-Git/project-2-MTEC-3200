import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

export const ink = '#172a25';
export const teal = '#185447';
export const muted = '#53645d';
export const paper = '#f5f6ef';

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

export function Action({ label, run, secondary = false, disabled = false }: {
  label: string;
  run: () => void;
  secondary?: boolean;
  disabled?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={run}
      style={({ pressed }) => [styles.button, secondary && styles.secondary, (pressed || disabled) && styles.dim]}
    >
      <Text style={[styles.buttonLabel, secondary && styles.secondaryLabel]}>{label}</Text>
    </Pressable>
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
  page: { width: '100%', maxWidth: 620, alignSelf: 'center', padding: 22, paddingBottom: 42, gap: 16 },
  heading: { gap: 6 },
  logo: { color: teal, fontSize: 17, fontWeight: '800', letterSpacing: 1.1 },
  title: { color: ink, fontSize: 38, lineHeight: 43, fontWeight: '800', letterSpacing: -1.5 },
  section: { color: ink, fontSize: 22, fontWeight: '700' },
  label: { color: ink, fontSize: 15, fontWeight: '700' },
  body: { color: muted, fontSize: 16, lineHeight: 23 },
  status: { color: teal, fontSize: 14, fontWeight: '800' },
  card: { backgroundColor: '#fff', borderColor: '#dce3da', borderWidth: 1, borderRadius: 20, padding: 17, gap: 10 },
  button: { backgroundColor: teal, borderRadius: 12, minHeight: 48, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 12, paddingVertical: 9 },
  buttonLabel: { color: '#fff', fontSize: 15, fontWeight: '700', textAlign: 'center' },
  secondary: { backgroundColor: '#edf3ed', borderWidth: 1, borderColor: '#d1e0d5' },
  secondaryLabel: { color: teal },
  dim: { opacity: 0.58 },
  field: { gap: 6 },
  input: { color: ink, backgroundColor: '#fbfcf9', borderWidth: 1, borderColor: '#bfcfc3', borderRadius: 10, minHeight: 48, padding: 12, fontSize: 16 },
  roles: { gap: 9 },
  notice: { color: '#872e25', fontSize: 15, lineHeight: 21 },
});
