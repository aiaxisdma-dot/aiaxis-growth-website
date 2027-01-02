import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Calendar,
  Clock,
  Images,
  MapPin,
  MessageSquare,
  Mic,
  Play,
  Radio,
  X,
} from 'lucide-react';
import { STATIC_EVENTS } from '../../data/siteContent';
import { buildWhatsAppUrl } from '../../lib/contact';
import {
  EVENT_CATEGORY_LABELS,
  buildYouTubeEmbedUrl,
  buildYouTubeThumbUrl,
  extractYouTubeId,
  filterVisibleEvents,
  formatEventDate,
  getEffectiveEventStatus,
  getEventCountdown,
  getEventLiveTarget,
  getEventPhotos,
  getEventScheduleState,
  hydrateEventWithMedia,
  isEventCurrentlyLive,
  mergeEventsPreferringLive,
  sortEventsForPublic,
  type EventItem,
  type EventMediaItem,
  type EventsTab,
} from '../../lib/events';
import { fetchEventMedia, subscribeToPublicEvents } from '../../lib/firebase';
import { ErrorBoundary } from '../ui/ErrorBoundary';
import { SectionKicker } from '../ui/Primitives';

interface EventsPageProps {
  onNavigate: (path: string) => void;
}

const TABS: { id: EventsTab; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'upcoming', label: 'Upcoming' },
  { id: 'past', label: 'Past' },
  { id: 'videos', label: 'Videos' },
];

export function EventsPage({ onNavigate }: EventsPageProps) {
  const [liveEvents, setLiveEvents] = useState<EventItem[]>([]);
  const [mediaByEventId, setMediaByEventId] = useState<Record<string, EventMediaItem[]>>({});
  const [loadError, setLoadError] = useState('');
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<EventsTab>('all');
  const [playingVideoId, setPlayingVideoId] = useState<string | null>(null);
  const [lightbox, setLightbox] = useState<{ title: string; photos: string[]; index: number } | null>(null);
  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    const timer = window.setInterval(() => setNowMs(Date.now()), 30_000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    const unsub = subscribeToPublicEvents(
      (items) => {
        setLiveEvents(items);
        setLoading(false);
        setLoadError('');
      },
      () => {
        setLoading(false);
        setLoadError('Live events could not load right now.');
      }
    );
    return unsub;
  }, []);

  useEffect(() => {
    if (!lightbox) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setLightbox(null);
      } else if (event.key === 'ArrowRight') {
        setLightbox((prev) =>
          prev ? { ...prev, index: (prev.index + 1) % prev.photos.length } : null
        );
      } else if (event.key === 'ArrowLeft') {
        setLightbox((prev) =>
          prev ? { ...prev, index: (prev.index - 1 + prev.photos.length) % prev.photos.length } : null
        );
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightbox]);

  useEffect(() => {
    let cancelled = false;
    const eventsWithMedia = liveEvents.filter((item) => (item.mediaCount ?? 0) > 0);
    const activeIds = new Set(eventsWithMedia.map((item) => item.id));

    if (eventsWithMedia.length === 0) {
      setMediaByEventId((prev) => (Object.keys(prev).length === 0 ? prev : {}));
      return;
    }

    void Promise.all(
      eventsWithMedia.map(async (item) => {
        try {
          const versionKey = `${item.mediaCount ?? 0}:${item.updatedAtMs ?? item.createdAtMs ?? 0}`;
          const items = await fetchEventMedia(item.id, versionKey);
          return [item.id, items] as const;
        } catch {
          return [item.id, [] as EventMediaItem[]] as const;
        }
      })
    ).then((entries) => {
      if (cancelled) return;
      const next: Record<string, EventMediaItem[]> = {};
      for (const [id, items] of entries) {
        if (activeIds.has(id)) {
          next[id] = [...items];
        }
      }
      setMediaByEventId(next);
    });

    return () => {
      cancelled = true;
    };
  }, [liveEvents]);

  const nowDate = useMemo(() => new Date(nowMs), [nowMs]);

  const allEvents = useMemo(() => {
    const merged = mergeEventsPreferringLive(liveEvents, STATIC_EVENTS).map((item) => {
      const mediaItems = mediaByEventId[item.id];
      return mediaItems && mediaItems.length > 0 ? hydrateEventWithMedia(item, mediaItems) : item;
    });
    return sortEventsForPublic(merged, nowDate);
  }, [liveEvents, mediaByEventId, nowDate]);

  const filteredEvents = useMemo(
    () => filterVisibleEvents(allEvents, activeTab, nowDate),
    [allEvents, activeTab, nowDate]
  );

  const upcomingCount = useMemo(
    () => filterVisibleEvents(allEvents, 'upcoming', nowDate).length,
    [allEvents, nowDate]
  );
  const pastCount = useMemo(
    () => filterVisibleEvents(allEvents, 'past', nowDate).length,
    [allEvents, nowDate]
  );
  const videoCount = useMemo(
    () => filterVisibleEvents(allEvents, 'videos', nowDate).length,
    [allEvents, nowDate]
  );

  const getTabCount = (tab: EventsTab): number => {
    if (tab === 'upcoming') return upcomingCount;
    if (tab === 'past') return pastCount;
    if (tab === 'videos') return videoCount;
    return allEvents.filter((item) => item.status !== 'hidden').length;
  };

  return (
    <div className="ax-reveal bg-[#F6F7FA] min-h-[75vh]">
      {/* Poster Navy Hero */}
      <section className="bg-[#051635] text-white py-14 md:py-22 border-b border-white/10">
        <div className="ax-container grid grid-cols-1 lg:grid-cols-12 gap-10 items-end">
          <div className="lg:col-span-8 space-y-4">
            <SectionKicker index="Events" label="Workshops & Programs" tone="lime" />
            <h1 className="ax-poster-hero text-white leading-[0.9]">
              Workshops &amp;{' '}
              <span className="ax-serif-accent text-[#DFFA05] text-[1.1em]">events.</span>
            </h1>
            <p className="text-sm md:text-[15px] text-white/75 max-w-2xl leading-relaxed">
              Practical digital growth sessions, training programs, photo recaps, and video highlights — all in one place.
            </p>
          </div>

          <div className="lg:col-span-4 flex lg:justify-end">
            <a
              href={buildWhatsAppUrl('Hello AiAxis, I would like details about your upcoming workshops and events.')}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-[#DFFA05] text-[#051635] text-xs uppercase tracking-[0.08em] font-bold hover:bg-white transition-colors whitespace-nowrap"
            >
              <MessageSquare className="w-4 h-4" aria-hidden="true" />
              <span>Ask About Workshops</span>
            </a>
          </div>
        </div>
      </section>

      {/* Filter Bar & Live Feed */}
      <ErrorBoundary fallbackMessage="Events are temporarily unavailable. Please refresh in a moment.">
        <section className="ax-container py-12 md:py-16 space-y-10">
          <div
            role="tablist"
            aria-label="Filter events"
            className="flex flex-nowrap items-center gap-x-5 sm:gap-x-7 overflow-x-auto border-b border-[#D5DBE7] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {TABS.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveTab(tab.id)}
                  className={`pb-3.5 text-xs uppercase tracking-[0.08em] font-semibold relative transition-colors whitespace-nowrap ${
                    active ? 'text-[#0037B1]' : 'text-[#5A667E] hover:text-[#051635]'
                  }`}
                >
                  <span>{tab.label}</span>
                  <span className="ml-1.5 ax-index text-[10px] opacity-65">
                    ({getTabCount(tab.id)})
                  </span>
                  {active ? (
                    <span
                      aria-hidden="true"
                      className="absolute left-0 right-0 bottom-0 h-[2px] bg-[#0037B1]"
                    />
                  ) : null}
                </button>
              );
            })}
          </div>

          {loadError ? (
            <p role="alert" className="text-xs text-[#991B1B] bg-[#FEF2F2] border border-[#FECACA] rounded-xl px-4 py-3">
              {loadError}
            </p>
          ) : null}

          {loading ? (
            <div className="rounded-[24px] bg-white border border-[#DCE1EC] p-10 text-sm text-[#4D5A73]">
              Loading events...
            </div>
          ) : filteredEvents.length === 0 ? (
            <div className="rounded-[24px] bg-white border border-[#DCE1EC] p-8 sm:p-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-8 space-y-3">
                <span className="ax-index text-[10px] text-[#0037B1]">
                  {activeTab === 'upcoming'
                    ? 'Schedule Open'
                    : activeTab === 'videos'
                      ? 'Video Library'
                      : 'Event Calendar'}
                </span>
                <h2 className="font-poster text-3xl sm:text-4xl uppercase text-[#051635]">
                  {activeTab === 'upcoming'
                    ? 'Next session will be announced here.'
                    : activeTab === 'past'
                      ? 'Program recaps and photos will appear here.'
                      : activeTab === 'videos'
                        ? 'Workshop highlights and videos coming soon.'
                        : 'No events published yet.'}
                </h2>
                <p className="text-sm text-[#4D5A73] max-w-xl leading-relaxed">
                  Want to book a private team workshop, training session, or stay informed about the next AiAxis event? Reach out directly on WhatsApp.
                </p>
              </div>
              <div className="lg:col-span-4 flex flex-wrap lg:justify-end gap-3">
                <a
                  href={buildWhatsAppUrl('Hello AiAxis, please notify me about the next upcoming workshop or program.')}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-[#051635] text-white text-xs uppercase tracking-[0.08em] font-bold hover:bg-[#0037B1] transition-colors"
                >
                  <span>Notify Me on WhatsApp</span>
                  <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                </a>
              </div>
            </div>
          ) : (
            <div
              className={
                filteredEvents.length === 1
                  ? 'grid grid-cols-1'
                  : 'grid grid-cols-1 md:grid-cols-2 gap-6'
              }
            >
              {filteredEvents.map((event) => {
                const isSingleFeature = filteredEvents.length === 1;
                const effectiveStatus = getEffectiveEventStatus(event, nowDate);
                const isUpcoming = effectiveStatus === 'upcoming';
                const isLiveNow = isEventCurrentlyLive(event);
                const scheduleState = getEventScheduleState(event.eventDate, event.location, nowDate);
                const isInProgress = isUpcoming && !isLiveNow && scheduleState === 'in-progress';
                const isGreenActive = isLiveNow || isInProgress;
                const liveTarget = getEventLiveTarget(event);
                const countdown =
                  isUpcoming && !isGreenActive
                    ? getEventCountdown(event.eventDate, event.location, nowDate)
                    : null;
                const photos = getEventPhotos(event);
                const coverPhoto = photos[0] ?? '';
                const playableVideoUrl =
                  isLiveNow && liveTarget.type === 'youtube-embed'
                    ? liveTarget.url
                    : event.videoUrl || (extractYouTubeId(event.liveUrl ?? '') ? event.liveUrl ?? '' : '');
                const videoId = extractYouTubeId(playableVideoUrl);
                const thumbUrl = buildYouTubeThumbUrl(playableVideoUrl);
                const embedUrl = buildYouTubeEmbedUrl(playableVideoUrl);
                const isPlaying = playingVideoId === event.id;
                const formattedDate = formatEventDate(event.eventDate);
                const whatsappHref = buildWhatsAppUrl(
                  `Hello AiAxis, I would like to register for "${event.title}"${formattedDate ? ` (${formattedDate})` : ''}.`
                );

                return (
                  <article
                    key={event.id}
                    className={`rounded-[26px] overflow-hidden ${
                      isSingleFeature
                        ? 'grid grid-cols-1 lg:grid-cols-12'
                        : 'flex flex-col justify-between'
                    } ${
                      isUpcoming
                        ? 'bg-[#051635] text-white border-2 border-[#0062FD] shadow-[0_22px_56px_rgba(0,98,253,0.16)]'
                        : 'bg-white text-[#051635] border border-[#DCE1EC]'
                    }`}
                  >
                    {isUpcoming ? (
                      <div
                        className={`${isSingleFeature ? 'lg:col-span-12' : ''} h-[5px] w-full bg-[#0062FD]`}
                        aria-hidden="true"
                      />
                    ) : null}

                    <div className={isSingleFeature ? 'lg:col-span-5 flex items-stretch' : ''}>
                      {/* Media Top: Click-to-Play YouTube Video OR Cover Photo */}
                      {videoId && embedUrl ? (
                        <div className="aspect-[16/9] w-full bg-[#071022] relative overflow-hidden">
                          {isPlaying ? (
                            <iframe
                              src={embedUrl}
                              title={event.title}
                              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                              allowFullScreen
                              loading="lazy"
                              className="w-full h-full border-0"
                            />
                          ) : (
                            <button
                              type="button"
                              onClick={() => setPlayingVideoId(event.id)}
                              aria-label={`Play video: ${event.title}`}
                              className="w-full h-full relative group block text-left"
                            >
                              <img
                                src={coverPhoto || thumbUrl || ''}
                                alt={event.title}
                                loading="lazy"
                                className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                              />
                              <span className="absolute inset-0 bg-[#051635]/35 group-hover:bg-[#051635]/20 transition-colors flex items-center justify-center">
                                <span className="w-16 h-16 rounded-full bg-[#DFFA05] text-[#051635] flex items-center justify-center shadow-[0_14px_30px_rgba(5,22,53,0.4)] group-hover:scale-105 transition-transform">
                                  <Play className="w-7 h-7 fill-current ml-0.5" aria-hidden="true" />
                                </span>
                              </span>
                            </button>
                          )}
                        </div>
                      ) : coverPhoto ? (
                        <button
                          type="button"
                          onClick={() => setLightbox({ title: event.title, photos, index: 0 })}
                          className={`w-full relative overflow-hidden group ${
                            isUpcoming ? 'bg-[#07142C]' : 'bg-[#F1F3F8]'
                          } ${isSingleFeature ? 'flex items-center justify-center' : 'block'}`}
                          aria-label={`Open photos for ${event.title}`}
                        >
                          <img
                            src={coverPhoto}
                            alt={event.title}
                            loading="lazy"
                            className={`w-full object-contain mx-auto group-hover:scale-[1.015] transition-transform duration-300 ${
                              isSingleFeature ? 'aspect-square' : 'h-auto max-h-[540px]'
                            }`}
                          />
                          {photos.length > 1 ? (
                            <span className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#051635]/85 text-white ax-index text-[10px]">
                              <Images className="w-3 h-3 text-[#DFFA05]" aria-hidden="true" />
                              <span>{photos.length} Photos</span>
                            </span>
                          ) : null}
                        </button>
                      ) : null}
                    </div>

                    {/* Right Content Column (full-width below on mobile / multi-card) */}
                    <div
                      className={
                        isSingleFeature
                          ? 'lg:col-span-7 flex flex-col justify-between'
                          : 'flex flex-col justify-between flex-1'
                      }
                    >
                      {/* Card Body */}
                      <div className={isSingleFeature ? 'p-7 sm:p-10 lg:p-12 space-y-5' : 'p-6 sm:p-8 space-y-4'}>
                        <div
                          className={`flex flex-wrap items-center justify-between gap-2.5 pb-3.5 border-b ${
                            isUpcoming ? 'border-white/10' : 'border-[#E6EBF3]'
                          }`}
                        >
                          <div className="flex flex-wrap items-center gap-2.5">
                            <span
                              className={`inline-flex items-center gap-2 ax-index text-[10px] sm:text-[11px] ${
                                isGreenActive
                                  ? isUpcoming
                                    ? 'text-[#86EFAC] font-bold'
                                    : 'text-[#15803D] font-bold'
                                  : isUpcoming
                                    ? 'text-white'
                                    : 'text-[#0037B1]'
                              }`}
                            >
                              {isGreenActive || isUpcoming ? (
                                <span className="relative inline-flex h-2.5 w-2.5 shrink-0 items-center justify-center" aria-hidden="true">
                                  <span
                                    className={`ax-event-ping absolute inset-0 rounded-full ${
                                      isGreenActive ? 'bg-[#22C55E]' : 'bg-[#EF4444]'
                                    }`}
                                  />
                                  <span
                                    className={`relative h-2 w-2 rounded-full ${
                                      isGreenActive ? 'bg-[#16A34A]' : 'bg-[#DC2626]'
                                    }`}
                                  />
                                </span>
                              ) : null}
                              {isLiveNow
                                ? 'LIVE NOW'
                                : isInProgress
                                  ? 'Happening Now'
                                  : isUpcoming
                                    ? 'Upcoming'
                                    : 'Past'}{' '}
                              · {EVENT_CATEGORY_LABELS[event.category]}
                            </span>
                            {isInProgress ? (
                              <span className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 ax-index text-[10px] whitespace-nowrap bg-[#16A34A]/25 text-[#BBF7D0] border border-[#22C55E]/50">
                                <Clock className="w-3 h-3 shrink-0" aria-hidden="true" />
                                <span>In Session</span>
                              </span>
                            ) : countdown ? (
                              <span
                                className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 ax-index text-[10px] whitespace-nowrap ${
                                  countdown.kind === 'hours' || countdown.kind === 'today'
                                    ? 'bg-[#DFFA05] text-[#051635] border border-[#C6DF00]'
                                    : 'bg-[#0062FD]/25 text-white border border-[#60A5FA]/40'
                                }`}
                              >
                                <Clock className="w-3 h-3 shrink-0" aria-hidden="true" />
                                <span>{countdown.label}</span>
                              </span>
                            ) : null}
                          </div>
                          {!isUpcoming && formattedDate ? (
                            <span className="inline-flex items-center gap-1.5 ax-index text-[10px] text-[#5A667E]">
                              <Calendar className="w-3 h-3" aria-hidden="true" />
                              <span>{formattedDate}</span>
                            </span>
                          ) : isUpcoming ? (
                            <span className="ax-index text-[10px] text-white/65">Limited Seats</span>
                          ) : null}
                        </div>

                        <h2
                          className={`font-poster uppercase leading-[1.02] ${
                            isSingleFeature ? 'text-3xl sm:text-5xl' : 'text-2xl sm:text-3xl'
                          } ${isUpcoming ? 'text-white' : 'text-[#051635]'}`}
                        >
                          {event.title}
                        </h2>

                        {event.facilitator ? (
                          <div>
                            <span
                              className={`inline-flex flex-wrap items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold ${
                                isUpcoming
                                  ? 'bg-[#DFFA05]/15 border border-[#DFFA05]/50 text-white'
                                  : 'bg-[#051635] text-white'
                              }`}
                            >
                              <Mic className="w-3.5 h-3.5 shrink-0 text-[#DFFA05]" aria-hidden="true" />
                              <span className="text-[#DFFA05] uppercase text-[10px] tracking-[0.06em]">
                                Facilitator:
                              </span>
                              <span>{event.facilitator}</span>
                            </span>
                          </div>
                        ) : null}

                        <p
                          className={`text-sm leading-relaxed ${
                            isUpcoming ? 'text-white/85' : 'text-[#3A465C]'
                          }`}
                        >
                          {event.summary}
                        </p>

                        {(isUpcoming && (formattedDate || event.location)) || (!isUpcoming && event.location) ? (
                          <div
                            className={`rounded-2xl px-4 py-3.5 space-y-2 border ${
                              isUpcoming
                                ? 'bg-white/[0.05] border-white/10'
                                : 'bg-[#F6F7FA] border-[#E6EBF3]'
                            }`}
                          >
                            {isUpcoming && formattedDate ? (
                              <p className="flex items-center gap-2 ax-index text-[10px] sm:text-[11px] text-white/95">
                                <Calendar className="w-3.5 h-3.5 shrink-0 text-[#DFFA05]" aria-hidden="true" />
                                <span>{formattedDate}</span>
                              </p>
                            ) : null}
                            {event.location ? (
                              <p
                                className={`flex items-start gap-2 text-xs leading-relaxed ${
                                  isUpcoming ? 'text-white/80' : 'text-[#3A465C]'
                                }`}
                              >
                                <MapPin
                                  className={`w-3.5 h-3.5 shrink-0 mt-0.5 ${
                                    isUpcoming ? 'text-[#DFFA05]' : 'text-[#0062FD]'
                                  }`}
                                  aria-hidden="true"
                                />
                                <span>{event.location}</span>
                              </p>
                            ) : null}
                          </div>
                        ) : null}

                        {/* Photo Strip for Event Albums (also shown when event has both a video and photos) */}
                        {(videoId && embedUrl ? photos.length > 0 : photos.length > 1) ? (
                          <div className="space-y-2 pt-2">
                            <p
                              className={`ax-index text-[10px] ${
                                isUpcoming ? 'text-white/65' : 'text-[#5A667E]'
                              }`}
                            >
                              Event Photos ({photos.length})
                            </p>
                            <div className="grid grid-cols-5 gap-2">
                              {photos.slice(0, 6).map((photoUrl, idx) => (
                                <button
                                  key={`${event.id}-thumb-${idx}`}
                                  type="button"
                                  onClick={() => setLightbox({ title: event.title, photos, index: idx })}
                                  className="aspect-square rounded-lg overflow-hidden border border-black/10 hover:opacity-85 transition-opacity"
                                  aria-label={`View photo ${idx + 1} of ${event.title}`}
                                >
                                  <img
                                    src={photoUrl}
                                    alt={`${event.title} photo ${idx + 1}`}
                                    loading="lazy"
                                    className="w-full h-full object-cover"
                                  />
                                </button>
                              ))}
                            </div>
                          </div>
                        ) : null}
                      </div>

                    {/* Actions Footer */}
                    <div
                      className={`${
                        isSingleFeature ? 'px-7 sm:px-10 lg:px-12 pb-8 lg:pb-10 pt-5' : 'px-6 sm:px-8 pb-6 sm:pb-7 pt-4'
                      } border-t flex flex-wrap items-center gap-3 ${
                        isUpcoming ? 'border-white/15' : 'border-[#ECEFF5]'
                      }`}
                    >
                      {isLiveNow ? (
                        <>
                          {liveTarget.type === 'external' ? (
                            <a
                              href={liveTarget.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="ax-cta-sheen inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#DC2626] text-white text-xs uppercase tracking-[0.08em] font-bold hover:bg-[#B91C1C] transition-colors"
                            >
                              <Radio className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>Join Live</span>
                            </a>
                          ) : liveTarget.type === 'youtube-embed' ? (
                            <button
                              type="button"
                              onClick={() => setPlayingVideoId(event.id)}
                              className="ax-cta-sheen inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#DC2626] text-white text-xs uppercase tracking-[0.08em] font-bold hover:bg-[#B91C1C] transition-colors"
                            >
                              <Radio className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>{isPlaying ? 'Playing Live' : 'Join Live'}</span>
                            </button>
                          ) : null}
                          <a
                            href={whatsappHref}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-full border text-xs uppercase tracking-[0.08em] font-semibold transition-colors ${
                              isUpcoming
                                ? 'border-white/35 text-white hover:bg-white hover:text-[#051635]'
                                : 'border-[#051635]/20 text-[#051635] hover:bg-[#051635] hover:text-white'
                            }`}
                          >
                            <MessageSquare className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>WhatsApp</span>
                          </a>
                        </>
                      ) : isUpcoming ? (
                        <>
                          {event.registrationUrl ? (
                            <a
                              href={event.registrationUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="ax-cta-sheen inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#DFFA05] text-[#051635] text-xs uppercase tracking-[0.08em] font-bold hover:bg-white transition-colors"
                            >
                              <span>Register Now</span>
                              <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                            </a>
                          ) : null}
                          <a
                            href={whatsappHref}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs uppercase tracking-[0.08em] font-bold transition-colors ${
                              event.registrationUrl
                                ? 'border border-white/35 text-white hover:bg-white hover:text-[#051635]'
                                : 'ax-cta-sheen bg-[#DFFA05] text-[#051635] hover:bg-white'
                            }`}
                          >
                            <MessageSquare className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Reserve on WhatsApp</span>
                          </a>
                        </>
                      ) : photos.length > 0 ? (
                        <button
                          type="button"
                          onClick={() => setLightbox({ title: event.title, photos, index: 0 })}
                          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-[#051635]/20 text-[#051635] text-xs uppercase tracking-[0.08em] font-semibold hover:bg-[#051635] hover:text-white transition-colors"
                        >
                          <Images className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>View {photos.length > 1 ? `All ${photos.length} Photos` : 'Photo'}</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => onNavigate('/contact/')}
                          className="ax-index text-[11px] text-[#0037B1] hover:text-[#051635]"
                        >
                          Request a Similar Session →
                        </button>
                      )}
                    </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          {/* Subtle Owner Shortcut */}
          <div className="pt-8 border-t border-[#DCE1EC] flex justify-end">
            <button
              type="button"
              onClick={() => onNavigate('/admin/?tab=events')}
              className="ax-index text-[10px] text-[#5A667E] hover:text-[#0037B1] transition-colors"
            >
              Owner · Manage Events &amp; Media →
            </button>
          </div>
        </section>
      </ErrorBoundary>

      {/* Photo Lightbox Modal */}
      {lightbox ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={lightbox.title}
          onClick={() => setLightbox(null)}
          className="fixed inset-0 z-[70] bg-[#051635]/95 backdrop-blur-sm p-4 sm:p-8 flex flex-col items-center justify-center gap-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-5xl flex items-center justify-between gap-4 text-white"
          >
            <div className="min-w-0">
              <p className="font-poster text-xl sm:text-2xl uppercase truncate">{lightbox.title}</p>
              <p className="ax-index text-[10px] text-[#DFFA05]">
                {String(lightbox.index + 1).padStart(2, '0')} / {String(lightbox.photos.length).padStart(2, '0')}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setLightbox(null)}
              aria-label="Close photo viewer"
              className="w-10 h-10 rounded-full bg-white/15 hover:bg-white hover:text-[#051635] flex items-center justify-center transition-colors shrink-0"
            >
              <X className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>

          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-5xl max-h-[75vh] flex items-center justify-center"
          >
            <img
              src={lightbox.photos[lightbox.index]}
              alt={`${lightbox.title} — photo ${lightbox.index + 1}`}
              className="max-w-full max-h-[75vh] rounded-2xl object-contain"
            />

            {lightbox.photos.length > 1 ? (
              <>
                <button
                  type="button"
                  onClick={() =>
                    setLightbox((prev) =>
                      prev ? { ...prev, index: (prev.index - 1 + prev.photos.length) % prev.photos.length } : null
                    )
                  }
                  aria-label="Previous photo"
                  className="absolute left-2 sm:left-4 w-11 h-11 rounded-full bg-[#051635]/85 text-white border border-white/25 flex items-center justify-center hover:bg-[#DFFA05] hover:text-[#051635] transition-colors"
                >
                  <ArrowLeft className="w-5 h-5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setLightbox((prev) =>
                      prev ? { ...prev, index: (prev.index + 1) % prev.photos.length } : null
                    )
                  }
                  aria-label="Next photo"
                  className="absolute right-2 sm:right-4 w-11 h-11 rounded-full bg-[#051635]/85 text-white border border-white/25 flex items-center justify-center hover:bg-[#DFFA05] hover:text-[#051635] transition-colors"
                >
                  <ArrowRight className="w-5 h-5" aria-hidden="true" />
                </button>
              </>
            ) : null}
          </div>
        </div>
      ) : null}
    </div>
  );
}
