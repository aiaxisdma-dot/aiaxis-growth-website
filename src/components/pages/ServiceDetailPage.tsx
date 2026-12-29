import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react';
import { CORE_SERVICES, type ServiceItem } from '../../data/siteContent';
import { buildWhatsAppUrl } from '../../lib/contact';
import { buildServicePath, type ServiceSlug } from '../../lib/routing';
import { FaqAccordionItem, SafeImage, SectionKicker } from '../ui/Primitives';

interface ServiceDetailPageProps {
  slug: ServiceSlug;
  onNavigate: (path: string) => void;
}

function ServiceHero({
  service,
  onNavigate,
}: {
  service: ServiceItem;
  onNavigate: (path: string) => void;
}) {
  const enquiryPath = `/contact/?service=${encodeURIComponent(service.title)}`;
  const isDark =
    service.layoutVariant === 'blueprint-dark' || service.layoutVariant === 'reel-gallery';
  const isRoyal = service.layoutVariant === 'split-editorial';

  const bgClass = isDark
    ? 'bg-[#071022] text-white'
    : isRoyal
      ? 'bg-[#0037B1] text-white'
      : 'bg-[#F6F7FA] ax-swiss-lines text-[#051635] border-b border-[#D5DBE7]';

  return (
    <section className={`${bgClass} py-12 md:py-20`}>
      <div className="ax-container grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        <div className="lg:col-span-6 space-y-6">
          <SectionKicker
            index={service.index}
            label="Core Service"
            tone={isDark || isRoyal ? 'lime' : 'dark'}
          />
          <h1 className="ax-poster-page leading-[0.94]">{service.title}</h1>
          <p
            className={`text-[15.5px] leading-relaxed max-w-[44ch] ${
              isDark || isRoyal ? 'text-white/80' : 'text-[#3A465C]'
            }`}
          >
            {service.summary}
          </p>
          <div className="pt-1 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => onNavigate(enquiryPath)}
              className={`inline-flex items-center gap-2 px-7 py-3.5 rounded-full text-xs uppercase tracking-[0.08em] font-bold transition-colors ${
                isDark || isRoyal
                  ? 'bg-[#DFFA05] text-[#051635] hover:bg-white'
                  : 'bg-[#051635] text-white hover:bg-[#0037B1]'
              }`}
            >
              <span>Start This Service</span>
              <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="lg:col-span-6">
          <div className="rounded-[24px] overflow-hidden shadow-[0_24px_60px_rgba(5,22,53,0.18)]">
            <SafeImage
              src={service.heroImage}
              alt={service.heroImageAlt}
              aspectClass="aspect-[4/3]"
              roundedClass="rounded-[24px]"
              fallbackTitle={service.title}
              eager
            />
          </div>
        </div>
      </div>
    </section>
  );
}

export function ServiceDetailPage({ slug, onNavigate }: ServiceDetailPageProps) {
  const [openFaq, setOpenFaq] = useState<number>(0);
  const serviceIndex = CORE_SERVICES.findIndex((item) => item.slug === slug);
  const service = CORE_SERVICES[serviceIndex >= 0 ? serviceIndex : 0];
  const nextService = CORE_SERVICES[(serviceIndex + 1) % CORE_SERVICES.length];

  return (
    <div className="ax-reveal">
      <div className="bg-[#F6F7FA] border-b border-[#E3E7F0]">
        <div className="ax-container py-3.5 flex items-center justify-between text-[11px] ax-index text-[#52607A]">
          <button
            type="button"
            onClick={() => onNavigate('/services/')}
            className="inline-flex items-center gap-1.5 text-[#051635] hover:text-[#0037B1]"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>All Services</span>
          </button>
          <span className="hidden sm:inline">/services/{service.slug}/</span>
        </div>
      </div>

      <ServiceHero service={service} onNavigate={onNavigate} />

      {/* Scope & Problems */}
      <section className="py-16 md:py-22 bg-white">
        <div className="ax-container grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-6 space-y-6">
            <SectionKicker index="01" label="What's Included" />
            <h2 className="ax-poster-section text-[#051635]">Scope.</h2>
            <div className="divide-y divide-[#D5DBE7] border-t border-b border-[#D5DBE7]">
              {service.included.map((item, idx) => (
                <div key={item} className="py-4 flex items-center justify-between gap-4">
                  <span className="font-display text-lg font-semibold text-[#051635]">{item}</span>
                  <span className="ax-index text-[11px] text-[#0037B1]">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-6 space-y-6">
            <SectionKicker index="02" label="Challenges Solved" />
            <h2 className="ax-poster-section text-[#051635]">Why It Matters.</h2>
            <div className="space-y-4">
              {service.problems.map((problem, idx) => (
                <div key={problem.title} className="p-6 bg-[#F6F7FA] rounded-2xl space-y-1.5">
                  <span className="ax-index text-[10px] text-[#0037B1]">0{idx + 1}</span>
                  <h3 className="font-display text-lg font-bold text-[#051635]">{problem.title}</h3>
                  <p className="text-sm text-[#3A465C] leading-relaxed">{problem.detail}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Acid Lime Approach Strip */}
      <section className="py-16 bg-[#DFFA05] text-[#051635]">
        <div className="ax-container space-y-8">
          <SectionKicker index="03" label="Process" />
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {service.approach.map((step) => (
              <div key={step.step} className="bg-white rounded-2xl p-6 space-y-2">
                <span className="ax-index text-[10px] text-[#0037B1]">{step.step}</span>
                <h3 className="font-poster text-2xl uppercase">{step.title}</h3>
                <p className="text-sm text-[#3A465C] leading-relaxed">{step.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQs */}
      <section className="py-16 md:py-22 bg-[#F6F7FA]">
        <div className="ax-container grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-4 space-y-2">
            <SectionKicker index="04" label="FAQ" />
            <h2 className="ax-poster-section text-[#051635]">
              Quick <span className="ax-serif-accent text-[#0037B1] text-[1.08em]">answers.</span>
            </h2>
          </div>
          <div className="lg:col-span-8 border-t border-[#D5DBE7]">
            {service.faqs.map((faq, idx) => (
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

      {/* Bottom Enquiry + Next Service */}
      <section className="bg-[#0037B1] text-white py-16">
        <div className="ax-container space-y-10">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <h2 className="ax-poster-page text-white">
              Need <span className="ax-serif-accent text-[#DFFA05] text-[1.1em]">{service.shortTitle}</span>?
            </h2>
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => onNavigate(`/contact/?service=${encodeURIComponent(service.title)}`)}
                className="inline-flex items-center gap-2 px-7 py-4 rounded-full bg-[#DFFA05] text-[#051635] text-xs uppercase tracking-[0.08em] font-bold hover:bg-white transition-colors"
              >
                <span>Request Service</span>
                <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
              </button>
              <a
                href={buildWhatsAppUrl(`Hello AiAxis, I would like to enquire about ${service.title}.`)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-7 py-4 rounded-full border border-white/50 text-white text-xs uppercase tracking-[0.08em] font-semibold hover:bg-white hover:text-[#051635] transition-colors"
              >
                <span>WhatsApp</span>
              </a>
            </div>
          </div>

          <div className="pt-6 border-t border-white/20 flex items-center justify-between">
            <span className="ax-index text-[10px] text-white/65">Next Discipline</span>
            <button
              type="button"
              onClick={() => onNavigate(buildServicePath(nextService.slug))}
              className="inline-flex items-center gap-2 font-poster text-xl sm:text-2xl uppercase text-white hover:text-[#DFFA05] transition-colors"
            >
              <span>{nextService.shortTitle}</span>
              <ArrowRight className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
