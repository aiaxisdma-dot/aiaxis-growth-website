import React, { useEffect, useState } from 'react';
import {
  ArrowUpRight,
  CheckCircle2,
  Clock,
  Globe,
  Mail,
  MessageSquare,
  Trash2,
} from 'lucide-react';
import {
  deleteAuditLeadById,
  setAuditLeadStatus,
  subscribeToAuditLeadsForAdmin,
  type AuditLeadRecord,
} from '../../lib/firebase';
import {
  AUDIT_LEAD_STATUS_OPTIONS,
  buildContactHref,
  getAuditGoalLabel,
  normalizeWebsiteUrl,
  type AuditLeadStatus,
} from '../../lib/leads';

function formatLeadDate(item: AuditLeadRecord): string {
  if (!item.createdAt || typeof item.createdAt.toDate !== 'function') {
    return 'Recent';
  }
  try {
    return item.createdAt.toDate().toLocaleDateString('en-US', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  } catch {
    return 'Recent';
  }
}

export function AdminLeadsManager() {
  const [leads, setLeads] = useState<AuditLeadRecord[]>([]);
  const [filter, setFilter] = useState<'all' | AuditLeadStatus>('all');
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    const unsub = subscribeToAuditLeadsForAdmin(
      (items) => {
        setLeads(items);
        setError('');
      },
      () => {
        setError('Could not load private leads right now. Please refresh.');
      }
    );
    return unsub;
  }, []);

  const handleStatusChange = async (id: string, status: AuditLeadStatus) => {
    setBusyId(id);
    setMessage('');
    setError('');
    try {
      await setAuditLeadStatus(id, status);
      setMessage(`Lead marked as ${status}.`);
    } catch {
      setError('Could not update lead status right now.');
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (id: string) => {
    setBusyId(id);
    setMessage('');
    setError('');
    try {
      await deleteAuditLeadById(id);
      setMessage('Lead deleted.');
    } catch {
      setError('Could not delete this lead right now.');
    } finally {
      setBusyId(null);
    }
  };

  const counts = {
    all: leads.length,
    new: leads.filter((l) => l.status === 'new').length,
    contacted: leads.filter((l) => l.status === 'contacted').length,
    closed: leads.filter((l) => l.status === 'closed').length,
  };

  const visibleLeads =
    filter === 'all' ? leads : leads.filter((l) => l.status === filter);

  return (
    <div className="space-y-8">
      <div className="rounded-2xl bg-[#EEF2FA] border border-[#D4DCEB] px-5 py-4 text-xs text-[#31405C] leading-relaxed">
        <strong>Private Owner Vault:</strong> Free audit &amp; checklist unlock requests appear only here. Public visitors can submit their details to download the PDF, but cannot view or list any other submissions.
      </div>

      {error ? (
        <p role="alert" className="text-xs text-[#991B1B] bg-[#FEF2F2] border border-[#FECACA] rounded-xl px-4 py-3">
          {error}
        </p>
      ) : null}

      {message ? (
        <p role="status" className="inline-flex items-center gap-2 text-xs text-[#065F46] bg-[#ECFDF5] border border-[#A7F3D0] rounded-xl px-4 py-3">
          <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{message}</span>
        </p>
      ) : null}

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setFilter('all')}
          className={`px-4 py-2 rounded-full text-xs uppercase tracking-[0.07em] font-semibold transition-colors ${
            filter === 'all'
              ? 'bg-[#051635] text-white'
              : 'bg-white border border-[#D4DCEB] text-[#051635] hover:border-[#0037B1]'
          }`}
        >
          All ({counts.all})
        </button>
        {AUDIT_LEAD_STATUS_OPTIONS.map((opt) => (
          <button
            key={opt.value}
            type="button"
            onClick={() => setFilter(opt.value)}
            className={`px-4 py-2 rounded-full text-xs uppercase tracking-[0.07em] font-semibold transition-colors ${
              filter === opt.value
                ? 'bg-[#0037B1] text-white'
                : 'bg-white border border-[#D4DCEB] text-[#051635] hover:border-[#0037B1]'
            }`}
          >
            {opt.label} ({counts[opt.value]})
          </button>
        ))}
      </div>

      {visibleLeads.length === 0 ? (
        <div className="rounded-2xl bg-white border border-[#DCE1EC] p-7 text-sm text-[#5A667E]">
          {filter === 'all'
            ? 'No audit leads yet. New checklist unlock submissions will appear here automatically.'
            : `No leads marked as "${filter}".`}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {visibleLeads.map((lead) => {
            const contactHref = buildContactHref(lead.contact);
            const isEmail = lead.contact.includes('@');
            const safeSiteUrl = lead.websiteUrl ? normalizeWebsiteUrl(lead.websiteUrl) : '';

            return (
              <article
                key={lead.id}
                className={`rounded-[24px] p-6 sm:p-7 flex flex-col justify-between gap-5 border ${
                  lead.status === 'new'
                    ? 'bg-white border-[#0037B1]/35 shadow-[0_12px_30px_rgba(0,55,177,0.06)]'
                    : 'bg-white border-[#DCE1EC]'
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`inline-flex items-center gap-1.5 ax-index text-[10px] font-semibold ${
                        lead.status === 'new'
                          ? 'text-[#0037B1]'
                          : lead.status === 'contacted'
                            ? 'text-[#065F46]'
                            : 'text-[#5A667E]'
                      }`}
                    >
                      <Clock className="w-3 h-3" aria-hidden="true" />
                      {lead.status} · {formatLeadDate(lead)}
                    </span>
                    <span className="ax-index text-[10px] text-[#5A667E]">
                      {getAuditGoalLabel(lead.goal)}
                    </span>
                  </div>

                  <h3 className="font-poster text-2xl uppercase text-[#051635] leading-tight">
                    {lead.name}
                  </h3>

                  <div className="space-y-2 text-sm text-[#31405C]">
                    <div className="flex items-center gap-2">
                      {isEmail ? (
                        <Mail className="w-4 h-4 text-[#0037B1] shrink-0" aria-hidden="true" />
                      ) : (
                        <MessageSquare className="w-4 h-4 text-[#0037B1] shrink-0" aria-hidden="true" />
                      )}
                      {contactHref ? (
                        <a
                          href={contactHref}
                          target={isEmail ? undefined : '_blank'}
                          rel={isEmail ? undefined : 'noopener noreferrer'}
                          className="font-medium text-[#051635] hover:text-[#0037B1] break-all"
                        >
                          {lead.contact}
                        </a>
                      ) : (
                        <span className="break-all">{lead.contact}</span>
                      )}
                    </div>

                    {safeSiteUrl ? (
                      <div className="flex items-center gap-2">
                        <Globe className="w-4 h-4 text-[#5A667E] shrink-0" aria-hidden="true" />
                        <a
                          href={safeSiteUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-[#0037B1] hover:text-[#051635] break-all"
                        >
                          <span>{safeSiteUrl}</span>
                          <ArrowUpRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        </a>
                      </div>
                    ) : null}
                  </div>
                </div>

                <div className="pt-4 border-t border-[#ECEFF5] flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    {lead.status !== 'contacted' ? (
                      <button
                        type="button"
                        disabled={busyId === lead.id}
                        onClick={() => void handleStatusChange(lead.id, 'contacted')}
                        className="px-4 py-2 rounded-full bg-[#051635] text-white text-[11px] uppercase tracking-[0.06em] font-semibold hover:bg-[#0037B1] disabled:opacity-50 transition-colors"
                      >
                        Mark Contacted
                      </button>
                    ) : null}
                    {lead.status !== 'closed' ? (
                      <button
                        type="button"
                        disabled={busyId === lead.id}
                        onClick={() => void handleStatusChange(lead.id, 'closed')}
                        className="px-4 py-2 rounded-full border border-[#D4DCEB] text-[#051635] text-[11px] uppercase tracking-[0.06em] font-semibold hover:border-[#051635] disabled:opacity-50 transition-colors"
                      >
                        Close
                      </button>
                    ) : (
                      <button
                        type="button"
                        disabled={busyId === lead.id}
                        onClick={() => void handleStatusChange(lead.id, 'new')}
                        className="px-4 py-2 rounded-full border border-[#D4DCEB] text-[#051635] text-[11px] uppercase tracking-[0.06em] font-semibold hover:border-[#0037B1] disabled:opacity-50 transition-colors"
                      >
                        Reopen
                      </button>
                    )}
                  </div>

                  <button
                    type="button"
                    disabled={busyId === lead.id}
                    onClick={() => void handleDelete(lead.id)}
                    aria-label={`Delete lead from ${lead.name}`}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-[#FECACA] text-[#991B1B] text-[11px] uppercase tracking-[0.06em] font-semibold hover:bg-[#FEF2F2] disabled:opacity-50 transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Delete</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
