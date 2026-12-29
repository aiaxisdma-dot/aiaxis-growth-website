import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import { BRAND_MEDIA, CORE_SERVICES, PROCESS_STEPS, SITE_INFO } from '../../data/siteContent';
import { buildWhatsAppUrl } from '../../lib/contact';
import { buildServicePath } from '../../lib/routing';
import { EditorialAction, SafeImage, SectionKicker } from '../ui/Primitives';

interface AboutPageProps {
  onNavigate: (path: string) => void;
}

export function AboutPage({ onNavigate }: AboutPageProps) {
  return (
    <div className="ax-reveal">
      {/* Poster Hero */}
      <section className="bg-[#F6F7FA] ax-swiss-lines py-14 md:py-22 border-b border-[#D5DBE7]">
        <div className="ax-container grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
          <div className="lg:col-span-8 space-y-4">
            <SectionKicker index="About" label="AiAxis Studio" />
            <h1 className="ax-poster-page text-[#051635]">
              Built for <span className="ax-serif-accent text-[#0037B1] text-[1.12em]">bold</span>{' '}
              small businesses<span className="text-[#0062FD]">.</span>
            </h1>
          </div>
          <p className="lg:col-span-4 text-[15px] leading-relaxed text-[#38445A]">
            Websites, marketing, SEO, creative &amp; AI automation unified under one clear partner.
          </p>
        </div>
      </section>

      {/* Split Story */}
      <section className="py-16 md:py-22 bg-white">
        <div className="ax-container grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          <div className="lg:col-span-7">
            <div className="bg-[#071022] p-3 sm:p-4 rounded-[24px]">
              <SafeImage
                src={BRAND_MEDIA.studioInterior}
                alt="Minimalist sunlit digital agency workspace with oak desk and steel-framed windows"
                aspectClass="aspect-[16/10]"
                roundedClass="rounded-[18px]"
                fallbackTitle="AiAxis"
                eager
              />
            </div>
          </div>
          <div className="lg:col-span-5 space-y-5">
            <SectionKicker index="01" label="Story" />
            <h2 className="ax-poster-section text-[#051635]">
              One <span className="ax-serif-accent text-[#0037B1] text-[1.1em]">system</span>, zero chaos.
            </h2>
            <p className="text-[15px] leading-relaxed text-[#3A465C]">
              Founded by {SITE_INFO.founder} to replace scattered freelancers with one cohesive digital team. You stay in control with editable WordPress builds and direct communication.
            </p>
            <EditorialAction label="See Six Services" onClick={() => onNavigate('/services/')} tone="royal" />
          </div>
        </div>
      </section>

      {/* Mission / Vision 50-50 Poster */}
      <section className="grid grid-cols-1 md:grid-cols-2">
        <div className="bg-[#051635] text-white p-10 md:p-16 flex flex-col justify-between min-h-[300px] gap-10">
          <SectionKicker index="02" label="Mission" tone="lime" />
          <p className="font-poster text-3xl sm:text-4xl lg:text-5xl uppercase leading-[0.95]">
            Practical digital systems that earn trust &amp; drive{' '}
            <span className="ax-serif-accent text-[#DFFA05] text-[1.1em]">enquiries.</span>
          </p>
        </div>
        <div className="bg-[#0037B1] text-white p-10 md:p-16 flex flex-col justify-between min-h-[300px] gap-10">
          <SectionKicker index="03" label="Vision" tone="light" />
          <p className="font-poster text-3xl sm:text-4xl lg:text-5xl uppercase leading-[0.95]">
            Sharp creative craft that feels accessible, honest &amp; built to{' '}
            <span className="ax-serif-accent text-[#DFFA05] text-[1.1em]">last.</span>
          </p>
        </div>
      </section>

      {/* Capabilities Index */}
      <section className="py-16 md:py-22 bg-[#F6F7FA]">
        <div className="ax-container space-y-10">
          <div className="space-y-2 pb-5 border-b border-[#D5DBE7]">
            <SectionKicker index="04" label="Capabilities" />
            <h2 className="ax-poster-section text-[#051635]">Six Disciplines.</h2>
          </div>

          <div className="divide-y divide-[#D5DBE7] border-b border-[#D5DBE7]">
            {CORE_SERVICES.map((service) => (
              <button
                key={service.slug}
                type="button"
                onClick={() => onNavigate(buildServicePath(service.slug))}
                className="w-full py-5 flex items-center justify-between gap-4 text-left group"
              >
                <div className="flex items-baseline gap-4 md:gap-6">
                  <span className="ax-index text-[11px] text-[#0037B1]">{service.index}</span>
                  <span className="font-poster text-2xl sm:text-4xl uppercase text-[#051635] group-hover:text-[#0037B1] transition-colors">
                    {service.title}
                  </span>
                </div>
                <span className="w-9 h-9 rounded-full border border-[#C6CEDF] flex items-center justify-center group-hover:bg-[#DFFA05] group-hover:border-[#DFFA05] transition-colors shrink-0">
                  <ArrowUpRight className="w-4 h-4 text-[#051635]" aria-hidden="true" />
                </span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Compact 5-Step Process */}
      <section className="py-16 md:py-22 bg-[#DFFA05] text-[#051635]">
        <div className="ax-container space-y-10">
          <SectionKicker index="05" label="Process" />
          <div className="divide-y divide-[#051635]/25 border-t border-b border-[#051635]/25">
            {PROCESS_STEPS.map((step) => (
              <div key={step.index} className="py-5 grid grid-cols-12 gap-4 items-baseline">
                <span className="col-span-2 sm:col-span-1 ax-index text-xs">{step.index}</span>
                <h3 className="col-span-10 sm:col-span-3 font-poster text-3xl uppercase">
                  {step.title}
                </h3>
                <p className="col-span-12 sm:col-span-8 text-sm text-[#051635]/80">
                  {step.summary}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-[#0037B1] text-white py-16 md:py-22">
        <div className="ax-container flex flex-col lg:flex-row lg:items-end justify-between gap-8">
          <h2 className="ax-poster-page text-white">
            Ready to <span className="ax-serif-accent text-[#DFFA05] text-[1.12em]">upgrade</span>?
          </h2>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => onNavigate('/contact/')}
              className="inline-flex items-center gap-2 px-7 py-4 rounded-full bg-[#DFFA05] text-[#051635] text-xs uppercase tracking-[0.08em] font-bold hover:bg-white transition-colors"
            >
              <span>Let’s Talk</span>
              <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
            </button>
            <a
              href={buildWhatsAppUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-7 py-4 rounded-full border border-white/50 text-white text-xs uppercase tracking-[0.08em] font-semibold hover:bg-white hover:text-[#051635] transition-colors"
            >
              <span>WhatsApp Us</span>
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
