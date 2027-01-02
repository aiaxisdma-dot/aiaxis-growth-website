import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { ArrowUpRight, Calendar, Clock, MapPin, MessageSquare, Mic, Radio, X } from 'lucide-react';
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

interface UpcomingEventPopupProps {
  event: EventItem | null;
  onNavigate: (path: string) => void;
}

const STORAGE_PREFIX = 'aiaxis_event_popup_seen_';

function hasSeenPopup(eventId: string): boolean {
  try {
    return window.sessionStorage.getItem(`${STORAGE_PREFIX}${eventId}`) === '1';
  } catch {
    return false;
  }
}

function markPopupSeen(eventId: string): void {
  try {
    window.sessionStorage.setItem(`${STORAGE_PREFIX}${eventId}`, '1');
  } catch {
    // Ignore storage restrictions in private browsers
  }
}

export function UpcomingEventPopup({ event, onNavigate }: UpcomingEventPopupProps) {
  const [open, setOpen] = useState(false);
  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    if (!open) return;
    const timer = window.setInterval(() => setNowMs(Date.now()), 30_000);
    return () => window.clearInterval(timer);
  }, [open]);

  useEffect(() => {
    if (!event) {
      setOpen(false);
      return;
    }
    if (hasSeenPopup(event.id)) {
      return;
    }

    const timer = window.setTimeout(() => {
      markPopupSeen(event.id);
      setOpen(true);
    }, 1500);

    return () => window.clearTimeout(timer);
  }, [event?.id]);

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  if (!event || !open) return null;

  const now = new Date(nowMs);
  const formattedDate = formatEventDate(event.eventDate);
  const coverPhoto = getEventCoverPhoto(event);
  const hasPhoto = Boolean(coverPhoto);
  const isLiveNow = isEventCurrentlyLive(event);
  const scheduleState = getEventScheduleState(event.eventDate, event.location, now);
  const isInProgress = !isLiveNow && scheduleState === 'in-progress';
  const isGreenActive = isLiveNow || isInProgress;
  const liveTarget = getEventLiveTarget(event);
  const countdown = isGreenActive ? null : getEventCountdown(event.eventDate, event.location, now);
  const whatsappHref = buildWhatsAppUrl(
    `Hello AiAxis, I would like to reserve a seat for "${event.title}"${formattedDate ? ` (${formattedDate})` : ''}.`
  );

  const handleViewDetails = () => {
    setOpen(false);
    onNavigate('/events/');
  };

  const actionButtons = (
    <>
      {isLiveNow && liveTarget.type === 'external' ? (
        <a
          href={liveTarget.url}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => setOpen(false)}
          className="ax-cta-sheen flex-1 md:flex-none inline-flex items-center justify-center gap-2 px-4 sm:px-5 py-2.5 sm:py-3 rounded-full bg-[#DC2626] text-white text-xs uppercase tracking-[0.08em] font-bold hover:bg-[#B91C1C] transition-colors whitespace-nowrap"
        >
          <Radio className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>Join Live</span>
        </a>
      ) : isLiveNow && liveTarget.type === 'youtube-embed' ? (
        <button
          type="button"
          onClick={handleViewDetails}
          className="ax-cta-sheen flex-1 md:flex-none inline-flex items-center justify-center gap-2 px-4 sm:px-5 py-2.5 sm:py-3 rounded-full bg-[#DC2626] text-white text-xs uppercase tracking-[0.08em] font-bold hover:bg-[#B91C1C] transition-colors whitespace-nowrap"
        >
          <Radio className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>Join Live</span>
        </button>
      ) : (
        <a
          href={whatsappHref}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => setOpen(false)}
          className="ax-cta-sheen flex-1 md:flex-none inline-flex items-center justify-center gap-2 px-4 sm:px-5 py-2.5 sm:py-3 rounded-full bg-[#DFFA05] text-[#051635] text-xs uppercase tracking-[0.08em] font-bold hover:bg-white transition-colors whitespace-nowrap"
        >
          <MessageSquare className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>Reserve Seat</span>
        </a>
      )}

      <button
        type="button"
        onClick={handleViewDetails}
        className="flex-1 md:flex-none inline-flex items-center justify-center gap-1.5 px-4 sm:px-5 py-2.5 sm:py-3 rounded-full border border-white/30 text-white text-xs uppercase tracking-[0.08em] font-semibold hover:bg-white hover:text-[#051635] transition-colors whitespace-nowrap"
      >
        <span>View Details</span>
        <ArrowUpRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      </button>
    </>
  );

  const statusBadge = (
    <span
      className={`inline-flex items-center gap-2 ax-index text-[10px] ${
        isGreenActive ? 'text-[#86EFAC] font-bold' : 'text-white'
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
  );

  const countdownBadge = isInProgress ? (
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
  ) : null;

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="upcoming-event-popup-title"
      onClick={() => setOpen(false)}
      className="fixed inset-0 z-[80] bg-[#051635]/80 backdrop-blur-sm p-3 sm:p-6 flex items-center justify-center"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`relative w-full ${
          hasPhoto ? 'max-w-4xl' : 'max-w-xl'
        } flex flex-col rounded-[24px] overflow-hidden bg-[#051635] text-white border-2 border-[#0062FD] shadow-[0_32px_90px_rgba(0,98,253,0.28)] ax-step-swap max-h-[88dvh] md:max-h-[92vh]`}
      >
        {/* Solid bright blue top brand accent line matching homepage spotlight */}
        <div className="shrink-0 h-[5px] w-full bg-[#0062FD]" aria-hidden="true" />

        {/* Desktop corner Close Button */}
        <button
          type="button"
          onClick={() => setOpen(false)}
          aria-label="Close event announcement"
          className="hidden md:flex absolute top-4 right-4 z-10 w-9 h-9 rounded-full bg-[#051635]/90 text-white border border-white/25 hover:bg-[#DFFA05] hover:text-[#051635] hover:border-[#DFFA05] items-center justify-center transition-colors shadow-lg"
        >
          <X className="w-4 h-4" aria-hidden="true" />
        </button>

        {/* Pinned Mobile Top Bar (always visible, clears poster & close button) */}
        <div className="flex md:hidden shrink-0 items-center justify-between gap-2 px-4 py-2.5 bg-[#07142C] border-b border-white/10">
          <div className="flex flex-wrap items-center gap-2 min-w-0">
            {statusBadge}
          </div>
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Close event announcement"
            className="w-8 h-8 rounded-full bg-white/10 text-white border border-white/20 hover:bg-[#DFFA05] hover:text-[#051635] flex items-center justify-center transition-colors shrink-0"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {/* Scrollable Middle Area on Mobile, Side-by-Side 12-Col Grid on Desktop */}
        <div
          className={`flex-1 min-h-0 overflow-y-auto overscroll-contain ${
            hasPhoto ? 'md:grid md:grid-cols-12 md:overflow-hidden' : ''
          }`}
        >
          {hasPhoto ? (
            <div className="md:col-span-6 bg-[#07142C] flex items-center justify-center overflow-hidden px-4 pt-3 pb-3 md:p-0">
              <img
                src={coverPhoto}
                alt={event.title}
                className="w-auto md:w-full h-auto max-h-[210px] sm:max-h-[250px] md:max-h-[460px] aspect-square object-contain rounded-xl md:rounded-none"
              />
            </div>
          ) : null}

          <div
            className={`${
              hasPhoto ? 'md:col-span-6' : ''
            } p-4 sm:p-6 md:p-7 flex flex-col justify-between gap-4 md:gap-5 md:overflow-y-auto`}
          >
            <div className="space-y-3 md:space-y-4">
              <div className="flex flex-wrap items-center gap-2.5 md:pr-11">
                <div className="hidden md:inline-flex">{statusBadge}</div>
                {countdownBadge}
              </div>

              <h2
                id="upcoming-event-popup-title"
                className="font-poster text-[26px] sm:text-3xl md:text-[38px] uppercase leading-[1.0] text-white"
              >
                {event.title}
              </h2>

              {event.facilitator ? (
                <div>
                  <span className="inline-flex flex-wrap items-center gap-1.5 rounded-full bg-[#DFFA05]/15 border border-[#DFFA05]/50 px-3 py-1 md:px-3.5 md:py-1.5 text-[11px] md:text-xs font-semibold text-white">
                    <Mic className="w-3.5 h-3.5 shrink-0 text-[#DFFA05]" aria-hidden="true" />
                    <span className="text-[#DFFA05] uppercase text-[10px] tracking-[0.06em]">Facilitator:</span>
                    <span>{event.facilitator}</span>
                  </span>
                </div>
              ) : null}

              <p className="text-[13px] md:text-sm text-white/85 leading-relaxed">
                {event.summary}
              </p>

              {formattedDate || event.location ? (
                <div className="rounded-2xl bg-white/[0.05] border border-white/10 px-3.5 py-2.5 md:px-4 md:py-3 space-y-1.5 md:space-y-2">
                  {formattedDate ? (
                    <p className="flex items-center gap-2 ax-index text-[10px] text-white/90">
                      <Calendar className="w-3.5 h-3.5 shrink-0 text-[#DFFA05]" aria-hidden="true" />
                      <span>{formattedDate}</span>
                    </p>
                  ) : null}
                  {event.location ? (
                    <p className="flex items-start gap-2 text-xs text-white/80 leading-relaxed">
                      <MapPin className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[#DFFA05]" aria-hidden="true" />
                      <span>{event.location}</span>
                    </p>
                  ) : null}
                </div>
              ) : null}
            </div>

            {/* Desktop inline actions */}
            <div className="hidden md:flex flex-wrap items-center gap-3 pt-4 border-t border-white/15">
              {actionButtons}
            </div>
          </div>
        </div>

        {/* Pinned Mobile Action Footer (ALWAYS visible without scrolling) */}
        <div className="flex md:hidden shrink-0 items-center gap-2.5 px-4 py-3 border-t border-white/15 bg-[#07142C]">
          {actionButtons}
        </div>
      </div>
    </div>,
    document.body
  );
}
