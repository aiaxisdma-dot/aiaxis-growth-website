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
  getDocs,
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
  type EventMediaItem,
  type EventMediaRole,
  type EventStatus,
} from './events';
import {
  MAX_AVATAR_DATA_URL_LENGTH,
  MAX_WEBP_DATA_URL_LENGTH,
  isSafeAvatarWebpDataUrl,
  isSafeWebpDataUrl,
} from './imageUpload';
import {
  validateAuditLeadForm,
  type AuditGoal,
  type AuditLeadStatus,
} from './leads';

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
  avatarUrl?: string;
  status: ReviewStatus;
  createdAt: Timestamp | null;
}

export interface NewReviewInput {
  name: string;
  service?: string;
  quote: string;
  avatarDataUrl?: string;
}

export const REVIEWS_COLLECTION = 'reviews';

function mapReviewDoc(id: string, raw: Record<string, unknown>): PublishedReviewRecord {
  const rawStatus = raw.status;
  const rawAvatar = typeof raw.avatarDataUrl === 'string' ? raw.avatarDataUrl : '';
  return {
    id,
    name: typeof raw.name === 'string' ? raw.name : 'Client',
    service: typeof raw.serviceName === 'string' ? raw.serviceName : '',
    quote: typeof raw.quote === 'string' ? raw.quote : '',
    avatarUrl: rawAvatar && isSafeAvatarWebpDataUrl(rawAvatar) ? rawAvatar : undefined,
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
  const avatarDataUrl = (input.avatarDataUrl ?? '').trim();

  if (name.length < 2 || name.length > 60) {
    throw new Error('Please enter your name (2 to 60 characters).');
  }
  if (quote.length < 10 || quote.length > 500) {
    throw new Error('Please write a review between 10 and 500 characters.');
  }
  if (serviceName.length > 80) {
    throw new Error('Selected service label is too long.');
  }
  if (avatarDataUrl && (!isSafeAvatarWebpDataUrl(avatarDataUrl) || avatarDataUrl.length > MAX_AVATAR_DATA_URL_LENGTH)) {
    throw new Error('Profile photo must be a valid compressed WebP image.');
  }

  const payload: {
    name: string;
    quote: string;
    serviceName?: string;
    avatarDataUrl?: string;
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
  if (avatarDataUrl) {
    payload.avatarDataUrl = avatarDataUrl;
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
export const EVENT_MEDIA_SUBCOLLECTION = 'media';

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
  mediaCount?: number;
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

  const mediaCount =
    typeof raw.mediaCount === 'number' && Number.isInteger(raw.mediaCount) && raw.mediaCount >= 0
      ? Math.min(7, raw.mediaCount)
      : 0;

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
    mediaCount,
    source: 'live',
    createdAtMs: getMillis((raw.createdAt as Timestamp | undefined) ?? null),
    updatedAtMs: getMillis((raw.updatedAt as Timestamp | undefined) ?? null),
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

  const mediaCount =
    typeof input.mediaCount === 'number' && Number.isInteger(input.mediaCount)
      ? Math.max(0, Math.min(7, input.mediaCount))
      : undefined;

  const result: {
    title: string;
    category: EventCategory;
    status: EventStatus;
    eventDate: string;
    location: string;
    facilitator: string;
    summary: string;
    imageUrl: string;
    galleryUrls: string[];
    videoUrl: string;
    isLive: boolean;
    liveUrl: string;
    registrationUrl: string;
    mediaCount?: number;
  } = {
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

  if (mediaCount !== undefined) {
    result.mediaCount = mediaCount;
  }

  return result;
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
    await deleteAllEventMedia(eventId);
    await deleteDoc(doc(db, EVENTS_COLLECTION, eventId));
    invalidateEventMediaCache(eventId);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

const eventMediaCache = new Map<string, { version: string; items: EventMediaItem[] }>();

function mapEventMediaDoc(id: string, raw: Record<string, unknown>): EventMediaItem | null {
  const role: EventMediaRole = raw.role === 'cover' ? 'cover' : 'gallery';
  const dataUrl = typeof raw.dataUrl === 'string' ? raw.dataUrl : '';
  if (!isSafeWebpDataUrl(dataUrl)) return null;
  return {
    id,
    role,
    dataUrl,
    width: typeof raw.width === 'number' ? raw.width : 0,
    height: typeof raw.height === 'number' ? raw.height : 0,
    byteSize: typeof raw.byteSize === 'number' ? raw.byteSize : 0,
    createdAtMs: getMillis((raw.createdAt as Timestamp | undefined) ?? null),
  };
}

export function invalidateEventMediaCache(eventId: string): void {
  eventMediaCache.delete(eventId);
}

export async function fetchEventMedia(
  eventId: string,
  versionKey = ''
): Promise<EventMediaItem[]> {
  if (!eventId) return [];
  const cached = eventMediaCache.get(eventId);
  if (cached && versionKey && cached.version === versionKey) {
    return cached.items;
  }

  const path = `${EVENTS_COLLECTION}/${eventId}/${EVENT_MEDIA_SUBCOLLECTION}`;
  try {
    const mediaQuery = query(collection(db, path), limit(10));
    const snap = await getDocs(mediaQuery);
    const items = snap.docs
      .map((docSnap) => mapEventMediaDoc(docSnap.id, docSnap.data() as Record<string, unknown>))
      .filter((item): item is EventMediaItem => item !== null)
      .sort((a, b) => (a.createdAtMs ?? 0) - (b.createdAtMs ?? 0));
    if (versionKey) {
      eventMediaCache.set(eventId, { version: versionKey, items });
    }
    return items;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchEventMediaForAdmin(eventId: string): Promise<EventMediaItem[]> {
  if (!eventId) return [];
  const path = `${EVENTS_COLLECTION}/${eventId}/${EVENT_MEDIA_SUBCOLLECTION}`;
  try {
    const mediaQuery = query(collection(db, path), limit(20));
    const snap = await getDocs(mediaQuery);
    return snap.docs
      .map((docSnap) => mapEventMediaDoc(docSnap.id, docSnap.data() as Record<string, unknown>))
      .filter((item): item is EventMediaItem => item !== null)
      .sort((a, b) => (a.createdAtMs ?? 0) - (b.createdAtMs ?? 0));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export interface UploadEventMediaInput {
  role: EventMediaRole;
  dataUrl: string;
  width: number;
  height: number;
  byteSize: number;
}

export async function uploadEventMediaItem(
  eventId: string,
  input: UploadEventMediaInput
): Promise<EventMediaItem> {
  if (!isSafeWebpDataUrl(input.dataUrl) || input.dataUrl.length > MAX_WEBP_DATA_URL_LENGTH) {
    throw new Error('Uploaded photo must be a valid compressed WebP image under 140 KB.');
  }
  const width = Math.max(1, Math.min(2000, Math.round(input.width)));
  const height = Math.max(1, Math.min(2000, Math.round(input.height)));
  const byteSize = Math.max(1, Math.min(140_000, Math.round(input.byteSize)));
  const path = `${EVENTS_COLLECTION}/${eventId}/${EVENT_MEDIA_SUBCOLLECTION}`;

  try {
    const ref = await addDoc(collection(db, path), {
      role: input.role,
      mimeType: 'image/webp',
      dataUrl: input.dataUrl,
      width,
      height,
      byteSize,
      createdAt: serverTimestamp(),
    });
    invalidateEventMediaCache(eventId);
    return {
      id: ref.id,
      role: input.role,
      dataUrl: input.dataUrl,
      width,
      height,
      byteSize,
      createdAtMs: Date.now(),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function deleteEventMediaItem(eventId: string, mediaId: string): Promise<void> {
  const path = `${EVENTS_COLLECTION}/${eventId}/${EVENT_MEDIA_SUBCOLLECTION}/${mediaId}`;
  try {
    await deleteDoc(doc(db, EVENTS_COLLECTION, eventId, EVENT_MEDIA_SUBCOLLECTION, mediaId));
    invalidateEventMediaCache(eventId);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function deleteAllEventMedia(eventId: string): Promise<void> {
  const path = `${EVENTS_COLLECTION}/${eventId}/${EVENT_MEDIA_SUBCOLLECTION}`;
  try {
    const snap = await getDocs(query(collection(db, path), limit(20)));
    await Promise.all(
      snap.docs.map((docSnap) =>
        deleteDoc(doc(db, EVENTS_COLLECTION, eventId, EVENT_MEDIA_SUBCOLLECTION, docSnap.id))
      )
    );
    invalidateEventMediaCache(eventId);
  } catch {
    // Allow parent delete attempt even if media subcollection is empty or inaccessible
  }
}

const AUDIT_LEADS_COLLECTION = 'auditLeads';

export interface AuditLeadRecord {
  id: string;
  name: string;
  contact: string;
  websiteUrl: string;
  goal: AuditGoal;
  status: AuditLeadStatus;
  source: string;
  createdAt?: Timestamp | null;
  createdAtMs: number;
}

export interface NewAuditLeadInput {
  name: string;
  contact: string;
  websiteUrl?: string;
  goal: AuditGoal;
  source?: string;
}

function mapAuditLeadDoc(id: string, data: Record<string, unknown>): AuditLeadRecord | null {
  const name = typeof data.name === 'string' ? data.name.trim() : '';
  const contact = typeof data.contact === 'string' ? data.contact.trim() : '';
  if (!name || !contact) return null;

  const rawGoal = typeof data.goal === 'string' ? data.goal : 'full-growth';
  const goal: AuditGoal =
    rawGoal === 'website' ||
    rawGoal === 'seo' ||
    rawGoal === 'marketing' ||
    rawGoal === 'automation' ||
    rawGoal === 'full-growth'
      ? rawGoal
      : 'full-growth';

  const rawStatus = typeof data.status === 'string' ? data.status : 'new';
  const status: AuditLeadStatus =
    rawStatus === 'contacted' || rawStatus === 'closed' ? rawStatus : 'new';

  const createdAt = (data.createdAt as Timestamp | undefined) ?? null;
  const createdAtMs =
    createdAt && typeof createdAt.toMillis === 'function' ? createdAt.toMillis() : 0;

  return {
    id,
    name,
    contact,
    websiteUrl: typeof data.websiteUrl === 'string' ? data.websiteUrl.trim() : '',
    goal,
    status,
    source: typeof data.source === 'string' ? data.source.trim() : 'home-audit-section',
    createdAt,
    createdAtMs,
  };
}

export async function submitAuditLead(input: NewAuditLeadInput): Promise<void> {
  const check = validateAuditLeadForm({
    name: input.name,
    contact: input.contact,
    websiteUrl: input.websiteUrl ?? '',
    goal: input.goal,
  });
  if (!check.valid || !check.sanitized) {
    throw new Error(check.error || 'Please check your details and try again.');
  }

  const payload: Record<string, unknown> = {
    name: check.sanitized.name,
    contact: check.sanitized.contact,
    goal: check.sanitized.goal,
    status: 'new',
    source: (input.source ?? 'home-audit-section').slice(0, 60),
    createdAt: serverTimestamp(),
  };
  if (check.sanitized.websiteUrl) {
    payload.websiteUrl = check.sanitized.websiteUrl;
  }

  try {
    await addDoc(collection(db, AUDIT_LEADS_COLLECTION), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, AUDIT_LEADS_COLLECTION);
  }
}

export function subscribeToAuditLeadsForAdmin(
  onData: (items: AuditLeadRecord[]) => void,
  onError?: (error: Error) => void
): () => void {
  const leadsQuery = query(collection(db, AUDIT_LEADS_COLLECTION), limit(100));
  return onSnapshot(
    leadsQuery,
    (snapshot) => {
      const items = snapshot.docs
        .map((docSnap) => mapAuditLeadDoc(docSnap.id, docSnap.data() as Record<string, unknown>))
        .filter((item): item is AuditLeadRecord => item !== null)
        .sort((a, b) => b.createdAtMs - a.createdAtMs);
      onData(items);
    },
    (error) => {
      if (onError) {
        onError(error);
      } else {
        handleFirestoreError(error, OperationType.LIST, AUDIT_LEADS_COLLECTION);
      }
    }
  );
}

export async function setAuditLeadStatus(id: string, status: AuditLeadStatus): Promise<void> {
  const path = `${AUDIT_LEADS_COLLECTION}/${id}`;
  try {
    await updateDoc(doc(db, AUDIT_LEADS_COLLECTION, id), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteAuditLeadById(id: string): Promise<void> {
  const path = `${AUDIT_LEADS_COLLECTION}/${id}`;
  try {
    await deleteDoc(doc(db, AUDIT_LEADS_COLLECTION, id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}



