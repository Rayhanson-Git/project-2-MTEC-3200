import type { ImageSourcePropType } from 'react-native';
import type { EquipmentCategory } from './listing-data';
import type { IconName } from './icons';

// Drawn by design/artwork.mjs. Shown on listings that have no photo yet.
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

// The same categories as single icons, for thumbnails where the drawings' thin lines would vanish.
const categoryGlyphs: Record<EquipmentCategory, IconName> = {
  camera: 'camera', audio: 'mic', lighting: 'light', computing: 'laptop', accessories: 'tripod', other: 'case',
};

export function listingGlyph(category?: EquipmentCategory | null): IconName {
  return categoryGlyphs[category ?? 'other'];
}
