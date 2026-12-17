import { useCallback, useRef, useState } from 'react';
import { DatabaseError, readHandoff, readProfileContact, registerAccount, searchCatalog, signIn, writeHandoff, writeProfile, type Session, type SignupAccount } from '../lib/supabase';
import { sampleEquipment } from '../lib/sample-data';
import type { ProfileDraft } from './member-profile';
import type { CatalogFilters } from './listing-data';
import { demoReducer, type DemoEvent, type DemoState, type Equipment } from './demo';

const initialState: DemoState = { route: { page: 'home' }, equipment: [], loans: [], nextId: 1 };

type PreviewRole = 'borrower' | 'lender';
const previewProfiles = {
  borrower: { id: 'demo-borrower', role: 'borrower', display_name: 'Demo borrower' },
  lender: { id: 'demo-lender', role: 'lender', display_name: 'Campus Lending Desk' },
} as const;
const previewState: DemoState = {
  ...initialState,
  equipment: sampleEquipment.map(item => ({ ...item, lenderId: previewProfiles.lender.id })),
};

export function useHandoff(preview = false) {
  const [state, setState] = useState(preview ? previewState : initialState);
  const [profile, setProfile] = useState<Awaited<ReturnType<typeof readHandoff>>['profile'] | undefined>(preview ? previewProfiles.borrower : undefined);
  const [busy, setBusy] = useState(false);
  const current = useRef(state);
  const session = useRef<Session | undefined>(undefined);
  const pending = useRef(false);
  const stale = useRef(false);

  function show(next: DemoState) {
    current.current = next;
    setState(next);
  }

  function switchPreviewRole(role: PreviewRole) {
    if (!preview || profile?.role === role) return;
    setProfile(previewProfiles[role]);
    show({ ...current.current, route: { page: 'home' }, feedback: undefined });
  }

  const search = useCallback((query: string) => {
    if (preview) {
      const terms = query.trim().toLowerCase().split(/\s+/);
      return Promise.resolve(current.current.equipment.filter(item => {
        const text = [item.name, item.lender, item.department, item.description].join(' ').toLowerCase();
        return terms.every(term => text.includes(term));
      }));
    }
    const account = session.current;
    if (!account) return Promise.reject(new Error('Sign in to search the catalog.'));
    return searchCatalog(account, query);
  }, [preview]);

  function openItem(item: Equipment, filters: CatalogFilters) {
    if ((!preview && !session.current) || pending.current) return;
    const previous = current.current;
    const equipment = previous.equipment.some(record => record.id === item.id)
      ? previous.equipment.map(record => record.id === item.id ? item : record)
      : [...previous.equipment, item];
    show(demoReducer({ ...previous, equipment }, { type: 'navigate', route: { page: 'request', itemId: item.id, filters } }));
  }

  function signOut(message?: string) {
    session.current = undefined;
    stale.current = false;
    setProfile(undefined);
    show(message ? { ...initialState, feedback: { text: message, error: true } } : initialState);
  }

  function perform(operation: () => Promise<void>, fallback: string) {
    if (pending.current) return;
    pending.current = true;
    setBusy(true);
    void operation().catch((error: unknown) => {
      if (session.current && error instanceof DatabaseError && error.status === 401) {
        signOut('Your session expired. Sign in again.');
        return;
      }
      const message = error instanceof DatabaseError ? error.message : fallback;
      show({ ...current.current, feedback: { text: message, error: true } });
    }).finally(() => {
      pending.current = false;
      setBusy(false);
    });
  }

  async function openSession(account: Session) {
    const { profile: assignedRole, equipment, loans } = await readHandoff(account);
    session.current = account;
    setProfile(assignedRole);
    show({ ...initialState, equipment, loans });
  }

  function logIn(email: string, password: string) {
    perform(async () => openSession(await signIn(email, password)),
      'Could not sign in. Check your connection and try again.');
  }

  function createAccount(email: string, password: string, signup: SignupAccount, showSignIn: () => void) {
    perform(async () => {
      const account = await registerAccount(email, password, signup);
      if (account) {
        await openSession(account);
      } else {
        showSignIn();
        show({ ...initialState, feedback: { text: 'Check your email for a confirmation link, then sign in here.' } });
      }
    }, 'Could not finish account setup. Check your email or try signing in.');
  }

  function refresh() {
    if (preview) {
      show({ ...current.current, feedback: { text: 'Demo records are up to date.' } });
      return;
    }
    const account = session.current;
    if (!account) return;
    perform(async () => {
      const { profile: updated, equipment, loans } = await readHandoff(account);
      setProfile(updated);
      stale.current = false;
      show({ ...current.current, equipment, loans, feedback: undefined });
    }, 'Could not refresh the saved records. Try again.');
  }

  const loadContact = useCallback(() => {
    if (preview) return Promise.resolve({ contact_email: '', contact_phone: '' });
    const account = session.current;
    if (!account) return Promise.reject(new Error('Sign in to view your contact details.'));
    return readProfileContact(account);
  }, [preview]);

  function saveProfile(draft: ProfileDraft, onSaved: () => void) {
    const account = session.current;
    if (!account || !profile) return;
    perform(async () => {
      let updated;
      try {
        updated = await writeProfile(account, profile, draft);
      } catch (error) {
        if (error instanceof DatabaseError && error.message === 'Your profile changed. Reopen it and try again.') {
          const latest = await readHandoff(account);
          setProfile(latest.profile);
          onSaved();
          show({ ...current.current, equipment: latest.equipment, loans: latest.loans,
            feedback: { text: 'Your profile changed on another device. Review the latest details before editing again.', error: true } });
          return;
        }
        throw error;
      }
      setProfile(updated);
      const previous = current.current;
      const equipment = previous.equipment.map(item => item.lenderId === updated.id ? {
        ...item, lender: updated.display_name, lenderProfile: {
          name: updated.display_name, affiliation: updated.affiliation, bio: updated.bio, avatar: updated.avatar?.source,
        },
      } : item);
      show({ ...previous, equipment, feedback: { text: 'Profile saved' } });
      onSaved();
    }, 'Could not save your profile. Check your connection and try again.');
  }

  function dispatch(event: DemoEvent) {
    if (preview) {
      const previous = current.current;
      const next = demoReducer(previous, event);
      if (event.type === 'saveListing' && next !== previous && !next.feedback?.error) {
        const equipment = next.equipment.map(item => item.lenderId ? item : { ...item, lenderId: previewProfiles.lender.id });
        show({ ...next, equipment });
      } else {
        show(next);
      }
      return;
    }
    const account = session.current;
    if (!account || pending.current) return;
    const previous = current.current;
    const next = demoReducer(previous, event);
    if (event.type === 'navigate' || previous === next || next.feedback?.error) {
      show(next);
      return;
    }
    if (stale.current) {
      show({ ...previous, feedback: { text: 'Refresh the records before making another change.', error: true } });
      return;
    }
    perform(async () => {
      await writeHandoff(account, previous, event);
      try {
        const { equipment, loans } = await readHandoff(account);
        show({ ...previous, route: next.route, equipment, loans, feedback: next.feedback });
      } catch (error) {
        if (error instanceof DatabaseError && error.status === 401) throw error;
        stale.current = true;
        show({ ...previous, route: next.route, feedback: { text: 'Saved. Refresh to see the latest records.' } });
      }
    }, 'Could not confirm that the change saved. Refresh before trying again.');
  }

  return { state, profile, busy, dispatch, logIn, createAccount, refresh, signOut, search, openItem, loadContact, saveProfile, switchPreviewRole };
}
