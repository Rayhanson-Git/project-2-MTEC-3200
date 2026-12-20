import { createElement, type ChangeEvent } from 'react';
import { Text, View } from 'react-native';
import { colors, styles } from './ui';

function localDateTime(date: Date) {
  return new Date(date.getTime() - date.getTimezoneOffset() * 60_000).toISOString().slice(0, 16);
}

export function SchedulePicker({ label, value, change, disabled = false }: {
  label: string;
  value?: Date;
  change: (date: Date) => void;
  disabled?: boolean;
}) {
  return (
    <View style={{ gap: 8 }}>
      <Text style={styles.label}>{label}</Text>
      {createElement('input', {
        'aria-label': label,
        type: 'datetime-local',
        value: value ? localDateTime(value) : '',
        min: localDateTime(new Date()),
        disabled,
        onChange: (event: ChangeEvent<HTMLInputElement>) => {
          const date = new Date(event.currentTarget.value);
          if (Number.isFinite(date.getTime())) change(date);
        },
        style: {
          minHeight: 48, width: '100%', boxSizing: 'border-box', colorScheme: 'dark',
          color: colors.text, background: colors.background, border: '1px solid ' + colors.line,
          borderRadius: 12, padding: '8px 12px', fontSize: 16,
          // Match the font React Native Web uses for text; the input does not inherit it from the surrounding view.
          fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
        },
      })}
    </View>
  );
}
