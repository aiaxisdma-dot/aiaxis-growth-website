import React from 'react';
import { ArrowUpRight, Mail, MessageSquare } from 'lucide-react';
import { FOUNDER_EXPERTISE, SITE_INFO } from '../../data/siteContent';
import { buildWhatsAppUrl } from '../../lib/contact';
import { SectionKicker } from '../ui/Primitives';
import { FounderPortraitFrame } from '../ui/ServiceVisuals';
import { SocialLinks } from '../ui/SocialLinks';

interface FounderPageProps {
  onNavigate: (path: string) => void;
}

export function FounderPage({ onNavigate }: FounderPageProps) {
  return (
    <div className="ax-reveal">
      {/* Isa de Burgh Minimal Profile Hero */}
      <section className="bg-white py-14 md:py-22 border-b border-[#E1E6F0]">
        <div className="ax-container grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-7 space-y-8">
            <div className="space-y-3">
              <SectionKicker index="01" label="Founder" />
              <h1 className="ax-poster-hero text-[#051635]">{SITE_INFO.founder}</h1>
              <p className="ax-index text-xs text-[#0037B1]">{SITE_INFO.founderRole}</p>
            </div>

            <ul className="space-y-1 font-serif text-3xl sm:text-4xl md:text-5xl leading-[1.06] text-[#051635]">
              <li>Digital Growth Strategy</li>
              <li className="italic text-[#0037B1]">Web Systems</li>
              <li>Marketing &amp; Creative</li>
              <li className="italic">AI Automation</li>
            </ul>
          </div>

          <div className="lg:col-span-4 lg:col-start-9 max-w-sm w-full">
            <FounderPortraitFrame size="large" />
          </div>
        </div>
      </section>

      {/* Bold Dark Founder Statement */}
      <section className="bg-[#051635] text-white py-18 md:py-24">
        <div className="ax-container space-y-6">
          <SectionKicker index="02" label="Founder Message" tone="lime" />
          <blockquote className="font-serif italic text-3xl sm:text-4xl md:text-6xl leading-[1.1] text-white max-w-4xl">
            “{SITE_INFO.founderMessage}”
          </blockquote>
          <p className="ax-index text-[11px] text-[#DFFA05]">— {SITE_INFO.founder}</p>
        </div>
      </section>

      {/* Ruled Expertise Index */}
      <section className="bg-[#F6F7FA] py-16 md:py-22">
        <div className="ax-container space-y-10">
          <div className="space-y-2 pb-4 border-b border-[#D5DBE7]">
            <SectionKicker index="03" label="Focus Areas" />
            <h2 className="ax-poster-section text-[#051635]">Core Expertise.</h2>
          </div>

          <div className="divide-y divide-[#D5DBE7] border-b border-[#D5DBE7]">
            {FOUNDER_EXPERTISE.map((area, idx) => (
              <div key={area.title} className="py-5 grid grid-cols-12 gap-4 items-baseline">
                <span className="col-span-2 sm:col-span-1 ax-index text-[11px] text-[#0037B1]">
                  0{idx + 1}
                </span>
                <h3 className="col-span-10 sm:col-span-4 font-poster text-2xl sm:text-3xl uppercase text-[#051635]">
                  {area.title}
                </h3>
                <p className="col-span-12 sm:col-span-7 text-sm text-[#3A465C] leading-relaxed">
                  {area.detail}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Direct Channels */}
      <section className="bg-[#0037B1] text-white py-16 md:py-20">
        <div className="ax-container space-y-10">
          <h2 className="ax-poster-section text-white">
            Connect <span className="ax-serif-accent text-[#DFFA05] text-[1.12em]">directly.</span>
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <a
              href={buildWhatsAppUrl('Hello B Maalik, I would like to connect regarding AiAxis.')}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-2xl bg-[#051635] p-7 flex flex-col justify-between gap-6 hover:bg-[#DFFA05] hover:text-[#051635] transition-colors group"
            >
              <MessageSquare className="w-5 h-5 text-[#DFFA05] group-hover:text-[#051635]" aria-hidden="true" />
              <div>
                <span className="block ax-index text-[10px] opacity-65">WhatsApp</span>
                <span className="block font-poster text-2xl tabular-nums">{SITE_INFO.whatsappDisplay}</span>
              </div>
            </a>

            <a
              href={`mailto:${SITE_INFO.email}`}
              className="rounded-2xl bg-white text-[#051635] p-7 flex flex-col justify-between gap-6 hover:bg-[#DFFA05] transition-colors"
            >
              <Mail className="w-5 h-5 text-[#0037B1]" aria-hidden="true" />
              <div>
                <span className="block ax-index text-[10px] text-[#5C6880]">Email</span>
                <span className="block font-display text-lg font-bold break-all">{SITE_INFO.email}</span>
              </div>
            </a>

            <button
              type="button"
              onClick={() => onNavigate('/contact/')}
              className="rounded-2xl border border-white/40 p-7 flex flex-col justify-between gap-6 text-left hover:bg-white hover:text-[#051635] transition-colors"
            >
              <ArrowUpRight className="w-5 h-5" aria-hidden="true" />
              <div>
                <span className="block ax-index text-[10px] opacity-75">Enquiry</span>
                <span className="block font-poster text-2xl uppercase">Start a Project</span>
              </div>
            </button>
          </div>

          <div className="pt-6 border-t border-white/15 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-3">
              <span className="ax-index text-[10px] text-white/65">Follow</span>
              <SocialLinks variant="cobalt" />
            </div>
            <button
              type="button"
              onClick={() => onNavigate('/admin/')}
              className="ax-index text-[10px] text-white/65 hover:text-[#DFFA05] transition-colors self-start sm:self-auto"
            >
              Owner · Manage Review Approvals →
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
