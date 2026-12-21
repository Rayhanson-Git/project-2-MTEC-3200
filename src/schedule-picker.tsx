import { useState } from 'react';
import { Platform, Pressable, Text, View } from 'react-native';
import DateTimePicker, { DateTimePickerAndroid } from '@react-native-community/datetimepicker';
import { TextAction, useFocusRing, useUi } from './ui';
import { Icon } from './icons';
import { makeStyles, useTheme } from './theme';
import { radius, space, stroke, type } from './tokens';

export function SchedulePicker({ label, value, change, disabled = false, invalid = false }: {
  label: string;
  value?: Date;
  change: (date: Date) => void;
  disabled?: boolean;
  invalid?: boolean;
}) {
  const picker = usePicker();
  const styles = useUi();
  const { color, scheme } = useTheme();
  const ring = useFocusRing();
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
      <Text style={styles.fieldLabel}>{label}</Text>
      {!draft ? (
        <Pressable accessibilityRole="button" accessibilityLabel={`${label}, ${selection}`}
          disabled={disabled} accessibilityState={{ disabled }} onPress={open} onFocus={ring.onFocus} onBlur={ring.onBlur}
          style={({ pressed }) => [picker.row, invalid && picker.invalid, pressed && picker.pressed, ring.focused && styles.focusRing,
            disabled && styles.disabled]}>
          <Icon name="calendar" color={color.brandInk} size={20} />
          <Text style={[picker.value, !value && picker.placeholder]}>{selection}</Text>
          <Icon name="forward" color={color.muted} size={16} />
        </Pressable>
      ) : (
        <View style={picker.panel}>
          <DateTimePicker value={draft} minimumDate={minimum} mode="datetime" display="spinner"
            themeVariant={scheme} accentColor={color.brand} onValueChange={(_, date) => setDraft(date)} style={picker.wheels} />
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

const usePicker = makeStyles(color => ({
  group: { gap: space.sm, minWidth: 0 },
  row: { minHeight: 52, flexDirection: 'row', alignItems: 'center', gap: space.md,
    backgroundColor: color.field, borderColor: color.edge, borderWidth: stroke.line, borderRadius: radius.md, paddingHorizontal: space.lg, paddingVertical: space.sm },
  pressed: { backgroundColor: color.sunken, borderColor: color.brand },
  invalid: { borderColor: color.danger },
  value: { ...type.bodyStrong, color: color.ink, flex: 1 },
  placeholder: { fontFamily: type.body.fontFamily, color: color.muted },
  panel: { backgroundColor: color.field, borderRadius: radius.md, borderColor: color.edge, borderWidth: stroke.line, overflow: 'hidden' },
  wheels: { height: 216, width: '100%' },
  actions: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: space.md },
}));
