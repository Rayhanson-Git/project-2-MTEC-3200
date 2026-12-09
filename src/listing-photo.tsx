import { useEffect, useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, View, type ImageURISource } from 'react-native';
import { Icon, type IconName } from './icons';
import { colors } from './ui';
import type { ListingPhoto } from './listing-data';
import { Reveal } from './motion';

export function PhotoPanel({ source, height, label, crop = false, edgeToEdge = false, fallbackIcon = 'equipment', backdrop = colors.media }: {
  source?: ImageURISource;
  height: number;
  label?: string;
  crop?: boolean;
  edgeToEdge?: boolean;
  fallbackIcon?: IconName;
  backdrop?: string;
}) {
  const [failed, setFailed] = useState(false);
  const uri = source?.uri;
  useEffect(() => setFailed(false), [uri]);

  return (
    <View style={[styles.frame, { height, backgroundColor: backdrop }, edgeToEdge && styles.edgeToEdge]}>
      {source && !failed ? (
        <Image source={source} accessibilityLabel={label} accessible={Boolean(label)} resizeMode={crop ? 'cover' : 'contain'}
          onError={() => setFailed(true)} style={styles.image} />
      ) : <Icon name={fallbackIcon} color={colors.mint} size={Math.min(50, Math.round(height / 2))} />}
    </View>
  );
}

export function PhotoGallery({ photos, title }: { photos: ListingPhoto[]; title: string }) {
  const [index, setIndex] = useState(0);
  const activeIndex = Math.min(index, photos.length - 1);
  return (
    <View style={styles.gallery}>
      <Reveal key={photos[activeIndex]?.path} distance={4}>
        <PhotoPanel source={photos[activeIndex]?.source} height={218}
          label={photos.length ? `${title}, photo ${activeIndex + 1} of ${photos.length}` : undefined} />
      </Reveal>
      {photos.length > 1 && (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.thumbnails}>
          {photos.map((photo, position) => (
            <Pressable key={photo.path} accessibilityRole="button" accessibilityLabel={`Show photo ${position + 1}`}
              accessibilityState={{ selected: activeIndex === position }} onPress={() => setIndex(position)}
              style={[styles.thumbnail, activeIndex === position && styles.activeThumbnail]}>
              <PhotoPanel source={photo.source} height={52} />
            </Pressable>
          ))}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  frame: { alignSelf: 'stretch', justifyContent: 'center', alignItems: 'center', borderRadius: 12, overflow: 'hidden' },
  edgeToEdge: { borderRadius: 0 },
  image: { position: 'absolute', top: 0, bottom: 0, left: 0, right: 0, width: '100%', height: '100%' },
  gallery: { gap: 9, minWidth: 0 },
  thumbnails: { gap: 8 },
  thumbnail: { width: 62, padding: 2, borderRadius: 10, borderWidth: 1, borderColor: colors.line },
  activeThumbnail: { borderColor: colors.accent },
});
