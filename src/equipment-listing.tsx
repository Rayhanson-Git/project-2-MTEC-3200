import { useRef, useState, type Dispatch } from 'react';
import { Animated, Pressable, Switch, Text, View } from 'react-native';
import { launchImageLibraryAsync, UIImagePickerPreferredAssetRepresentationMode } from 'expo-image-picker';
import { preparePhoto } from './prepare-photo';
import type { DemoEvent, Equipment } from './demo';
import { categoryLabels, maxListingDepartmentLength, maxListingDescriptionLength,
  maxListingPhotos, type DraftPhoto, type EquipmentCategory } from './listing-data';
import { PhotoPanel } from './listing-photo';
import { listingArt, listingTile } from './illustrations';
import { Action, Card, Field, FieldError, Heading, SectionHeading, TextAction, useFocusRing, useUi } from './ui';
import { haptic, usePressMotion } from './motion';
import { makeStyles, useTheme } from './theme';
import { radius, space, stroke, touch, type } from './tokens';
import { Icon } from './icons';

export function ListingScreen({ item, lenderName, busy, dispatch }: {
  item?: Equipment;
  lenderName: string;
  busy: boolean;
  dispatch: Dispatch<DemoEvent>;
}) {
  const styles = useStyles();
  const ui = useUi();
  const { color } = useTheme();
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
      <Heading eyebrow={`Lending as ${lenderName}`} title={item ? 'Edit equipment' : 'List equipment'} />
      <SectionHeading trailing={<Text style={ui.small}>{photos.length} of {maxListingPhotos}</Text>}>Photos</SectionHeading>
      <Card>
        {photos.length === 0 && <PhotoPanel height={160} art={listingArt(category)} backdrop={listingTile(category)} />}
        <Text style={ui.body}>
          Add up to four photos. The first one leads in the catalog. Until you add one, borrowers see a drawing for the category.
        </Text>
        {photos.map((entry, index) => {
          const source = entry.kind === 'saved' ? entry.photo.source : { uri: entry.uri };
          return (
            <View key={entry.kind === 'saved' ? entry.photo.path : `${entry.uri}-${index}`} style={styles.photoRow}>
              <View style={styles.preview}><PhotoPanel source={source} height={64} round={radius.md} /></View>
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
      <SectionHeading>Item details</SectionHeading>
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
      <SectionHeading>Pickup and availability</SectionHeading>
      <Card>
        <Field label="Department, lab, or club (optional)" value={department} change={setDepartment}
          hint="Photography Lab" maxLength={maxListingDepartmentLength} />
        <Field label="Pickup location" value={pickupLocation} change={setPickupLocation} hint="Library media desk" />
        <View style={styles.availability}>
          <View style={ui.rowCopy}>
            <Text style={ui.labelStrong}>Available for requests</Text>
            <Text style={ui.caption}>{available ? 'Borrowers can ask for it.' : 'Hidden from new requests for now.'}</Text>
          </View>
          <Switch accessibilityLabel="Available for requests" value={available} disabled={busy}
            onValueChange={next => { haptic.tap(); setAvailable(next); }}
            trackColor={{ true: color.brand, false: color.edge }} thumbColor={color.surface}
            {...{ activeThumbColor: color.surface }} />
        </View>
      </Card>
      <Action label={busy ? 'Saving listing…' : item ? 'Save listing' : 'Publish listing'} icon="arrow" disabled={busy || picking}
        run={() => dispatch({ type: 'saveListing', listing: { name, pickupLocation, department, category, available, description, photos } })} />
    </>
  );
}

function CategoryOption({ label, checked, disabled, choose }: { label: string; checked: boolean; disabled: boolean; choose: () => void }) {
  const styles = useStyles();
  const ui = useUi();
  const { color } = useTheme();
  const ring = useFocusRing();
  const { scale, pressIn, pressOut } = usePressMotion(0.95);
  return (
    <Pressable accessibilityRole="radio" accessibilityState={{ checked, disabled }} disabled={disabled}
      onPress={() => { haptic.tap(); choose(); }} onPressIn={pressIn} onPressOut={pressOut} onFocus={ring.onFocus} onBlur={ring.onBlur}>
      {({ pressed }) => (
        <Animated.View style={[styles.condition, checked && styles.selected, pressed && !checked && styles.conditionPressed, ring.focused && ui.focusRing,
          { transform: [{ scale }] }]}>
          <View style={[styles.radioNode, checked && styles.radioNodeOn]}>
            {checked && <Icon name="check" color={color.onBrand} size={11} weight={3.4} />}
          </View>
          <Text style={[styles.conditionLabel, checked && styles.conditionLabelOn]}>{label}</Text>
        </Animated.View>
      )}
    </Pressable>
  );
}

const useStyles = makeStyles(color => ({
  photoRow: { flexDirection: 'row', alignItems: 'center', gap: space.md, minWidth: 0, paddingTop: space.md,
    borderTopWidth: 1.5, borderTopColor: color.line },
  preview: { width: 64, flexShrink: 0 },
  photoActions: { flexDirection: 'row', flexWrap: 'wrap', columnGap: space.xs },
  conditions: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  condition: { flexDirection: 'row', alignItems: 'center', gap: space.sm, backgroundColor: color.surface, borderWidth: stroke.line,
    borderColor: color.line, borderRadius: radius.pill, minHeight: touch, paddingHorizontal: space.lg, paddingVertical: space.sm },
  conditionPressed: { backgroundColor: color.sunken },
  selected: { borderColor: color.brand, backgroundColor: color.tint },
  radioNode: { width: 18, height: 18, borderRadius: 9, borderWidth: stroke.bold, borderColor: color.edge, alignItems: 'center', justifyContent: 'center' },
  radioNodeOn: { backgroundColor: color.brand, borderColor: color.brand },
  conditionLabel: { ...type.label, color: color.ink },
  conditionLabelOn: { color: color.brandInk },
  availability: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: space.md },
}));
