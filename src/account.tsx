import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { launchImageLibraryAsync, UIImagePickerPreferredAssetRepresentationMode } from 'expo-image-picker';
import type { Profile } from '../lib/supabase';
import type { DraftPhoto, ListingPhoto } from './listing-data';
import type { ProfileContact, ProfileDraft } from './member-profile';
import { PhotoPanel } from './listing-photo';
import { preparePhoto } from './prepare-photo';
import { Action, Card, Field, FieldError, Heading, Kicker, StatusTag, TextAction, styles } from './ui';
import { Skeleton } from './motion';
import { color, font, space, stroke, type } from './tokens';

/** A ring of tick marks around a large avatar, like the bezel of a dial. */
function Bezel({ size }: { size: number }) {
  const r = size / 2, c = r + 7;
  let d = '';
  for (let i = 0; i < 60; i++) {
    const a = (i / 60) * Math.PI * 2, long = i % 5 === 0 ? 4 : 2;
    d += `M${(c + Math.cos(a) * (r + 3)).toFixed(2)} ${(c + Math.sin(a) * (r + 3)).toFixed(2)}L${(c + Math.cos(a) * (r + 3 + long)).toFixed(2)} ${(c + Math.sin(a) * (r + 3 + long)).toFixed(2)}`;
  }
  return (
    <Svg width={size + 14} height={size + 14} style={account.bezel} pointerEvents="none">
      <Path d={d} stroke={color.rule} strokeWidth={1} />
      <Circle cx={c} cy={3} r={2.5} fill={color.signal} />
    </Svg>
  );
}

export function MemberAvatar({ name, source, size }: { name: string; source?: ListingPhoto['source'] | { uri: string }; size: number }) {
  const initials = name.trim().split(/\s+/).slice(0, 2).map(part => Array.from(part)[0]).join('').toLocaleUpperCase();
  const disc = (
    <View style={[account.avatar, { width: size, height: size, borderRadius: size / 2 }]}>
      {source ? <PhotoPanel source={source} height={size} crop edgeToEdge fallbackIcon="account" />
        : <Text allowFontScaling={false} style={[account.initials, { fontSize: Math.round(size * 0.32) }]}>{initials}</Text>}
    </View>
  );
  if (size < 64) return disc;
  return <View style={{ width: size + 14, height: size + 14, alignItems: 'center', justifyContent: 'center' }}><Bezel size={size} />{disc}</View>;
}

export function AccountScreen({ profile, busy, loadContact, save, signOut }: {
  profile: Profile;
  busy: boolean;
  loadContact: () => Promise<ProfileContact>;
  save: (draft: ProfileDraft, onSaved: () => void) => void;
  signOut: () => void;
}) {
  const [editing, setEditing] = useState(false);
  if (editing) return <EditProfile profile={profile} busy={busy} loadContact={loadContact} save={save}
    close={() => setEditing(false)} />;
  return (
    <>
      <Heading kicker="Member" title="Account" />
      <Card tone="raised">
        <View style={account.header}>
          <MemberAvatar name={profile.display_name} source={profile.avatar?.source} size={72} />
          <View style={styles.rowCopy}>
            <Text style={account.name}>{profile.display_name}</Text>
            {profile.affiliation ? <Text style={styles.caption}>{profile.affiliation}</Text> : null}
            <StatusTag label={profile.role === 'borrower' ? 'Borrower' : profile.role === 'lender' ? 'Lender' : 'Staff'} tone="neutral" />
          </View>
        </View>
        {profile.bio ? <Text style={styles.bodyInk}>{profile.bio}</Text> : null}
        <Action label="Edit profile" icon="edit" disabled={busy} run={() => setEditing(true)} />
      </Card>
      <Card tone="outline">
        <Kicker>Session</Kicker>
        <Text style={styles.caption}>Signing out keeps your loans and listings. Sign in again on any device to pick them up.</Text>
        <Action label="Sign out" icon="logout" secondary disabled={busy} run={signOut} />
      </Card>
    </>
  );
}

function EditProfile({ profile, busy, loadContact, save, close }: {
  profile: Profile; busy: boolean; loadContact: () => Promise<ProfileContact>;
  save: (draft: ProfileDraft, onSaved: () => void) => void; close: () => void;
}) {
  const [name, setName] = useState(profile.display_name);
  const [affiliation, setAffiliation] = useState(profile.affiliation ?? '');
  const [bio, setBio] = useState(profile.bio ?? '');
  const [avatar, setAvatar] = useState<DraftPhoto | undefined>(profile.avatar ? { kind: 'saved', photo: profile.avatar } : undefined);
  const [contact, setContact] = useState<ProfileContact>();
  const [contactError, setContactError] = useState(false);
  const [retry, setRetry] = useState(0);
  const [photoError, setPhotoError] = useState('');
  const [picking, setPicking] = useState(false);

  useEffect(() => {
    let mounted = true;
    void loadContact().then(details => { if (mounted) setContact(details); })
      .catch(() => { if (mounted) setContactError(true); });
    return () => { mounted = false; };
  }, [loadContact, retry]);

  async function pickPhoto() {
    setPicking(true);
    setPhotoError('');
    try {
      const result = await launchImageLibraryAsync({
        mediaTypes: ['images'], allowsEditing: true, aspect: [1, 1],
        preferredAssetRepresentationMode: UIImagePickerPreferredAssetRepresentationMode.Compatible,
      });
      if (result.canceled) return;
      const photo = await preparePhoto(result.assets[0], 480, 512 * 1024);
      if (photo) setAvatar(photo);
      else setPhotoError('Choose a smaller profile photo.');
    } catch {
      setPhotoError('Could not open that photo. Try another one.');
    } finally {
      setPicking(false);
    }
  }

  const validEmail = !contact?.contact_email.trim() || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact.contact_email.trim());
  const locked = busy || picking;
  const source = avatar?.kind === 'saved' ? avatar.photo.source : avatar?.kind === 'new' ? { uri: avatar.uri } : undefined;

  return (
    <>
      <Heading kicker="Account" title="Edit profile" />
      <Card>
        <View style={account.header}>
          <MemberAvatar name={name} source={source} size={70} />
          <View style={styles.rowCopy}>
            <TextAction label={source ? 'Change photo' : 'Add photo'} icon="photo" run={pickPhoto} disabled={locked} />
            {avatar && <TextAction label="Remove photo" icon="close" run={() => setAvatar(undefined)} disabled={locked} />}
          </View>
        </View>
        {photoError ? <FieldError text={photoError} /> : null}
        <Field label="Display name" value={name} change={setName} maxLength={80} />
        <Field label="Department, lab, or club" value={affiliation} change={setAffiliation} maxLength={80} />
        <Field label="About you" value={bio} change={setBio} multiline maxLength={280} />
      </Card>
      <Card>
        <Kicker>Contact details · private</Kicker>
        <Text style={styles.caption}>Only you can see these details.</Text>
        {contact ? (
          <>
            <Field label="Contact email" value={contact.contact_email}
              change={value => setContact({ ...contact, contact_email: value })} maxLength={254} keyboardType="email-address"
              error={validEmail ? undefined : 'Enter a valid email address.'} />
            <Field label="Phone" value={contact.contact_phone}
              change={value => setContact({ ...contact, contact_phone: value })} maxLength={40} keyboardType="phone-pad" />
          </>
        ) : contactError ? (
          <>
            <FieldError text="Contact details couldn’t load." />
            <TextAction label="Try again" icon="refresh" disabled={locked} run={() => { setContactError(false); setRetry(count => count + 1); }} />
          </>
        ) : (
          <View accessible accessibilityLiveRegion="polite" accessibilityLabel="Loading contact details" style={account.loading}>
            {[0, 1].map(row => (
              <View key={row} style={styles.field}>
                <Skeleton height={10} width={row ? 60 : 110} />
                <Skeleton height={50} />
              </View>
            ))}
          </View>
        )}
      </Card>
      <Action label={busy ? 'Saving…' : 'Save profile'} disabled={locked || !name.trim() || !contact || !validEmail}
        run={() => { if (contact) save({ ...contact, display_name: name, affiliation, bio, avatar }, close); }} />
      <Action label="Cancel" quiet disabled={locked} run={close} />
    </>
  );
}

const account = StyleSheet.create({
  avatar: { justifyContent: 'center', alignItems: 'stretch', overflow: 'hidden', backgroundColor: color.sunken,
    borderWidth: stroke.hair, borderColor: color.rule },
  initials: { fontFamily: font.mono, color: color.ink, textAlign: 'center', letterSpacing: 1 },
  bezel: { position: 'absolute', left: 0, top: 0 },
  header: { flexDirection: 'row', alignItems: 'center', gap: space.lg, minWidth: 0 },
  name: { ...type.heading, color: color.ink },
  loading: { gap: space.md },
});
