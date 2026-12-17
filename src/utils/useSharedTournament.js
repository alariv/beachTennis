import { useCallback, useEffect, useRef, useState } from 'react';
import { readInitial } from './tournament.js';
import { subscribeToTournament, writeTournament } from './firebase.js';

const WRITE_DELAY_MS = 600;

// Live-synced tournament state. Everyone reads; only `canEdit` users write
// (Firestore security rules enforce this on the server).
export function useSharedTournament({ canEdit, email }) {
  const [state, setStateRaw] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const remoteJson = useRef(null); // last JSON known to be on the server
  const dirty = useRef(false); // local edits not yet written
  const seeded = useRef(false);
  const timer = useRef(null);

  useEffect(
    () =>
      subscribeToTournament(
        (json, hasPendingWrites) => {
          setLoading(false);
          setError('');
          // Our own optimistic echo, or we are mid-edit: keep local state.
          if (hasPendingWrites || dirty.current) return;
          remoteJson.current = json;
          setStateRaw(json ? JSON.parse(json) : null);
        },
        () => {
          setLoading(false);
          setError('Turniiri andmete laadimine ebaõnnestus.');
        },
      ),
    [],
  );

  // One-time migration of this browser's old localStorage tournament into the shared doc.
  useEffect(() => {
    if (loading || !canEdit || seeded.current || remoteJson.current !== null || state) return;
    seeded.current = true;
    const local = readInitial();
    if (local) setStateRaw(local);
  }, [loading, canEdit, state]);

  useEffect(() => {
    if (!canEdit || !state) return undefined;
    const json = JSON.stringify(state);
    if (json === remoteJson.current) {
      dirty.current = false;
      return undefined;
    }

    dirty.current = true;
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      writeTournament(json, email)
        .then(() => {
          remoteJson.current = json;
          setError('');
        })
        .catch(() => setError('Salvestamine ebaõnnestus. Kontrolli ühendust ja õigusi.'))
        .finally(() => {
          dirty.current = false;
        });
    }, WRITE_DELAY_MS);
    return () => clearTimeout(timer.current);
  }, [state, canEdit, email]);

  const setState = useCallback((next) => setStateRaw(next), []);

  return { state, setState, loading, error };
}
