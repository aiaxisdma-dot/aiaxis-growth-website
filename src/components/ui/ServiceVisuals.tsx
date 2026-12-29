import React, { useEffect, useState } from 'react';
import { ArrowUpRight, Minus, Plus } from 'lucide-react';
import { BRAND_MEDIA } from '../../data/siteContent';
import { buildServicePath, type ServiceSlug } from '../../lib/routing';

interface RuledStep {
  index: string;
  word: string;
  note: string;
  summary: string;
  deliverables: string[];
  image: string;
  imageAlt: string;
  serviceSlug: ServiceSlug;
  ctaLabel: string;
}

const RULED_STEPS: RuledStep[] = [
  {
    index: '01',
    word: 'build',
    note: 'Websites & brand systems',
    summary:
      'Clean, fast websites and cohesive visual systems crafted to earn trust and stay easy to edit in WordPress.',
    deliverables: [
      'Business Website Design',
      'WordPress & Elementor Setup',
      'Brand Identity & Layout',
      'E-commerce Foundations',
    ],
    image: BRAND_MEDIA.webShowcase,
    imageAlt: 'MacBook displaying a clean architectural business website next to grid sketches and a steel ruler',
    serviceSlug: 'web-design-development',
    ctaLabel: 'Explore Web Design',
  },
  {
    index: '02',
    word: 'optimize',
    note: 'Speed & mobile UX',
    summary:
      'Sharper mobile layouts, cleaner hierarchy, faster load paths, and frictionless enquiry journeys that turn visits into action.',
    deliverables: [
      'Mobile-First UX Refinement',
      'Page Speed Optimization',
      'Clear Conversion Flows',
      'Website Redesign & Audits',
    ],
    image: BRAND_MEDIA.webOptimization,
    imageAlt: 'Designer testing a responsive website simultaneously across a laptop and smartphone on a sunlit stone desk',
    serviceSlug: 'web-design-development',
    ctaLabel: 'Explore Optimization',
  },
  {
    index: '03',
    word: 'rank',
    note: 'SEO & AI visibility',
    summary:
      'Structured content, clean technical SEO, and local search foundations built to help customers find you across Google and AI search.',
    deliverables: [
      'Local SEO & Maps Profile',
      'Technical SEO Audits',
      'On-Page Optimization',
      'AI Search Visibility',
    ],
    image: BRAND_MEDIA.seoAnalytics,
    imageAlt: 'Laptop displaying upward royal blue search growth chart beside wireframe audits and navy notebook',
    serviceSlug: 'seo-ai-search-optimization',
    ctaLabel: 'Explore SEO & Search',
  },
  {
    index: '04',
    word: 'convert',
    note: 'Social, ads & creative',
    summary:
      'Scroll-stopping graphics, short-form videos, and targeted social campaigns built to attract real enquiries—not empty impressions.',
    deliverables: [
      'Social Media Management',
      'Paid Ad Campaigns',
      'Motion Graphics & Reels',
      'Campaign Visual Systems',
    ],
    image: BRAND_MEDIA.digitalMarketing,
    imageAlt: 'Digital marketing team reviewing campaign moodboards, analytics laptop, and smartphone in a daylight studio',
    serviceSlug: 'digital-marketing-social-media',
    ctaLabel: 'Explore Marketing',
  },
  {
    index: '05',
    word: 'automate',
    note: 'WhatsApp & workflows',
    summary:
      'Practical WhatsApp AI chatbots and connected enquiry workflows that respond instantly and cut down repetitive manual tasks.',
    deliverables: [
      'WhatsApp AI Chatbots',
      'Automated Enquiry Replies',
      'AI Customer Support Flows',
      'Process Automation Setup',
    ],
    image: BRAND_MEDIA.aiAutomation,
    imageAlt: 'Specialist managing automated messaging and workflow blocks across a smartphone and laptop in a bright office',
    serviceSlug: 'ai-automation-chatbots',
    ctaLabel: 'Explore AI Automation',
  },
];

interface RuledGrowthStackProps {
  onNavigate?: (path: string) => void;
}

/**
 * Interactive expandable ruled typography stack inspired by "dots and lines".
 * Clicking any row smoothly expands its summary, deliverables, visual preview, and service link.
 */
export function RuledGrowthStack({ onNavigate }: RuledGrowthStackProps) {
  const [expandedIdx, setExpandedIdx] = useState<number | null>(null);

  const toggleRow = (idx: number) => {
    setExpandedIdx((prev) => (prev === idx ? null : idx));
  };

  return (
    <section className="bg-[#DFFA05] py-10 md:py-16 px-3 sm:px-6">
      <div className="max-w-[1380px] mx-auto bg-white rounded-[28px] overflow-hidden shadow-[0_24px_60px_rgba(5,22,53,0.1)]">
        <div className="divide-y divide-[#051635]/80">
          {RULED_STEPS.map((item, idx) => {
            const isOpen = expandedIdx === idx;
            const panelId = `growth-step-panel-${item.word}`;

            return (
              <div
                key={item.word}
                className={`transition-colors duration-300 ${
                  isOpen ? 'bg-[#051635] text-white' : 'bg-white text-[#051635]'
                }`}
              >
                <button
                  type="button"
                  onClick={() => toggleRow(idx)}
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  className={`group w-full text-left grid grid-cols-12 items-center px-5 sm:px-10 pt-2.5 sm:pt-4 pb-2 sm:pb-3 transition-colors duration-200 ${
                    isOpen ? 'hover:bg-[#081d44]' : 'hover:bg-[#051635] hover:text-white'
                  }`}
                >
                  <span
                    className={`col-span-2 sm:col-span-1 ax-index text-[11px] font-medium self-start pt-2 transition-colors ${
                      isOpen
                        ? 'text-[#DFFA05]'
                        : 'text-[#051635]/70 group-hover:text-[#DFFA05]'
                    }`}
                  >
                    {item.index}
                  </span>

                  <span
                    className={`col-span-8 sm:col-span-7 ax-ruled-word select-none pb-1 leading-[0.86] transition-colors ${
                      isOpen
                        ? idx === 4
                          ? 'text-[#DFFA05]'
                          : 'text-white'
                        : idx === 4
                          ? 'text-[#0037B1] group-hover:text-[#DFFA05]'
                          : 'text-[#051635] group-hover:text-white'
                    }`}
                  >
                    {item.word}
                  </span>

                  <span
                    className={`hidden sm:block sm:col-span-3 text-right text-xs font-medium pr-4 transition-colors ${
                      isOpen
                        ? 'text-white/75'
                        : 'text-[#3A465C] group-hover:text-white/80'
                    }`}
                  >
                    {item.note}
                  </span>

                  <span className="col-span-2 sm:col-span-1 flex justify-end">
                    <span
                      className={`w-9 h-9 rounded-full flex items-center justify-center transition-all duration-200 ${
                        isOpen
                          ? 'bg-[#DFFA05] text-[#051635]'
                          : 'border border-[#051635]/25 text-[#051635] group-hover:border-[#DFFA05] group-hover:bg-[#DFFA05] group-hover:text-[#051635]'
                      }`}
                      aria-hidden="true"
                    >
                      {isOpen ? (
                        <Minus className="w-4 h-4" />
                      ) : (
                        <Plus className="w-4 h-4" />
                      )}
                    </span>
                  </span>
                </button>

                {/* Smooth Grid-Row Accordion Panel */}
                <div
                  id={panelId}
                  role="region"
                  aria-label={`${item.word} details`}
                  className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out ${
                    isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                  }`}
                >
                  <div className="overflow-hidden">
                    <div className="px-5 sm:px-10 pb-8 pt-3 sm:pt-4 border-t border-white/12 grid grid-cols-1 lg:grid-cols-12 gap-7 items-center">
                      <div className="lg:col-start-2 lg:col-span-6 space-y-5">
                        <p className="text-[15px] md:text-[16px] leading-relaxed text-white/85 max-w-[48ch]">
                          {item.summary}
                        </p>

                        <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2.5 text-sm text-white/90">
                          {item.deliverables.map((d) => (
                            <li key={d} className="flex items-center gap-2.5">
                              <span
                                className="w-1.5 h-1.5 rounded-full bg-[#DFFA05] shrink-0"
                                aria-hidden="true"
                              />
                              <span>{d}</span>
                            </li>
                          ))}
                        </ul>

                        {onNavigate ? (
                          <div className="pt-1">
                            <button
                              type="button"
                              onClick={() => onNavigate(buildServicePath(item.serviceSlug))}
                              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#DFFA05] text-[#051635] text-xs uppercase tracking-[0.07em] font-bold hover:bg-white transition-colors"
                            >
                              <span>{item.ctaLabel}</span>
                              <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                            </button>
                          </div>
                        ) : null}
                      </div>

                      <div className="lg:col-span-5">
                        <div className="rounded-2xl overflow-hidden bg-[#0A1836] aspect-[16/10]">
                          <img
                            src={item.image}
                            alt={item.imageAlt}
                            loading="lazy"
                            className="w-full h-full object-cover"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="px-5 sm:px-10 py-5 border-t border-[#051635]/15 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-[#3A465C]">
          <span className="font-semibold text-[#051635]">
            One connected digital growth engine — click any step to expand.
          </span>
          <span className="ax-index text-[#0037B1]">AiAxis Method · 01—05</span>
        </div>
      </div>
    </section>
  );
}

/**
 * Authentic founder portrait frame for B Maalik (Home & Founder pages)
 */
export function FounderPortraitFrame({ size = 'default' }: { size?: 'default' | 'large' }) {
  return (
    <figure
      className={`group bg-[#F6F7FA] border border-[#D5DBE7] rounded-[22px] overflow-hidden shadow-[0_24px_60px_rgba(5,22,53,0.1)] ${
        size === 'large' ? 'p-3 sm:p-3.5' : 'p-2.5 sm:p-3'
      }`}
    >
      <div className="relative aspect-[4/5] rounded-[16px] overflow-hidden bg-[#C7CBD1]">
        <img
          src={BRAND_MEDIA.founderPortrait}
          alt="B Maalik — Founder & Digital Growth Strategist at AiAxis"
          loading="eager"
          className="w-full h-full object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.03]"
        />
      </div>
      <figcaption className="pt-3.5 pb-1.5 px-2 flex items-center justify-between gap-3">
        <div>
          <span className="block font-poster text-xl uppercase leading-none text-[#051635]">
            B Maalik
          </span>
          <span className="block text-[11px] text-[#52607A] mt-0.5">
            Founder · Digital Growth Strategist
          </span>
        </div>
        <span className="ax-index text-[10px] text-[#0037B1] shrink-0">AiAxis</span>
      </figcaption>
    </figure>
  );
}

/**
 * Animated Swiss-editorial orbital growth engine displayed inside the Hero right column.
 * Cycles automatically through the 5 AiAxis growth phases (Build → Automate).
 */
export function HeroGrowthOrbit({ onExplore }: { onExplore: () => void }) {
  const [activeIdx, setActiveIdx] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const timer = window.setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % RULED_STEPS.length);
    }, 3000);
    return () => window.clearInterval(timer);
  }, [paused]);

  const activeStep = RULED_STEPS[activeIdx];

  return (
    <div
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className="relative rounded-[22px] bg-white/85 backdrop-blur-xs border border-[#D9DFE9] p-4 sm:p-5 shadow-[0_14px_40px_rgba(5,22,53,0.06)] overflow-hidden"
    >
      {/* Subtle architectural dot backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 ax-soft-dots opacity-45"
      />

      <div className="relative z-10 flex items-center gap-4 sm:gap-5">
        {/* Rotating Geometric Orbital Compass */}
        <button
          type="button"
          onClick={onExplore}
          aria-label="Scroll to AiAxis 5-step growth method"
          className="relative w-28 h-28 sm:w-32 sm:h-32 shrink-0 flex items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-[#0062FD]"
        >
          <svg
            viewBox="0 0 140 140"
            className="w-full h-full overflow-visible"
            aria-hidden="true"
          >
            {/* Static subtle registration crosshairs */}
            <line x1="70" y1="6" x2="70" y2="134" stroke="#051635" strokeOpacity="0.1" strokeWidth="1" />
            <line x1="6" y1="70" x2="134" y2="70" stroke="#051635" strokeOpacity="0.1" strokeWidth="1" />

            {/* Outer slow clockwise dashed orbit */}
            <g className="ax-orbit-cw">
              <circle
                cx="70"
                cy="70"
                r="60"
                fill="none"
                stroke="#051635"
                strokeOpacity="0.22"
                strokeWidth="1.25"
                strokeDasharray="4 6"
              />
              {/* Electric lime pulsing node on outer orbit */}
              <circle
                cx="70"
                cy="10"
                r="7.5"
                fill="#DFFA05"
                className="ax-orbit-pulse"
              />
              <circle cx="70" cy="10" r="4.5" fill="#051635" stroke="#DFFA05" strokeWidth="2.5" />
            </g>

            {/* Inner counter-rotating cobalt arc ring */}
            <g className="ax-orbit-ccw">
              <circle
                cx="70"
                cy="70"
                r="44"
                fill="none"
                stroke="#0037B1"
                strokeWidth="2.2"
                strokeDasharray="76 62 24 62"
                strokeLinecap="round"
              />
              <circle cx="114" cy="70" r="4" fill="#0062FD" />
            </g>

            {/* Navy center core */}
            <circle cx="70" cy="70" r="26" fill="#051635" />
            <circle cx="70" cy="70" r="26" fill="none" stroke="#DFFA05" strokeOpacity="0.55" strokeWidth="1" />
          </svg>

          {/* Center live step numeral */}
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
            <span
              key={activeStep.index}
              className="ax-step-swap font-poster text-[26px] leading-none text-[#DFFA05] tracking-[0.02em]"
            >
              {activeStep.index}
            </span>
            <span className="ax-index text-[7.5px] text-white/65 mt-0.5">Axis</span>
          </div>
        </button>

        {/* Live Cycling Growth Engine Readout */}
        <div className="flex-1 min-w-0 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 ax-index text-[9.5px] text-[#0037B1]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#0062FD] animate-pulse" />
              <span>Growth Engine</span>
            </span>
            <span className="ax-index text-[9.5px] text-[#647189]">
              {activeStep.index} / 05
            </span>
          </div>

          <div key={activeStep.word} className="ax-step-swap space-y-0.5 min-h-[54px]">
            <p className="font-poster text-[30px] sm:text-[34px] uppercase leading-[0.94] text-[#051635]">
              {activeStep.word}
              <span className="text-[#0062FD]">.</span>
            </p>
            <p className="text-xs sm:text-[13px] text-[#4B5870] leading-snug truncate">
              {activeStep.note}
            </p>
          </div>

          {/* Animated hairline progress track */}
          <div className="h-[2px] w-full bg-[#E3E7F0] rounded-full overflow-hidden">
            {!paused ? (
              <div
                key={`prog-${activeIdx}`}
                className="h-full w-full bg-[#0037B1] ax-orbit-progress"
              />
            ) : (
              <div className="h-full w-full bg-[#0062FD]" />
            )}
          </div>

          {/* Interactive step switcher pills */}
          <div className="flex items-center gap-1.5 pt-0.5">
            {RULED_STEPS.map((step, idx) => {
              const isActive = idx === activeIdx;
              return (
                <button
                  key={step.index}
                  type="button"
                  onClick={() => setActiveIdx(idx)}
                  aria-label={`Preview step ${step.index}: ${step.word}`}
                  className={`h-6 px-2 rounded-full ax-index text-[9.5px] transition-colors ${
                    isActive
                      ? 'bg-[#051635] text-[#DFFA05]'
                      : 'bg-[#EEF1F6] text-[#52607A] hover:bg-[#0037B1] hover:text-white'
                  }`}
                >
                  {step.index}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
