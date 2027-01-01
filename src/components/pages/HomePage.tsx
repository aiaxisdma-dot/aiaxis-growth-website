import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Calendar,
  CheckCircle2,
  MapPin,
  MessageSquare,
  MessageSquarePlus,
  Send,
  X,
} from 'lucide-react';
import {
  BRAND_MEDIA,
  CLIENT_REVIEWS,
  CORE_SERVICES,
  HOME_FAQS,
  PORTFOLIO_ITEMS,
  SITE_INFO,
  STATIC_EVENTS,
  type ClientReviewSlot,
} from '../../data/siteContent';
import { buildWhatsAppUrl } from '../../lib/contact';
import {
  EVENT_CATEGORY_LABELS,
  formatEventDate,
  getActiveUpcomingSpotlight,
  isSafeMediaUrl,
  type EventItem,
} from '../../lib/events';
import {
  publishReview,
  subscribeToPublicEvents,
  subscribeToReviews,
  testConnection,
  type PublishedReviewRecord,
} from '../../lib/firebase';
import { buildServicePath } from '../../lib/routing';
import { ErrorBoundary } from '../ui/ErrorBoundary';
import {
  EditorialAction,
  FaqAccordionItem,
  SafeImage,
  SectionKicker,
} from '../ui/Primitives';
import { FounderPortraitFrame, HeroGrowthOrbit, RuledGrowthStack } from '../ui/ServiceVisuals';
import { UpcomingEventPopup } from '../ui/UpcomingEventPopup';

interface HomePageProps {
  onNavigate: (path: string) => void;
}

const MARQUEE_ITEMS = [
  'Web Design',
  'AI Automation',
  'SEO & AI Search',
  'Social Marketing',
  'Creative Production',
  'Lead Generation',
];

export function HomePage({ onNavigate }: HomePageProps) {
  const [activeServiceIdx, setActiveServiceIdx] = useState<number>(1);
  const [featuredOffset, setFeaturedOffset] = useState<number>(0);
  const [openFaq, setOpenFaq] = useState<number>(0);
  const [showReviewForm, setShowReviewForm] = useState<boolean>(false);
  const [reviewName, setReviewName] = useState<string>('');
  const [reviewService, setReviewService] = useState<string>('');
  const [reviewText, setReviewText] = useState<string>('');
  const [liveReviews, setLiveReviews] = useState<PublishedReviewRecord[]>([]);
  const [reviewSubmitting, setReviewSubmitting] = useState<boolean>(false);
  const [reviewError, setReviewError] = useState<string>('');
  const [reviewSuccess, setReviewSuccess] = useState<boolean>(false);
  const [activeReviewSlide, setActiveReviewSlide] = useState<number>(0);
  const [publicEvents, setPublicEvents] = useState<EventItem[]>([]);
  const reviewsTrackRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    void testConnection();
    const unsubscribe = subscribeToReviews(
      (items) => {
        setLiveReviews(items);
        setActiveReviewSlide(0);
        requestAnimationFrame(() => {
          reviewsTrackRef.current?.scrollTo({ left: 0, behavior: 'auto' });
        });
      },
      () => {
        setReviewError('Live reviews could not load right now.');
      }
    );
    const unsubEvents = subscribeToPublicEvents(
      (items) => setPublicEvents(items),
      () => setPublicEvents([])
    );
    return () => {
      unsubscribe();
      unsubEvents();
    };
  }, []);

  const upcomingSpotlight = getActiveUpcomingSpotlight([...publicEvents, ...STATIC_EVENTS]);

  const displayedReviews: ClientReviewSlot[] = (() => {
    const tones: Array<'light' | 'navy' | 'royal'> = ['light', 'navy', 'royal'];
    const liveCards: ClientReviewSlot[] = liveReviews.map((item) => ({
      id: item.id,
      tag: 'Client Review',
      service: item.service || 'AiAxis Client',
      quote: item.quote,
      roleLabel: item.name,
      tone: 'light',
      isUserSubmitted: true,
    }));

    const combined = [...liveCards, ...CLIENT_REVIEWS];
    return combined.map((card, idx) => ({
      ...card,
      tone: tones[idx % tones.length],
    }));
  })();

  const scrollReviewsToIndex = (nextIdx: number) => {
    const total = displayedReviews.length;
    if (total === 0) return;
    const wrapped = ((nextIdx % total) + total) % total;
    setActiveReviewSlide(wrapped);

    const track = reviewsTrackRef.current;
    if (!track) return;
    const targetCard = track.children.item(wrapped) as HTMLElement | null;
    if (targetCard) {
      track.scrollTo({ left: targetCard.offsetLeft, behavior: 'smooth' });
    }
  };

  const handleReviewsScroll = () => {
    const track = reviewsTrackRef.current;
    if (!track || track.children.length === 0) return;
    const scrollLeft = track.scrollLeft;
    let closestIdx = 0;
    let closestDist = Number.POSITIVE_INFINITY;
    for (let i = 0; i < track.children.length; i += 1) {
      const child = track.children.item(i) as HTMLElement | null;
      if (!child) continue;
      const dist = Math.abs(child.offsetLeft - scrollLeft);
      if (dist < closestDist) {
        closestDist = dist;
        closestIdx = i;
      }
    }
    setActiveReviewSlide(closestIdx);
  };

  const handlePublishReview = async (e: React.FormEvent) => {
    e.preventDefault();
    setReviewError('');
    setReviewSuccess(false);

    const trimmedName = reviewName.trim();
    const trimmedQuote = reviewText.trim();
    if (trimmedName.length < 2) {
      setReviewError('Please enter your name (at least 2 characters).');
      return;
    }
    if (trimmedQuote.length < 10) {
      setReviewError('Please write a short review (at least 10 characters).');
      return;
    }
    if (trimmedQuote.length > 500) {
      setReviewError('Please keep your review under 500 characters.');
      return;
    }

    setReviewSubmitting(true);
    try {
      await publishReview({
        name: trimmedName,
        service: reviewService || undefined,
        quote: trimmedQuote,
      });
      setReviewName('');
      setReviewService('');
      setReviewText('');
      setReviewSuccess(true);
      setActiveReviewSlide(0);
      reviewsTrackRef.current?.scrollTo({ left: 0, behavior: 'smooth' });
    } catch (err) {
      setReviewError(
        err instanceof Error && !err.message.startsWith('{')
          ? err.message
          : 'Could not publish your review right now. Please try again.'
      );
    } finally {
      setReviewSubmitting(false);
    }
  };

  const activeService = CORE_SERVICES[activeServiceIdx] ?? CORE_SERVICES[0];
  const visibleWork = [
    PORTFOLIO_ITEMS[featuredOffset % PORTFOLIO_ITEMS.length],
    PORTFOLIO_ITEMS[(featuredOffset + 1) % PORTFOLIO_ITEMS.length],
  ];

  const scrollToServices = () => {
    const el = document.getElementById('services-index');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const scrollToReviews = () => {
    const el = document.getElementById('reviews');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="ax-reveal overflow-x-clip">
      {/* 1. HERO — OFFCUT × KBS × LUSION */}
      <section className="relative bg-[#F6F7FA] ax-swiss-lines pt-5 md:pt-7 pb-5">
        <div className="ax-container">
          {/* Top Micro Rail */}
          <div className="flex items-center justify-between gap-4 pb-4 md:pb-5 text-[10px] sm:text-[11px] ax-index text-[#4D5A73]">
            <span>AiAxis · Digital Growth Agency</span>
            <span className="hidden sm:inline">aiaxisdma.com</span>
          </div>

          {/* Monumental Mixed-Font Poster Headline (Anton + Instrument Serif italic) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-end pb-6 md:pb-7">
            <div className="lg:col-span-7">
              <h1 className="ax-poster-hero text-[#051635]">
                <span className="block">We Build</span>
                <span className="block">
                  The{' '}
                  <span className="ax-serif-accent text-[#0037B1] tracking-[-0.02em] text-[1.05em] leading-none inline-block pr-1">
                    digital
                  </span>
                </span>
                <span className="block mt-1">
                  Growth<span className="text-[#0062FD]">.</span>
                </span>
              </h1>
            </div>

            <div className="lg:col-span-5 flex flex-col justify-between gap-5 lg:pb-2">
              <HeroGrowthOrbit onExplore={scrollToServices} />

              <div className="space-y-4">
                <p className="text-[15px] md:text-[16px] leading-relaxed text-[#2F3B52] max-w-[40ch]">
                  Websites, marketing, SEO &amp; AI automation — one sharp system for small businesses.
                </p>
                <div className="flex flex-wrap items-center gap-4">
                  <button
                    type="button"
                    onClick={() => onNavigate('/contact/')}
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#051635] text-white text-xs uppercase tracking-[0.08em] font-semibold hover:bg-[#0037B1] transition-colors whitespace-nowrap shrink-0"
                  >
                    <span>Start a project</span>
                    <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={scrollToServices}
                    className="ax-link-underline ax-index text-[11px] text-[#051635] hover:text-[#0037B1]"
                  >
                    <span>Services (06)</span>
                  </button>
                  <button
                    type="button"
                    onClick={scrollToReviews}
                    className="ax-link-underline ax-index text-[11px] text-[#0037B1] hover:text-[#051635]"
                  >
                    <span>Reviews</span>
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Lusion Full-Width Dark Obsidian Stage with Realistic Agency Photograph */}
          <div className="group relative rounded-[24px] md:rounded-[30px] overflow-hidden bg-[#071022] p-3 sm:p-4 shadow-[0_30px_80px_rgba(5,22,53,0.22)]">
            <SafeImage
              src={BRAND_MEDIA.heroPhoto}
              alt="B Maalik, founder of AiAxis, presenting website wireframes on a laptop with a design strategist in a sunlit agency office"
              aspectClass="aspect-[16/10] md:aspect-[16/8.6]"
              roundedClass="rounded-[18px] md:rounded-[22px]"
              imgClassName="object-[50%_24%]"
              fallbackTitle="AiAxis"
              eager
            />
            <div className="pointer-events-none absolute top-7 left-7 hidden sm:flex items-center gap-2 ax-index text-[10px] text-white bg-[#051635]/80 backdrop-blur-sm px-3 py-1.5 rounded-full">
              <span className="w-1.5 h-1.5 rounded-full bg-[#DFFA05]" />
              <span>Digital Growth Studio</span>
            </div>
            <div className="pointer-events-none absolute bottom-7 right-7 hidden sm:flex items-center gap-2 ax-index text-[10px] text-[#051635] bg-[#DFFA05] px-3.5 py-1.5 rounded-full font-medium">
              <span>Build · Rank · Automate</span>
            </div>
          </div>

          {/* Lusion Swiss + Registration Rail */}
          <div className="pt-4 pb-2 flex items-center justify-between text-[#051635]/55 ax-index text-[11px]">
            <span>+</span>
            <span className="hidden sm:inline">+</span>
            <button
              type="button"
              onClick={scrollToServices}
              className="text-[#051635] hover:text-[#0037B1] transition-colors tracking-[0.12em] text-[10px]"
            >
              Scroll to explore
            </button>
            <span className="hidden sm:inline">+</span>
            <span>+</span>
          </div>
        </div>
      </section>

      {/* Redesigned Upcoming Event Editorial Spotlight (auto-hides when no active upcoming event exists) */}
      {upcomingSpotlight ? (() => {
        const formattedDate = formatEventDate(upcomingSpotlight.eventDate);
        const dateParts = upcomingSpotlight.eventDate.match(/^(\d{4})-(\d{2})-(\d{2})$/);
        const monthShort = dateParts
          ? new Date(Date.UTC(Number(dateParts[1]), Number(dateParts[2]) - 1, Number(dateParts[3])))
              .toLocaleDateString('en-US', { month: 'short', timeZone: 'UTC' })
              .toUpperCase()
          : '';
        const dayNum = dateParts ? dateParts[3] : '';
        const yearNum = dateParts ? dateParts[1] : '';
        const hasPoster = Boolean(
          upcomingSpotlight.imageUrl && isSafeMediaUrl(upcomingSpotlight.imageUrl)
        );
        const spotlightWaHref = buildWhatsAppUrl(
          `Hello AiAxis, I would like to reserve a seat for "${upcomingSpotlight.title}"${formattedDate ? ` (${formattedDate})` : ''}.`
        );

        return (
          <section className="ax-container pt-2 pb-4 md:pt-4 md:pb-6">
            <div className="rounded-[24px] overflow-hidden bg-[#051635] text-white border border-[#0062FD]/35 shadow-[0_20px_50px_rgba(5,22,53,0.18)] grid grid-cols-1 lg:grid-cols-12 items-stretch">
              {/* Left visual poster thumbnail + Bold Date Block */}
              <div className="lg:col-span-4 bg-gradient-to-br from-[#0037B1] to-[#051635] p-4 sm:p-5 flex items-center gap-4 sm:gap-5 border-b lg:border-b-0 lg:border-r border-white/12">
                {hasPoster ? (
                  <button
                    type="button"
                    onClick={() => onNavigate('/events/')}
                    className="w-28 h-28 sm:w-36 sm:h-36 rounded-2xl overflow-hidden bg-[#07142C] border border-white/25 shrink-0 hover:scale-[1.03] transition-transform shadow-md"
                    aria-label={`Open ${upcomingSpotlight.title}`}
                  >
                    <img
                      src={upcomingSpotlight.imageUrl}
                      alt={upcomingSpotlight.title}
                      className="w-full h-full object-contain"
                    />
                  </button>
                ) : null}

                {monthShort && dayNum ? (
                  <div className="min-w-0">
                    <span className="inline-flex items-center gap-1.5 ax-index text-[10px] text-[#DFFA05]">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#DFFA05]" aria-hidden="true" />
                      {EVENT_CATEGORY_LABELS[upcomingSpotlight.category]}
                    </span>
                    <div className="flex items-baseline gap-2 mt-1">
                      <span className="font-poster text-4xl sm:text-5xl leading-none text-white tabular-nums">
                        {dayNum}
                      </span>
                      <div className="leading-tight">
                        <span className="block font-poster text-lg uppercase text-[#DFFA05] leading-none">
                          {monthShort}
                        </span>
                        <span className="block ax-index text-[10px] text-white/70 mt-0.5">
                          {yearNum}
                        </span>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center gap-2 text-[#DFFA05] ax-index text-[10px]">
                    <Calendar className="w-4 h-4" aria-hidden="true" />
                    <span>Upcoming {EVENT_CATEGORY_LABELS[upcomingSpotlight.category]}</span>
                  </div>
                )}
              </div>

              {/* Center + Right Details & Actions */}
              <div className="lg:col-span-8 p-5 sm:p-6 lg:px-8 flex flex-col md:flex-row md:items-center justify-between gap-5">
                <div className="space-y-1.5 min-w-0">
                  <span className="ax-index text-[10px] text-[#DFFA05] tracking-[0.12em]">
                    Upcoming Event · Limited Seats
                  </span>
                  <h2 className="font-poster text-2xl sm:text-3xl uppercase leading-[1.03] text-white">
                    {upcomingSpotlight.title}
                  </h2>
                  {upcomingSpotlight.location ? (
                    <p className="inline-flex items-center gap-1.5 text-xs text-white/75">
                      <MapPin className="w-3.5 h-3.5 shrink-0 text-[#DFFA05]" aria-hidden="true" />
                      <span>{upcomingSpotlight.location}</span>
                    </p>
                  ) : null}
                </div>

                <div className="flex flex-wrap sm:flex-nowrap items-center gap-2.5 shrink-0">
                  <a
                    href={spotlightWaHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-[#DFFA05] text-[#051635] text-xs uppercase tracking-[0.08em] font-bold hover:bg-white transition-colors whitespace-nowrap"
                  >
                    <MessageSquare className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Reserve Seat</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => onNavigate('/events/')}
                    className="inline-flex items-center gap-1.5 px-5 py-3 rounded-full border border-white/30 text-white text-xs uppercase tracking-[0.08em] font-semibold hover:bg-white hover:text-[#051635] transition-colors whitespace-nowrap"
                  >
                    <span>Details</span>
                    <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>
          </section>
        );
      })() : null}

      {/* Smart Once-Per-Session Upcoming Event Popup */}
      <UpcomingEventPopup event={upcomingSpotlight} onNavigate={onNavigate} />

      {/* 2. TILTED BRIGHT BLUE MARQUEE RIBBON (#0062FD brand accent above acid lime stack) */}
      <div className="relative z-10 py-6 md:py-9 overflow-hidden">
        <div
          className="ax-marquee-wrap bg-[#0062FD] text-white py-3.5 md:py-4 -rotate-[1.6deg] scale-[1.04] shadow-[0_14px_34px_rgba(0,98,253,0.22)]"
          aria-label="Core capabilities marquee"
        >
          <div className="ax-marquee-track flex items-center gap-8 md:gap-12 font-poster text-2xl sm:text-3xl md:text-4xl tracking-[0.02em] uppercase">
            {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS, ...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map(
              (item, idx) => (
                <span key={`${item}-${idx}`} className="inline-flex items-center gap-8 md:gap-12 whitespace-nowrap">
                  <span>{item}</span>
                  <span className="text-[#DFFA05] text-xl" aria-hidden="true">
                    ✦
                  </span>
                </span>
              )
            )}
          </div>
        </div>
      </div>

      {/* 3. DOTS AND LINES — Acid Lime Ruled 5-Step Stack (Moved Up Right Below Hero) */}
      <RuledGrowthStack onNavigate={onNavigate} />

      {/* 4. KREATE × KINETIC 50/50 POSTER SPLIT */}
      <section className="py-6 md:py-10">
        <div className="grid grid-cols-1 lg:grid-cols-2 min-h-[500px] lg:min-h-[600px]">
          {/* Left Deep Navy Poster */}
          <div className="bg-[#051635] text-white p-8 sm:p-12 lg:p-16 flex flex-col justify-between gap-12 relative overflow-hidden">
            <div className="flex items-center justify-between ax-index text-[10px] text-white/55">
              <span>(01) Position</span>
              <span>Small Businesses</span>
            </div>

            <div className="space-y-4">
              <h2 className="ax-poster-hero text-white leading-[0.88]">
                One
                <br />
                Growth
                <br />
                Partner<span className="text-[#DFFA05]">.</span>
              </h2>
              <p className="text-[15px] text-white/75 max-w-[34ch] leading-relaxed">
                Skip juggling five freelancers. Brand, web, SEO, content &amp; automation under one clear roof.
              </p>
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-white/12">
              <span className="ax-index text-[10px] text-[#DFFA05]">No bloat · Own your site</span>
              <EditorialAction label="About AiAxis" onClick={() => onNavigate('/about/')} tone="light" />
            </div>
          </div>

          {/* Right Electric Cobalt Blue Poster */}
          <div className="bg-[#0037B1] text-white p-8 sm:p-12 lg:p-16 flex flex-col justify-between gap-10 relative overflow-hidden">
            <div className="flex items-center justify-between ax-index text-[10px] text-white/75">
              <span>AiAxis</span>
              <span>Build · Rank · Convert</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-12 gap-6 items-end">
              <div className="sm:col-span-6 space-y-3">
                <p className="font-poster text-4xl sm:text-5xl lg:text-[58px] uppercase leading-[0.94]">
                  Ideas That
                  <br />
                  <span className="ax-serif-accent text-[#DFFA05] text-[1.15em] tracking-[-0.01em]">
                    connect.
                  </span>
                </p>
                <p className="text-sm text-white/80 leading-relaxed max-w-[26ch]">
                  Sharp visual craft built to turn attention into genuine enquiries.
                </p>
              </div>
              <div className="sm:col-span-6 group">
                <SafeImage
                  src={BRAND_MEDIA.brandConcept}
                  alt="Printed navy, royal blue, and white brand guideline cards beside a tablet layout grid on a sunlit concrete table"
                  aspectClass="aspect-[4/3]"
                  roundedClass="rounded-xl"
                  fallbackTitle="Brand Craft"
                />
              </div>
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-white/20">
              <span className="ax-index text-[10px] text-white/75">WordPress &amp; Elementor Ready</span>
              <button
                type="button"
                onClick={() => onNavigate('/contact/')}
                className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.08em] font-bold text-[#DFFA05] hover:text-white transition-colors"
              >
                <span>Begin your story</span>
                <span className="w-1.5 h-1.5 rounded-full bg-[#DFFA05]" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 5. OFFCUT — Interactive Hairline Ruled Services Index (All 6 Services) */}
      <section id="services-index" className="py-16 md:py-24 bg-[#F6F7FA]">
        <div className="ax-container space-y-10 md:space-y-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-[#D5DBE7]">
            <div className="space-y-2">
              <SectionKicker index="02" label="Six Core Services" />
              <h2 className="ax-poster-section text-[#051635]">
                What We <span className="ax-serif-accent text-[#0037B1] text-[1.08em]">do.</span>
              </h2>
            </div>
            <p className="text-sm text-[#4D5A73] max-w-[32ch]">
              Hover or tap a discipline to preview. Click any row for full scope.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            {/* Left Interactive Rows */}
            <div className="lg:col-span-7 divide-y divide-[#D5DBE7] border-b border-[#D5DBE7]">
              {CORE_SERVICES.map((service, idx) => {
                const active = activeServiceIdx === idx;
                return (
                  <div
                    key={service.slug}
                    onMouseEnter={() => setActiveServiceIdx(idx)}
                    className="group"
                  >
                    <button
                      type="button"
                      onClick={() => onNavigate(buildServicePath(service.slug))}
                      onFocus={() => setActiveServiceIdx(idx)}
                      className="w-full py-5 md:py-6 flex items-center justify-between gap-4 text-left transition-colors"
                    >
                      <div className="flex items-baseline gap-4 md:gap-6 min-w-0">
                        <span
                          className={`ax-index text-[11px] shrink-0 transition-colors ${
                            active ? 'text-[#0037B1] font-semibold' : 'text-[#66738B]'
                          }`}
                        >
                          {service.index}
                        </span>
                        <span
                          className={`font-poster text-[30px] sm:text-[40px] md:text-[50px] uppercase leading-[0.95] tracking-[0.005em] transition-colors truncate ${
                            active ? 'text-[#0037B1]' : 'text-[#051635] group-hover:text-[#0037B1]'
                          }`}
                        >
                          {service.shortTitle}
                        </span>
                      </div>

                      <span
                        className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 transition-all duration-200 ${
                          active
                            ? 'bg-[#DFFA05] text-[#051635] rotate-0'
                            : 'border border-[#C9D0DE] text-[#051635]'
                        }`}
                        aria-hidden="true"
                      >
                        <ArrowUpRight className="w-4 h-4" />
                      </span>
                    </button>

                    {/* Compact Mobile Preview under active row */}
                    {active ? (
                      <div className="lg:hidden pb-5 pl-9 space-y-2">
                        <p className="text-sm text-[#3A465C] leading-relaxed">{service.summary}</p>
                        <p className="ax-index text-[10px] text-[#0037B1]">
                          {service.included.slice(0, 3).join(' · ')}
                        </p>
                      </div>
                    ) : null}
                  </div>
                );
              })}
            </div>

            {/* Right Sticky Live Preview Panel (Desktop) */}
            <div className="hidden lg:block lg:col-span-5 sticky top-24">
              <article className="bg-[#051635] text-white rounded-[24px] p-4 space-y-4 shadow-[0_24px_60px_rgba(5,22,53,0.18)]">
                <SafeImage
                  key={activeService.slug}
                  src={activeService.heroImage}
                  alt={activeService.heroImageAlt}
                  aspectClass="aspect-[16/10]"
                  roundedClass="rounded-[16px]"
                  fallbackTitle={activeService.shortTitle}
                />
                <div className="px-1 pb-1 space-y-2.5">
                  <div className="flex items-center justify-between text-[11px] ax-index text-[#DFFA05]">
                    <span>({activeService.index}) Core Service</span>
                    <span>AiAxis</span>
                  </div>
                  <h3 className="font-poster text-3xl uppercase leading-none text-white">
                    {activeService.title}
                  </h3>
                  <p className="text-sm text-white/75 leading-relaxed">
                    {activeService.summary}
                  </p>
                  <p className="text-[11px] text-white/55 leading-relaxed">
                    {activeService.included.slice(0, 4).join(' · ')}
                  </p>
                  <div className="pt-1.5">
                    <button
                      type="button"
                      onClick={() => onNavigate(buildServicePath(activeService.slug))}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#DFFA05] text-[#051635] text-xs uppercase tracking-[0.07em] font-bold hover:bg-white transition-colors"
                    >
                      <span>Explore Service</span>
                      <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </article>
            </div>
          </div>

          <div className="pt-2">
            <EditorialAction
              label="Compare All Six Services"
              onClick={() => onNavigate('/services/')}
              tone="royal"
            />
          </div>
        </div>
      </section>

      {/* 6. ATELIER ZERO × AURELIA — Dark Selected Work Gallery */}
      <section className="bg-[#071022] text-white py-18 md:py-24 overflow-hidden">
        <div className="ax-container space-y-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
            <div className="lg:col-span-7 space-y-3">
              <SectionKicker index="03" label="Selected Work" tone="lime" />
              <h2 className="ax-poster-section text-white leading-[0.95]">
                Ideas turned into{' '}
                <span className="ax-serif-accent text-[#DFFA05] text-[1.12em]">
                  memorable
                </span>{' '}
                work<span className="text-[#0062FD]">.</span>
              </h2>
              <p className="text-sm text-white/65 max-w-md">
                Transparent Demo Projects &amp; Concept Studies. Zero fabricated client names or stats.
              </p>
            </div>

            <div className="lg:col-span-5 flex lg:justify-end items-center gap-3">
              <button
                type="button"
                aria-label="Previous concept study"
                onClick={() =>
                  setFeaturedOffset(
                    (prev) => (prev - 1 + PORTFOLIO_ITEMS.length) % PORTFOLIO_ITEMS.length
                  )
                }
                className="w-11 h-11 rounded-full border border-white/25 text-white flex items-center justify-center hover:bg-white hover:text-[#051635] transition-colors"
              >
                <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                aria-label="Next concept study"
                onClick={() => setFeaturedOffset((prev) => (prev + 1) % PORTFOLIO_ITEMS.length)}
                className="w-11 h-11 rounded-full bg-[#DFFA05] text-[#051635] flex items-center justify-center hover:bg-white transition-colors"
              >
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('/portfolio/')}
                className="ml-2 ax-link-underline ax-index text-[11px] text-white/85 hover:text-[#DFFA05]"
              >
                <span>View All ({PORTFOLIO_ITEMS.length})</span>
                <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {visibleWork.map((item, idx) => (
              <article
                key={item.id}
                className={`${
                  idx === 0 ? 'lg:col-span-7' : 'lg:col-span-5'
                } group bg-white text-[#051635] rounded-[24px] p-4 sm:p-5 flex flex-col justify-between transition-transform duration-300 hover:-translate-y-1`}
              >
                <button
                  type="button"
                  onClick={() => onNavigate('/portfolio/')}
                  className="block w-full text-left"
                >
                  <SafeImage
                    src={item.image}
                    alt={item.imageAlt}
                    aspectClass={idx === 0 ? 'aspect-[16/10]' : 'aspect-[4/3]'}
                    roundedClass="rounded-[16px]"
                    fallbackTitle={item.title}
                  />
                </button>
                <div className="pt-5 px-1 pb-1 flex items-end justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-[10px] ax-index text-[#0037B1]">
                      <span>{item.projectType}</span>
                      <span aria-hidden="true">/</span>
                      <span className="text-[#5C6880]">{item.category}</span>
                    </div>
                    <h3 className="font-poster text-2xl sm:text-3xl uppercase leading-none text-[#051635]">
                      {item.title}
                    </h3>
                  </div>
                  <button
                    type="button"
                    aria-label={`View ${item.title} in portfolio`}
                    onClick={() => onNavigate('/portfolio/')}
                    className="w-11 h-11 rounded-full bg-[#DFFA05] text-[#051635] flex items-center justify-center shrink-0 hover:bg-[#051635] hover:text-[#DFFA05] transition-colors"
                  >
                    <ArrowUpRight className="w-5 h-5" aria-hidden="true" />
                  </button>
                </div>
              </article>
            ))}
          </div>

          {/* Aurelia-inspired Outlined Creative Manifesto */}
          <div className="pt-12 border-t border-white/12">
            <p className="font-poster text-[32px] sm:text-[48px] md:text-[62px] uppercase leading-[0.98] tracking-[0.01em] text-white max-w-5xl">
              We blend <span className="ax-text-stroke-white">strategy</span> with{' '}
              <span className="bg-[#DFFA05] text-[#051635] px-2 inline-block">clarity</span> to
              build brands that{' '}
              <span className="ax-serif-accent text-[#0062FD] text-[1.12em]">move</span> people.
            </p>
          </div>
        </div>
      </section>

      {/* 7. CLIENT REVIEWS — Live Moderated Firestore Reviews + Submission Form */}
      <ErrorBoundary fallbackMessage="Client reviews are temporarily unavailable. Please refresh in a moment.">
        <section id="reviews" className="bg-[#F6F7FA] py-18 md:py-24 border-t border-[#E1E6F0]">
          <div className="ax-container space-y-10">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
              <div className="space-y-3">
                <SectionKicker index="04" label="Client Reviews" />
                <h2 className="ax-poster-section text-[#051635] leading-[0.96]">
                  Client{' '}
                  <span className="ax-serif-accent text-[#0037B1] text-[1.1em]">reviews.</span>
                </h2>
                <p className="text-sm text-[#4D5A73] max-w-xl">
                  {liveReviews.length > 0
                    ? `${liveReviews.length} live client ${liveReviews.length === 1 ? 'review' : 'reviews'} published directly on this site.`
                    : 'Share a review directly below — it goes live after owner approval.'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setReviewError('');
                  setReviewSuccess(false);
                  setShowReviewForm((prev) => !prev);
                }}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#0037B1] text-white text-xs uppercase tracking-[0.08em] font-semibold hover:bg-[#051635] transition-colors whitespace-nowrap shrink-0"
              >
                {showReviewForm ? (
                  <>
                    <X className="w-4 h-4" aria-hidden="true" />
                    <span>Close Form</span>
                  </>
                ) : (
                  <>
                    <MessageSquarePlus className="w-4 h-4" aria-hidden="true" />
                    <span>Share Your Review</span>
                  </>
                )}
              </button>
            </div>

            {showReviewForm && (
              <form
                onSubmit={handlePublishReview}
                noValidate
                className="ax-step-swap rounded-[24px] bg-white border border-[#D4DCEB] p-6 sm:p-8 shadow-[0_18px_45px_rgba(5,22,53,0.06)]"
              >
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 pb-5 mb-6 border-b border-[#E6EAF2]">
                  <div>
                    <h3 className="font-poster text-2xl uppercase text-[#051635]">
                      Post a review
                    </h3>
                    <p className="text-xs text-[#5A667E] mt-1">
                      Just your name, review, and optional service — reviewed for approval before going live.
                    </p>
                  </div>
                  <span className="ax-index text-[10px] text-[#0037B1]">Approval protected</span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                  <label className="block space-y-1.5">
                    <span className="ax-index text-[10px] text-[#4D5A73]">Your Name *</span>
                    <input
                      type="text"
                      required
                      maxLength={60}
                      value={reviewName}
                      onChange={(e) => setReviewName(e.target.value)}
                      placeholder="Enter your name"
                      className="w-full rounded-xl border border-[#CED6E4] bg-[#F8F9FC] px-4 py-2.5 text-sm text-[#051635] focus:bg-white focus:border-[#0037B1] focus:outline-none"
                    />
                  </label>
                  <label className="block space-y-1.5">
                    <span className="ax-index text-[10px] text-[#4D5A73]">Service (Optional)</span>
                    <select
                      value={reviewService}
                      onChange={(e) => setReviewService(e.target.value)}
                      className="w-full rounded-xl border border-[#CED6E4] bg-[#F8F9FC] px-4 py-2.5 text-sm text-[#051635] focus:bg-white focus:border-[#0037B1] focus:outline-none"
                    >
                      <option value="">Select a service (optional)</option>
                      {CORE_SERVICES.map((svc) => (
                        <option key={svc.slug} value={svc.title}>
                          {svc.title}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>

                <label className="block space-y-1.5 mb-5">
                  <span className="flex items-center justify-between ax-index text-[10px] text-[#4D5A73]">
                    <span>Your Review *</span>
                    <span>{reviewText.length}/500</span>
                  </span>
                  <textarea
                    rows={3}
                    required
                    maxLength={500}
                    value={reviewText}
                    onChange={(e) => setReviewText(e.target.value)}
                    placeholder="Write your short review..."
                    className="w-full rounded-xl border border-[#CED6E4] bg-[#F8F9FC] px-4 py-2.5 text-sm text-[#051635] focus:bg-white focus:border-[#0037B1] focus:outline-none resize-y"
                  />
                </label>

                {reviewError && (
                  <p
                    role="alert"
                    className="mb-4 text-xs text-[#991B1B] bg-[#FEF2F2] border border-[#FECACA] rounded-xl px-4 py-2.5"
                  >
                    {reviewError}
                  </p>
                )}

                {reviewSuccess && (
                  <p
                    role="status"
                    className="mb-4 inline-flex items-center gap-2 text-xs text-[#065F46] bg-[#ECFDF5] border border-[#A7F3D0] rounded-xl px-4 py-2.5"
                  >
                    <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>Thank you — your review has been submitted and will appear here once approved.</span>
                  </p>
                )}

                <div className="flex flex-wrap items-center justify-between gap-3">
                  <button
                    type="submit"
                    disabled={reviewSubmitting}
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#051635] text-white text-xs uppercase tracking-[0.08em] font-semibold hover:bg-[#0037B1] disabled:opacity-60 transition-colors"
                  >
                    <Send className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{reviewSubmitting ? 'Submitting...' : 'Submit for Approval'}</span>
                  </button>
                  <span className="text-[11px] text-[#5A667E]">
                    Appears publicly after owner approval.
                  </span>
                </div>
              </form>
            )}

            <div className="space-y-5">
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-2">
                  {displayedReviews.map((item, idx) => (
                    <button
                      key={`dot-${item.id}`}
                      type="button"
                      aria-label={`Go to review ${idx + 1}`}
                      onClick={() => scrollReviewsToIndex(idx)}
                      className={`h-2 rounded-full transition-all duration-300 ${
                        activeReviewSlide === idx
                          ? 'w-7 bg-[#0037B1]'
                          : 'w-2 bg-[#C8D1E2] hover:bg-[#051635]/45'
                      }`}
                    />
                  ))}
                  <span className="ml-2 ax-index text-[10px] text-[#5A667E]">
                    {String(activeReviewSlide + 1).padStart(2, '0')} /{' '}
                    {String(displayedReviews.length).padStart(2, '0')}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    aria-label="Previous review"
                    onClick={() => scrollReviewsToIndex(activeReviewSlide - 1)}
                    className="w-10 h-10 rounded-full border border-[#051635]/20 bg-white text-[#051635] flex items-center justify-center hover:bg-[#051635] hover:text-white transition-colors"
                  >
                    <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    aria-label="Next review"
                    onClick={() => scrollReviewsToIndex(activeReviewSlide + 1)}
                    className="w-10 h-10 rounded-full border border-[#051635]/20 bg-white text-[#051635] flex items-center justify-center hover:bg-[#0037B1] hover:border-[#0037B1] hover:text-white transition-colors"
                  >
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </div>

              <div
                ref={reviewsTrackRef}
                onScroll={handleReviewsScroll}
                className="relative flex gap-5 overflow-x-auto snap-x snap-mandatory scroll-smooth pb-3 -mx-1 px-1 [overflow-anchor:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
              >
                {displayedReviews.map((review, idx) => {
                  const isNavy = review.tone === 'navy';
                  const isRoyal = review.tone === 'royal';
                  const cardClass = isNavy
                    ? 'bg-[#051635] text-white'
                    : isRoyal
                      ? 'bg-[#0037B1] text-white'
                      : 'bg-white text-[#051635] border border-[#DCE1EC]';

                  return (
                    <article
                      key={review.id}
                      className={`${cardClass} w-[86%] sm:w-[58%] lg:w-[40%] shrink-0 snap-start rounded-[24px] p-7 sm:p-8 flex flex-col justify-between gap-8 transition-transform duration-300 hover:-translate-y-1`}
                    >
                      <div className="space-y-5">
                        <div className="flex items-center justify-between gap-3">
                          <span
                            className={`ax-index text-[10px] ${
                              isNavy || isRoyal ? 'text-[#DFFA05]' : 'text-[#0037B1]'
                            }`}
                          >
                            {String(idx + 1).padStart(2, '0')} · {review.tag}
                          </span>
                          <span
                            aria-hidden="true"
                            className={`font-serif italic text-4xl leading-none ${
                              isNavy || isRoyal ? 'text-[#DFFA05]' : 'text-[#0037B1]'
                            }`}
                          >
                            “
                          </span>
                        </div>

                        <blockquote className="text-[15.5px] leading-[1.68] opacity-95">
                          “{review.quote}”
                        </blockquote>
                      </div>

                      <div
                        className={`pt-5 border-t flex flex-col gap-1 ${
                          isNavy || isRoyal ? 'border-white/15' : 'border-[#E3E7F0]'
                        }`}
                      >
                        <span className="font-poster text-xl uppercase leading-none">
                          {review.roleLabel}
                        </span>
                        <span
                          className={`ax-index text-[10px] ${
                            isNavy || isRoyal ? 'text-white/65' : 'text-[#5A667E]'
                          }`}
                        >
                          {review.service}
                        </span>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          </div>
        </section>
      </ErrorBoundary>

      {/* 8. ISA DE BURGH — Quiet Minimal Founder Strip */}
      <section className="bg-white py-18 md:py-26">
        <div className="ax-container">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-7 space-y-8">
              <div className="space-y-2">
                <SectionKicker index="05" label="Founder" />
                <h2 className="ax-poster-page text-[#051635]">{SITE_INFO.founder}</h2>
              </div>

              <ul className="space-y-1 font-serif text-3xl sm:text-4xl md:text-[46px] leading-[1.06] text-[#051635]">
                <li>Digital Strategy</li>
                <li className="italic text-[#0037B1]">Web Systems</li>
                <li>Growth Marketing</li>
                <li className="italic">AI Automation</li>
              </ul>

              <blockquote className="text-[15px] md:text-[17px] leading-relaxed text-[#3A465C] max-w-[46ch] pt-2 border-t border-[#E3E7F0]">
                “{SITE_INFO.founderMessage}”
              </blockquote>

              <div>
                <EditorialAction
                  label="Meet The Founder"
                  onClick={() => onNavigate('/founder/')}
                  tone="royal"
                />
              </div>
            </div>

            <div className="lg:col-span-4 lg:col-start-9 max-w-sm">
              <FounderPortraitFrame />
            </div>
          </div>
        </div>
      </section>

      {/* 9. COMPACT SWISS FAQ */}
      <section className="bg-[#F6F7FA] py-16 md:py-22 border-t border-[#E1E6F0]">
        <div className="ax-container grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-4 space-y-3">
            <SectionKicker index="06" label="Questions" />
            <h2 className="ax-poster-section text-[#051635]">
              Quick <span className="ax-serif-accent text-[#0037B1] text-[1.08em]">answers.</span>
            </h2>
          </div>
          <div className="lg:col-span-8 border-t border-[#D5DBE7]">
            {HOME_FAQS.map((faq, idx) => (
              <FaqAccordionItem
                key={faq.question}
                index={idx}
                question={faq.question}
                answer={faq.answer}
                isOpen={openFaq === idx}
                onToggle={() => setOpenFaq(openFaq === idx ? -1 : idx)}
              />
            ))}
          </div>
        </div>
      </section>

      {/* 9. OFFCUT — Full-Bleed Electric Blue Final CTA Poster */}
      <section className="bg-[#0037B1] text-white py-20 md:py-28">
        <div className="ax-container grid grid-cols-1 lg:grid-cols-12 gap-10 items-end">
          <div className="lg:col-span-8 space-y-5">
            <SectionKicker label="Ready When You Are" tone="lime" />
            <h2 className="ax-poster-hero text-white leading-[0.88]">
              Let’s Make
              <br />
              Them <span className="ax-serif-accent text-[#DFFA05] text-[1.12em]">look.</span>
            </h2>
          </div>

          <div className="lg:col-span-4 flex flex-col items-start lg:items-end gap-4">
            <button
              type="button"
              onClick={() => onNavigate('/contact/')}
              className="inline-flex items-center gap-2 px-8 py-4 rounded-full bg-[#DFFA05] text-[#051635] text-xs uppercase tracking-[0.08em] font-bold hover:bg-white transition-colors whitespace-nowrap"
            >
              <span>Start a project</span>
              <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
            </button>
            <a
              href={buildWhatsAppUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-8 py-4 rounded-full border border-white/50 text-white text-xs uppercase tracking-[0.08em] font-semibold hover:bg-white hover:text-[#051635] transition-colors whitespace-nowrap"
            >
              <span>WhatsApp · {SITE_INFO.whatsappDisplay}</span>
            </a>
            <a
              href={`mailto:${SITE_INFO.email}`}
              className="ax-link-underline text-sm text-white/85 hover:text-[#DFFA05]"
            >
              {SITE_INFO.email}
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
