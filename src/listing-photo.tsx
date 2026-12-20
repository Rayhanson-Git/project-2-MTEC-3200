import { useEffect, useState, type ReactNode } from 'react';
import { Image, Platform, Pressable, ScrollView, StyleSheet, View, type ImageSourcePropType, type ImageURISource } from 'react-native';
import Svg, { Circle, Defs, Pattern, Rect } from 'react-native-svg';
import { Icon, type IconName } from './icons';
import type { ListingPhoto } from './listing-data';
import type { Equipment } from './demo';
import { listingArt, listingGlyph } from './illustrations';
import { Reveal, Skeleton } from './motion';
import { useFocusRing, styles as ui } from './ui';
import { color, radius, stroke } from './tokens';

/** The dotted grid behind every category drawing, like squared drafting paper. */
function DraftingGrid() {
  return (
    <Svg style={StyleSheet.absoluteFill} width="100%" height="100%" pointerEvents="none">
      <Defs>
        <Pattern id="draft" width={12} height={12} patternUnits="userSpaceOnUse">
          <Circle cx={1} cy={1} r={0.75} fill={color.ice} opacity={0.18} />
        </Pattern>
      </Defs>
      <Rect width="100%" height="100%" fill="url(#draft)" />
    </Svg>
  );
}

/** Four viewfinder corners laid over a panel. */
function Viewfinder() {
  return (
    <View pointerEvents="none" style={styles.viewfinder}>
      <View style={[styles.corner, styles.topLeft]} />
      <View style={[styles.corner, styles.topRight]} />
      <View style={[styles.corner, styles.bottomLeft]} />
      <View style={[styles.corner, styles.bottomRight]} />
    </View>
  );
}

export function PhotoPanel({ source, height, label, crop = false, edgeToEdge = false, fallbackIcon = 'equipment', backdrop = color.media, art, frame = false, glyph }: {
  source?: ImageURISource;
  height: number;
  label?: string;
  crop?: boolean;
  edgeToEdge?: boolean;
  fallbackIcon?: IconName;
  backdrop?: string;
  /** A drawing shown in place of a missing or unreadable photo. */
  art?: ImageSourcePropType;
  /** Viewfinder corners over the panel, for the larger panels. */
  frame?: boolean;
  /** An icon shown instead of `art` in small panels, where a drawing's lines would be too thin to see. */
  glyph?: IconName;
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

  const photo = imageSource && !failed;
  // A photo still downloading in the browser shows a placeholder, not the drawing, so the drawing does not flash.
  const loading = needsBrowserFetch && Boolean(uri) && !download && !failed;
  return (
    <View style={[styles.frame, { height, backgroundColor: backdrop }, edgeToEdge && styles.edgeToEdge]}>
      {!photo && !loading && <DraftingGrid />}
      {photo ? (
        <Image source={imageSource} accessibilityLabel={label} accessible={Boolean(label)} resizeMode={crop ? 'cover' : 'contain'}
          onError={() => setFailed(true)} style={styles.image} />
      ) : loading ? (
        <Skeleton height={height} round={0} style={styles.image} />
      ) : glyph ? (
        <Icon name={glyph} color={color.ink2} size={Math.round(height * 0.5)} weight={1.5} />
      ) : art ? (
        <Image source={art} accessible={false} resizeMode="contain" style={[styles.image, styles.art]} />
      ) : <Icon name={fallbackIcon} color={color.ice} size={Math.min(50, Math.round(height / 2))} />}
      {frame && <Viewfinder />}
    </View>
  );
}

// A small square of the listing's cover photo, or its category drawing, for record rows.
export function ItemThumbnail({ item, size = 60 }: { item: Equipment; size?: number }) {
  return (
    <View style={{ width: size, flexShrink: 0 }}>
      <PhotoPanel source={item.photos?.[0]?.source} height={size} crop art={listingArt(item.category)}
        glyph={size < 80 ? listingGlyph(item.category) : undefined} />
    </View>
  );
}

export function PhotoGallery({ photos, title }: { photos: ListingPhoto[]; title: string }) {
  const [index, setIndex] = useState(0);
  const activeIndex = Math.min(index, photos.length - 1);
  return (
    <View style={styles.gallery}>
      <Reveal key={photos[activeIndex]?.path} distance={4}>
        <PhotoPanel source={photos[activeIndex]?.source} height={240} frame
          label={photos.length ? `${title}, photo ${activeIndex + 1} of ${photos.length}` : undefined} />
      </Reveal>
      {photos.length > 1 && (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.thumbnails}>
          {photos.map((photo, position) => (
            <Thumb key={photo.path} position={position} selected={activeIndex === position} select={() => setIndex(position)}>
              <PhotoPanel source={photo.source} height={52} />
            </Thumb>
          ))}
        </ScrollView>
      )}
    </View>
  );
}

function Thumb({ position, selected, select, children }: { position: number; selected: boolean; select: () => void; children: ReactNode }) {
  const ring = useFocusRing();
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={`Show photo ${position + 1}`}
      accessibilityState={{ selected }} onPress={select} onFocus={ring.onFocus} onBlur={ring.onBlur}
      style={[styles.thumbnail, selected && styles.activeThumbnail, ring.focused && ui.focusRing]}>
      {children}
    </Pressable>
  );
}

const C = 14;
const styles = StyleSheet.create({
  frame: { alignSelf: 'stretch', justifyContent: 'center', alignItems: 'center', borderRadius: radius.sm, overflow: 'hidden' },
  viewfinder: { ...StyleSheet.absoluteFill, margin: 8 },
  corner: { position: 'absolute', width: C, height: C, borderColor: color.ice, opacity: 0.55 },
  topLeft: { top: 0, left: 0, borderTopWidth: stroke.hair, borderLeftWidth: stroke.hair },
  topRight: { top: 0, right: 0, borderTopWidth: stroke.hair, borderRightWidth: stroke.hair },
  bottomLeft: { bottom: 0, left: 0, borderBottomWidth: stroke.hair, borderLeftWidth: stroke.hair },
  bottomRight: { bottom: 0, right: 0, borderBottomWidth: stroke.hair, borderRightWidth: stroke.hair },
  edgeToEdge: { borderRadius: 0 },
  image: { position: 'absolute', top: 0, bottom: 0, left: 0, right: 0, width: '100%', height: '100%' },
  art: { top: '16%', bottom: '2%', height: '82%' },
  gallery: { gap: 9, minWidth: 0 },
  thumbnails: { gap: 8 },
  thumbnail: { width: 62, minHeight: 58, padding: 2, borderRadius: radius.sm, borderWidth: stroke.hair, borderColor: color.hairline },
  activeThumbnail: { borderColor: color.ink, borderWidth: stroke.bold },
});
