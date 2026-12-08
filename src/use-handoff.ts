import { useRef, useState } from 'react';
import { DatabaseError, readHandoff, signIn, writeHandoff, type Session } from '../lib/supabase';
import { demoReducer, type DemoEvent, type DemoState } from './demo';

const initialState: DemoState = { route: { page: 'home' }, equipment: [], loans: [], nextId: 1 };

export function useHandoff() {
  const [state, setState] = useState(initialState);
  const [profile, setProfile] = useState<Awaited<ReturnType<typeof readHandoff>>['profile']>();
  const [busy, setBusy] = useState(false);
  const current = useRef(initialState);
  const session = useRef<Session | undefined>(undefined);
  const pending = useRef(false);
  const stale = useRef(false);

  function show(next: DemoState) {
    current.current = next;
    setState(next);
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

  function logIn(email: string, password: string) {
    perform(async () => {
      const account = await signIn(email, password);
      const { profile: assignedRole, equipment, loans } = await readHandoff(account);
      session.current = account;
      setProfile(assignedRole);
      show({ ...initialState, equipment, loans });
    }, 'Could not open Handoff. Check your connection and your assigned account.');
  }

  function refresh() {
    const account = session.current;
    if (!account) return;
    perform(async () => {
      const { equipment, loans } = await readHandoff(account);
      stale.current = false;
      show({ ...current.current, equipment, loans, feedback: undefined });
    }, 'Could not refresh the saved records. Try again.');
  }

  function dispatch(event: DemoEvent) {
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

  return { state, profile, busy, dispatch, logIn, refresh, signOut };
}
