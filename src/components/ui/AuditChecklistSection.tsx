import React, { useState } from 'react';
import {
  ArrowUpRight,
  CheckCircle2,
  Download,
  FileText,
  Lock,
  MessageSquare,
} from 'lucide-react';
import { buildWhatsAppUrl } from '../../lib/contact';
import {
  AUDIT_CHECKLIST_FILENAME,
  AUDIT_CHECKLIST_PDF_URL,
  AUDIT_GOAL_OPTIONS,
  buildAuditWhatsAppMessage,
  validateAuditLeadForm,
  type AuditGoal,
} from '../../lib/leads';
import { SectionKicker } from './Primitives';

const CHECKLIST_HIGHLIGHTS = [
  'Website speed, mobile UX & conversion clarity',
  'Local SEO, Google Business Profile & AI search readiness',
  'Social media visual consistency & enquiry paths',
  'Lead outreach & instant WhatsApp AI automation checks',
];

interface UnlockedLeadState {
  name: string;
  contact: string;
  websiteUrl: string;
  goal: AuditGoal;
}

export function AuditChecklistSection() {
  const [name, setName] = useState('');
  const [contact, setContact] = useState('');
  const [websiteUrl, setWebsiteUrl] = useState('');
  const [goal, setGoal] = useState<AuditGoal>('website');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [unlocked, setUnlocked] = useState<UnlockedLeadState | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const check = validateAuditLeadForm({ name, contact, websiteUrl, goal });
    if (!check.valid || !check.sanitized) {
      setError(check.error || 'Please check your details and try again.');
      return;
    }

    setSubmitting(true);
    try {
      const { submitAuditLead } = await import('../../lib/firebase');
      await submitAuditLead({
        ...check.sanitized,
        source: 'home-audit-section',
      });
      setUnlocked(check.sanitized);
    } catch (err) {
      setError(
        err instanceof Error && !err.message.startsWith('{')
          ? err.message
          : 'Could not unlock right now. Please try again in a moment.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const resetForm = () => {
    setUnlocked(null);
    setName('');
    setContact('');
    setWebsiteUrl('');
    setGoal('website');
    setError('');
  };

  return (
    <section
      id="free-audit"
      aria-labelledby="free-audit-heading"
      className="bg-[#051635] text-white py-16 md:py-24 border-y border-white/10"
    >
      <div className="ax-container grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
        {/* Left: Offer & Checklist Preview */}
        <div className="lg:col-span-6 space-y-6">
          <SectionKicker index="Free Guide" label="Audit & Checklist PDF" tone="lime" />

          <h2 id="free-audit-heading" className="ax-poster-section text-white leading-[0.94]">
            Get the 25-Point{' '}
            <span className="ax-serif-accent text-[#DFFA05] text-[1.12em]">audit.</span>
          </h2>

          <p className="text-sm sm:text-[15px] text-white/80 max-w-[46ch] leading-relaxed">
            Fill in 4 quick details to unlock the official AiAxis Digital Growth &amp; Audit Checklist PDF instantly — and request a free quick look at your website or social page.
          </p>

          <ul className="space-y-3 pt-2">
            {CHECKLIST_HIGHLIGHTS.map((item) => (
              <li key={item} className="flex items-start gap-3 text-sm text-white/88">
                <CheckCircle2
                  className="w-4 h-4 text-[#DFFA05] shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <span>{item}</span>
              </li>
            ))}
          </ul>

          <div className="pt-3 flex flex-wrap items-center gap-4 text-[11px] ax-index text-white/60">
            <span className="inline-flex items-center gap-1.5">
              <FileText className="w-3.5 h-3.5 text-[#DFFA05]" aria-hidden="true" />
              3-Page PDF · 117 KB
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Lock className="w-3.5 h-3.5 text-[#DFFA05]" aria-hidden="true" />
              Details stay strictly private
            </span>
          </div>
        </div>

        {/* Right: Intake Form / Same-Screen Instant Unlock */}
        <div className="lg:col-span-6">
          <div className="rounded-[26px] bg-white text-[#051635] p-6 sm:p-8 md:p-9 shadow-[0_24px_60px_rgba(0,0,0,0.28)]">
            {unlocked ? (
              <div
                className="space-y-6 ax-step-swap"
                role="status"
                data-testid="audit-unlocked-panel"
              >
                <div className="flex items-start gap-3.5">
                  <div className="w-11 h-11 rounded-2xl bg-[#ECFDF5] text-[#065F46] flex items-center justify-center shrink-0">
                    <CheckCircle2 className="w-6 h-6" aria-hidden="true" />
                  </div>
                  <div className="space-y-1">
                    <span className="ax-index text-[10px] text-[#0037B1]">Instant Unlock</span>
                    <h3 className="font-poster text-2xl sm:text-3xl uppercase text-[#051635] leading-none">
                      Your checklist is ready, {unlocked.name}.
                    </h3>
                    <p className="text-xs sm:text-sm text-[#4A5670] leading-relaxed pt-1">
                      Download your PDF below. Your free audit request has been saved privately for our team to review.
                    </p>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-3">
                  <a
                    href={AUDIT_CHECKLIST_PDF_URL}
                    download={AUDIT_CHECKLIST_FILENAME}
                    className="inline-flex flex-1 items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-[#051635] text-white text-xs uppercase tracking-[0.08em] font-bold hover:bg-[#0037B1] transition-colors"
                  >
                    <Download className="w-4 h-4 text-[#DFFA05]" aria-hidden="true" />
                    <span>Download Checklist PDF</span>
                  </a>
                  <a
                    href={buildWhatsAppUrl(buildAuditWhatsAppMessage(unlocked))}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-full bg-[#0037B1] text-white text-xs uppercase tracking-[0.08em] font-bold hover:bg-[#051635] transition-colors whitespace-nowrap"
                  >
                    <MessageSquare className="w-4 h-4" aria-hidden="true" />
                    <span>Chat on WhatsApp</span>
                  </a>
                </div>

                <div className="pt-3 border-t border-[#E6EAF2] flex items-center justify-between gap-3">
                  <a
                    href={AUDIT_CHECKLIST_PDF_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="ax-index text-[10px] text-[#0037B1] hover:text-[#051635] inline-flex items-center gap-1"
                  >
                    <span>Open PDF in Browser</span>
                    <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                  <button
                    type="button"
                    onClick={resetForm}
                    className="ax-index text-[10px] text-[#5A667E] hover:text-[#051635]"
                  >
                    Submit Another
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-4">
                <div className="space-y-1 pb-1">
                  <span className="ax-index text-[10px] text-[#0037B1]">Instant Access</span>
                  <h3 className="font-poster text-2xl sm:text-3xl uppercase text-[#051635] leading-none">
                    Free Audit &amp; Checklist
                  </h3>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <label className="block space-y-1.5">
                    <span className="block ax-index text-[10px] text-[#051635]">Name *</span>
                    <input
                      id="audit-name"
                      type="text"
                      required
                      maxLength={80}
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Your name"
                      className="w-full rounded-xl border border-[#D4DCEB] bg-[#F8F9FC] px-4 py-3 text-sm text-[#051635] placeholder:text-[#7B879B] focus:bg-white focus:border-[#0037B1] focus:outline-none"
                    />
                  </label>

                  <label className="block space-y-1.5">
                    <span className="block ax-index text-[10px] text-[#051635]">
                      WhatsApp or Email *
                    </span>
                    <input
                      id="audit-contact"
                      type="text"
                      required
                      maxLength={120}
                      value={contact}
                      onChange={(e) => setContact(e.target.value)}
                      placeholder="+92 300... or email"
                      className="w-full rounded-xl border border-[#D4DCEB] bg-[#F8F9FC] px-4 py-3 text-sm text-[#051635] placeholder:text-[#7B879B] focus:bg-white focus:border-[#0037B1] focus:outline-none"
                    />
                  </label>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <label className="block space-y-1.5">
                    <span className="block ax-index text-[10px] text-[#051635]">
                      Website / Page URL (Optional)
                    </span>
                    <input
                      id="audit-url"
                      type="text"
                      maxLength={200}
                      value={websiteUrl}
                      onChange={(e) => setWebsiteUrl(e.target.value)}
                      placeholder="yourbusiness.com"
                      className="w-full rounded-xl border border-[#D4DCEB] bg-[#F8F9FC] px-4 py-3 text-sm text-[#051635] placeholder:text-[#7B879B] focus:bg-white focus:border-[#0037B1] focus:outline-none"
                    />
                  </label>

                  <label className="block space-y-1.5">
                    <span className="block ax-index text-[10px] text-[#051635]">Main Goal *</span>
                    <select
                      id="audit-goal"
                      value={goal}
                      onChange={(e) => setGoal(e.target.value as AuditGoal)}
                      className="w-full rounded-xl border border-[#D4DCEB] bg-[#F8F9FC] px-4 py-3 text-sm text-[#051635] focus:bg-white focus:border-[#0037B1] focus:outline-none"
                    >
                      {AUDIT_GOAL_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>

                {error ? (
                  <p
                    role="alert"
                    className="text-xs text-[#991B1B] bg-[#FEF2F2] border border-[#FECACA] rounded-xl px-4 py-2.5"
                  >
                    {error}
                  </p>
                ) : null}

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-[#051635] text-white text-xs uppercase tracking-[0.08em] font-bold hover:bg-[#0037B1] disabled:opacity-60 transition-colors"
                >
                  <Download className="w-4 h-4 text-[#DFFA05]" aria-hidden="true" />
                  <span>
                    {submitting
                      ? 'Unlocking Checklist...'
                      : 'Unlock Free Checklist & Request Audit'}
                  </span>
                </button>

                <p className="text-[11px] text-center text-[#5A667E]">
                  No spam. PDF unlocks right here immediately after submit.
                </p>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
