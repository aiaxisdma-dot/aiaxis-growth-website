import React, { useEffect, useState } from 'react';
import { type User } from 'firebase/auth';
import {
  CheckCircle2,
  Clock,
  LogOut,
  RotateCcw,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import {
  deleteReviewById,
  isVerifiedAdmin,
  setReviewModerationStatus,
  signInAdminWithGoogle,
  signOutAdmin,
  subscribeToAllReviewsForAdmin,
  subscribeToAuth,
  type PublishedReviewRecord,
} from '../../lib/firebase';
import { SectionKicker } from '../ui/Primitives';
import { ReviewerAvatar } from '../ui/ReviewerAvatar';
import { AdminEventsManager } from './AdminEventsManager';
import { AdminLeadsManager } from './AdminLeadsManager';

interface AdminReviewsPageProps {
  onNavigate: (path: string) => void;
  initialTab?: 'reviews' | 'events' | 'leads';
}

function formatReviewDate(item: PublishedReviewRecord): string {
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

export function AdminReviewsPage({ onNavigate, initialTab = 'reviews' }: AdminReviewsPageProps) {
  const [activeTab, setActiveTab] = useState<'reviews' | 'events' | 'leads'>(initialTab);
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [reviews, setReviews] = useState<PublishedReviewRecord[]>([]);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [authError, setAuthError] = useState('');
  const [actionMessage, setActionMessage] = useState('');

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  useEffect(() => {
    const unsub = subscribeToAuth((nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
    });
    return unsub;
  }, []);

  const adminAuthorized = isVerifiedAdmin(user);

  useEffect(() => {
    if (!adminAuthorized) {
      setReviews([]);
      return;
    }
    const unsub = subscribeToAllReviewsForAdmin(
      (items) => {
        setReviews(items);
      },
      () => {
        setAuthError('Could not load reviews right now. Please refresh.');
      }
    );
    return unsub;
  }, [adminAuthorized]);

  const handleSignIn = async () => {
    setAuthError('');
    try {
      await signInAdminWithGoogle();
    } catch (err) {
      const code =
        typeof err === 'object' && err !== null && 'code' in err
          ? String((err as { code?: unknown }).code ?? '')
          : '';
      if (err instanceof Error && err.message === 'UNAUTHORIZED_ADMIN_EMAIL') {
        setAuthError('Access denied — only the authorized owner account can sign in to approve reviews.');
      } else if (code === 'auth/unauthorized-domain') {
        setAuthError(
          `This domain (${window.location.hostname}) is not yet authorized in Firebase Authentication. Add it under Authentication → Settings → Authorized domains.`
        );
      } else if (code === 'auth/popup-blocked') {
        setAuthError('Your browser blocked the Google sign-in popup. Please allow popups for this site and try again.');
      } else if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
        setAuthError('Sign-in popup was closed before completing. Please try again.');
      } else {
        setAuthError(
          code
            ? `Google sign-in could not complete (${code}). Please try again.`
            : 'Google sign-in could not complete. Please allow popups and try again.'
        );
      }
    }
  };

  const handleApprove = async (id: string) => {
    setBusyId(id);
    setActionMessage('');
    try {
      await setReviewModerationStatus(id, 'approved');
      setActionMessage('Review approved and published live on the homepage.');
    } catch {
      setAuthError('Could not approve this review right now.');
    } finally {
      setBusyId(null);
    }
  };

  const handleMoveToPending = async (id: string) => {
    setBusyId(id);
    setActionMessage('');
    try {
      await setReviewModerationStatus(id, 'pending');
      setActionMessage('Review moved back to pending and hidden from the public carousel.');
    } catch {
      setAuthError('Could not update this review right now.');
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (id: string) => {
    setBusyId(id);
    setActionMessage('');
    try {
      await deleteReviewById(id);
      setActionMessage('Review deleted.');
    } catch {
      setAuthError('Could not delete this review right now.');
    } finally {
      setBusyId(null);
    }
  };

  const pendingReviews = reviews.filter((r) => r.status !== 'approved');
  const approvedReviews = reviews.filter((r) => r.status === 'approved');

  return (
    <div className="ax-reveal bg-[#F6F7FA] min-h-[75vh]">
      <section className="bg-[#051635] text-white py-14 md:py-20 border-b border-white/10">
        <div className="ax-container flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-3">
            <SectionKicker index="Admin" label="Owner Desk" tone="lime" />
            <h1 className="ax-poster-section text-white leading-[0.94]">
              Moderation{' '}
              <span className="ax-serif-accent text-[#DFFA05] text-[1.12em]">desk.</span>
            </h1>
            <p className="text-sm text-white/75 max-w-xl">
              Approve client reviews and publish workshops, upcoming events, photos, or YouTube videos from desktop or mobile.
            </p>
          </div>
          {user ? (
            <button
              type="button"
              onClick={() => void signOutAdmin()}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-white/30 text-white text-xs uppercase tracking-[0.08em] font-semibold hover:bg-white hover:text-[#051635] transition-colors self-start md:self-auto"
            >
              <LogOut className="w-4 h-4" aria-hidden="true" />
              <span>Sign Out</span>
            </button>
          ) : null}
        </div>
      </section>

      <section className="ax-container py-12 md:py-16">
        {!authReady ? (
          <div className="rounded-[24px] bg-white border border-[#DCE1EC] p-8 text-sm text-[#4D5A73]">
            Checking sign-in status...
          </div>
        ) : !user ? (
          <div className="max-w-lg rounded-[24px] bg-white border border-[#DCE1EC] p-8 sm:p-10 space-y-6">
            <div className="w-12 h-12 rounded-2xl bg-[#0037B1] text-white flex items-center justify-center">
              <ShieldCheck className="w-6 h-6" aria-hidden="true" />
            </div>
            <div className="space-y-2">
              <h2 className="font-poster text-3xl uppercase text-[#051635]">
                Owner Sign-In Required
              </h2>
              <p className="text-sm text-[#4D5A73] leading-relaxed">
                Sign in with the authorized owner Google account to review, approve, or remove submitted client reviews.
              </p>
            </div>
            {authError ? (
              <p role="alert" className="text-xs text-[#991B1B] bg-[#FEF2F2] border border-[#FECACA] rounded-xl px-4 py-2.5">
                {authError}
              </p>
            ) : null}
            <button
              type="button"
              onClick={handleSignIn}
              className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-[#051635] text-white text-xs uppercase tracking-[0.08em] font-bold hover:bg-[#0037B1] transition-colors"
            >
              <ShieldCheck className="w-4 h-4 text-[#DFFA05]" aria-hidden="true" />
              <span>Continue with Google</span>
            </button>
          </div>
        ) : !adminAuthorized ? (
          <div className="max-w-lg rounded-[24px] bg-white border border-[#FECACA] p-8 sm:p-10 space-y-5">
            <h2 className="font-poster text-2xl uppercase text-[#991B1B]">
              Access Restricted
            </h2>
            <p className="text-sm text-[#4D5A73] leading-relaxed">
              Signed in as <strong>{user.email}</strong>. Only the authorized owner account can approve or delete website reviews.
            </p>
            <button
              type="button"
              onClick={() => void signOutAdmin()}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#051635] text-white text-xs uppercase tracking-[0.08em] font-semibold"
            >
              <LogOut className="w-4 h-4" aria-hidden="true" />
              <span>Switch Account</span>
            </button>
          </div>
        ) : (
          <div className="space-y-10">
            <div
              role="tablist"
              aria-label="Owner Desk sections"
              className="flex items-center gap-7 border-b border-[#D5DBE7]"
            >
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'reviews'}
                onClick={() => setActiveTab('reviews')}
                className={`pb-3.5 text-xs uppercase tracking-[0.08em] font-bold relative whitespace-nowrap transition-colors ${
                  activeTab === 'reviews' ? 'text-[#0037B1]' : 'text-[#5A667E] hover:text-[#051635]'
                }`}
              >
                <span>Reviews ({reviews.length})</span>
                {activeTab === 'reviews' ? (
                  <span aria-hidden="true" className="absolute left-0 right-0 bottom-0 h-[2px] bg-[#0037B1]" />
                ) : null}
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'events'}
                onClick={() => setActiveTab('events')}
                className={`pb-3.5 text-xs uppercase tracking-[0.08em] font-bold relative whitespace-nowrap transition-colors ${
                  activeTab === 'events' ? 'text-[#0037B1]' : 'text-[#5A667E] hover:text-[#051635]'
                }`}
              >
                <span>Events &amp; Media</span>
                {activeTab === 'events' ? (
                  <span aria-hidden="true" className="absolute left-0 right-0 bottom-0 h-[2px] bg-[#0037B1]" />
                ) : null}
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'leads'}
                onClick={() => setActiveTab('leads')}
                className={`pb-3.5 text-xs uppercase tracking-[0.08em] font-bold relative whitespace-nowrap transition-colors ${
                  activeTab === 'leads' ? 'text-[#0037B1]' : 'text-[#5A667E] hover:text-[#051635]'
                }`}
              >
                <span>Leads</span>
                {activeTab === 'leads' ? (
                  <span aria-hidden="true" className="absolute left-0 right-0 bottom-0 h-[2px] bg-[#0037B1]" />
                ) : null}
              </button>
            </div>

            {activeTab === 'events' ? (
              <AdminEventsManager onNavigate={onNavigate} />
            ) : activeTab === 'leads' ? (
              <AdminLeadsManager />
            ) : (
            <div className="space-y-12">
            <div className="rounded-2xl bg-[#EEF2FA] border border-[#D4DCEB] px-5 py-4 text-xs text-[#31405C] leading-relaxed">
              <strong>Note on automatic email / WhatsApp alerts:</strong> Instant background notifications to email or WhatsApp require connecting an external messaging service API (such as Resend or WhatsApp Business API). In the meantime, every new review safely waits in the <strong>Pending Approval</strong> queue below and never goes live until you click <strong>Approve &amp; Publish</strong>.
            </div>

            {authError ? (
              <p role="alert" className="text-xs text-[#991B1B] bg-[#FEF2F2] border border-[#FECACA] rounded-xl px-4 py-3">
                {authError}
              </p>
            ) : null}

            {actionMessage ? (
              <p role="status" className="inline-flex items-center gap-2 text-xs text-[#065F46] bg-[#ECFDF5] border border-[#A7F3D0] rounded-xl px-4 py-3">
                <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{actionMessage}</span>
              </p>
            ) : null}

            {/* Pending Queue */}
            <div className="space-y-5">
              <div className="flex items-center justify-between gap-4 border-b border-[#D5DBE7] pb-3">
                <div className="flex items-center gap-2.5">
                  <Clock className="w-4 h-4 text-[#0037B1]" aria-hidden="true" />
                  <h2 className="font-poster text-2xl uppercase text-[#051635]">
                    Pending Approval ({pendingReviews.length})
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('/')}
                  className="ax-index text-[11px] text-[#0037B1] hover:text-[#051635]"
                >
                  View Homepage →
                </button>
              </div>

              {pendingReviews.length === 0 ? (
                <div className="rounded-2xl bg-white border border-[#DCE1EC] p-7 text-sm text-[#5A667E]">
                  No pending reviews right now. New submissions will appear here automatically.
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {pendingReviews.map((review) => (
                    <article
                      key={review.id}
                      className="rounded-[24px] bg-white border border-[#D4DCEB] p-6 sm:p-7 flex flex-col justify-between gap-6"
                    >
                      <div className="space-y-3">
                        <div className="flex items-center justify-between gap-2">
                          <span className="ax-index text-[10px] text-[#0037B1]">
                            Pending · {formatReviewDate(review)}
                          </span>
                          {review.service ? (
                            <span className="ax-index text-[10px] text-[#5A667E]">
                              {review.service}
                            </span>
                          ) : null}
                        </div>
                        <p className="text-sm text-[#1E293B] leading-relaxed">
                          “{review.quote}”
                        </p>
                        <div className="flex items-center gap-3 pt-1">
                          <ReviewerAvatar
                            name={review.name}
                            src={review.avatarUrl}
                            tone="light"
                            sizeClass="w-11 h-11"
                          />
                          <p className="font-poster text-xl uppercase text-[#051635] truncate">
                            {review.name}
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-3 pt-4 border-t border-[#ECEFF5]">
                        <button
                          type="button"
                          disabled={busyId === review.id}
                          onClick={() => void handleApprove(review.id)}
                          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#051635] text-white text-xs uppercase tracking-[0.07em] font-semibold hover:bg-[#0037B1] disabled:opacity-50 transition-colors"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#DFFA05]" aria-hidden="true" />
                          <span>Approve &amp; Publish</span>
                        </button>
                        <button
                          type="button"
                          disabled={busyId === review.id}
                          onClick={() => void handleDelete(review.id)}
                          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full border border-[#FECACA] text-[#991B1B] text-xs uppercase tracking-[0.07em] font-semibold hover:bg-[#FEF2F2] disabled:opacity-50 transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Delete</span>
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </div>

            {/* Approved / Published */}
            <div className="space-y-5">
              <div className="flex items-center gap-2.5 border-b border-[#D5DBE7] pb-3">
                <CheckCircle2 className="w-4 h-4 text-[#065F46]" aria-hidden="true" />
                <h2 className="font-poster text-2xl uppercase text-[#051635]">
                  Published on Site ({approvedReviews.length})
                </h2>
              </div>

              {approvedReviews.length === 0 ? (
                <div className="rounded-2xl bg-white border border-[#DCE1EC] p-7 text-sm text-[#5A667E]">
                  No approved reviews live yet. Approve a pending review above to show it on the homepage carousel.
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {approvedReviews.map((review) => (
                    <article
                      key={review.id}
                      className="rounded-[24px] bg-[#051635] text-white p-6 sm:p-7 flex flex-col justify-between gap-6"
                    >
                      <div className="space-y-3">
                        <div className="flex items-center justify-between gap-2">
                          <span className="ax-index text-[10px] text-[#DFFA05]">
                            Live · {formatReviewDate(review)}
                          </span>
                          {review.service ? (
                            <span className="ax-index text-[10px] text-white/65">
                              {review.service}
                            </span>
                          ) : null}
                        </div>
                        <p className="text-sm text-white/90 leading-relaxed">
                          “{review.quote}”
                        </p>
                        <div className="flex items-center gap-3 pt-1">
                          <ReviewerAvatar
                            name={review.name}
                            src={review.avatarUrl}
                            tone="navy"
                            sizeClass="w-11 h-11"
                          />
                          <p className="font-poster text-xl uppercase text-white truncate">
                            {review.name}
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-3 pt-4 border-t border-white/15">
                        <button
                          type="button"
                          disabled={busyId === review.id}
                          onClick={() => void handleMoveToPending(review.id)}
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-white/30 text-white text-xs uppercase tracking-[0.07em] font-semibold hover:bg-white hover:text-[#051635] disabled:opacity-50 transition-colors"
                        >
                          <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Hide / Unpublish</span>
                        </button>
                        <button
                          type="button"
                          disabled={busyId === review.id}
                          onClick={() => void handleDelete(review.id)}
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-[#FCA5A5]/50 text-[#FECACA] text-xs uppercase tracking-[0.07em] font-semibold hover:bg-[#991B1B] hover:text-white disabled:opacity-50 transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Delete</span>
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </div>
            </div>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
