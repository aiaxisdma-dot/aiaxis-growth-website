import React, { useEffect, useState } from 'react';
import { ArrowUpRight, Check, Copy, Mail, MessageSquare } from 'lucide-react';
import { CORE_SERVICES, SITE_INFO } from '../../data/siteContent';
import {
  buildEnquiryMessage,
  buildMailtoUrl,
  buildWhatsAppUrl,
  hasEnquiryErrors,
  validateEnquiryForm,
  type EnquiryFormData,
  type EnquiryFormErrors,
} from '../../lib/contact';
import { SectionKicker } from '../ui/Primitives';
import { SocialLinks } from '../ui/SocialLinks';

interface ContactPageProps {
  initialService?: string;
}

const SERVICE_OPTIONS = [
  ...CORE_SERVICES.map((s) => s.title),
  'Multiple Services / Full Growth Plan',
  'General Business Enquiry',
];

export function ContactPage({ initialService = '' }: ContactPageProps) {
  const [form, setForm] = useState<EnquiryFormData>({
    name: '',
    businessName: '',
    email: '',
    whatsapp: '',
    service: SERVICE_OPTIONS.includes(initialService) ? initialService : '',
    description: '',
  });
  const [errors, setErrors] = useState<EnquiryFormErrors>({});
  const [submittedData, setSubmittedData] = useState<EnquiryFormData | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (initialService && SERVICE_OPTIONS.includes(initialService)) {
      setForm((prev) => ({ ...prev, service: initialService }));
    }
  }, [initialService]);

  const updateField = (field: keyof EnquiryFormData, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const validation = validateEnquiryForm(form);
    if (hasEnquiryErrors(validation)) {
      setErrors(validation);
      setSubmittedData(null);
      return;
    }
    setErrors({});
    setSubmittedData({ ...form });
  };

  const handleCopyDraft = async () => {
    if (!submittedData) return;
    try {
      await navigator.clipboard.writeText(buildEnquiryMessage(submittedData));
      setCopied(true);
      setTimeout(() => setCopied(false), 2400);
    } catch {
      setCopied(false);
    }
  };

  const inputClass = (field: keyof EnquiryFormData) =>
    `w-full px-4 py-3.5 rounded-xl border text-sm text-[#051635] bg-white placeholder:text-[#7B879B] focus:outline-none transition-colors ${
      errors[field]
        ? 'border-[#B91C1C] focus:border-[#B91C1C]'
        : 'border-[#D5DBE7] focus:border-[#0037B1]'
    }`;

  return (
    <div className="ax-reveal">
      <section className="grid grid-cols-1 lg:grid-cols-12 min-h-[760px]">
        {/* Left Electric Cobalt Poster Column */}
        <div className="lg:col-span-5 bg-[#0037B1] text-white p-8 sm:p-12 lg:p-14 flex flex-col justify-between gap-12">
          <div className="space-y-4">
            <SectionKicker index="Contact" label="Start A Project" tone="lime" />
            <h1 className="ax-poster-hero text-white leading-[0.88]">
              Let’s
              <br />
              <span className="ax-serif-accent text-[#DFFA05] text-[1.12em]">talk.</span>
            </h1>
            <p className="text-sm md:text-[15px] text-white/80 max-w-[34ch] leading-relaxed">
              Share your goal below or message directly on WhatsApp. Short brief, clear reply.
            </p>
          </div>

          <div className="space-y-3">
            <a
              href={buildWhatsAppUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-between rounded-2xl bg-[#051635] text-white px-6 py-4 hover:bg-[#DFFA05] hover:text-[#051635] transition-colors group"
            >
              <div>
                <span className="block ax-index text-[10px] opacity-65">WhatsApp</span>
                <span className="font-poster text-2xl tabular-nums">{SITE_INFO.whatsappDisplay}</span>
              </div>
              <MessageSquare className="w-5 h-5 text-[#DFFA05] group-hover:text-[#051635]" aria-hidden="true" />
            </a>

            <a
              href={`mailto:${SITE_INFO.email}`}
              className="flex items-center justify-between rounded-2xl bg-white/10 border border-white/25 px-6 py-4 hover:bg-white hover:text-[#051635] transition-colors"
            >
              <div>
                <span className="block ax-index text-[10px] opacity-75">Email</span>
                <span className="font-display font-bold break-all">{SITE_INFO.email}</span>
              </div>
              <Mail className="w-4 h-4 shrink-0" aria-hidden="true" />
            </a>

            <a
              href={SITE_INFO.website}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-between px-2 pt-2 text-xs ax-index text-white/80 hover:text-[#DFFA05]"
            >
              <span>aiaxisdma.com</span>
              <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
            </a>

            <div className="pt-4 px-2 space-y-2.5 border-t border-white/15">
              <span className="block ax-index text-[10px] text-white/65">Follow AiAxis</span>
              <SocialLinks variant="cobalt" />
            </div>
          </div>
        </div>

        {/* Right Crisp Enquiry Desk */}
        <div className="lg:col-span-7 bg-[#F6F7FA] p-8 sm:p-12 lg:p-16 flex items-center">
          <div className="w-full max-w-2xl mx-auto">
            {submittedData ? (
              <div className="space-y-6" data-testid="enquiry-confirmation">
                <div className="space-y-2">
                  <span className="ax-index text-[11px] text-[#0037B1]">Brief Prepared</span>
                  <h2 className="font-poster text-3xl sm:text-4xl uppercase text-[#051635]">
                    Ready to send, {submittedData.name}.
                  </h2>
                  <p className="text-sm text-[#3A465C] leading-relaxed">
                    <strong>Prototype notice:</strong> No email backend is connected on this demo — send your validated brief directly via WhatsApp or email below.
                  </p>
                </div>

                <dl className="bg-white rounded-2xl divide-y divide-[#ECEFF5] text-sm border border-[#DCE1EC]">
                  {[
                    ['Business', submittedData.businessName],
                    ['Email', submittedData.email],
                    ['WhatsApp', submittedData.whatsapp],
                    ['Service', submittedData.service],
                    ['Summary', submittedData.description],
                  ].map(([label, value]) => (
                    <div key={label} className="px-5 py-3.5 grid grid-cols-1 sm:grid-cols-3 gap-1">
                      <dt className="ax-index text-[10px] text-[#52607A] self-center">{label}</dt>
                      <dd className="sm:col-span-2 text-[#051635]">{value}</dd>
                    </div>
                  ))}
                </dl>

                <div className="flex flex-wrap gap-3">
                  <a
                    href={buildWhatsAppUrl(buildEnquiryMessage(submittedData))}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-[#051635] text-white text-xs uppercase tracking-[0.07em] font-bold hover:bg-[#0037B1]"
                  >
                    <span>Send on WhatsApp</span>
                    <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                  </a>
                  <a
                    href={buildMailtoUrl(submittedData)}
                    className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-[#0037B1] text-white text-xs uppercase tracking-[0.07em] font-bold hover:bg-[#051635]"
                  >
                    <Mail className="w-4 h-4" aria-hidden="true" />
                    <span>Open Email</span>
                  </a>
                  <button
                    type="button"
                    onClick={handleCopyDraft}
                    className="inline-flex items-center gap-2 px-5 py-3.5 rounded-full bg-white border border-[#D5DBE7] text-[#051635] text-xs uppercase tracking-[0.07em] font-semibold"
                  >
                    {copied ? (
                      <>
                        <Check className="w-4 h-4 text-[#0037B1]" aria-hidden="true" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4" aria-hidden="true" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => setSubmittedData(null)}
                  className="ax-index text-[11px] text-[#0037B1] hover:text-[#051635]"
                >
                  ← Edit Details
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-5">
                <div className="space-y-1 pb-2">
                  <h2 className="font-poster text-3xl uppercase text-[#051635]">Project Brief</h2>
                  <p className="text-xs text-[#5A667E]">
                    Fill in your details below and send directly on WhatsApp or email.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label htmlFor="enquiry-name" className="block ax-index text-[10px] text-[#051635]">
                      Full Name *
                    </label>
                    <input
                      id="enquiry-name"
                      name="name"
                      type="text"
                      value={form.name}
                      onChange={(e) => updateField('name', e.target.value)}
                      placeholder="Your name"
                      aria-invalid={Boolean(errors.name)}
                      className={inputClass('name')}
                    />
                    {errors.name ? <p role="alert" className="text-xs text-[#B91C1C]">{errors.name}</p> : null}
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="enquiry-business" className="block ax-index text-[10px] text-[#051635]">
                      Business Name *
                    </label>
                    <input
                      id="enquiry-business"
                      name="businessName"
                      type="text"
                      value={form.businessName}
                      onChange={(e) => updateField('businessName', e.target.value)}
                      placeholder="Your brand"
                      aria-invalid={Boolean(errors.businessName)}
                      className={inputClass('businessName')}
                    />
                    {errors.businessName ? <p role="alert" className="text-xs text-[#B91C1C]">{errors.businessName}</p> : null}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label htmlFor="enquiry-email" className="block ax-index text-[10px] text-[#051635]">
                      Email *
                    </label>
                    <input
                      id="enquiry-email"
                      name="email"
                      type="email"
                      value={form.email}
                      onChange={(e) => updateField('email', e.target.value)}
                      placeholder="name@business.com"
                      aria-invalid={Boolean(errors.email)}
                      className={inputClass('email')}
                    />
                    {errors.email ? <p role="alert" className="text-xs text-[#B91C1C]">{errors.email}</p> : null}
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="enquiry-whatsapp" className="block ax-index text-[10px] text-[#051635]">
                      WhatsApp *
                    </label>
                    <input
                      id="enquiry-whatsapp"
                      name="whatsapp"
                      type="tel"
                      value={form.whatsapp}
                      onChange={(e) => updateField('whatsapp', e.target.value)}
                      placeholder="e.g. +92 300 1234567"
                      aria-invalid={Boolean(errors.whatsapp)}
                      className={inputClass('whatsapp')}
                    />
                    {errors.whatsapp ? (
                      <p role="alert" className="text-xs text-[#B91C1C]">{errors.whatsapp}</p>
                    ) : (
                      <p className="text-[11px] text-[#647189]">
                        Include your country code (e.g. +92, +44, +1)
                      </p>
                    )}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="enquiry-service" className="block ax-index text-[10px] text-[#051635]">
                    Service *
                  </label>
                  <select
                    id="enquiry-service"
                    name="service"
                    value={form.service}
                    onChange={(e) => updateField('service', e.target.value)}
                    aria-invalid={Boolean(errors.service)}
                    className={inputClass('service')}
                  >
                    <option value="">Select a service</option>
                    {SERVICE_OPTIONS.map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </select>
                  {errors.service ? <p role="alert" className="text-xs text-[#B91C1C]">{errors.service}</p> : null}
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="enquiry-description" className="block ax-index text-[10px] text-[#051635]">
                    Brief *
                  </label>
                  <textarea
                    id="enquiry-description"
                    name="description"
                    rows={4}
                    value={form.description}
                    onChange={(e) => updateField('description', e.target.value)}
                    placeholder="Goals, timeline & current link."
                    aria-invalid={Boolean(errors.description)}
                    className={inputClass('description')}
                  />
                  {errors.description ? <p role="alert" className="text-xs text-[#B91C1C]">{errors.description}</p> : null}
                </div>

                <button
                  type="submit"
                  className="inline-flex items-center gap-2 px-8 py-4 rounded-full bg-[#051635] text-white text-xs uppercase tracking-[0.08em] font-bold hover:bg-[#0037B1] transition-colors"
                >
                  <span>Prepare Enquiry</span>
                  <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </form>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
