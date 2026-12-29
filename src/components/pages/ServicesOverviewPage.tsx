import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import { CORE_SERVICES } from '../../data/siteContent';
import { buildServicePath } from '../../lib/routing';
import { SafeImage, SectionKicker } from '../ui/Primitives';

interface ServicesOverviewPageProps {
  onNavigate: (path: string) => void;
}

export function ServicesOverviewPage({ onNavigate }: ServicesOverviewPageProps) {
  return (
    <div className="ax-reveal">
      {/* Dark Poster Header */}
      <section className="bg-[#051635] text-white py-16 md:py-24">
        <div className="ax-container grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
          <div className="lg:col-span-8 space-y-4">
            <SectionKicker index="Services" label="Six Core Disciplines" tone="lime" />
            <h1 className="ax-poster-page text-white">
              Digital <span className="ax-serif-accent text-[#DFFA05] text-[1.12em]">growth</span>
              <br />
              under one roof<span className="text-[#0062FD]">.</span>
            </h1>
          </div>
          <p className="lg:col-span-4 text-sm md:text-[15px] text-white/70 leading-relaxed">
            Pick one focused service or connect all six into a complete system.
          </p>
        </div>
      </section>

      {/* Six Services Poster Showcase */}
      <section className="py-12 md:py-20 bg-[#F6F7FA]">
        <div className="ax-container space-y-6">
          {CORE_SERVICES.map((service, idx) => {
            const reversed = idx % 2 === 1;
            const darkCard = idx === 1 || idx === 4;
            const royalCard = idx === 2;
            const surface = darkCard
              ? 'bg-[#071022] text-white'
              : royalCard
                ? 'bg-[#0037B1] text-white'
                : 'bg-white text-[#051635] border border-[#DCE1EC]';

            return (
              <article
                key={service.slug}
                className={`group rounded-[26px] p-5 sm:p-8 lg:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center ${surface}`}
              >
                <div className={`lg:col-span-6 ${reversed ? 'lg:order-2' : 'lg:order-1'}`}>
                  <SafeImage
                    src={service.heroImage}
                    alt={service.heroImageAlt}
                    aspectClass="aspect-[4/3]"
                    roundedClass="rounded-[18px]"
                    fallbackTitle={service.title}
                  />
                </div>

                <div className={`lg:col-span-6 space-y-5 ${reversed ? 'lg:order-1' : 'lg:order-2'}`}>
                  <SectionKicker
                    index={service.index}
                    label="Core Service"
                    tone={darkCard || royalCard ? 'lime' : 'dark'}
                  />
                  <h2 className="font-poster text-3xl sm:text-4xl lg:text-5xl uppercase leading-[0.94]">
                    {service.title}
                  </h2>
                  <p
                    className={`text-[15px] leading-relaxed max-w-[46ch] ${
                      darkCard || royalCard ? 'text-white/80' : 'text-[#3A465C]'
                    }`}
                  >
                    {service.summary}
                  </p>
                  <p
                    className={`ax-index text-[10px] leading-relaxed ${
                      darkCard || royalCard ? 'text-[#DFFA05]/90' : 'text-[#0037B1]'
                    }`}
                  >
                    {service.included.join(' · ')}
                  </p>
                  <div className="pt-2 flex flex-wrap items-center gap-4">
                    <button
                      type="button"
                      onClick={() => onNavigate(buildServicePath(service.slug))}
                      className={`inline-flex items-center gap-2 px-6 py-3 rounded-full text-xs uppercase tracking-[0.07em] font-bold transition-colors ${
                        darkCard || royalCard
                          ? 'bg-[#DFFA05] text-[#051635] hover:bg-white'
                          : 'bg-[#051635] text-white hover:bg-[#0037B1]'
                      }`}
                    >
                      <span>View Details</span>
                      <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onNavigate(`/contact/?service=${encodeURIComponent(service.title)}`)
                      }
                      className={`ax-index text-[11px] underline underline-offset-4 ${
                        darkCard || royalCard
                          ? 'text-white/85 hover:text-[#DFFA05]'
                          : 'text-[#051635] hover:text-[#0037B1]'
                      }`}
                    >
                      Enquire
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* CTA */}
      <section className="bg-[#DFFA05] text-[#051635] py-14 md:py-18">
        <div className="ax-container flex flex-col md:flex-row md:items-center justify-between gap-6">
          <h2 className="font-poster text-3xl sm:text-5xl uppercase leading-none">
            Not sure where to start<span className="text-[#0037B1]">?</span>
          </h2>
          <button
            type="button"
            onClick={() => onNavigate('/contact/')}
            className="inline-flex items-center gap-2 px-8 py-4 rounded-full bg-[#051635] text-white text-xs uppercase tracking-[0.08em] font-bold hover:bg-[#0037B1] transition-colors shrink-0"
          >
            <span>Let’s Plan It</span>
            <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </section>
    </div>
  );
}
