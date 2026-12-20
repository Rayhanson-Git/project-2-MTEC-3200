import { createElement, useState, type ChangeEvent } from 'react';
import { Text, View } from 'react-native';
import { styles } from './ui';
import { color, font, radius } from './tokens';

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
          minHeight: 50, width: '100%', boxSizing: 'border-box', colorScheme: 'dark', outline: 'none',
          color: color.ink, background: focused ? color.night : color.sunken,
          border: `1px solid ${invalid ? color.danger : focused ? color.ink : color.rule}`,
          borderRadius: radius.sm, padding: '8px 12px', fontSize: 16,
          // The input does not inherit the app's font from the surrounding view, so it names it here.
          fontFamily: `${font.mono}, ui-monospace, monospace`, letterSpacing: 0.4, opacity: disabled ? 0.45 : 1,
        },
      })}
    </View>
  );
}
