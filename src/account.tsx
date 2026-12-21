import { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import { launchImageLibraryAsync, UIImagePickerPreferredAssetRepresentationMode } from 'expo-image-picker';
import type { Profile } from '../lib/supabase';
import type { DraftPhoto, ListingPhoto } from './listing-data';
import type { ProfileContact, ProfileDraft } from './member-profile';
import { PhotoPanel } from './listing-photo';
import { preparePhoto } from './prepare-photo';
import { Action, Card, Eyebrow, Field, FieldError, Heading, StatusTag, TextAction, useUi } from './ui';
import { Skeleton } from './motion';
import { makeStyles } from './theme';
import { font, space, type } from './tokens';

/** A round avatar: the member's photo, or their initials on a warm disc. Large avatars get a soft ring. */
export function MemberAvatar({ name, source, size }: { name: string; source?: ListingPhoto['source'] | { uri: string }; size: number }) {
  const account = useStyles();
  const initials = name.trim().split(/\s+/).slice(0, 2).map(part => Array.from(part)[0]).join('').toLocaleUpperCase();
  const disc = (
    <View style={[account.avatar, { width: size, height: size, borderRadius: size / 2 }]}>
      {source ? <PhotoPanel source={source} height={size} crop edgeToEdge fallbackIcon="account" />
        : <Text allowFontScaling={false} style={[account.initials, { fontSize: Math.round(size * 0.36) }]}>{initials}</Text>}
    </View>
  );
  if (size < 64) return disc;
  return <View style={[account.ring, { width: size + 12, height: size + 12, borderRadius: (size + 12) / 2 }]}>{disc}</View>;
}

export function AccountScreen({ profile, busy, loadContact, save, signOut }: {
  profile: Profile;
  busy: boolean;
  loadContact: () => Promise<ProfileContact>;
  save: (draft: ProfileDraft, onSaved: () => void) => void;
  signOut: () => void;
}) {
  const account = useStyles();
  const styles = useUi();
  const [editing, setEditing] = useState(false);
  if (editing) return <EditProfile profile={profile} busy={busy} loadContact={loadContact} save={save}
    close={() => setEditing(false)} />;
  return (
    <>
      <Heading eyebrow="You" title="Account" />
      <Card>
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
        <Text style={styles.labelStrong}>Signing out</Text>
        <Text style={styles.caption}>Your loans and listings stay safe. Sign in again on any device to pick up where you left off.</Text>
        <Action label="Sign out" icon="logout" secondary disabled={busy} run={signOut} />
      </Card>
    </>
  );
}

function EditProfile({ profile, busy, loadContact, save, close }: {
  profile: Profile; busy: boolean; loadContact: () => Promise<ProfileContact>;
  save: (draft: ProfileDraft, onSaved: () => void) => void; close: () => void;
}) {
  const account = useStyles();
  const styles = useUi();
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
      <Heading eyebrow="Account" title="Edit profile" />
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
        <Eyebrow icon="account">Contact details</Eyebrow>
        <Text style={styles.caption}>Private. Only you can see these.</Text>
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

const useStyles = makeStyles(color => ({
  avatar: { justifyContent: 'center', alignItems: 'stretch', overflow: 'hidden', backgroundColor: color.tint },
  ring: { alignItems: 'center', justifyContent: 'center', backgroundColor: color.sunSoft },
  initials: { fontFamily: font.display, color: color.brandInk, textAlign: 'center' },
  header: { flexDirection: 'row', alignItems: 'center', gap: space.lg, minWidth: 0 },
  name: { ...type.heading, color: color.ink },
  loading: { gap: space.md },
}));
