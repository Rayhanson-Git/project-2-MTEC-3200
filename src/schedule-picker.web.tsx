import { createElement, useState, type ChangeEvent } from 'react';
import { Text, View } from 'react-native';
import { useUi } from './ui';
import { useTheme } from './theme';
import { font, radius } from './tokens';

function localDateTime(date: Date) {
  return new Date(date.getTime() - date.getTimezoneOffset() * 60_000).toISOString().slice(0, 16);
}

export function SchedulePicker({ label, value, change, disabled = false, invalid = false }: {
  label: string;
  value?: Date;
  change: (date: Date) => void;
  disabled?: boolean;
  invalid?: boolean;
}) {
  const styles = useUi();
  const { color, scheme } = useTheme();
  const [focused, setFocused] = useState(false);
  return (
    <View style={styles.field}>
      <Text style={styles.fieldLabel}>{label}</Text>
      {createElement('input', {
        'aria-label': label,
        'aria-invalid': invalid || undefined,
        type: 'datetime-local',
        value: value ? localDateTime(value) : '',
        min: localDateTime(new Date()),
        disabled,
        onFocus: () => setFocused(true),
        onBlur: () => setFocused(false),
        onChange: (event: ChangeEvent<HTMLInputElement>) => {
          const date = new Date(event.currentTarget.value);
          if (Number.isFinite(date.getTime())) change(date);
        },
        style: {
          minHeight: 52, width: '100%', boxSizing: 'border-box', colorScheme: scheme, outline: 'none', accentColor: color.brand,
          color: color.ink, background: color.field,
          border: `${focused ? 2 : 1.5}px solid ${invalid ? color.danger : focused ? color.brand : color.edge}`,
          borderRadius: radius.md, padding: focused ? '8px 15.5px' : '8px 16px', fontSize: 16,
          // The input does not inherit the app's font from the surrounding view, so it names it here.
          fontFamily: `${font.bodyStrong}, system-ui, sans-serif`, opacity: disabled ? 0.45 : 1,
        },
      })}
    </View>
  );
}
