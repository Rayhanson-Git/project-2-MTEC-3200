import { useEffect, useState } from 'react';
import { Image, Platform, Pressable, ScrollView, StyleSheet, View, type ImageSourcePropType, type ImageURISource } from 'react-native';
import { Icon, type IconName } from './icons';
import { colors } from './ui';
import type { ListingPhoto } from './listing-data';
import type { Equipment } from './demo';
import { listingArt } from './illustrations';
import { Reveal } from './motion';

export function PhotoPanel({ source, height, label, crop = false, edgeToEdge = false, fallbackIcon = 'equipment', backdrop = colors.media, art }: {
  source?: ImageURISource;
  height: number;
  label?: string;
  crop?: boolean;
  edgeToEdge?: boolean;
  fallbackIcon?: IconName;
  backdrop?: string;
  /** A drawing shown in place of a missing or unreadable photo. */
  art?: ImageSourcePropType;
}) {
  const [failed, setFailed] = useState(false);
  const uri = source?.uri;
  const authorization = source?.headers?.Authorization;
  const apiKey = source?.headers?.apikey;
  const needsBrowserFetch = Platform.OS === 'web' && Boolean(authorization);
  const [download, setDownload] = useState<{ uri: string; objectUrl: string }>();

  useEffect(() => {
    setFailed(false);
    if (!needsBrowserFetch || !uri || !authorization) return;
    const controller = new AbortController();
    let objectUrl: string | undefined;

    void (async () => {
      try {
        const response = await fetch(uri, {
          headers: { Authorization: authorization, ...(apiKey ? { apikey: apiKey } : {}) },
          signal: controller.signal,
        });
        if (!response.ok) throw new Error('Photo download failed.');
        const blob = await response.blob();
        if (controller.signal.aborted) return;
        objectUrl = URL.createObjectURL(blob);
        setDownload({ uri, objectUrl });
      } catch {
        if (!controller.signal.aborted) setFailed(true);
      }
    })();

    return () => {
      controller.abort();
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [uri, authorization, apiKey, needsBrowserFetch]);

  const imageSource = needsBrowserFetch
    ? download && download.uri === uri ? { uri: download.objectUrl } : undefined
    : source;

  return (
    <View style={[styles.frame, { height, backgroundColor: backdrop }, edgeToEdge && styles.edgeToEdge]}>
      {imageSource && !failed ? (
        <Image source={imageSource} accessibilityLabel={label} accessible={Boolean(label)} resizeMode={crop ? 'cover' : 'contain'}
          onError={() => setFailed(true)} style={styles.image} />
      ) : art ? (
        <Image source={art} accessible={false} resizeMode="contain" style={[styles.image, styles.art]} />
      ) : <Icon name={fallbackIcon} color={colors.mint} size={Math.min(50, Math.round(height / 2))} />}
    </View>
  );
}

// A small square of the listing's cover photo, or its category drawing, for record rows.
export function ItemThumbnail({ item, size = 60 }: { item: Equipment; size?: number }) {
  return (
    <View style={{ width: size, flexShrink: 0 }}>
      <PhotoPanel source={item.photos?.[0]?.source} height={size} crop art={listingArt(item.category)} />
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
  art: { top: '16%', bottom: '2%', height: '82%' },
  gallery: { gap: 9, minWidth: 0 },
  thumbnails: { gap: 8 },
  thumbnail: { width: 62, padding: 2, borderRadius: 10, borderWidth: 1, borderColor: colors.line },
  activeThumbnail: { borderColor: colors.accent },
});
