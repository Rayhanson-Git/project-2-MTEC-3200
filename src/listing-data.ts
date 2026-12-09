export const maxListingPhotos = 4;
export const maxListingDescriptionLength = 1200;
export const maxListingPhotoBytes = 2 * 1024 * 1024;
export const maxListingDepartmentLength = 80;

export const categoryLabels = {
  camera: 'Cameras',
  audio: 'Audio',
  lighting: 'Lighting',
  computing: 'Computing',
  accessories: 'Accessories',
  other: 'Other gear',
} as const;

export type EquipmentCategory = keyof typeof categoryLabels;

export type CatalogFilters = {
  query?: string;
  layout?: 'grid' | 'list';
  availableOnly?: boolean;
  category?: EquipmentCategory;
  department?: string;
};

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
  department?: string;
  category?: EquipmentCategory | null;
  description?: string;
  photos?: DraftPhoto[];
};
