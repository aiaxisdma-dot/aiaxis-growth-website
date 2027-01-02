import { initializeApp } from 'firebase/app';
import {
  GoogleAuthProvider,
  getAuth,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocFromServer,
  getFirestore,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  updateDoc,
  where,
  type Timestamp,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
import {
  isSafeHttpsUrl,
  isSafeMediaUrl,
  sortEventsForPublic,
  type EventCategory,
  type EventItem,
  type EventStatus,
} from './events';

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const ADMIN_EMAIL = 'aiaxisdma@gmail.com';

const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({
  prompt: 'select_account',
});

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

export function isVerifiedAdmin(user: User | null): boolean {
  return Boolean(user && user.email === ADMIN_EMAIL && user.emailVerified);
}

export function subscribeToAuth(callback: (user: User | null) => void): () => void {
  return onAuthStateChanged(auth, callback);
}

export async function signInAdminWithGoogle(): Promise<User> {
  const cred = await signInWithPopup(auth, googleProvider);
  if (!isVerifiedAdmin(cred.user)) {
    await signOut(auth);
    throw new Error('UNAUTHORIZED_ADMIN_EMAIL');
  }
  return cred.user;
}

export async function signOutAdmin(): Promise<void> {
  await signOut(auth);
}

let connectionTested = false;
export async function testConnection(): Promise<void> {
  if (connectionTested) return;
  connectionTested = true;
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}

export type ReviewStatus = 'pending' | 'approved';

export interface PublishedReviewRecord {
  id: string;
  name: string;
  service: string;
  quote: string;
  status: ReviewStatus;
  createdAt: Timestamp | null;
}

export interface NewReviewInput {
  name: string;
  service?: string;
  quote: string;
}

export const REVIEWS_COLLECTION = 'reviews';

function mapReviewDoc(id: string, raw: Record<string, unknown>): PublishedReviewRecord {
  const rawStatus = raw.status;
  return {
    id,
    name: typeof raw.name === 'string' ? raw.name : 'Client',
    service: typeof raw.serviceName === 'string' ? raw.serviceName : '',
    quote: typeof raw.quote === 'string' ? raw.quote : '',
    status: rawStatus === 'approved' ? 'approved' : 'pending',
    createdAt: (raw.createdAt as Timestamp | undefined) ?? null,
  };
}

function getMillis(ts: Timestamp | null): number {
  if (!ts || typeof ts.toMillis !== 'function') return 0;
  return ts.toMillis();
}

export function subscribeToReviews(
  onData: (reviews: PublishedReviewRecord[]) => void,
  onError?: (err: Error) => void
): () => void {
  const path = REVIEWS_COLLECTION;
  const reviewsQuery = query(
    collection(db, path),
    where('status', '==', 'approved'),
    limit(30)
  );

  return onSnapshot(
    reviewsQuery,
    (snapshot) => {
      const items = snapshot.docs
        .map((snap) => mapReviewDoc(snap.id, snap.data() as Record<string, unknown>))
        .sort((a, b) => getMillis(b.createdAt) - getMillis(a.createdAt));
      onData(items);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        if (onError && wrapped instanceof Error) {
          onError(wrapped);
        }
      }
    }
  );
}

export function subscribeToAllReviewsForAdmin(
  onData: (reviews: PublishedReviewRecord[]) => void,
  onError?: (err: Error) => void
): () => void {
  const path = REVIEWS_COLLECTION;
  const adminQuery = query(collection(db, path), limit(100));

  return onSnapshot(
    adminQuery,
    (snapshot) => {
      const items = snapshot.docs
        .map((snap) => mapReviewDoc(snap.id, snap.data() as Record<string, unknown>))
        .sort((a, b) => {
          if (a.status !== b.status) return a.status === 'pending' ? -1 : 1;
          return getMillis(b.createdAt) - getMillis(a.createdAt);
        });
      onData(items);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        if (onError && wrapped instanceof Error) {
          onError(wrapped);
        }
      }
    }
  );
}

export async function publishReview(input: NewReviewInput): Promise<string> {
  const name = input.name.trim();
  const quote = input.quote.trim();
  const serviceName = (input.service ?? '').trim();

  if (name.length < 2 || name.length > 60) {
    throw new Error('Please enter your name (2 to 60 characters).');
  }
  if (quote.length < 10 || quote.length > 500) {
    throw new Error('Please write a review between 10 and 500 characters.');
  }
  if (serviceName.length > 80) {
    throw new Error('Selected service label is too long.');
  }

  const payload: {
    name: string;
    quote: string;
    serviceName?: string;
    status: 'pending';
    createdAt: ReturnType<typeof serverTimestamp>;
  } = {
    name,
    quote,
    status: 'pending',
    createdAt: serverTimestamp(),
  };

  if (serviceName) {
    payload.serviceName = serviceName;
  }

  try {
    const ref = await addDoc(collection(db, REVIEWS_COLLECTION), payload);
    return ref.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, REVIEWS_COLLECTION);
  }
}

export async function setReviewModerationStatus(
  reviewId: string,
  nextStatus: ReviewStatus
): Promise<void> {
  const path = `${REVIEWS_COLLECTION}/${reviewId}`;
  try {
    await updateDoc(doc(db, REVIEWS_COLLECTION, reviewId), {
      status: nextStatus,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteReviewById(reviewId: string): Promise<void> {
  const path = `${REVIEWS_COLLECTION}/${reviewId}`;
  try {
    await deleteDoc(doc(db, REVIEWS_COLLECTION, reviewId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export const EVENTS_COLLECTION = 'events';

export interface EventMutationInput {
  title: string;
  category: EventCategory;
  status: EventStatus;
  eventDate?: string;
  location?: string;
  facilitator?: string;
  summary: string;
  imageUrl?: string;
  galleryUrls?: string[];
  videoUrl?: string;
  isLive?: boolean;
  liveUrl?: string;
  registrationUrl?: string;
}

function mapEventDoc(id: string, raw: Record<string, unknown>): EventItem {
  const rawCategory = raw.category;
  const category: EventCategory =
    rawCategory === 'workshop' || rawCategory === 'program' || rawCategory === 'video'
      ? rawCategory
      : 'event';

  const rawStatus = raw.status;
  const status: EventStatus =
    rawStatus === 'upcoming' || rawStatus === 'past' ? rawStatus : 'hidden';

  const galleryRaw = Array.isArray(raw.galleryUrls) ? raw.galleryUrls : [];
  const galleryUrls = galleryRaw
    .filter((item): item is string => typeof item === 'string' && isSafeMediaUrl(item))
    .slice(0, 6);

  const imageUrl = typeof raw.imageUrl === 'string' && isSafeMediaUrl(raw.imageUrl) ? raw.imageUrl : '';
  const videoUrl = typeof raw.videoUrl === 'string' && isSafeHttpsUrl(raw.videoUrl) ? raw.videoUrl : '';
  const liveUrl = typeof raw.liveUrl === 'string' && isSafeHttpsUrl(raw.liveUrl) ? raw.liveUrl : '';
  const isLive = raw.isLive === true;
  const registrationUrl =
    typeof raw.registrationUrl === 'string' && isSafeHttpsUrl(raw.registrationUrl)
      ? raw.registrationUrl
      : '';

  return {
    id,
    title: typeof raw.title === 'string' ? raw.title : 'AiAxis Event',
    category,
    status,
    eventDate: typeof raw.eventDate === 'string' ? raw.eventDate : '',
    location: typeof raw.location === 'string' ? raw.location : '',
    facilitator: typeof raw.facilitator === 'string' ? raw.facilitator : '',
    summary: typeof raw.summary === 'string' ? raw.summary : '',
    imageUrl,
    galleryUrls,
    videoUrl,
    isLive,
    liveUrl,
    registrationUrl,
    source: 'live',
    createdAtMs: getMillis((raw.createdAt as Timestamp | undefined) ?? null),
  };
}

function sanitizeEventPayload(input: EventMutationInput) {
  const title = input.title.trim();
  const summary = input.summary.trim();
  const eventDate = (input.eventDate ?? '').trim();
  const location = (input.location ?? '').trim();
  const facilitator = (input.facilitator ?? '').trim();
  const imageUrl = (input.imageUrl ?? '').trim();
  const videoUrl = (input.videoUrl ?? '').trim();
  const liveUrl = (input.liveUrl ?? '').trim();
  const isLive = Boolean(input.isLive);
  const registrationUrl = (input.registrationUrl ?? '').trim();
  const galleryUrls = (input.galleryUrls ?? [])
    .map((u) => u.trim())
    .filter(Boolean)
    .slice(0, 6);

  if (title.length < 3 || title.length > 120) {
    throw new Error('Title must be between 3 and 120 characters.');
  }
  if (summary.length < 10 || summary.length > 600) {
    throw new Error('Summary must be between 10 and 600 characters.');
  }
  if (eventDate.length > 40) {
    throw new Error('Date label must be under 40 characters.');
  }
  if (location.length > 100) {
    throw new Error('Location must be under 100 characters.');
  }
  if (facilitator.length > 100) {
    throw new Error('Facilitator must be under 100 characters.');
  }
  if (imageUrl && !isSafeMediaUrl(imageUrl)) {
    throw new Error('Cover photo URL must start with https:// or /assets/.');
  }
  if (galleryUrls.some((u) => !isSafeMediaUrl(u))) {
    throw new Error('Every gallery photo URL must start with https:// or /assets/.');
  }
  if (videoUrl && !isSafeHttpsUrl(videoUrl)) {
    throw new Error('Video URL must start with https://.');
  }
  if (liveUrl && !isSafeHttpsUrl(liveUrl)) {
    throw new Error('Live link must start with https://.');
  }
  if (liveUrl.length > 500) {
    throw new Error('Live link must be under 500 characters.');
  }
  if (registrationUrl && !isSafeHttpsUrl(registrationUrl)) {
    throw new Error('Registration link must start with https://.');
  }

  return {
    title,
    category: input.category,
    status: input.status,
    eventDate,
    location,
    facilitator,
    summary,
    imageUrl,
    galleryUrls,
    videoUrl,
    isLive,
    liveUrl,
    registrationUrl,
  };
}

export function subscribeToPublicEvents(
  onData: (events: EventItem[]) => void,
  onError?: (err: Error) => void
): () => void {
  const path = EVENTS_COLLECTION;
  const eventsQuery = query(
    collection(db, path),
    where('status', 'in', ['upcoming', 'past']),
    limit(40)
  );

  return onSnapshot(
    eventsQuery,
    (snapshot) => {
      const items = snapshot.docs.map((snap) =>
        mapEventDoc(snap.id, snap.data() as Record<string, unknown>)
      );
      onData(sortEventsForPublic(items));
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        if (onError && wrapped instanceof Error) {
          onError(wrapped);
        }
      }
    }
  );
}

export function subscribeToAllEventsForAdmin(
  onData: (events: EventItem[]) => void,
  onError?: (err: Error) => void
): () => void {
  const path = EVENTS_COLLECTION;
  const adminQuery = query(collection(db, path), limit(100));

  return onSnapshot(
    adminQuery,
    (snapshot) => {
      const items = snapshot.docs.map((snap) =>
        mapEventDoc(snap.id, snap.data() as Record<string, unknown>)
      );
      onData(
        items.sort((a, b) => (b.createdAtMs ?? 0) - (a.createdAtMs ?? 0))
      );
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        if (onError && wrapped instanceof Error) {
          onError(wrapped);
        }
      }
    }
  );
}

export async function createEventItem(input: EventMutationInput): Promise<string> {
  const clean = sanitizeEventPayload(input);
  try {
    const ref = await addDoc(collection(db, EVENTS_COLLECTION), {
      ...clean,
      createdAt: serverTimestamp(),
    });
    return ref.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, EVENTS_COLLECTION);
  }
}

export async function updateEventItem(eventId: string, input: EventMutationInput): Promise<void> {
  const clean = sanitizeEventPayload(input);
  const path = `${EVENTS_COLLECTION}/${eventId}`;
  try {
    await updateDoc(doc(db, EVENTS_COLLECTION, eventId), {
      ...clean,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteEventById(eventId: string): Promise<void> {
  const path = `${EVENTS_COLLECTION}/${eventId}`;
  try {
    await deleteDoc(doc(db, EVENTS_COLLECTION, eventId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

