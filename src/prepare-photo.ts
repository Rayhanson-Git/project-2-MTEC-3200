import type { ImagePickerAsset } from 'expo-image-picker';
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import { maxListingPhotoBytes, type DraftPhoto } from './listing-data';

export async function preparePhoto(asset: ImagePickerAsset, maxDimension = 1280, maxBytes = maxListingPhotoBytes): Promise<DraftPhoto | undefined> {
  const context = ImageManipulator.manipulate(asset.uri);
  try {
    if (Math.max(asset.width, asset.height) > maxDimension) {
      context.resize(asset.width >= asset.height ? { width: maxDimension } : { height: maxDimension });
    }
    const image = await context.renderAsync();
    try {
      const { uri, base64 } = await image.saveAsync({ format: SaveFormat.JPEG, compress: 0.78, base64: true });
      if (!base64?.startsWith('/9j/') || Math.ceil(base64.length * 3 / 4) > maxBytes) return;
      return { kind: 'new', uri, base64 };
    } finally {
      image.release();
    }
  } finally {
    context.release();
  }
}
