import { useRef, useState, type Dispatch } from 'react';
import { Pressable, StyleSheet, Switch, Text, View } from 'react-native';
import { launchImageLibraryAsync, UIImagePickerPreferredAssetRepresentationMode } from 'expo-image-picker';
import { preparePhoto } from './prepare-photo';
import type { DemoEvent, Equipment } from './demo';
import { categoryLabels, maxListingDepartmentLength, maxListingDescriptionLength,
  maxListingPhotos, type DraftPhoto, type EquipmentCategory } from './listing-data';
import { PhotoPanel } from './listing-photo';
import { listingArt } from './illustrations';
import { Action, Card, Field, FieldError, Heading, SectionHeading, TextAction, styles as ui, useFocusRing } from './ui';
import { haptic } from './motion';
import { color, radius, space, stroke, touch, type } from './tokens';

export function ListingScreen({ item, lenderName, busy, dispatch }: {
  item?: Equipment;
  lenderName: string;
  busy: boolean;
  dispatch: Dispatch<DemoEvent>;
}) {
  const [name, setName] = useState(item?.name ?? '');
  const [pickupLocation, setPickupLocation] = useState(item?.pickupLocation ?? '');
  const [department, setDepartment] = useState(item?.department ?? '');
  const [category, setCategory] = useState<EquipmentCategory | null>(item?.category ?? null);
  const [description, setDescription] = useState(item?.description ?? '');
  const [available, setAvailable] = useState(item?.available ?? true);
  const [photos, setPhotos] = useState<DraftPhoto[]>(() => (item?.photos ?? []).map(photo => ({ kind: 'saved', photo })));
  const [picking, setPicking] = useState(false);
  const [photoError, setPhotoError] = useState('');
  const pendingPicker = useRef(false);
  const remaining = maxListingPhotos - photos.length;

  async function pickPhotos() {
    if (pendingPicker.current || busy || !remaining) return;
    pendingPicker.current = true;
    setPicking(true);
    setPhotoError('');
    try {
      const result = await launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsMultipleSelection: remaining > 1,
        selectionLimit: remaining,
        quality: 1,
        preferredAssetRepresentationMode: UIImagePickerPreferredAssetRepresentationMode.Compatible,
      });
      if (result.canceled) return;

      const added: DraftPhoto[] = [];
      for (const asset of result.assets.slice(0, remaining)) {
        const photo = await preparePhoto(asset).catch(() => undefined);
        if (photo) added.push(photo);
      }
      setPhotos(current => [...current, ...added].slice(0, maxListingPhotos));
      if (added.length !== result.assets.length) {
        setPhotoError('Some photos could not be added. Choose a different image.');
      }
    } catch {
      setPhotoError('Your photo library could not be opened. Try again.');
    } finally {
      pendingPicker.current = false;
      setPicking(false);
    }
  }

  function moveToCover(index: number) {
    setPhotos(current => {
      const photo = current[index];
      if (!photo) return current;
      return [photo, ...current.filter((_, position) => position !== index)];
    });
  }

  return (
    <>
      <Heading kicker={`Lending as ${lenderName}`} title={item ? 'Edit equipment' : 'List equipment'} />
      <SectionHeading index="01" trailing={<Text style={ui.kicker}>{photos.length}/{maxListingPhotos}</Text>}>Photos</SectionHeading>
      <Card>
        {photos.length === 0 && <PhotoPanel height={150} frame art={listingArt(category)} />}
        <Text style={ui.body}>
          Add up to four photos. The first appears in the catalog. Until you add one, borrowers see a drawing for the category.
        </Text>
        {photos.map((entry, index) => {
          const source = entry.kind === 'saved' ? entry.photo.source : { uri: entry.uri };
          return (
            <View key={entry.kind === 'saved' ? entry.photo.path : `${entry.uri}-${index}`} style={styles.photoRow}>
              <View style={styles.preview}><PhotoPanel source={source} height={62} /></View>
              <View style={ui.rowCopy}>
                <Text style={ui.label}>{index === 0 ? 'Cover photo' : `Photo ${index + 1}`}</Text>
                <View style={styles.photoActions}>
                  {index > 0 && <TextAction label="Make cover" disabled={busy || picking} run={() => moveToCover(index)} />}
                  <TextAction label={`Remove photo ${index + 1}`} disabled={busy || picking}
                    run={() => setPhotos(current => current.filter((_, position) => position !== index))} />
                </View>
              </View>
            </View>
          );
        })}
        {remaining > 0 && <Action label={picking ? 'Preparing photos…' : 'Add photos'} icon="photo"
          secondary disabled={busy || picking} run={() => void pickPhotos()} />}
        {photoError ? <FieldError text={photoError} /> : null}
      </Card>
      <SectionHeading index="02">Item details</SectionHeading>
      <Card>
        <Field label="Listing title" value={name} change={setName} hint="Canon EOS R50 with kit lens" maxLength={120} />
        <Text accessibilityRole="header" style={ui.fieldLabel}>Category</Text>
        <View style={styles.conditions} accessibilityRole="radiogroup" accessibilityLabel="Equipment category">
          {[['', 'Uncategorized'], ...Object.entries(categoryLabels)].map(([key, label]) => (
            <CategoryOption key={key} label={label} checked={(category ?? '') === key} disabled={busy}
              choose={() => setCategory(key ? key as EquipmentCategory : null)} />
          ))}
        </View>
        <Field label="Description (optional)" value={description} change={setDescription}
          hint="What is included? Mention any wear or missing parts." multiline maxLength={maxListingDescriptionLength} />
      </Card>
      <SectionHeading index="03">Pickup and availability</SectionHeading>
      <Card>
        <Field label="Department, lab, or club (optional)" value={department} change={setDepartment}
          hint="Photography Lab" maxLength={maxListingDepartmentLength} />
        <Field label="Pickup location" value={pickupLocation} change={setPickupLocation} hint="Library media desk" />
        <View style={styles.availability}>
          <View style={ui.rowCopy}>
            <Text style={ui.label}>Available for requests</Text>
            <Text style={ui.caption}>{available ? 'Borrowers can send requests.' : 'Hidden from new requests.'}</Text>
          </View>
          <Switch accessibilityLabel="Available for requests" value={available} disabled={busy}
            onValueChange={next => { haptic.tap(); setAvailable(next); }}
            trackColor={{ true: color.go, false: color.hairline }} thumbColor={color.ink}
            {...{ activeThumbColor: color.ink }} />
        </View>
      </Card>
      <Action label={busy ? 'Saving listing…' : item ? 'Save listing' : 'Publish listing'} icon="arrow" disabled={busy || picking}
        run={() => dispatch({ type: 'saveListing', listing: { name, pickupLocation, department, category, available, description, photos } })} />
    </>
  );
}

function CategoryOption({ label, checked, disabled, choose }: { label: string; checked: boolean; disabled: boolean; choose: () => void }) {
  const ring = useFocusRing();
  return (
    <Pressable accessibilityRole="radio" accessibilityState={{ checked, disabled }} disabled={disabled}
      onPress={() => { haptic.tap(); choose(); }} onFocus={ring.onFocus} onBlur={ring.onBlur}
      style={({ pressed }) => [styles.condition, checked && styles.selected, pressed && styles.conditionPressed, ring.focused && ui.focusRing]}>
      <View style={[styles.radioNode, checked && styles.radioNodeOn]} />
      <Text style={[styles.conditionLabel, checked && styles.conditionLabelOn]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  photoRow: { flexDirection: 'row', alignItems: 'center', gap: space.md, minWidth: 0, paddingTop: space.sm,
    borderTopWidth: stroke.hair, borderTopColor: color.hairline },
  preview: { width: 64, flexShrink: 0 },
  photoActions: { flexDirection: 'row', flexWrap: 'wrap', columnGap: space.sm },
  conditions: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  condition: { flexDirection: 'row', alignItems: 'center', gap: space.sm, backgroundColor: color.sunken, borderWidth: stroke.hair,
    borderColor: color.hairline, borderRadius: radius.sm, minHeight: touch, paddingHorizontal: space.md, paddingVertical: space.sm },
  conditionPressed: { backgroundColor: color.raised },
  selected: { borderColor: color.ink2, backgroundColor: color.raised },
  radioNode: { width: 8, height: 8, borderRadius: 4, borderWidth: 1, borderColor: color.muted },
  radioNodeOn: { backgroundColor: color.signal, borderColor: color.signal },
  conditionLabel: { ...type.label, fontSize: 14, color: color.ice },
  conditionLabelOn: { color: color.ink },
  availability: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: space.md },
});
