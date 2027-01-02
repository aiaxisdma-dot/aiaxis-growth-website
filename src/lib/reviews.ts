import type { ClientReviewSlot } from '../data/siteContent';

export function getReviewerInitials(name: string): string {
  const cleaned = name
    .trim()
    .replace(/\s+/g, ' ');
  if (!cleaned) return 'A';
  const parts = cleaned.split(' ').filter(Boolean);
  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase();
  }
  const first = parts[0][0] ?? '';
  const last = parts[parts.length - 1][0] ?? '';
  return `${first}${last}`.toUpperCase() || 'A';
}

export function wrapReviewIndex(index: number, total: number): number {
  if (!Number.isFinite(total) || total <= 0) return 0;
  return ((Math.trunc(index) % total) + total) % total;
}

/**
 * Computes signed circular offset from `activeIndex` so a carousel can smoothly
 * position previous (-1), active center (0), and next (+1) cards in an endless loop.
 */
export function getCircularOffset(index: number, activeIndex: number, total: number): number {
  if (total <= 1) return 0;
  const active = wrapReviewIndex(activeIndex, total);
  let diff = index - active;
  const half = total / 2;
  if (diff > half) diff -= total;
  if (diff <= -half) diff += total;
  return diff;
}

/**
 * Returns displayed review cards with automatic hiding of sample reviews as soon as
 * at least one real approved review is live.
 */
export function buildDisplayedReviews<
  TLive extends {
    id: string;
    name: string;
    service?: string;
    quote: string;
    avatarUrl?: string;
  },
>(liveReviews: TLive[], sampleReviews: ClientReviewSlot[]): ClientReviewSlot[] {
  const tones: Array<'light' | 'navy' | 'royal'> = ['light', 'navy', 'royal'];

  if (liveReviews.length > 0) {
    return liveReviews.map((item, idx) => ({
      id: item.id,
      tag: 'Client Review',
      service: item.service?.trim() || 'AiAxis Client',
      quote: item.quote,
      roleLabel: item.name,
      avatarUrl: item.avatarUrl || undefined,
      tone: tones[idx % tones.length],
      isUserSubmitted: true,
    }));
  }

  return sampleReviews.map((card, idx) => ({
    ...card,
    tone: tones[idx % tones.length],
  }));
}
