import { useRef, useState, type Dispatch } from 'react';
import { Pressable, StyleSheet, Switch, Text, View } from 'react-native';
import { launchImageLibraryAsync, UIImagePickerPreferredAssetRepresentationMode, type ImagePickerAsset } from 'expo-image-picker';
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import type { DemoEvent, Equipment } from './demo';
import { conditionLabels, maxListingDescriptionLength, maxListingPhotoBytes, maxListingPhotos, type DraftPhoto, type EquipmentCondition } from './listing-data';
import { PhotoPanel } from './listing-photo';
import { Action, Card, Field, Heading, SectionHeading, TextAction, colors, styles as ui } from './ui';

async function preparePhoto(asset: ImagePickerAsset): Promise<DraftPhoto | undefined> {
  const context = ImageManipulator.manipulate(asset.uri);
  try {
    const maxDimension = 1280;
    if (Math.max(asset.width, asset.height) > maxDimension) {
      context.resize(asset.width >= asset.height ? { width: maxDimension } : { height: maxDimension });
    }
    const image = await context.renderAsync();
    try {
      const { uri, base64 } = await image.saveAsync({ format: SaveFormat.JPEG, compress: 0.78, base64: true });
      if (!base64?.startsWith('/9j/') || Math.ceil(base64.length * 3 / 4) > maxListingPhotoBytes) return;
      return { kind: 'new', uri, base64 };
    } finally {
      image.release();
    }
  } finally {
    context.release();
  }
}

export function ListingScreen({ item, lenderName, busy, dispatch }: {
  item?: Equipment;
  lenderName: string;
  busy: boolean;
  dispatch: Dispatch<DemoEvent>;
}) {
  const [name, setName] = useState(item?.name ?? '');
  const [pickupLocation, setPickupLocation] = useState(item?.pickupLocation ?? '');
  const [description, setDescription] = useState(item?.description ?? '');
  const [condition, setCondition] = useState<EquipmentCondition>(item?.condition ?? 'unspecified');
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
      <Heading title={item ? 'Edit listing' : 'List equipment'} detail={`Lending as ${lenderName}`} />
      <SectionHeading>Photos</SectionHeading>
      <Card>
        <Text style={ui.body}>Add up to four photos. The first photo is the catalog cover.</Text>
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
        {remaining > 0 && <Action label={picking ? 'Preparing photos…' : 'Add photos'} icon="camera"
          secondary disabled={busy || picking} run={() => void pickPhotos()} />}
        {photoError && <Text accessibilityRole="alert" style={[ui.feedback, ui.notice]}>{photoError}</Text>}
      </Card>
      <SectionHeading>Listing details</SectionHeading>
      <Card>
        <Field label="Listing title" value={name} change={setName} hint="Canon EOS R50 with kit lens" maxLength={120} />
        <Field label="Description (optional)" value={description} change={setDescription}
          hint="What is included? Mention any wear or missing parts." multiline maxLength={maxListingDescriptionLength} />
        <Text accessibilityRole="header" style={ui.label}>Condition</Text>
        <View style={styles.conditions} accessibilityRole="radiogroup" accessibilityLabel="Condition">
          {Object.entries(conditionLabels).map(([key, label]) => (
            <Pressable key={key} accessibilityRole="radio" accessibilityState={{ checked: condition === key, disabled: busy }}
              disabled={busy} onPress={() => setCondition(key as EquipmentCondition)}
              style={[styles.condition, condition === key && styles.selected]}>
              <Text style={ui.label}>{label}</Text>
            </Pressable>
          ))}
        </View>
        <Field label="Pickup location" value={pickupLocation} change={setPickupLocation} hint="Library media desk" />
        <View style={styles.availability}>
          <Text style={ui.label}>Available for requests</Text>
          <Switch accessibilityLabel="Available for requests" value={available} disabled={busy} onValueChange={setAvailable}
            trackColor={{ true: colors.mint, false: colors.line }} />
        </View>
      </Card>
      <Action label={busy ? 'Saving listing…' : item ? 'Save listing' : 'Publish listing'} icon="arrow" disabled={busy || picking}
        run={() => dispatch({ type: 'saveListing', listing: { name, pickupLocation, available, description, condition, photos } })} />
    </>
  );
}

const styles = StyleSheet.create({
  photoRow: { flexDirection: 'row', alignItems: 'center', gap: 12, minWidth: 0 },
  preview: { width: 62, flexShrink: 0 },
  photoActions: { flexDirection: 'row', flexWrap: 'wrap', columnGap: 7 },
  conditions: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  condition: { backgroundColor: colors.raised, borderWidth: 1, borderColor: colors.line, borderRadius: 8, minHeight: 48, justifyContent: 'center', paddingHorizontal: 11, paddingVertical: 8 },
  selected: { borderColor: colors.accent },
  availability: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
});
