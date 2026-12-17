import { initializeApp } from 'firebase/app';
import {
  GoogleAuthProvider,
  getAuth,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
} from 'firebase/auth';
import { doc, getFirestore, onSnapshot, serverTimestamp, setDoc } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

export const firebaseConfigured = Boolean(firebaseConfig.apiKey && firebaseConfig.projectId);

const app = firebaseConfigured ? initializeApp(firebaseConfig) : null;
const auth = app ? getAuth(app) : null;
const db = app ? getFirestore(app) : null;
const tournamentRef = db ? doc(db, 'tournaments', 'current') : null;

const toUser = (firebaseUser) =>
  firebaseUser
    ? {
        name: firebaseUser.displayName || firebaseUser.email,
        email: firebaseUser.email || '',
        picture: firebaseUser.photoURL || '',
        verified: Boolean(firebaseUser.emailVerified),
      }
    : null;

// callback(user | null). Returns unsubscribe.
export function subscribeToAuth(callback) {
  if (!auth) {
    callback(null);
    return () => {};
  }
  return onAuthStateChanged(auth, (firebaseUser) => callback(toUser(firebaseUser)));
}

export const signInWithGoogle = () => signInWithPopup(auth, new GoogleAuthProvider());

export const signOutUser = () => (auth ? signOut(auth) : Promise.resolve());

// The tournament is stored as a JSON string because Firestore does not allow nested arrays
// (rounds is an array of arrays). Callback gets (json | null, hasPendingWrites).
export function subscribeToTournament(onData, onError) {
  if (!tournamentRef) {
    onData(null, false);
    return () => {};
  }
  return onSnapshot(
    tournamentRef,
    (snapshot) =>
      onData(snapshot.exists() ? snapshot.data().data || null : null, snapshot.metadata.hasPendingWrites),
    onError,
  );
}

export const writeTournament = (json, email) =>
  setDoc(tournamentRef, { data: json, updatedAt: serverTimestamp(), updatedBy: email });
