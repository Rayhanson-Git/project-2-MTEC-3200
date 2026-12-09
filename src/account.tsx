import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { launchImageLibraryAsync, UIImagePickerPreferredAssetRepresentationMode } from 'expo-image-picker';
import type { Profile } from '../lib/supabase';
import type { DraftPhoto, ListingPhoto } from './listing-data';
import type { ProfileContact, ProfileDraft } from './member-profile';
import { PhotoPanel } from './listing-photo';
import { preparePhoto } from './prepare-photo';
import { Action, Card, Field, Heading, StatusTag, TextAction, colors, styles } from './ui';

export function MemberAvatar({ name, source, size }: { name: string; source?: ListingPhoto['source'] | { uri: string }; size: number }) {
  const initials = name.trim().split(/\s+/).slice(0, 2).map(part => Array.from(part)[0]).join('').toLocaleUpperCase();
  return (
    <View style={[account.avatar, { width: size, height: size, borderRadius: size / 2 }]}>
      {source ? <PhotoPanel source={source} height={size} crop edgeToEdge fallbackIcon="account" />
        : <Text allowFontScaling={false} style={[account.initials, { fontSize: Math.round(size * 0.34) }]}>{initials}</Text>}
    </View>
  );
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
      <Heading title="Account" />
      <Card>
        <View style={account.header}>
          <MemberAvatar name={profile.display_name} source={profile.avatar?.source} size={70} />
          <View style={styles.rowCopy}>
            <Text style={styles.section}>{profile.display_name}</Text>
            {profile.affiliation ? <Text style={styles.caption}>{profile.affiliation}</Text> : null}
            <StatusTag label={profile.role === 'borrower' ? 'Borrower' : profile.role === 'lender' ? 'Lender' : 'Staff'} />
          </View>
        </View>
        {profile.bio ? <Text style={styles.body}>{profile.bio}</Text> : null}
        <Action label="Edit profile" disabled={busy} run={() => setEditing(true)} />
      </Card>
      <Card>
        <Text style={styles.label}>Session</Text>
        <Action label="Sign out" secondary disabled={busy} run={signOut} />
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
      <Heading title="Edit profile" />
      <Card>
        <View style={account.header}>
          <MemberAvatar name={name} source={source} size={70} />
          <View style={styles.rowCopy}>
            <TextAction label={source ? 'Change photo' : 'Add photo'} run={pickPhoto} disabled={locked} />
            {avatar && <TextAction label="Remove photo" run={() => setAvatar(undefined)} disabled={locked} />}
          </View>
        </View>
        {photoError ? <Text accessibilityRole="alert" style={styles.body}>{photoError}</Text> : null}
        <Field label="Display name" value={name} change={setName} maxLength={80} />
        <Field label="Department, lab, or club" value={affiliation} change={setAffiliation} maxLength={80} />
        <Field label="About you" value={bio} change={setBio} multiline maxLength={280} />
      </Card>
      <Card>
        <Text accessibilityRole="header" style={styles.section}>Contact details</Text>
        <Text style={styles.caption}>Only you can see these details.</Text>
        {contact ? (
          <>
            <Field label="Contact email" value={contact.contact_email}
              change={value => setContact({ ...contact, contact_email: value })} maxLength={254} keyboardType="email-address" />
            {!validEmail && <Text style={styles.caption}>Enter a valid email address.</Text>}
            <Field label="Phone" value={contact.contact_phone}
              change={value => setContact({ ...contact, contact_phone: value })} maxLength={40} keyboardType="phone-pad" />
          </>
        ) : contactError ? (
          <>
            <Text accessibilityRole="alert" style={styles.body}>Contact details couldn’t load.</Text>
            <TextAction label="Try again" disabled={locked} run={() => { setContactError(false); setRetry(count => count + 1); }} />
          </>
        ) : <Text accessibilityLiveRegion="polite" style={styles.caption}>Loading contact details…</Text>}
      </Card>
      <Action label={busy ? 'Saving…' : 'Save profile'} disabled={locked || !name.trim() || !contact || !validEmail}
        run={() => { if (contact) save({ ...contact, display_name: name, affiliation, bio, avatar }, close); }} />
      <Action label="Cancel" secondary disabled={locked} run={close} />
    </>
  );
}

const account = StyleSheet.create({
  avatar: { justifyContent: 'center', alignItems: 'stretch', overflow: 'hidden', backgroundColor: colors.raised },
  initials: { color: colors.mint, textAlign: 'center', fontWeight: '800' },
  header: { flexDirection: 'row', alignItems: 'center', gap: 13, minWidth: 0 },
});
