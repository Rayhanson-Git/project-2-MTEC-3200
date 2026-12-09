import type { DraftPhoto, ListingPhoto } from './listing-data';

export type ProfileContact = { contact_email: string; contact_phone: string };

export type ProfileDraft = ProfileContact & {
  display_name: string;
  affiliation: string;
  bio: string;
  avatar?: DraftPhoto;
};

export type MemberIdentity = {
  name: string;
  affiliation?: string;
  bio?: string;
  avatar?: ListingPhoto['source'];
};
