/**
 * Firebase: email sign-in and a Firestore doc per user for progress sync.
 * Keys come from .env.local (EXPO_PUBLIC_FIREBASE_*), which is not committed.
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getApp, getApps, initializeApp } from 'firebase/app';
import { getAuth, getReactNativePersistence, initializeAuth, type Auth } from 'firebase/auth';
import { getFirestore, initializeFirestore, type Firestore } from 'firebase/firestore';

const config = {
  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID,
};

/** False when the app was built without Firebase keys; the app then works offline only. */
export const firebaseReady = !!config.apiKey && !!config.projectId;

let auth: Auth | null = null;
let db: Firestore | null = null;

export function fb(): { auth: Auth; db: Firestore } {
  if (!firebaseReady) throw new Error('Firebase is not configured');
  if (!auth || !db) {
    const fresh = getApps().length === 0;
    const app = fresh ? initializeApp(config) : getApp();
    auth = fresh ? initializeAuth(app, { persistence: getReactNativePersistence(AsyncStorage) }) : getAuth(app);
    db = fresh ? initializeFirestore(app, { ignoreUndefinedProperties: true }) : getFirestore(app);
  }
  return { auth, db };
}
