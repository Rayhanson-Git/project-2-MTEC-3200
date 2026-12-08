import { useEffect, useRef, useState } from 'react';
import { loadLocalData, saveLocalData } from '../lib/local-data';
import { demoReducer, initialDemo, type DemoEvent, type DemoState } from './demo';

const initialState: DemoState = { ...initialDemo, equipment: [], loans: [] };
type LoadStatus = 'loading' | 'ready' | 'failed';

export function useLocalDemo() {
  const [state, setState] = useState(initialState);
  const [loadStatus, setLoadStatus] = useState<LoadStatus>('loading');
  const [attempt, setAttempt] = useState(0);
  const [saving, setSaving] = useState(false);
  const current = useRef(initialState);
  const loading = useRef<ReturnType<typeof loadLocalData> | null>(null);
  const writePending = useRef(false);

  function show(next: DemoState) {
    current.current = next;
    setState(next);
  }

  useEffect(() => {
    let active = true;
    loading.current ??= loadLocalData();
    void loading.current.then(data => {
      if (!active) return;
      show({ ...initialState, ...data });
      setLoadStatus('ready');
    }, () => {
      if (active) setLoadStatus('failed');
    });
    return () => { active = false; };
  }, [attempt]);

  function retry() {
    loading.current = null;
    setLoadStatus('loading');
    setAttempt(value => value + 1);
  }

  function dispatch(event: DemoEvent) {
    if (loadStatus !== 'ready' || writePending.current) return;
    const previous = current.current;
    const next = demoReducer(previous, event);

    if (previous.equipment === next.equipment && previous.loans === next.loans) {
      show(next);
      return;
    }

    writePending.current = true;
    setSaving(true);
    void saveLocalData(next)
      .then(() => show(next), () => show({
        ...previous,
        feedback: { text: "Couldn't save this change. Try again.", error: true },
      }))
      .finally(() => {
        writePending.current = false;
        setSaving(false);
      });
  }

  return { state, dispatch, loadStatus, retry, saving };
}
