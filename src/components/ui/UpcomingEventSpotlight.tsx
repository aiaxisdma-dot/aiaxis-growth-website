import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Calendar,
  Clock,
  MapPin,
  MessageSquare,
  Mic,
  Radio,
} from 'lucide-react';
import { buildWhatsAppUrl } from '../../lib/contact';
import {
  EVENT_CATEGORY_LABELS,
  formatEventDate,
  getEventCoverPhoto,
  getEventCountdown,
  getEventLiveTarget,
  getEventScheduleState,
  isEventCurrentlyLive,
  type EventItem,
} from '../../lib/events';

interface UpcomingEventSpotlightProps {
  events: EventItem[];
  onNavigate: (path: string) => void;
}

export function UpcomingEventSpotlight({ events, onNavigate }: UpcomingEventSpotlightProps) {
  const [rawIndex, setRawIndex] = useState(0);
  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    const timer = window.setInterval(() => setNowMs(Date.now()), 30_000);
    return () => window.clearInterval(timer);
  }, []);

  if (events.length === 0) return null;

  const total = events.length;
  const activeIdx = ((rawIndex % total) + total) % total;
  const event = events[activeIdx];
  const hasMultiple = total > 1;

  const formattedDate = formatEventDate(event.eventDate);
  const dateParts = event.eventDate.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  const monthShort = dateParts
    ? new Date(Date.UTC(Number(dateParts[1]), Number(dateParts[2]) - 1, Number(dateParts[3])))
        .toLocaleDateString('en-US', { month: 'short', timeZone: 'UTC' })
        .toUpperCase()
    : '';
  const dayNum = dateParts ? dateParts[3] : '';
  const yearNum = dateParts ? dateParts[1] : '';

  const now = new Date(nowMs);
  const coverPhoto = getEventCoverPhoto(event);
  const hasPoster = Boolean(coverPhoto);
  const isLiveNow = isEventCurrentlyLive(event);
  const scheduleState = getEventScheduleState(event.eventDate, event.location, now);
  const isInProgress = !isLiveNow && scheduleState === 'in-progress';
  const isGreenActive = isLiveNow || isInProgress;
  const liveTarget = getEventLiveTarget(event);
  const countdown = isGreenActive ? null : getEventCountdown(event.eventDate, event.location, now);
  const waHref = buildWhatsAppUrl(
    `Hello AiAxis, I would like to reserve a seat for "${event.title}"${formattedDate ? ` (${formattedDate})` : ''}.`
  );

  const goPrev = () => setRawIndex((i) => i - 1);
  const goNext = () => setRawIndex((i) => i + 1);

  return (
    <section
      className="ax-container pt-3 pb-4 md:pt-5 md:pb-6"
      aria-label="Upcoming events spotlight"
    >
      <div className="relative rounded-[26px] overflow-hidden bg-white text-[#051635] border-2 border-[#0062FD] shadow-[0_22px_56px_rgba(0,98,253,0.14)] transition-transform duration-300 hover:-translate-y-0.5">
        {/* Solid bright blue top brand accent line */}
        <div className="h-[5px] w-full bg-[#0062FD]" aria-hidden="true" />

        <div
          key={event.id}
          className="ax-step-swap p-5 sm:p-6 md:p-7 flex flex-col md:flex-row items-center md:items-start gap-5 sm:gap-7"
        >
          {/* Large uncropped Poster Thumbnail */}
          {hasPoster ? (
            <button
              type="button"
              onClick={() => onNavigate('/events/')}
              aria-label={`Open ${event.title}`}
              className="w-full max-w-[260px] md:max-w-none md:w-[216px] lg:w-[232px] aspect-square shrink-0 self-center rounded-2xl overflow-hidden bg-[#F6F7FA] border border-[#DFE5F0] shadow-[0_10px_28px_rgba(5,22,53,0.08)] hover:scale-[1.02] transition-transform"
            >
              <img
                src={coverPhoto}
                alt={event.title}
                className="w-full h-full object-contain"
              />
            </button>
          ) : null}

          {/* Editorial Content Column */}
          <div className="flex-1 min-w-0 w-full md:min-h-[216px] lg:min-h-[232px] flex flex-col justify-between gap-5">
            {/* Header rail: kicker + multi-event slider controls */}
            <div className="flex flex-wrap items-center justify-between gap-3 pb-3.5 border-b border-[#E6EBF3]">
              <div className="flex flex-wrap items-center gap-2.5">
                <span
                  className={`inline-flex items-center gap-2 ax-index text-[10px] sm:text-[11px] ${
                    isGreenActive ? 'text-[#15803D] font-bold' : 'text-[#0037B1]'
                  }`}
                >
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
                  {isLiveNow ? 'LIVE NOW' : isInProgress ? 'Happening Now' : 'Upcoming'} · {EVENT_CATEGORY_LABELS[event.category]}
                </span>
                {isInProgress ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 ax-index text-[10px] bg-[#DCFCE7] text-[#166534] border border-[#86EFAC]">
                    <Clock className="w-3 h-3 shrink-0" aria-hidden="true" />
                    <span>In Session</span>
                  </span>
                ) : countdown ? (
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 ax-index text-[10px] ${
                      countdown.kind === 'hours' || countdown.kind === 'today'
                        ? 'bg-[#DFFA05] text-[#051635] border border-[#C6DF00]'
                        : 'bg-[#EEF4FF] text-[#0037B1] border border-[#C9DBFF]'
                    }`}
                  >
                    <Clock className="w-3 h-3 shrink-0" aria-hidden="true" />
                    <span>{countdown.label}</span>
                  </span>
                ) : null}
                {hasMultiple ? (
                  <span className="ax-index text-[10px] text-[#5B6880]">
                    / {String(activeIdx + 1).padStart(2, '0')} of {String(total).padStart(2, '0')}
                  </span>
                ) : null}
              </div>

              {hasMultiple ? (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={goPrev}
                    aria-label="Previous upcoming event"
                    className="w-9 h-9 rounded-full border border-[#CBD4E4] text-[#051635] hover:bg-[#051635] hover:text-white hover:border-[#051635] flex items-center justify-center transition-colors"
                  >
                    <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={goNext}
                    aria-label="Next upcoming event"
                    className="w-9 h-9 rounded-full border border-[#CBD4E4] text-[#051635] hover:bg-[#051635] hover:text-white hover:border-[#051635] flex items-center justify-center transition-colors"
                  >
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              ) : (
                <span className="ax-index text-[10px] text-[#5B6880]">Limited Seats</span>
              )}
            </div>

            {/* Body: Lime Date Ticket + Title & Details */}
            <div className="flex flex-col sm:flex-row sm:items-start gap-4 sm:gap-5">
              {monthShort && dayNum ? (
                <div className="inline-flex sm:flex-col items-baseline sm:items-center justify-center gap-2 sm:gap-0.5 rounded-2xl bg-[#DFFA05] text-[#051635] px-4 py-2.5 sm:px-3.5 sm:py-3 shrink-0 border border-[#C6DF00] self-start">
                  <span className="font-poster text-3xl sm:text-4xl leading-none tabular-nums">
                    {dayNum}
                  </span>
                  <span className="font-poster text-sm sm:text-base uppercase leading-none">
                    {monthShort}
                  </span>
                  <span className="ax-index text-[9px] text-[#051635]/75 leading-none sm:mt-0.5">
                    {yearNum}
                  </span>
                </div>
              ) : (
                <div className="inline-flex items-center gap-1.5 rounded-xl bg-[#DFFA05] text-[#051635] px-3 py-2 ax-index text-[10px] shrink-0 self-start">
                  <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Soon</span>
                </div>
              )}

              <div className="space-y-2 min-w-0">
                <h2 className="font-poster text-2xl sm:text-3xl lg:text-[38px] uppercase leading-[1.0] text-[#051635]">
                  {event.title}
                </h2>
                {event.location ? (
                  <p className="flex items-start gap-1.5 text-xs sm:text-[13px] font-medium text-[#2F3B52]">
                    <MapPin
                      className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[#0062FD]"
                      aria-hidden="true"
                    />
                    <span>{event.location}</span>
                  </p>
                ) : null}
                {event.facilitator ? (
                  <div className="pt-0.5">
                    <span className="inline-flex flex-wrap items-center gap-1.5 rounded-full bg-[#051635] text-white px-3.5 py-1.5 text-xs font-semibold">
                      <Mic className="w-3.5 h-3.5 shrink-0 text-[#DFFA05]" aria-hidden="true" />
                      <span className="text-[#DFFA05] uppercase text-[10px] tracking-[0.06em]">Facilitator:</span>
                      <span>{event.facilitator}</span>
                    </span>
                  </div>
                ) : null}
                {event.summary ? (
                  <p className="text-sm text-[#4D5A73] leading-relaxed line-clamp-2 max-w-[60ch]">
                    {event.summary}
                  </p>
                ) : null}
              </div>
            </div>

            {/* Footer actions + dots */}
            <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
              <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
                {isLiveNow && liveTarget.type === 'external' ? (
                  <a
                    href={liveTarget.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="ax-cta-sheen inline-flex items-center gap-2 px-5 py-3 rounded-full bg-[#DC2626] text-white text-xs uppercase tracking-[0.08em] font-bold hover:bg-[#B91C1C] transition-colors whitespace-nowrap"
                  >
                    <Radio className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Join Live</span>
                  </a>
                ) : isLiveNow && liveTarget.type === 'youtube-embed' ? (
                  <button
                    type="button"
                    onClick={() => onNavigate('/events/')}
                    className="ax-cta-sheen inline-flex items-center gap-2 px-5 py-3 rounded-full bg-[#DC2626] text-white text-xs uppercase tracking-[0.08em] font-bold hover:bg-[#B91C1C] transition-colors whitespace-nowrap"
                  >
                    <Radio className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Join Live</span>
                  </button>
                ) : (
                  <a
                    href={waHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="ax-cta-sheen inline-flex items-center gap-2 px-5 py-3 rounded-full bg-[#051635] text-white text-xs uppercase tracking-[0.08em] font-bold hover:bg-[#0037B1] transition-colors whitespace-nowrap"
                  >
                    <MessageSquare className="w-3.5 h-3.5 text-[#DFFA05]" aria-hidden="true" />
                    <span>Reserve Seat</span>
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => onNavigate('/events/')}
                  className="inline-flex items-center gap-1.5 px-5 py-3 rounded-full border border-[#C6CFE0] text-[#051635] text-xs uppercase tracking-[0.08em] font-semibold hover:bg-[#F6F7FA] hover:border-[#051635] transition-colors whitespace-nowrap"
                >
                  <span>View Details</span>
                  <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>

              {hasMultiple ? (
                <div className="flex items-center gap-2" role="tablist" aria-label="Upcoming event slides">
                  {events.map((item, idx) => (
                    <button
                      key={item.id}
                      type="button"
                      role="tab"
                      aria-selected={idx === activeIdx}
                      aria-label={`Show event ${idx + 1}: ${item.title}`}
                      onClick={() => setRawIndex(idx)}
                      className={`h-2 rounded-full transition-all ${
                        idx === activeIdx
                          ? 'w-7 bg-[#0062FD]'
                          : 'w-2 bg-[#CBD4E4] hover:bg-[#051635]'
                      }`}
                    />
                  ))}
                </div>
              ) : null}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
