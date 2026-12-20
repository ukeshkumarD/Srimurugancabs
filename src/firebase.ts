import { initializeApp } from 'firebase/app';
import {
  GoogleAuthProvider,
  User,
  getAuth,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
} from 'firebase/auth';
import {
  doc,
  getDoc,
  getDocFromServer,
  getFirestore,
  onSnapshot,
  serverTimestamp,
  setDoc,
} from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';
import { Vehicle } from './types/cab';

export const ADMIN_OWNER_EMAIL = 'ukesh7098@gmail.com';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);

const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}
void testConnection();

export type VehicleTariffMap = Record<
  string,
  {
    ratePerKm: number;
    baseFare: number;
    driverAllowancePerDay: number;
  }
>;

const TARIFF_DOC_PATH = 'public_config/tariffs';

export function subscribeToPublicTariffs(
  onRates: (rates: VehicleTariffMap | null) => void,
  onError?: (err: unknown) => void
) {
  const ref = doc(db, 'public_config', 'tariffs');
  return onSnapshot(
    ref,
    (snap) => {
      if (!snap.exists()) {
        onRates(null);
        return;
      }
      const data = snap.data();
      if (data && typeof data.rates === 'object' && data.rates !== null) {
        onRates(data.rates as VehicleTariffMap);
      } else {
        onRates(null);
      }
    },
    (error) => {
      if (onError) {
        onError(error);
      } else {
        handleFirestoreError(error, OperationType.GET, TARIFF_DOC_PATH);
      }
    }
  );
}

export async function saveAdminTariffs(vehicles: Vehicle[]): Promise<void> {
  const rates: VehicleTariffMap = {};
  for (const v of vehicles) {
    if (v.id === 'sedan' || v.id === 'suv' || v.id === 'innova' || v.id === 'tempo') {
      rates[v.id] = {
        ratePerKm: Math.min(150, Math.max(5, Math.round(v.ratePerKm))),
        baseFare: Math.min(5000, Math.max(0, Math.round(v.baseFare))),
        driverAllowancePerDay: Math.min(
          5000,
          Math.max(0, Math.round(v.driverAllowancePerDay))
        ),
      };
    }
  }

  try {
    await setDoc(doc(db, 'public_config', 'tariffs'), {
      rates,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, TARIFF_DOC_PATH);
  }
}

export async function checkUserIsAdmin(user: User | null): Promise<boolean> {
  if (!user || !user.emailVerified) return false;
  if (user.email?.toLowerCase() === ADMIN_OWNER_EMAIL.toLowerCase()) {
    return true;
  }
  const path = `admins/${user.uid}`;
  try {
    const snap = await getDoc(doc(db, 'admins', user.uid));
    return snap.exists();
  } catch {
    // Non-admins or missing docs fail closed safely
    return false;
  }
}

export function subscribeToAuthState(cb: (user: User | null) => void) {
  return onAuthStateChanged(auth, cb);
}

export async function signInAdminWithGoogle() {
  return signInWithPopup(auth, googleProvider);
}

export async function signOutAdmin() {
  return signOut(auth);
}
