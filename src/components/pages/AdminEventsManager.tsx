import React, { useEffect, useState } from 'react';
import {
  Calendar,
  CheckCircle2,
  Eye,
  EyeOff,
  Images,
  Mic,
  Pencil,
  Plus,
  Radio,
  Trash2,
  Video,
  X,
} from 'lucide-react';
import { STATIC_EVENTS } from '../../data/siteContent';
import {
  EVENT_CATEGORY_LABELS,
  buildYouTubeThumbUrl,
  extractYouTubeId,
  formatEventDate,
  getEventPhotos,
  isSafeHttpsUrl,
  isSafeMediaUrl,
  mergeEventsPreferringLive,
  type EventCategory,
  type EventItem,
  type EventStatus,
} from '../../lib/events';
import {
  createEventItem,
  deleteEventById,
  subscribeToAllEventsForAdmin,
  updateEventItem,
} from '../../lib/firebase';

interface AdminEventsManagerProps {
  onNavigate: (path: string) => void;
}

const EMPTY_FORM = {
  title: '',
  category: 'workshop' as EventCategory,
  status: 'upcoming' as EventStatus,
  eventDate: '',
  location: '',
  facilitator: '',
  summary: '',
  imageUrl: '',
  galleryUrls: [] as string[],
  videoUrl: '',
  isLive: false,
  liveUrl: '',
  registrationUrl: '',
};

export function AdminEventsManager({ onNavigate }: AdminEventsManagerProps) {
  const [events, setEvents] = useState<EventItem[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingStaticSource, setEditingStaticSource] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [newGalleryUrl, setNewGalleryUrl] = useState('');
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [statusMsg, setStatusMsg] = useState('');

  useEffect(() => {
    const unsub = subscribeToAllEventsForAdmin(
      (items) => {
        setEvents(items);
      },
      () => {
        setErrorMsg('Could not load events right now. Please refresh.');
      }
    );
    return unsub;
  }, []);

  const resetForm = () => {
    setForm(EMPTY_FORM);
    setNewGalleryUrl('');
    setEditingId(null);
    setEditingStaticSource(false);
    setShowForm(false);
    setErrorMsg('');
  };

  const openEdit = (item: EventItem) => {
    setErrorMsg('');
    setStatusMsg('');
    setNewGalleryUrl('');
    const isStatic = item.source === 'static';
    setEditingId(isStatic ? null : item.id);
    setEditingStaticSource(isStatic);
    setForm({
      title: item.title,
      category: item.category,
      status: item.status,
      eventDate: item.eventDate,
      location: item.location,
      facilitator: item.facilitator ?? '',
      summary: item.summary,
      imageUrl: item.imageUrl,
      galleryUrls: [...(item.galleryUrls ?? [])].filter((u) => isSafeMediaUrl(u)).slice(0, 6),
      videoUrl: item.videoUrl,
      isLive: Boolean(item.isLive),
      liveUrl: item.liveUrl ?? '',
      registrationUrl: item.registrationUrl,
    });
    setShowForm(true);
    window.scrollTo({ top: 180, behavior: 'smooth' });
  };

  const handleAddGalleryPhoto = () => {
    const candidate = newGalleryUrl.trim();
    if (!candidate) return;
    if (!isSafeMediaUrl(candidate)) {
      setErrorMsg('Gallery photo URL must start with https:// or /assets/.');
      return;
    }
    if (form.galleryUrls.length >= 6) {
      setErrorMsg('Maximum 6 extra gallery photos allowed per event.');
      return;
    }
    if (form.galleryUrls.includes(candidate)) {
      setErrorMsg('This photo is already added to this event.');
      return;
    }
    setErrorMsg('');
    setForm((prev) => ({ ...prev, galleryUrls: [...prev.galleryUrls, candidate] }));
    setNewGalleryUrl('');
  };

  const handleRemoveGalleryPhoto = (urlToRemove: string) => {
    setForm((prev) => ({
      ...prev,
      galleryUrls: prev.galleryUrls.filter((url) => url !== urlToRemove),
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setStatusMsg('');

    const title = form.title.trim();
    const summary = form.summary.trim();
    const imageUrl = form.imageUrl.trim();
    const videoUrl = form.videoUrl.trim();
    const liveUrl = form.liveUrl.trim();
    const registrationUrl = form.registrationUrl.trim();
    const galleryUrls = form.galleryUrls.filter((u) => isSafeMediaUrl(u)).slice(0, 6);

    if (title.length < 3 || title.length > 120) {
      setErrorMsg('Please enter a title (3 to 120 characters).');
      return;
    }
    if (summary.length < 10 || summary.length > 600) {
      setErrorMsg('Please enter a short summary (10 to 600 characters).');
      return;
    }
    if (imageUrl && !isSafeMediaUrl(imageUrl)) {
      setErrorMsg('Cover photo URL must start with https:// or /assets/.');
      return;
    }
    if (videoUrl && !isSafeHttpsUrl(videoUrl)) {
      setErrorMsg('Video link must start with https:// (e.g. YouTube URL).');
      return;
    }
    if (liveUrl && !isSafeHttpsUrl(liveUrl)) {
      setErrorMsg('Live link must start with https:// (YouTube Live, Zoom, Meet, or Facebook Live).');
      return;
    }
    if (form.isLive && !liveUrl && !extractYouTubeId(videoUrl)) {
      setErrorMsg('Please paste a Live link (or YouTube URL) before turning LIVE ON.');
      return;
    }
    if (registrationUrl && !isSafeHttpsUrl(registrationUrl)) {
      setErrorMsg('Registration link must start with https://.');
      return;
    }

    const payload = {
      title,
      category: form.category,
      status: form.status,
      eventDate: form.eventDate.trim(),
      location: form.location.trim(),
      facilitator: form.facilitator.trim(),
      summary,
      imageUrl,
      galleryUrls,
      videoUrl,
      isLive: form.isLive,
      liveUrl,
      registrationUrl,
    };

    setSaving(true);
    try {
      if (editingId) {
        await updateEventItem(editingId, payload);
        setStatusMsg('Event updated live on the Events page.');
      } else {
        await createEventItem(payload);
        setStatusMsg(
          payload.status === 'hidden'
            ? 'Saved as hidden draft.'
            : 'Published live on the Events page.'
        );
      }
      resetForm();
    } catch (err) {
      setErrorMsg(
        err instanceof Error && !err.message.startsWith('{')
          ? err.message
          : 'Could not save event right now. Please try again.'
      );
    } finally {
      setSaving(false);
    }
  };

  const handleQuickStatus = async (item: EventItem, nextStatus: EventStatus) => {
    setBusyId(item.id);
    setErrorMsg('');
    setStatusMsg('');
    try {
      await updateEventItem(item.id, {
        title: item.title,
        category: item.category,
        status: nextStatus,
        eventDate: item.eventDate,
        location: item.location,
        facilitator: item.facilitator ?? '',
        summary: item.summary,
        imageUrl: item.imageUrl,
        galleryUrls: item.galleryUrls,
        videoUrl: item.videoUrl,
        isLive: nextStatus === 'upcoming' ? Boolean(item.isLive) : false,
        liveUrl: item.liveUrl ?? '',
        registrationUrl: item.registrationUrl,
      });
      setStatusMsg(`Updated status to "${nextStatus}".`);
    } catch {
      setErrorMsg('Could not update event status right now.');
    } finally {
      setBusyId(null);
    }
  };

  const handleToggleLive = async (item: EventItem) => {
    const nextLive = !item.isLive;
    if (nextLive && !isSafeHttpsUrl(item.liveUrl ?? '') && !extractYouTubeId(item.videoUrl)) {
      setErrorMsg('Add a Live link or YouTube URL in Edit before turning LIVE ON.');
      return;
    }
    setBusyId(item.id);
    setErrorMsg('');
    setStatusMsg('');
    try {
      await updateEventItem(item.id, {
        title: item.title,
        category: item.category,
        status: nextLive && item.status === 'hidden' ? 'upcoming' : item.status,
        eventDate: item.eventDate,
        location: item.location,
        facilitator: item.facilitator ?? '',
        summary: item.summary,
        imageUrl: item.imageUrl,
        galleryUrls: item.galleryUrls,
        videoUrl: item.videoUrl,
        isLive: nextLive,
        liveUrl: item.liveUrl ?? '',
        registrationUrl: item.registrationUrl,
      });
      setStatusMsg(nextLive ? 'Event is now LIVE with a red Join Live button.' : 'Live badge turned off.');
    } catch {
      setErrorMsg('Could not toggle live status right now.');
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (id: string) => {
    setBusyId(id);
    setErrorMsg('');
    setStatusMsg('');
    try {
      await deleteEventById(id);
      setStatusMsg('Event deleted.');
      if (editingId === id) {
        resetForm();
      }
    } catch {
      setErrorMsg('Could not delete event right now.');
    } finally {
      setBusyId(null);
    }
  };

  const mergedEvents = mergeEventsPreferringLive(events, STATIC_EVENTS);
  const youtubePreviewId = extractYouTubeId(form.videoUrl);
  const youtubePreviewThumb = buildYouTubeThumbUrl(form.videoUrl);
  const inputClass =
    'w-full rounded-xl border border-[#CED6E4] bg-[#F8F9FC] px-4 py-3 text-sm text-[#051635] focus:bg-white focus:border-[#0037B1] focus:outline-none';

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#D5DBE7] pb-5">
        <div className="space-y-1">
          <h2 className="font-poster text-2xl sm:text-3xl uppercase text-[#051635]">
            Events, Photos &amp; Videos ({mergedEvents.length})
          </h2>
          <p className="text-xs text-[#4D5A73] max-w-2xl">
            Manage workshops, programs, and YouTube highlights straight from your phone or laptop — changes appear live on <strong>/events/</strong> without redeploying.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => onNavigate('/events/')}
            className="ax-index text-[11px] text-[#0037B1] hover:text-[#051635]"
          >
            View Events Page →
          </button>
          <button
            type="button"
            onClick={() => {
              if (showForm && !editingId) {
                resetForm();
              } else {
                setEditingId(null);
                setForm(EMPTY_FORM);
                setErrorMsg('');
                setStatusMsg('');
                setShowForm(true);
              }
            }}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#051635] text-white text-xs uppercase tracking-[0.08em] font-bold hover:bg-[#0037B1] transition-colors"
          >
            {showForm && !editingId ? (
              <>
                <X className="w-4 h-4" aria-hidden="true" />
                <span>Close</span>
              </>
            ) : (
              <>
                <Plus className="w-4 h-4 text-[#DFFA05]" aria-hidden="true" />
                <span>Add Event / Video</span>
              </>
            )}
          </button>
        </div>
      </div>

      <div className="rounded-2xl bg-[#EEF2FA] border border-[#D4DCEB] px-5 py-3.5 text-xs text-[#31405C] leading-relaxed">
        <strong>Free media tip:</strong> Paste a <strong>YouTube link</strong> (Public or Unlisted) for videos — fast &amp; unlimited free playback. For photos, paste any <strong>https://</strong> photo link (Cloudflare R2, Cloudinary, etc.) or send photos in AI Studio for WebP upload.
      </div>

      {errorMsg ? (
        <p role="alert" className="text-xs text-[#991B1B] bg-[#FEF2F2] border border-[#FECACA] rounded-xl px-4 py-3">
          {errorMsg}
        </p>
      ) : null}

      {statusMsg ? (
        <p role="status" className="inline-flex items-center gap-2 text-xs text-[#065F46] bg-[#ECFDF5] border border-[#A7F3D0] rounded-xl px-4 py-3">
          <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{statusMsg}</span>
        </p>
      ) : null}

      {showForm ? (
        <form
          onSubmit={handleSubmit}
          noValidate
          className="rounded-[24px] bg-white border border-[#D4DCEB] p-6 sm:p-8 space-y-5 shadow-[0_14px_38px_rgba(5,22,53,0.06)]"
        >
          <div className="flex items-center justify-between gap-4 border-b border-[#ECEFF5] pb-4">
            <h3 className="font-poster text-2xl uppercase text-[#051635]">
              {editingId || editingStaticSource ? 'Edit Event & Media' : 'Add New Event / Video'}
            </h3>
            <button
              type="button"
              onClick={resetForm}
              className="text-xs ax-index text-[#5A667E] hover:text-[#051635]"
            >
              Cancel
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <label className="block space-y-1.5 md:col-span-2">
              <span className="ax-index text-[10px] text-[#4D5A73]">Title *</span>
              <input
                type="text"
                maxLength={120}
                value={form.title}
                onChange={(e) => setForm((prev) => ({ ...prev, title: e.target.value }))}
                placeholder="e.g. Digital Growth Workshop for Small Businesses"
                className={inputClass}
              />
            </label>

            <label className="block space-y-1.5">
              <span className="ax-index text-[10px] text-[#4D5A73]">Type *</span>
              <select
                value={form.category}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, category: e.target.value as EventCategory }))
                }
                className={inputClass}
              >
                <option value="workshop">Workshop</option>
                <option value="program">Program</option>
                <option value="event">Event</option>
                <option value="video">Video</option>
              </select>
            </label>

            <label className="block space-y-1.5">
              <span className="ax-index text-[10px] text-[#4D5A73]">Visibility Status *</span>
              <select
                value={form.status}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, status: e.target.value as EventStatus }))
                }
                className={inputClass}
              >
                <option value="upcoming">Upcoming (Live + Homepage Banner)</option>
                <option value="past">Past Program (Live in Events)</option>
                <option value="hidden">Hidden (Draft Only)</option>
              </select>
            </label>

            <label className="block space-y-1.5">
              <span className="ax-index text-[10px] text-[#4D5A73]">Date (Optional)</span>
              <input
                type="date"
                value={form.eventDate}
                onChange={(e) => setForm((prev) => ({ ...prev, eventDate: e.target.value }))}
                className={inputClass}
              />
            </label>

            <label className="block space-y-1.5">
              <span className="ax-index text-[10px] text-[#4D5A73]">Location / Format (Optional)</span>
              <input
                type="text"
                maxLength={100}
                value={form.location}
                onChange={(e) => setForm((prev) => ({ ...prev, location: e.target.value }))}
                placeholder="e.g. Online · Zoom or City Venue"
                className={inputClass}
              />
            </label>

            <label className="block space-y-1.5 md:col-span-2">
              <span className="ax-index text-[10px] text-[#4D5A73]">
                Facilitator / Speaker (Optional — Highlighted in Lime)
              </span>
              <input
                type="text"
                maxLength={100}
                value={form.facilitator}
                onChange={(e) => setForm((prev) => ({ ...prev, facilitator: e.target.value }))}
                placeholder="e.g. Kashif Wazir, Growth Director"
                className={inputClass}
              />
            </label>
          </div>

          <label className="block space-y-1.5">
            <span className="flex items-center justify-between ax-index text-[10px] text-[#4D5A73]">
              <span>Summary / Agenda *</span>
              <span>{form.summary.length}/600</span>
            </span>
            <textarea
              rows={3}
              maxLength={600}
              value={form.summary}
              onChange={(e) => setForm((prev) => ({ ...prev, summary: e.target.value }))}
              placeholder="Short description of what attendees will learn or what happened..."
              className={`${inputClass} resize-y`}
            />
          </label>

          <div className="rounded-2xl border border-[#D4DCEB] bg-[#F8F9FC] p-4 sm:p-5 space-y-5">
            <div className="space-y-0.5">
              <span className="inline-flex items-center gap-1.5 ax-index text-[10px] text-[#0037B1]">
                <Images className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Event Photos &amp; Video (Saved Inside This Event)</span>
              </span>
              <p className="text-xs text-[#4D5A73]">
                Add or remove photos and the recap video right here — each item stays inside this exact event.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {/* Cover Photo with live preview + 1-tap Remove */}
              <div className="space-y-2.5">
                <span className="block ax-index text-[10px] text-[#4D5A73]">Cover Photo URL (Optional)</span>
                <input
                  type="url"
                  maxLength={500}
                  value={form.imageUrl}
                  onChange={(e) => setForm((prev) => ({ ...prev, imageUrl: e.target.value }))}
                  placeholder="https://... or /assets/webp/..."
                  className={inputClass}
                />
                {form.imageUrl && isSafeMediaUrl(form.imageUrl) ? (
                  <div className="flex items-center gap-3 rounded-xl bg-white border border-[#DCE1EC] p-2">
                    <img
                      src={form.imageUrl}
                      alt="Cover preview"
                      className="w-16 h-16 rounded-lg object-cover shrink-0 bg-[#F1F3F8]"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-semibold text-[#051635]">Cover Photo Attached</p>
                      <p className="text-[11px] text-[#5A667E] truncate">{form.imageUrl}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setForm((prev) => ({ ...prev, imageUrl: '' }))}
                      aria-label="Remove cover photo"
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full border border-[#FECACA] bg-[#FEF2F2] text-[#991B1B] text-[10px] uppercase tracking-[0.06em] font-bold hover:bg-[#DC2626] hover:text-white transition-colors shrink-0"
                    >
                      <Trash2 className="w-3 h-3" aria-hidden="true" />
                      <span>Remove</span>
                    </button>
                  </div>
                ) : null}
              </div>

              {/* YouTube Video with live thumbnail + 1-tap Remove */}
              <div className="space-y-2.5">
                <span className="block ax-index text-[10px] text-[#4D5A73]">YouTube Video URL (Optional)</span>
                <input
                  type="url"
                  maxLength={500}
                  value={form.videoUrl}
                  onChange={(e) => setForm((prev) => ({ ...prev, videoUrl: e.target.value }))}
                  placeholder="https://youtu.be/... or youtube.com/watch?v=..."
                  className={inputClass}
                />
                {form.videoUrl && youtubePreviewId && youtubePreviewThumb ? (
                  <div className="flex items-center gap-3 rounded-xl bg-white border border-[#DCE1EC] p-2">
                    <img
                      src={youtubePreviewThumb}
                      alt="YouTube video preview"
                      className="w-20 h-14 rounded-lg object-cover shrink-0 bg-[#071022]"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="inline-flex items-center gap-1 text-xs font-semibold text-[#065F46]">
                        <Video className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Video Attached</span>
                      </p>
                      <p className="text-[11px] text-[#5A667E] truncate">{form.videoUrl}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setForm((prev) => ({ ...prev, videoUrl: '' }))}
                      aria-label="Remove video"
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full border border-[#FECACA] bg-[#FEF2F2] text-[#991B1B] text-[10px] uppercase tracking-[0.06em] font-bold hover:bg-[#DC2626] hover:text-white transition-colors shrink-0"
                    >
                      <Trash2 className="w-3 h-3" aria-hidden="true" />
                      <span>Remove</span>
                    </button>
                  </div>
                ) : null}
              </div>
            </div>

            {/* Individual Gallery Photos with per-photo Delete button */}
            <div className="space-y-3 pt-2 border-t border-[#E2E7F0]">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="ax-index text-[10px] text-[#4D5A73]">
                  Event Gallery Photos ({form.galleryUrls.length}/6)
                </span>
                <span className="text-[11px] text-[#5A667E]">
                  Best format: WebP (Cloudinary f_auto,q_auto or /assets/webp/...)
                </span>
              </div>

              <div className="flex flex-col sm:flex-row gap-2.5">
                <input
                  type="url"
                  maxLength={500}
                  value={newGalleryUrl}
                  onChange={(e) => setNewGalleryUrl(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddGalleryPhoto();
                    }
                  }}
                  placeholder="Paste https://... or /assets/webp/... photo URL"
                  className={`${inputClass} flex-1`}
                />
                <button
                  type="button"
                  onClick={handleAddGalleryPhoto}
                  disabled={form.galleryUrls.length >= 6}
                  className="inline-flex items-center justify-center gap-1.5 px-5 py-3 rounded-xl bg-[#0037B1] text-white text-xs uppercase tracking-[0.07em] font-bold hover:bg-[#051635] disabled:opacity-50 transition-colors shrink-0"
                >
                  <Plus className="w-4 h-4" aria-hidden="true" />
                  <span>Add Photo</span>
                </button>
              </div>

              {form.galleryUrls.length > 0 ? (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
                  {form.galleryUrls.map((photoUrl, idx) => (
                    <div
                      key={`${photoUrl}-${idx}`}
                      className="relative group rounded-xl overflow-hidden bg-white border border-[#D4DCEB] aspect-square"
                    >
                      <img
                        src={photoUrl}
                        alt={`Event gallery photo ${idx + 1}`}
                        className="w-full h-full object-cover"
                      />
                      <button
                        type="button"
                        onClick={() => handleRemoveGalleryPhoto(photoUrl)}
                        aria-label={`Delete gallery photo ${idx + 1}`}
                        className="absolute top-1.5 right-1.5 w-7 h-7 rounded-full bg-[#DC2626] text-white flex items-center justify-center shadow-md hover:bg-[#991B1B] transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  ))}
                </div>
              ) : null}
            </div>
          </div>

          <label className="block space-y-1.5">
            <span className="ax-index text-[10px] text-[#4D5A73]">
              Registration Link (Optional — WhatsApp is added automatically)
            </span>
            <input
              type="url"
              maxLength={500}
              value={form.registrationUrl}
              onChange={(e) => setForm((prev) => ({ ...prev, registrationUrl: e.target.value }))}
              placeholder="https://forms.gle/..."
              className={inputClass}
            />
          </label>

          <div className="rounded-2xl border border-[#FECACA] bg-[#FEF2F2] p-4 sm:p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="space-y-0.5">
                <span className="inline-flex items-center gap-1.5 ax-index text-[10px] text-[#B91C1C]">
                  <Radio className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Live Broadcast / Join Live</span>
                </span>
                <p className="text-xs text-[#7F1D1D]">
                  Paste a YouTube Live, Zoom, Google Meet, or Facebook Live link — then switch LIVE ON when you start.
                </p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={form.isLive}
                onClick={() => setForm((prev) => ({ ...prev, isLive: !prev.isLive }))}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs uppercase tracking-[0.07em] font-bold transition-colors ${
                  form.isLive
                    ? 'bg-[#DC2626] text-white hover:bg-[#B91C1C]'
                    : 'bg-white border border-[#FCA5A5] text-[#991B1B] hover:bg-[#FEE2E2]'
                }`}
              >
                <span
                  className={`w-2 h-2 rounded-full ${
                    form.isLive ? 'bg-white' : 'bg-[#DC2626]/40'
                  }`}
                  aria-hidden="true"
                />
                <span>{form.isLive ? 'LIVE ON' : 'Go Live: OFF'}</span>
              </button>
            </div>

            <label className="block space-y-1.5">
              <span className="ax-index text-[10px] text-[#7F1D1D]">
                Live Stream / Meeting Link (Optional)
              </span>
              <input
                type="url"
                maxLength={500}
                value={form.liveUrl}
                onChange={(e) => setForm((prev) => ({ ...prev, liveUrl: e.target.value }))}
                placeholder="https://www.youtube.com/live/... or https://zoom.us/j/..."
                className="w-full rounded-xl border border-[#FCA5A5] bg-white px-4 py-3 text-sm text-[#051635] focus:border-[#DC2626] focus:outline-none"
              />
            </label>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 px-7 py-3 rounded-full bg-[#051635] text-white text-xs uppercase tracking-[0.08em] font-bold hover:bg-[#0037B1] disabled:opacity-60 transition-colors"
            >
              <CheckCircle2 className="w-4 h-4 text-[#DFFA05]" aria-hidden="true" />
              <span>{saving ? 'Saving...' : editingId ? 'Save Changes' : 'Save Event'}</span>
            </button>
            <button
              type="button"
              onClick={resetForm}
              className="px-5 py-3 rounded-full border border-[#CED6E4] text-[#051635] text-xs uppercase tracking-[0.08em] font-semibold"
            >
              Cancel
            </button>
          </div>
        </form>
      ) : null}

      {mergedEvents.length === 0 ? (
        <div className="rounded-2xl bg-white border border-[#DCE1EC] p-8 text-sm text-[#5A667E]">
          No events added yet. Tap <strong>Add Event / Video</strong> above anytime — even from your phone.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {mergedEvents.map((item) => {
            const isStatic = item.source === 'static';
            const isUpcoming = item.status === 'upcoming';
            const isHidden = item.status === 'hidden';
            const dateLabel = formatEventDate(item.eventDate);
            const photoCount = getEventPhotos(item).length;
            const hasVideo = Boolean(extractYouTubeId(item.videoUrl));

            return (
              <article
                key={item.id}
                className={`rounded-[24px] p-6 sm:p-7 border flex flex-col justify-between gap-5 ${
                  isUpcoming
                    ? 'bg-[#051635] text-white border-[#051635]'
                    : isHidden
                      ? 'bg-[#F1F3F8] text-[#4D5A73] border-[#D5DBE7]'
                      : 'bg-white text-[#051635] border-[#DCE1EC]'
                }`}
              >
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span
                      className={`inline-flex items-center gap-1.5 ax-index text-[10px] ${
                        item.isLive
                          ? isUpcoming
                            ? 'text-[#86EFAC] font-bold'
                            : 'text-[#15803D] font-bold'
                          : isUpcoming
                            ? 'text-[#DFFA05]'
                            : isHidden
                              ? 'text-[#64748B]'
                              : 'text-[#0037B1]'
                      }`}
                    >
                      {item.isLive ? <Radio className="w-3 h-3 text-[#22C55E]" aria-hidden="true" /> : null}
                      {item.isLive ? 'LIVE NOW' : item.status.toUpperCase()} · {EVENT_CATEGORY_LABELS[item.category]}
                    </span>
                    {dateLabel ? (
                      <span className="inline-flex items-center gap-1 ax-index text-[10px] opacity-75">
                        <Calendar className="w-3 h-3" aria-hidden="true" />
                        {dateLabel}
                      </span>
                    ) : null}
                  </div>

                  <h3 className="font-poster text-2xl uppercase leading-tight">{item.title}</h3>
                  {item.facilitator ? (
                    <div>
                      <span
                        className={`inline-flex flex-wrap items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-semibold ${
                          isUpcoming
                            ? 'bg-[#DFFA05]/15 border border-[#DFFA05]/45 text-white'
                            : 'bg-[#051635] text-white'
                        }`}
                      >
                        <Mic className="w-3 h-3 shrink-0 text-[#DFFA05]" aria-hidden="true" />
                        <span className="text-[#DFFA05] uppercase text-[10px] tracking-[0.06em]">Facilitator:</span>
                        <span>{item.facilitator}</span>
                      </span>
                    </div>
                  ) : null}
                  <p className="text-sm leading-relaxed opacity-85 line-clamp-3">{item.summary}</p>
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full ax-index text-[10px] ${
                        isUpcoming ? 'bg-white/10 text-white/85' : 'bg-[#EEF2FA] text-[#31405C]'
                      }`}
                    >
                      <Images className="w-3 h-3" aria-hidden="true" />
                      <span>{photoCount} {photoCount === 1 ? 'Photo' : 'Photos'}</span>
                    </span>
                    {hasVideo ? (
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full ax-index text-[10px] ${
                          isUpcoming ? 'bg-[#DFFA05]/20 text-[#DFFA05]' : 'bg-[#ECFDF5] text-[#065F46]'
                        }`}
                      >
                        <Video className="w-3 h-3" aria-hidden="true" />
                        <span>Video Attached</span>
                      </span>
                    ) : null}
                    {isStatic ? (
                      <span
                        className={`px-2.5 py-1 rounded-full ax-index text-[10px] ${
                          isUpcoming ? 'bg-white/10 text-white/70' : 'bg-[#F1F3F8] text-[#5A667E]'
                        }`}
                      >
                        Built-in
                      </span>
                    ) : null}
                  </div>
                </div>

                <div
                  className={`flex flex-wrap items-center gap-2 pt-4 border-t ${
                    isUpcoming ? 'border-white/15' : 'border-[#E2E7F0]'
                  }`}
                >
                  <button
                    type="button"
                    disabled={busyId === item.id}
                    onClick={() => openEdit(item)}
                    className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs uppercase tracking-[0.07em] font-semibold transition-colors ${
                      isUpcoming
                        ? 'bg-[#DFFA05] text-[#051635] hover:bg-white'
                        : 'bg-[#051635] text-white hover:bg-[#0037B1]'
                    }`}
                  >
                    <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{isStatic ? 'Manage Photos / Video' : 'Edit / Media'}</span>
                  </button>

                  {!isStatic ? (
                    <>
                      {isHidden ? (
                        <button
                          type="button"
                          disabled={busyId === item.id}
                          onClick={() => void handleQuickStatus(item, 'upcoming')}
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-[#051635]/25 text-[#051635] text-xs uppercase tracking-[0.07em] font-semibold hover:bg-white"
                        >
                          <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Publish</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          disabled={busyId === item.id}
                          onClick={() => void handleQuickStatus(item, 'hidden')}
                          className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full border text-xs uppercase tracking-[0.07em] font-semibold ${
                            isUpcoming
                              ? 'border-white/30 text-white hover:bg-white hover:text-[#051635]'
                              : 'border-[#051635]/20 text-[#051635] hover:bg-[#F1F3F8]'
                          }`}
                        >
                          <EyeOff className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Hide</span>
                        </button>
                      )}

                      {isUpcoming ? (
                        <button
                          type="button"
                          disabled={busyId === item.id}
                          onClick={() => void handleQuickStatus(item, 'past')}
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-white/30 text-white text-xs uppercase tracking-[0.07em] font-semibold hover:bg-white hover:text-[#051635]"
                        >
                          Mark Past
                        </button>
                      ) : null}

                      {isSafeHttpsUrl(item.liveUrl ?? '') || extractYouTubeId(item.videoUrl) ? (
                        <button
                          type="button"
                          disabled={busyId === item.id}
                          onClick={() => void handleToggleLive(item)}
                          className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs uppercase tracking-[0.07em] font-bold transition-colors ${
                            item.isLive
                              ? 'bg-[#DC2626] text-white hover:bg-[#B91C1C]'
                              : isUpcoming
                                ? 'border border-[#FCA5A5]/60 text-[#FECACA] hover:bg-[#DC2626] hover:text-white'
                                : 'border border-[#FCA5A5] text-[#DC2626] hover:bg-[#DC2626] hover:text-white'
                          }`}
                        >
                          <Radio className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>{item.isLive ? 'End Live' : 'Go Live'}</span>
                        </button>
                      ) : null}

                      <button
                        type="button"
                        disabled={busyId === item.id}
                        onClick={() => void handleDelete(item.id)}
                        className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full border text-xs uppercase tracking-[0.07em] font-semibold ${
                          isUpcoming
                            ? 'border-[#FCA5A5]/50 text-[#FECACA] hover:bg-[#991B1B] hover:text-white'
                            : 'border-[#FECACA] text-[#991B1B] hover:bg-[#FEF2F2]'
                        }`}
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Delete</span>
                      </button>
                    </>
                  ) : null}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
