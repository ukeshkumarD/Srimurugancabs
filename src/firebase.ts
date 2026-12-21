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
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocFromServer,
  getDocs,
  getFirestore,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';
import { VEHICLES as DEFAULT_VEHICLES } from './data/fleetData';
import { Booking, BookingStatus, TripType, Vehicle } from './types/cab';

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

export const ADMIN_EMAIL_REGEX = /^[a-z0-9._%+\-]+@[a-z0-9.\-]+\.[a-z]{2,}$/;

export interface ExtraAdminEntry {
  email: string;
  label: string;
  addedBy: string;
}

export function isOwnerUser(user: User | null): boolean {
  if (!user || !user.emailVerified || !user.email) return false;
  return user.email.toLowerCase() === ADMIN_OWNER_EMAIL.toLowerCase();
}

export async function checkUserIsAdmin(user: User | null): Promise<boolean> {
  if (!user || !user.emailVerified) return false;
  if (isOwnerUser(user)) {
    return true;
  }

  // Check email-based extra admin allowlist first
  if (user.email) {
    const normalizedEmail = user.email.trim().toLowerCase();
    if (ADMIN_EMAIL_REGEX.test(normalizedEmail)) {
      try {
        const emailSnap = await getDoc(doc(db, 'admin_emails', normalizedEmail));
        if (emailSnap.exists()) return true;
      } catch {
        // Fail closed safely
      }
    }
  }

  // Check UID-based admin allowlist
  try {
    const snap = await getDoc(doc(db, 'admins', user.uid));
    return snap.exists();
  } catch {
    // Non-admins or missing docs fail closed safely
    return false;
  }
}

export async function listExtraAdmins(): Promise<ExtraAdminEntry[]> {
  try {
    const q = query(collection(db, 'admin_emails'), limit(50));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => {
        const data = d.data();
        return {
          email: typeof data.email === 'string' ? data.email : d.id,
          label: typeof data.label === 'string' ? data.label : 'Team Admin',
          addedBy: typeof data.addedBy === 'string' ? data.addedBy : '',
        };
      })
      .sort((a, b) => a.email.localeCompare(b.email));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'admin_emails');
  }
}

export async function addExtraAdmin(email: string, label: string): Promise<ExtraAdminEntry> {
  const currentUser = auth.currentUser;
  if (!currentUser || !isOwnerUser(currentUser)) {
    throw new Error('Only the primary owner can add extra administrators.');
  }

  const normalizedEmail = email.trim().toLowerCase();
  if (
    normalizedEmail.length < 5 ||
    normalizedEmail.length > 128 ||
    !ADMIN_EMAIL_REGEX.test(normalizedEmail)
  ) {
    throw new Error('Enter a valid Google email address.');
  }

  if (normalizedEmail === ADMIN_OWNER_EMAIL.toLowerCase()) {
    throw new Error('This email already has primary owner access.');
  }

  const cleanLabel = label.trim().slice(0, 80) || 'Team Admin';
  const path = `admin_emails/${normalizedEmail}`;
  try {
    await setDoc(doc(db, 'admin_emails', normalizedEmail), {
      email: normalizedEmail,
      label: cleanLabel,
      addedBy: currentUser.uid,
      createdAt: serverTimestamp(),
    });
    return {
      email: normalizedEmail,
      label: cleanLabel,
      addedBy: currentUser.uid,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function removeExtraAdmin(email: string): Promise<void> {
  const normalizedEmail = email.trim().toLowerCase();
  if (!ADMIN_EMAIL_REGEX.test(normalizedEmail)) {
    throw new Error('Invalid administrator email.');
  }
  if (normalizedEmail === ADMIN_OWNER_EMAIL.toLowerCase()) {
    throw new Error('Primary owner access cannot be removed.');
  }
  const path = `admin_emails/${normalizedEmail}`;
  try {
    await deleteDoc(doc(db, 'admin_emails', normalizedEmail));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export function subscribeToAuthState(cb: (user: User | null) => void) {
  return onAuthStateChanged(auth, cb);
}

function mapDocToBooking(id: string, data: Record<string, unknown>, vehicles: Vehicle[]): Booking {
  const vehicleId =
    data.vehicleId === 'sedan' ||
    data.vehicleId === 'suv' ||
    data.vehicleId === 'innova' ||
    data.vehicleId === 'tempo'
      ? data.vehicleId
      : 'sedan';
  const matchedVehicle =
    vehicles.find((v) => v.id === vehicleId) ||
    DEFAULT_VEHICLES.find((v) => v.id === vehicleId) ||
    DEFAULT_VEHICLES[0];

  const tripType: TripType =
    data.tripType === 'local' ||
    data.tripType === 'outstation' ||
    data.tripType === 'airport' ||
    data.tripType === 'railway'
      ? data.tripType
      : 'local';

  const status: BookingStatus =
    data.status === 'upcoming' ||
    data.status === 'ongoing' ||
    data.status === 'completed' ||
    data.status === 'cancelled'
      ? data.status
      : 'upcoming';

  const createdRaw = data.createdAt as { toDate?: () => Date } | string | undefined;
  const createdAt =
    createdRaw && typeof createdRaw === 'object' && typeof createdRaw.toDate === 'function'
      ? createdRaw.toDate().toISOString()
      : typeof createdRaw === 'string'
      ? createdRaw
      : new Date().toISOString();

  const liveUpdatedRaw = data.liveUpdatedAt as { toDate?: () => Date } | string | undefined;
  const liveUpdatedAt =
    liveUpdatedRaw && typeof liveUpdatedRaw === 'object' && typeof liveUpdatedRaw.toDate === 'function'
      ? liveUpdatedRaw.toDate().toISOString()
      : typeof liveUpdatedRaw === 'string'
      ? liveUpdatedRaw
      : undefined;

  return {
    id,
    ownerId: typeof data.ownerId === 'string' ? data.ownerId : undefined,
    customerName: typeof data.customerName === 'string' ? data.customerName : 'Rider',
    customerEmail: typeof data.customerEmail === 'string' ? data.customerEmail : '',
    vehicleId,
    vehicleName:
      typeof data.vehicleName === 'string' ? data.vehicleName : matchedVehicle.name,
    vehicleImage: matchedVehicle.studioImage,
    tripType,
    roundTrip: Boolean(data.roundTrip),
    pickup: typeof data.pickup === 'string' ? data.pickup : '',
    dropoff: typeof data.dropoff === 'string' ? data.dropoff : '',
    date: typeof data.date === 'string' ? data.date : '',
    time: typeof data.time === 'string' ? data.time : '',
    distanceKm: typeof data.distanceKm === 'number' ? data.distanceKm : 1,
    ratePerKm: typeof data.ratePerKm === 'number' ? data.ratePerKm : matchedVehicle.ratePerKm,
    baseFare: typeof data.baseFare === 'number' ? data.baseFare : matchedVehicle.baseFare,
    discountAmount: typeof data.discountAmount === 'number' ? data.discountAmount : 0,
    promoCode: typeof data.promoCode === 'string' && data.promoCode ? data.promoCode : undefined,
    totalFare: typeof data.totalFare === 'number' ? data.totalFare : 0,
    status,
    otp: typeof data.otp === 'string' ? data.otp : '0000',
    driverName: typeof data.driverName === 'string' ? data.driverName : 'Unassigned',
    driverRating: typeof data.driverRating === 'number' ? data.driverRating : 4.8,
    driverPhone: typeof data.driverPhone === 'string' ? data.driverPhone : '',
    plateNumber: typeof data.plateNumber === 'string' ? data.plateNumber : '',
    createdAt,
    syncedToCloud: true,
    liveLat: typeof data.liveLat === 'number' ? data.liveLat : undefined,
    liveLng: typeof data.liveLng === 'number' ? data.liveLng : undefined,
    liveHeading: typeof data.liveHeading === 'number' ? data.liveHeading : undefined,
    liveUpdatedAt,
  };
}

export async function createBookingRecord(booking: Booking, user: User): Promise<void> {
  if (!user.emailVerified) {
    throw new Error('Verified Google account required to sync bookings.');
  }
  const safeId = booking.id.replace(/[^a-zA-Z0-9_\-]/g, '').slice(0, 64) || `SM-${Date.now()}`;
  const path = `bookings/${safeId}`;
  const safeVehicleId =
    booking.vehicleId === 'sedan' ||
    booking.vehicleId === 'suv' ||
    booking.vehicleId === 'innova' ||
    booking.vehicleId === 'tempo'
      ? booking.vehicleId
      : 'sedan';

  try {
    await setDoc(doc(db, 'bookings', safeId), {
      id: safeId,
      ownerId: user.uid,
      customerName: (user.displayName || 'Customer').slice(0, 100),
      customerEmail: (user.email || '').toLowerCase().slice(0, 128),
      vehicleId: safeVehicleId,
      vehicleName: booking.vehicleName.slice(0, 80),
      tripType: booking.tripType,
      roundTrip: Boolean(booking.roundTrip),
      pickup: (booking.pickup || 'Pickup').slice(0, 200),
      dropoff: (booking.dropoff || 'Drop').slice(0, 200),
      date: booking.date.slice(0, 30),
      time: booking.time.slice(0, 20),
      distanceKm: Math.min(5000, Math.max(1, Number(booking.distanceKm) || 1)),
      ratePerKm: Math.min(150, Math.max(5, Number(booking.ratePerKm) || 12)),
      baseFare: Math.min(5000, Math.max(0, Number(booking.baseFare) || 0)),
      discountAmount: Math.min(50000, Math.max(0, Number(booking.discountAmount) || 0)),
      promoCode: (booking.promoCode || '').slice(0, 40),
      totalFare: Math.min(500000, Math.max(0, Number(booking.totalFare) || 0)),
      status: 'upcoming',
      otp: booking.otp.slice(0, 10),
      driverName: booking.driverName.slice(0, 80),
      driverRating: Math.min(5, Math.max(0, Number(booking.driverRating) || 4.8)),
      driverPhone: booking.driverPhone.slice(0, 30),
      plateNumber: booking.plateNumber.slice(0, 30),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export function subscribeToMyBookings(
  uid: string,
  vehicles: Vehicle[],
  onBookings: (items: Booking[]) => void,
  onError?: (err: unknown) => void
) {
  const q = query(
    collection(db, 'bookings'),
    where('ownerId', '==', uid),
    limit(50)
  );
  return onSnapshot(
    q,
    (snap) => {
      const list = snap.docs
        .map((d) => mapDocToBooking(d.id, d.data() as Record<string, unknown>, vehicles))
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
      onBookings(list);
    },
    (error) => {
      if (onError) onError(error);
      else handleFirestoreError(error, OperationType.LIST, 'bookings');
    }
  );
}

export function subscribeToAllBookingsAdmin(
  vehicles: Vehicle[],
  onBookings: (items: Booking[]) => void,
  onError?: (err: unknown) => void
) {
  const q = query(collection(db, 'bookings'), limit(100));
  return onSnapshot(
    q,
    (snap) => {
      const list = snap.docs
        .map((d) => mapDocToBooking(d.id, d.data() as Record<string, unknown>, vehicles))
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
      onBookings(list);
    },
    (error) => {
      if (onError) onError(error);
      else handleFirestoreError(error, OperationType.LIST, 'bookings');
    }
  );
}

export async function updateBookingAdmin(
  bookingId: string,
  patch: {
    status?: BookingStatus;
    driverName?: string;
    driverPhone?: string;
    driverRating?: number;
    plateNumber?: string;
  }
): Promise<void> {
  const payload: Record<string, unknown> = {
    updatedAt: serverTimestamp(),
  };
  if (patch.status) payload.status = patch.status;
  if (patch.driverName !== undefined) payload.driverName = patch.driverName.trim().slice(0, 80);
  if (patch.driverPhone !== undefined) payload.driverPhone = patch.driverPhone.trim().slice(0, 30);
  if (patch.driverRating !== undefined) {
    payload.driverRating = Math.min(5, Math.max(0, Number(patch.driverRating) || 4.8));
  }
  if (patch.plateNumber !== undefined) payload.plateNumber = patch.plateNumber.trim().slice(0, 30);

  const path = `bookings/${bookingId}`;
  try {
    await updateDoc(doc(db, 'bookings', bookingId), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function cancelMyBookingInFirestore(bookingId: string): Promise<void> {
  const path = `bookings/${bookingId}`;
  try {
    await updateDoc(doc(db, 'bookings', bookingId), {
      status: 'cancelled',
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function updateBookingLiveLocation(
  bookingId: string,
  coords: { lat: number; lng: number; heading?: number | null }
): Promise<void> {
  const lat = Math.min(90, Math.max(-90, Number(coords.lat)));
  const lng = Math.min(180, Math.max(-180, Number(coords.lng)));
  const heading =
    typeof coords.heading === 'number' && !Number.isNaN(coords.heading)
      ? Math.min(360, Math.max(0, coords.heading))
      : 0;

  const path = `bookings/${bookingId}`;
  try {
    await updateDoc(doc(db, 'bookings', bookingId), {
      liveLat: lat,
      liveLng: lng,
      liveHeading: heading,
      liveUpdatedAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function signInAdminWithGoogle() {
  return signInWithPopup(auth, googleProvider);
}

export async function signOutAdmin() {
  return signOut(auth);
}
