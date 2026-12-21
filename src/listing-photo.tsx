import { useEffect, useState, type ReactNode } from 'react';
import { Image, Platform, Pressable, ScrollView, View, type ImageSourcePropType, type ImageURISource } from 'react-native';
import { Icon, type IconName } from './icons';
import type { ListingPhoto } from './listing-data';
import type { Equipment } from './demo';
import { listingArt, listingGlyph, listingTile } from './illustrations';
import { Reveal, Skeleton } from './motion';
import { makeStyles, useTheme } from './theme';
import { useFocusRing, useUi } from './ui';
import { radius, stroke, type ColorName } from './tokens';

export function PhotoPanel({ source, height, label, crop = false, edgeToEdge = false, fallbackIcon = 'equipment', backdrop = 'sunken', art, glyph, round }: {
  source?: ImageURISource;
  height: number;
  label?: string;
  crop?: boolean;
  edgeToEdge?: boolean;
  fallbackIcon?: IconName;
  /** The colour behind a drawing or a photo that does not fill the panel. */
  backdrop?: ColorName;
  /** A drawing shown in place of a missing or unreadable photo. */
  art?: ImageSourcePropType;
  /** An icon shown instead of `art` in small panels, where a drawing would be too small to read. */
  glyph?: IconName;
  /** The corner radius, when the panel is not inside a rounded card. */
  round?: number;
}) {
  const s = useStyles();
  const { color } = useTheme();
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
    <View style={[s.frame, { height, backgroundColor: color[backdrop] }, round !== undefined && { borderRadius: round }, edgeToEdge && s.edgeToEdge]}>
      {photo ? (
        <Image source={imageSource} accessibilityLabel={label} accessible={Boolean(label)} resizeMode={crop ? 'cover' : 'contain'}
          onError={() => setFailed(true)} style={s.image} />
      ) : loading ? (
        <Skeleton height={height} round={0} style={s.image} />
      ) : glyph ? (
        <Icon name={glyph} color={color.ink2} size={Math.round(height * 0.46)} />
      ) : art ? (
        <Image source={art} accessible={false} resizeMode="contain" style={[s.image, s.art]} />
      ) : <Icon name={fallbackIcon} color={color.brandInk} size={Math.min(48, Math.round(height / 2))} />}
    </View>
  );
}

// A small square of the listing's cover photo, or its category drawing on its tile, for record rows.
export function ItemThumbnail({ item, size = 60 }: { item: Equipment; size?: number }) {
  return (
    <View style={{ width: size, flexShrink: 0 }}>
      <PhotoPanel source={item.photos?.[0]?.source} height={size} crop art={listingArt(item.category)} backdrop={listingTile(item.category)}
        glyph={size < 48 ? listingGlyph(item.category) : undefined} round={Math.round(size * 0.3)} />
    </View>
  );
}

export function PhotoGallery({ photos, title }: { photos: ListingPhoto[]; title: string }) {
  const s = useStyles();
  const [index, setIndex] = useState(0);
  const activeIndex = Math.min(index, photos.length - 1);
  return (
    <View style={s.gallery}>
      <Reveal key={photos[activeIndex]?.path} distance={4}>
        <PhotoPanel source={photos[activeIndex]?.source} height={260} round={radius.lg}
          label={photos.length ? `${title}, photo ${activeIndex + 1} of ${photos.length}` : undefined} />
      </Reveal>
      {photos.length > 1 && (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.thumbnails}>
          {photos.map((photo, position) => (
            <Thumb key={photo.path} position={position} selected={activeIndex === position} select={() => setIndex(position)}>
              <PhotoPanel source={photo.source} height={52} round={radius.sm} />
            </Thumb>
          ))}
        </ScrollView>
      )}
    </View>
  );
}

function Thumb({ position, selected, select, children }: { position: number; selected: boolean; select: () => void; children: ReactNode }) {
  const s = useStyles();
  const ui = useUi();
  const ring = useFocusRing();
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={`Show photo ${position + 1}`}
      accessibilityState={{ selected }} onPress={select} onFocus={ring.onFocus} onBlur={ring.onBlur}
      style={[s.thumbnail, selected && s.activeThumbnail, ring.focused && ui.focusRing]}>
      {children}
    </Pressable>
  );
}

const useStyles = makeStyles(color => ({
  frame: { alignSelf: 'stretch', justifyContent: 'center', alignItems: 'center', borderRadius: radius.md, overflow: 'hidden' },
  edgeToEdge: { borderRadius: 0 },
  image: { position: 'absolute', top: 0, bottom: 0, left: 0, right: 0, width: '100%', height: '100%' },
  art: { top: '8%', bottom: '8%', left: '8%', right: '8%', width: '84%', height: '84%' },
  gallery: { gap: 10, minWidth: 0 },
  thumbnails: { gap: 8 },
  thumbnail: { width: 64, minHeight: 60, padding: 3, borderRadius: radius.md - 2, borderWidth: stroke.bold, borderColor: 'transparent' },
  activeThumbnail: { borderColor: color.brand },
}));
