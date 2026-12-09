export const maxListingPhotos = 4;
export const maxListingDescriptionLength = 1200;
export const maxListingPhotoBytes = 2 * 1024 * 1024;

export const conditionLabels = {
  unspecified: 'Not specified',
  like_new: 'Like new',
  good: 'Good',
  fair: 'Fair',
} as const;

export type EquipmentCondition = keyof typeof conditionLabels;

export type ListingPhoto = {
  path: string;
  source: { uri: string; headers: Record<string, string> };
};

export type DraftPhoto =
  | { kind: 'saved'; photo: ListingPhoto }
  | { kind: 'new'; uri: string; base64: string };

export type Listing = {
  name: string;
  pickupLocation: string;
  available: boolean;
  description?: string;
  condition?: EquipmentCondition;
  photos?: DraftPhoto[];
};
