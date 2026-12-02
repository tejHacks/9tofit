/**
 * Account + progress sync.
 *
 * Signed out, everything lives on the phone as before. Signed in, the synced
 * part of the state is mirrored to users/{uid} in Firestore: the first sign-in
 * merges phone and cloud, after that each change is saved a moment later and
 * changes made on another phone stream in live.
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut as fbSignOut,
  type User,
} from 'firebase/auth';
import { doc, getDoc, onSnapshot, serverTimestamp, setDoc } from 'firebase/firestore';
import { useSyncExternalStore } from 'react';

import { fb, firebaseReady } from '@/lib/firebase';
import { getState, mergeSynced, pickSynced, resetAll, setState, subscribe, whenLoaded, type Synced } from '@/lib/store';

export type SyncStatus = 'off' | 'syncing' | 'synced' | 'offline';
interface Account {
  email: string | null;
  uid: string | null;
  status: SyncStatus;
}

let account: Account = { email: null, uid: null, status: 'off' };
const listeners = new Set<() => void>();
function setAccount(patch: Partial<Account>) {
  account = { ...account, ...patch };
  listeners.forEach((l) => l());
}

export function useAccount<T>(select: (a: Account) => T): T {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => select(account),
  );
}

// ── Device id, so a phone ignores the echo of its own writes ──
let deviceId = '';
async function getDeviceId() {
  if (deviceId) return deviceId;
  deviceId = (await AsyncStorage.getItem('@9tofit/device').catch(() => null)) ?? '';
  if (!deviceId) {
    deviceId = Math.random().toString(36).slice(2) + Date.now().toString(36);
    AsyncStorage.setItem('@9tofit/device', deviceId).catch(() => {});
  }
  return deviceId;
}

// ── Sync session ──
let session: { uid: string; stop: () => void; ready: Promise<void> } | null = null;
let applyingRemote = false;
let timer: ReturnType<typeof setTimeout> | null = null;
let lastSent = '';

async function push(uid: string) {
  const payload = pickSynced(getState());
  const json = JSON.stringify(payload);
  if (json === lastSent) return;
  lastSent = json;
  setAccount({ status: 'syncing' });
  try {
    const { db } = fb();
    await setDoc(doc(db, 'users', uid), { state: payload, device: await getDeviceId(), updatedAt: serverTimestamp() });
    if (session?.uid === uid) setAccount({ status: 'synced' });
  } catch {
    lastSent = '';
    if (session?.uid === uid) setAccount({ status: 'offline' });
  }
}

function startSync(user: User) {
  if (session?.uid === user.uid) return session.ready;
  stopSync();
  setAccount({ uid: user.uid, email: user.email, status: 'syncing' });
  const { db } = fb();
  const ref = doc(db, 'users', user.uid);
  let unsubSnap = () => {};
  let unsubStore = () => {};
  let stopped = false;

  const ready = (async () => {
    await whenLoaded();
    const me = await getDeviceId();
    try {
      const snap = await getDoc(ref);
      const remote = (snap.data()?.state ?? {}) as Partial<Synced>;
      if (stopped) return;
      applyingRemote = true;
      setState(mergeSynced(pickSynced(getState()), remote));
      applyingRemote = false;
      lastSent = '';
      await push(user.uid);
    } catch {
      setAccount({ status: 'offline' });
    }
    if (stopped) return;

    unsubSnap = onSnapshot(ref, (snap) => {
      const data = snap.data();
      if (!data || snap.metadata.hasPendingWrites || data.device === me) return;
      const remote = data.state as Synced;
      lastSent = JSON.stringify(remote);
      applyingRemote = true;
      setState(remote);
      applyingRemote = false;
      setAccount({ status: 'synced' });
    });

    unsubStore = subscribe(() => {
      if (applyingRemote) return;
      if (timer) clearTimeout(timer);
      timer = setTimeout(() => push(user.uid), 1200);
    });
  })();

  session = {
    uid: user.uid,
    ready,
    stop: () => {
      stopped = true;
      unsubSnap();
      unsubStore();
      if (timer) clearTimeout(timer);
    },
  };
  return ready;
}

function stopSync() {
  session?.stop();
  session = null;
  lastSent = '';
  setAccount({ uid: null, email: null, status: 'off' });
}

/** Call once at app start: restores a saved sign-in and starts syncing. */
export function initSync() {
  if (!firebaseReady) return () => {};
  const { auth } = fb();
  return onAuthStateChanged(auth, (user) => {
    if (user) startSync(user);
    else stopSync();
  });
}

function friendly(e: unknown) {
  const code = (e as { code?: string })?.code ?? '';
  if (code.includes('invalid-credential') || code.includes('wrong-password') || code.includes('user-not-found')) return 'That email or password is not right.';
  if (code.includes('email-already-in-use')) return 'There is already an account with that email. Log in instead.';
  if (code.includes('weak-password')) return 'Use a password of at least 6 characters.';
  if (code.includes('invalid-email')) return 'That email address does not look right.';
  if (code.includes('too-many-requests')) return 'Too many tries. Wait a minute and try again.';
  if (code.includes('network')) return 'No internet connection. Check your data and try again.';
  return 'Something went wrong. Please try again.';
}

export async function signUp(email: string, password: string) {
  try {
    const { user } = await createUserWithEmailAndPassword(fb().auth, email.trim(), password);
    await startSync(user);
  } catch (e) {
    throw new Error(friendly(e));
  }
}

export async function logIn(email: string, password: string) {
  try {
    const { user } = await signInWithEmailAndPassword(fb().auth, email.trim(), password);
    await startSync(user);
  } catch (e) {
    throw new Error(friendly(e));
  }
}

export async function resetPassword(email: string) {
  try {
    await sendPasswordResetEmail(fb().auth, email.trim());
  } catch (e) {
    throw new Error(friendly(e));
  }
}

/** Save anything pending, sign out and clear this phone. Your progress stays in your account. */
export async function signOut() {
  const uid = session?.uid;
  if (uid) await push(uid).catch(() => {});
  stopSync();
  await fbSignOut(fb().auth).catch(() => {});
  resetAll();
}
