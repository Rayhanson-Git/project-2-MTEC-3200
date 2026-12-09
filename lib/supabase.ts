import { fetch as expoFetch } from 'expo/fetch';
import type { DemoEvent, DemoState, Equipment, Loan, Role } from '../src/demo';
import { categoryLabels, maxListingPhotoBytes, type DraftPhoto, type EquipmentCategory } from '../src/listing-data';

import type { ProfileContact, ProfileDraft } from '../src/member-profile';
import { decodePickup, encodePickup } from '../src/loan-schedule';

const projectUrl = process.env.EXPO_PUBLIC_SUPABASE_URL;
const publishableKey = process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
export const supabaseConfigured = Boolean(projectUrl && publishableKey);

export type Session = { token: string; userId: string };
type ProfileRow = { id: string; role: Role; display_name: string; affiliation?: string; bio?: string;
  avatar_path?: string | null; profile_revision?: number };
export type Profile = ProfileRow & { avatar?: NonNullable<Equipment['photos']>[number] };
type CatalogRow = { id: string; lender_id: string; name: string; lender: string;
  pickup_location: string; available: boolean; reserved: boolean; description: string;
  photo_paths: string[]; listing_revision: number; department?: string; category?: EquipmentCategory | null;
  lender_avatar_path?: string | null; lender_affiliation?: string; lender_bio?: string };
const photoBucket = 'handoff-listing-photos';
const avatarBucket = 'handoff-avatars';

type LoanRow = { id: string; equipment_id: string; status: Loan['status'];
  expected_return: string | null; pickup_location: string | null;
  loan_notes: Array<{ kind: keyof typeof noteFields; body: string; created_at: string; id: string }> };
const noteFields = { request: 'requestNote', decision: 'decisionNote', usage: 'usageNote', return: 'returnNote' } as const;

export class DatabaseError extends Error {
  constructor(message: string, readonly status: number) { super(message); }
}

async function call<T>(path: string, options: {
  session?: Session;
  method?: 'POST' | 'PATCH' | 'DELETE';
  body?: object;
  jpeg?: ArrayBuffer;
} = {}) {
  if (!projectUrl || !publishableKey) throw new Error('Add the Supabase project URL and publishable key to .env.local.');
  const headers: Record<string, string> = { apikey: publishableKey };
  if (options.session) headers.Authorization = `Bearer ${options.session.token}`;
  if (options.body) headers['Content-Type'] = 'application/json';
  if (options.jpeg) {
    headers['Content-Type'] = 'image/jpeg';
    headers['x-upsert'] = 'false';
  }
  if (options.method === 'PATCH') headers.Prefer = 'return=representation';
  const request = options.jpeg ? expoFetch : fetch;
  const response = await request(`${projectUrl}${path}`, {
    method: options.method, headers, body: options.jpeg ?? (options.body ? JSON.stringify(options.body) : undefined),
  });
  if (!response.ok) {
    const problem = await response.json().catch(() => ({})) as { message?: string; msg?: string };
    throw new DatabaseError(problem.message ?? problem.msg ?? 'Supabase could not complete the request.', response.status);
  }
  const content = await response.text();
  return (content ? JSON.parse(content) : undefined) as T;
}

export async function signIn(email: string, password: string): Promise<Session> {
  const response = await call<{ access_token: string; user: { id: string } }>('/auth/v1/token?grant_type=password', {
    method: 'POST', body: { email: email.trim(), password },
  });
  return { token: response.access_token, userId: response.user.id };
}

export type SignupAccount = { role: 'borrower' } | { role: 'lender'; name: string };

export async function registerAccount(email: string, password: string, account: SignupAccount): Promise<Session | undefined> {
  const response = await call<{ access_token?: string; user?: { id: string } }>('/auth/v1/signup', {
    method: 'POST',
    body: {
      email: email.trim(),
      password,
      data: {
        handoff_signup_role: account.role,
        ...(account.role === 'lender' ? { handoff_signup_name: account.name.trim() } : {}),
      },
    },
  });
  if (response.access_token && response.user) return { token: response.access_token, userId: response.user.id };
}

export async function readHandoff(session: Session) {
  const [profiles, catalog, rows] = await Promise.all([
    call<ProfileRow[]>(`/rest/v1/profiles?id=eq.${encodeURIComponent(session.userId)}`, { session }),
    call<CatalogRow[]>('/rest/v1/equipment_catalog?order=name.asc,id.asc', { session }),
    call<LoanRow[]>('/rest/v1/loans?select=id,equipment_id,status,expected_return,pickup_location,loan_notes(kind,body,created_at,id)&order=created_at.desc,id.desc', { session }),
  ]);
  if (!profiles[0]) throw new DatabaseError('This account has no Handoff role. Ask the lending desk for help.', 403);
  const equipment = catalog.map(item => mapEquipment(item, session));
  const loans: Loan[] = rows.map(row => {
    const loan: Loan = { id: row.id, equipmentId: row.equipment_id, status: row.status,
      expectedReturn: row.expected_return ?? undefined, pickupLocation: row.pickup_location ?? undefined };
    const notes = row.loan_notes.sort((a, b) => a.created_at.localeCompare(b.created_at) || a.id.localeCompare(b.id));
    for (const note of notes) {
      const pickup = note.kind === 'decision' && loan.status !== 'declined' ? decodePickup(note.body) : undefined;
      if (pickup) {
        loan.pickupLocation = pickup.location;
        loan.pickupAt = pickup.at;
        loan.decisionNote = pickup.instructions;
      } else {
        loan[noteFields[note.kind]] = note.body;
      }
    }
    return loan;
  });
  return { profile: mapProfile(profiles[0], session), equipment, loans };
}

export async function searchCatalog(session: Session, query: string): Promise<Equipment[]> {
  const fields = ['name', 'lender', 'department', 'pickup_location', 'description'];
  const groups = query.trim().split(/\s+/).filter(Boolean).map(term => {
    const literal = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const pattern = JSON.stringify(literal);
    const matches = fields.map(field => `${field}.imatch.${pattern}`);
    for (const [category, label] of Object.entries(categoryLabels)) {
      if (label.toLowerCase().includes(term.toLowerCase())) matches.push(`category.eq.${category}`);
    }
    return `or(${matches.join(',')})`;
  });
  const params = new URLSearchParams({ order: 'name.asc,id.asc' });
  if (groups.length) params.set('and', `(${groups.join(',')})`);
  const items = await call<CatalogRow[]>(`/rest/v1/equipment_catalog?${params.toString()}`, { session });
  return items.map(item => mapEquipment(item, session));
}

function mapEquipment(item: CatalogRow, session: Session): Equipment {
  return {
    id: item.id, lenderId: item.lender_id, name: item.name, lender: item.lender,
    pickupLocation: item.pickup_location, available: item.available, reserved: item.reserved,
    description: item.description, listingRevision: item.listing_revision,
    department: item.department || undefined, category: item.category ?? undefined,
    photos: item.photo_paths.map(path => photoSource(path, session, photoBucket)),
    lenderProfile: {
      name: item.lender, affiliation: item.lender_affiliation, bio: item.lender_bio,
      avatar: item.lender_avatar_path ? photoSource(item.lender_avatar_path, session, avatarBucket).source : undefined,
    },
  };
}

function photoSource(path: string, session: Session, bucket: string) {
  return {
    path,
    source: {
      uri: `${projectUrl}/storage/v1/object/authenticated/${bucket}/${encodePhotoPath(path)}`,
      headers: { Authorization: `Bearer ${session.token}`, apikey: publishableKey ?? '' },
    },
  };
}

function mapProfile(row: ProfileRow, session: Session): Profile {
  return { ...row, avatar: row.avatar_path ? photoSource(row.avatar_path, session, avatarBucket) : undefined };
}

export async function readProfileContact(session: Session): Promise<ProfileContact> {
  const rows = await call<ProfileContact[]>('/rest/v1/profile_contacts?select=contact_email,contact_phone', { session });
  return rows[0] ?? { contact_email: '', contact_phone: '' };
}

export async function writeProfile(session: Session, profile: Profile, draft: ProfileDraft) {
  if (profile.profile_revision === undefined) throw new DatabaseError('Profile editing is unavailable on this server.', 503);
  let uploaded: string | undefined;
  try {
    if (draft.avatar?.kind === 'new') uploaded = await uploadPhoto(session, draft.avatar, avatarBucket);
    const avatarPath = draft.avatar?.kind === 'saved' ? draft.avatar.photo.path : uploaded;
    const row = await call<ProfileRow>('/rest/v1/rpc/save_member_profile', {
      session, method: 'POST', body: {
        expected_revision: profile.profile_revision,
        member: {
          display_name: draft.display_name, affiliation: draft.affiliation, bio: draft.bio,
          contact_email: draft.contact_email, contact_phone: draft.contact_phone, avatar_path: avatarPath ?? null,
        },
      },
    });
    if (profile.avatar_path && profile.avatar_path !== avatarPath) {
      await removeUnusedPhotos(session, [profile.avatar_path], avatarBucket);
    }
    return mapProfile(row, session);
  } catch (error) {
    // Storage protects an active avatar even if the save completed before the response was lost.
    if (uploaded) await removeUnusedPhotos(session, [uploaded], avatarBucket);
    throw error;
  }
}

function encodePhotoPath(path: string) {
  return path.split('/').map(encodeURIComponent).join('/');
}

const base64Alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';

function decodeJpeg(encoded: string) {
  const size = encoded.length * 3 / 4 - (encoded.endsWith('==') ? 2 : encoded.endsWith('=') ? 1 : 0);
  if (!encoded.startsWith('/9j/') || encoded.length % 4 || size > maxListingPhotoBytes) {
    throw new DatabaseError('Choose a JPEG photo smaller than 2 MB.', 413);
  }
  const bytes = new Uint8Array(size);
  for (let read = 0, write = 0; read < encoded.length; read += 4) {
    const a = base64Alphabet.indexOf(encoded[read]);
    const b = base64Alphabet.indexOf(encoded[read + 1]);
    const c = base64Alphabet.indexOf(encoded[read + 2]);
    const d = base64Alphabet.indexOf(encoded[read + 3]);
    bytes[write++] = (a << 2) | (b >> 4);
    if (write < size) bytes[write++] = (b << 4) | (c >> 2);
    if (write < size) bytes[write++] = (c << 6) | d;
  }
  return bytes;
}

async function uploadPhoto(session: Session, photo: Extract<DraftPhoto, { kind: 'new' }>, bucket = photoBucket) {
  const bytes = decodeJpeg(photo.base64);

  const unique = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}-${Math.random().toString(36).slice(2, 12)}`;
  const path = `${session.userId}/${unique}.jpg`;
  await call(`/storage/v1/object/${bucket}/${encodePhotoPath(path)}`, { session, method: 'POST', jpeg: bytes.buffer });
  return path;
}

async function removeUnusedPhotos(session: Session, paths: string[], bucket = photoBucket) {
  if (!paths.length) return;
  await call(`/storage/v1/object/${bucket}`, { session, method: 'DELETE', body: { prefixes: paths } }).catch(() => undefined);
}

export async function writeHandoff(session: Session, state: DemoState, event: Exclude<DemoEvent, { type: 'navigate' }>) {
  const { route } = state;
  if (event.type === 'saveListing' && route.page === 'listing') {
    const existing = state.equipment.find(item => item.id === route.itemId);
    const staged: string[] = [];
    const paths: string[] = [];

    try {
      for (const photo of event.listing.photos ?? []) {
        if (photo.kind === 'saved') {
          paths.push(photo.photo.path);
        } else {
          const uploaded = await uploadPhoto(session, photo);
          staged.push(uploaded);
          paths.push(uploaded);
        }
      }

      const listing = {
        name: event.listing.name.trim(),
        pickup_location: event.listing.pickupLocation.trim(),
        available: event.listing.available,
        description: event.listing.description?.trim() ?? existing?.description ?? '',
        ...(event.listing.department !== undefined && event.listing.department.trim() !== (existing?.department ?? '')
          ? { department: event.listing.department.trim() } : {}),
        ...(event.listing.category !== undefined && event.listing.category !== (existing?.category ?? null)
          ? { category: event.listing.category } : {}),
        photo_paths: event.listing.photos ? paths : (existing?.photos ?? []).map(photo => photo.path),
      };
      if (route.itemId) {
        const revision = existing?.listingRevision ?? 0;
        const changed = await call<unknown[]>(
          `/rest/v1/equipment?id=eq.${encodeURIComponent(route.itemId)}&listing_revision=eq.${revision}`,
          { session, method: 'PATCH', body: listing },
        );
        if (!changed.length) throw new DatabaseError('This listing changed. Go back, refresh the desk, and try again.', 409);
      } else {
        await call('/rest/v1/equipment', { session, method: 'POST', body: { ...listing, lender_id: session.userId } });
      }

      const removed = (existing?.photos ?? []).filter(photo => !listing.photo_paths.includes(photo.path));
      await removeUnusedPhotos(session, removed.map(photo => photo.path));
    } catch (error) {
      // Storage policies protect referenced files, including saves that reached the server before a lost response.
      await removeUnusedPhotos(session, staged);
      throw error;
    }
    return undefined;
  }
  let body: { action: string; record_id: string; note: string; return_arrangement?: string };
  if (event.type === 'request' && route.page === 'request') {
    body = { action: 'request', record_id: route.itemId, note: event.requestNote, return_arrangement: event.expectedReturn };
  } else if (event.type === 'decide' && route.page === 'review') {
    body = { action: event.decision, record_id: route.loanId, note: event.decision === 'approved' ? encodePickup(event.pickup) : event.note };
  } else if (event.type === 'updateLoan' && route.page === 'loan') {
    body = { action: event.action, record_id: route.loanId, note: event.note };
  } else {
    throw new Error('Open the record again before saving.');
  }
  return call<string>('/rest/v1/rpc/handoff_loan_action', { session, method: 'POST', body });
}
