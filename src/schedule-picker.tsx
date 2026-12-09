import { useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import DateTimePicker, { DateTimePickerAndroid } from '@react-native-community/datetimepicker';
import { TextAction, colors, styles } from './ui';

export function SchedulePicker({ label, value, change, disabled = false }: {
  label: string;
  value?: Date;
  change: (date: Date) => void;
  disabled?: boolean;
}) {
  const [draft, setDraft] = useState<Date>();
  const [minimum, setMinimum] = useState<Date>();

  function startingValue() {
    const now = Date.now();
    return value && value.getTime() > now ? value : new Date(Math.ceil((now + 60000) / 900000) * 900000);
  }

  function openAndroid() {
    const start = startingValue();
    DateTimePickerAndroid.open({
      value: start,
      mode: 'date',
      minimumDate: new Date(),
      onValueChange: (_, chosenDay) => {
        const proposal = new Date(chosenDay);
        proposal.setHours(start.getHours(), start.getMinutes(), 0, 0);
        DateTimePickerAndroid.open({
          value: proposal, mode: 'time',
          onValueChange: (_, chosenTime) => {
            proposal.setHours(chosenTime.getHours(), chosenTime.getMinutes(), 0, 0);
            change(proposal);
          },
        });
      },
    });
  }

  function open() {
    if (Platform.OS === 'android') {
      openAndroid();
    } else {
      setMinimum(new Date(Math.ceil(Date.now() / 60000) * 60000));
      setDraft(startingValue());
    }
  }

  const selection = value
    ? value.toLocaleString(undefined, { weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })
    : 'Choose date and time';

  return (
    <View style={picker.group}>
      <Text style={styles.label}>{label}</Text>
      {!draft ? (
        <Pressable accessibilityRole="button" accessibilityLabel={`${label}, ${selection}`}
          disabled={disabled} accessibilityState={{ disabled }} onPress={open}
          style={({ pressed }) => [picker.row, (pressed || disabled) && styles.dim]}>
          <Text style={picker.value}>{selection}</Text>
          <Text accessibilityElementsHidden importantForAccessibility="no" style={picker.chevron}>›</Text>
        </Pressable>
      ) : (
        <View style={picker.panel}>
          <DateTimePicker value={draft} minimumDate={minimum} mode="datetime" display="spinner"
            themeVariant="dark" onValueChange={(_, date) => setDraft(date)} style={picker.wheels} />
          <View style={picker.actions}>
            <TextAction label="Cancel" disabled={disabled} run={() => setDraft(undefined)} />
            <TextAction label="Done" disabled={disabled} run={() => {
              const chosen = new Date(draft);
              chosen.setSeconds(0, 0);
              change(chosen);
              setDraft(undefined);
            }} />
          </View>
        </View>
      )}
    </View>
  );
}

const picker = StyleSheet.create({
  group: { gap: 8, minWidth: 0 },
  row: { minHeight: 48, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8,
    backgroundColor: colors.background, borderColor: colors.line, borderWidth: 1, borderRadius: 12, paddingHorizontal: 13, paddingVertical: 8 },
  value: { color: colors.text, fontSize: 16, fontWeight: '600', flexShrink: 1 },
  chevron: { color: colors.mint, fontSize: 22 },
  panel: { backgroundColor: colors.background, borderRadius: 12, borderColor: colors.line, borderWidth: 1, overflow: 'hidden' },
  wheels: { height: 216, width: '100%' },
  actions: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 11 },
});
