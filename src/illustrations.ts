import type { ImageSourcePropType } from 'react-native';
import type { EquipmentCategory } from './listing-data';
import type { IconName } from './icons';
import type { ColorName } from './tokens';

// Drawn by design/artwork.mjs: flat, sticker-style drawings with a white edge, so they sit on the light and the
// dark category tiles alike. Shown on listings that have no photo yet.
const categoryArt: Record<EquipmentCategory, ImageSourcePropType> = {
  camera: require('../assets/illustrations/camera.png'),
  audio: require('../assets/illustrations/audio.png'),
  lighting: require('../assets/illustrations/lighting.png'),
  computing: require('../assets/illustrations/computing.png'),
  accessories: require('../assets/illustrations/accessories.png'),
  other: require('../assets/illustrations/other.png'),
};

export function listingArt(category?: EquipmentCategory | null) {
  return categoryArt[category ?? 'other'];
}

// The soft tile behind each category's drawing, from the current palette.
const categoryTiles: Record<EquipmentCategory, ColorName> = {
  camera: 'tileCamera', audio: 'tileAudio', lighting: 'tileLighting', computing: 'tileComputing',
  accessories: 'tileAccessories', other: 'tileOther',
};

export function listingTile(category?: EquipmentCategory | null): ColorName {
  return categoryTiles[category ?? 'other'];
}

// The same categories as single icons, for thumbnails too small for the drawings.
const categoryGlyphs: Record<EquipmentCategory, IconName> = {
  camera: 'camera', audio: 'mic', lighting: 'light', computing: 'laptop', accessories: 'tripod', other: 'case',
};

export function listingGlyph(category?: EquipmentCategory | null): IconName {
  return categoryGlyphs[category ?? 'other'];
}
