export type EventCategory = 'workshop' | 'program' | 'event' | 'video';
export type EventStatus = 'upcoming' | 'past' | 'hidden';
export type EventsTab = 'all' | 'upcoming' | 'past' | 'videos';

export interface EventItem {
  id: string;
  title: string;
  category: EventCategory;
  status: EventStatus;
  eventDate: string;
  location: string;
  facilitator?: string;
  summary: string;
  imageUrl: string;
  galleryUrls: string[];
  videoUrl: string;
  isLive?: boolean;
  liveUrl?: string;
  registrationUrl: string;
  source?: 'live' | 'static';
  createdAtMs?: number;
}

export const EVENT_CATEGORY_LABELS: Record<EventCategory, string> = {
  workshop: 'Workshop',
  program: 'Program',
  event: 'Event',
  video: 'Video',
};

const YOUTUBE_ID_PATTERN = /^[a-zA-Z0-9_-]{11}$/;
const ISO_DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;

export function isSafeMediaUrl(raw: string): boolean {
  const value = raw.trim();
  if (!value) return false;
  if (value.startsWith('/assets/') && !value.includes('..')) {
    return true;
  }
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function isSafeHttpsUrl(raw: string): boolean {
  const value = raw.trim();
  if (!value) return false;
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function extractYouTubeId(raw: string): string | null {
  const value = raw.trim();
  if (!value) return null;
  if (!isSafeHttpsUrl(value)) return null;

  try {
    const url = new URL(value);
    const host = url.hostname.toLowerCase().replace(/^www\./, '');

    if (host === 'youtu.be') {
      const candidate = url.pathname.replace(/^\/+/, '').split('/')[0] ?? '';
      return YOUTUBE_ID_PATTERN.test(candidate) ? candidate : null;
    }

    if (host === 'youtube.com' || host === 'm.youtube.com' || host === 'youtube-nocookie.com') {
      const vParam = url.searchParams.get('v') ?? '';
      if (YOUTUBE_ID_PATTERN.test(vParam)) return vParam;

      const segments = url.pathname.split('/').filter(Boolean);
      if (segments.length >= 2 && ['embed', 'shorts', 'live'].includes(segments[0])) {
        const candidate = segments[1] ?? '';
        return YOUTUBE_ID_PATTERN.test(candidate) ? candidate : null;
      }
    }
  } catch {
    return null;
  }

  return null;
}

export function buildYouTubeEmbedUrl(raw: string): string | null {
  const id = extractYouTubeId(raw);
  return id ? `https://www.youtube-nocookie.com/embed/${id}?rel=0&autoplay=1` : null;
}

export function buildYouTubeThumbUrl(raw: string): string | null {
  const id = extractYouTubeId(raw);
  return id ? `https://img.youtube.com/vi/${id}/hqdefault.jpg` : null;
}

export function formatEventDate(raw: string): string {
  const value = raw.trim();
  if (!value) return '';
  const match = value.match(ISO_DATE_PATTERN);
  if (!match) return value;

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const dt = new Date(Date.UTC(year, month - 1, day));
  if (Number.isNaN(dt.getTime())) return value;

  return dt.toLocaleDateString('en-US', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

export function isEventDatePast(raw: string, todayIso?: string): boolean {
  const value = raw.trim();
  if (!ISO_DATE_PATTERN.test(value)) return false;
  if (todayIso) {
    return value < todayIso;
  }
  const now = new Date();
  const localToday = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(
    now.getDate()
  ).padStart(2, '0')}`;
  return value < localToday;
}

export interface EventCountdown {
  label: string;
  kind: 'days' | 'tomorrow' | 'hours' | 'today';
}

export function extractStartTimeFromText(text: string): { hour24: number; minute: number } | null {
  const match = text.match(/\b(\d{1,2}):(\d{2})\s*(AM|PM)\b/i);
  if (!match) return null;
  let hour = Number(match[1]);
  const minute = Number(match[2]);
  const meridiem = match[3].toUpperCase();
  if (hour < 1 || hour > 12 || minute < 0 || minute > 59) return null;
  if (meridiem === 'AM') {
    hour = hour === 12 ? 0 : hour;
  } else {
    hour = hour === 12 ? 12 : hour + 12;
  }
  return { hour24: hour, minute };
}

export function getEventCountdown(
  eventDate: string,
  location = '',
  now: Date = new Date()
): EventCountdown | null {
  const value = eventDate.trim();
  const match = value.match(ISO_DATE_PATTERN);
  if (!match) return null;

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);

  const nowDayUtc = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  const eventDayUtc = Date.UTC(year, month - 1, day);
  const diffDays = Math.round((eventDayUtc - nowDayUtc) / 86_400_000);

  if (diffDays < 0) return null;
  if (diffDays >= 2) {
    return { label: `In ${diffDays} Days`, kind: 'days' };
  }
  if (diffDays === 1) {
    return { label: 'Tomorrow', kind: 'tomorrow' };
  }

  // Same calendar day: compute hours/minutes remaining if a start time exists
  const parsedTime = extractStartTimeFromText(location);
  if (!parsedTime) {
    return { label: 'Today', kind: 'today' };
  }

  const targetLocal = new Date(year, month - 1, day, parsedTime.hour24, parsedTime.minute, 0, 0);
  const diffMs = targetLocal.getTime() - now.getTime();
  if (diffMs <= 0) {
    return { label: 'Today', kind: 'today' };
  }

  const totalMinutes = Math.ceil(diffMs / 60_000);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  if (hours <= 0) {
    return { label: `${minutes}m left`, kind: 'hours' };
  }
  return {
    label: `${String(hours).padStart(2, '0')}h : ${String(minutes).padStart(2, '0')}m left`,
    kind: 'hours',
  };
}

export function parseGalleryUrls(multiline: string): string[] {
  return multiline
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => isSafeMediaUrl(line))
    .slice(0, 6);
}

export function isEventCurrentlyLive(item: EventItem): boolean {
  if (!item.isLive) return false;
  const liveUrl = (item.liveUrl ?? '').trim();
  const videoUrl = (item.videoUrl ?? '').trim();
  return isSafeHttpsUrl(liveUrl) || Boolean(extractYouTubeId(videoUrl));
}

export function getEventLiveTarget(item: EventItem): {
  type: 'youtube-embed' | 'external' | 'none';
  url: string;
} {
  const liveUrl = (item.liveUrl ?? '').trim();
  const videoUrl = (item.videoUrl ?? '').trim();
  if (liveUrl && isSafeHttpsUrl(liveUrl)) {
    return {
      type: extractYouTubeId(liveUrl) ? 'youtube-embed' : 'external',
      url: liveUrl,
    };
  }
  if (videoUrl && extractYouTubeId(videoUrl)) {
    return { type: 'youtube-embed', url: videoUrl };
  }
  return { type: 'none', url: '' };
}

export function filterVisibleEvents(events: EventItem[], tab: EventsTab): EventItem[] {
  const publicItems = events.filter((item) => item.status !== 'hidden');
  switch (tab) {
    case 'upcoming':
      return publicItems.filter((item) => item.status === 'upcoming');
    case 'past':
      return publicItems.filter((item) => item.status === 'past' && item.category !== 'video');
    case 'videos':
      return publicItems.filter(
        (item) =>
          item.category === 'video' ||
          Boolean(extractYouTubeId(item.videoUrl)) ||
          Boolean(extractYouTubeId(item.liveUrl ?? ''))
      );
    case 'all':
    default:
      return publicItems;
  }
}

export function sortEventsForPublic(events: EventItem[]): EventItem[] {
  return [...events].sort((a, b) => {
    const aLive = isEventCurrentlyLive(a) ? 0 : 1;
    const bLive = isEventCurrentlyLive(b) ? 0 : 1;
    if (aLive !== bLive) return aLive - bLive;

    const aUpcoming = a.status === 'upcoming' ? 0 : 1;
    const bUpcoming = b.status === 'upcoming' ? 0 : 1;
    if (aUpcoming !== bUpcoming) return aUpcoming - bUpcoming;

    if (a.status === 'upcoming' && b.status === 'upcoming') {
      if (a.eventDate && b.eventDate) return a.eventDate.localeCompare(b.eventDate);
      if (a.eventDate) return -1;
      if (b.eventDate) return 1;
    }

    if (a.eventDate && b.eventDate) return b.eventDate.localeCompare(a.eventDate);
    return (b.createdAtMs ?? 0) - (a.createdAtMs ?? 0);
  });
}

export function getActiveUpcomingEvents(events: EventItem[], todayIso?: string): EventItem[] {
  return sortEventsForPublic(
    events.filter(
      (item) =>
        item.status === 'upcoming' &&
        (isEventCurrentlyLive(item) || !isEventDatePast(item.eventDate, todayIso))
    )
  );
}

export function getActiveUpcomingSpotlight(events: EventItem[], todayIso?: string): EventItem | null {
  return getActiveUpcomingEvents(events, todayIso)[0] ?? null;
}

export function getEventPhotos(item: EventItem): string[] {
  const all = [item.imageUrl, ...(item.galleryUrls ?? [])]
    .map((u) => (u ?? '').trim())
    .filter((u) => isSafeMediaUrl(u));
  return Array.from(new Set(all));
}
