import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildServicePath,
  formatSlugLabel,
  normalizePath,
  parseRoute,
} from './routing';
import {
  buildEnquiryMessage,
  buildMailtoUrl,
  buildWhatsAppUrl,
  hasEnquiryErrors,
  validateEnquiryForm,
} from './contact';
import { filterPortfolioItems } from './filters';
import {
  buildYouTubeEmbedUrl,
  extractStartTimeFromText,
  extractTimeRangeFromText,
  extractYouTubeId,
  filterVisibleEvents,
  formatEventDate,
  getActiveUpcomingEvents,
  getActiveUpcomingSpotlight,
  getEffectiveEventStatus,
  getEventCoverPhoto,
  getEventCountdown,
  getEventLiveTarget,
  getEventPhotos,
  getEventScheduleState,
  hydrateEventWithMedia,
  isEventCurrentlyLive,
  isEventDatePast,
  isSafeDisplayImageUrl,
  isSafeHttpsUrl,
  isSafeMediaUrl,
  mergeEventsPreferringLive,
  parseGalleryUrls,
  type EventItem,
} from './events';
import { formatFileSize, isSafeAvatarWebpDataUrl, isSafeWebpDataUrl } from './imageUpload';
import {
  buildDisplayedReviews,
  getCircularOffset,
  getReviewerInitials,
  wrapReviewIndex,
} from './reviews';
import {
  buildAuditWhatsAppMessage,
  buildContactHref,
  getAuditGoalLabel,
  isValidLeadContact,
  normalizeWebsiteUrl,
  validateAuditLeadForm,
} from './leads';

test('normalizePath enforces leading and trailing slashes', () => {
  assert.equal(normalizePath(''), '/');
  assert.equal(normalizePath('/'), '/');
  assert.equal(normalizePath('services'), '/services/');
  assert.equal(normalizePath('/services/ai-automation-chatbots'), '/services/ai-automation-chatbots/');
  assert.equal(normalizePath('/contact/?service=SEO'), '/contact/');
});

test('parseRoute resolves active pages and falls back removed routes to home', () => {
  assert.equal(parseRoute('/').page, 'home');
  assert.equal(parseRoute('/about').page, 'about');
  assert.equal(parseRoute('/portfolio/').page, 'portfolio');
  assert.equal(parseRoute('/founder/').page, 'founder');

  // Removed routes fall back cleanly to home
  assert.equal(parseRoute('/guide/').page, 'home');
  assert.equal(parseRoute('/insights/').page, 'home');
  assert.equal(parseRoute('/industries/').page, 'home');

  const detail = parseRoute('/services/ai-automation-chatbots/');
  assert.equal(detail.page, 'service-detail');
  assert.equal(detail.slug, 'ai-automation-chatbots');

  assert.equal(parseRoute('/services/unknown-service/').page, 'home');
  assert.equal(buildServicePath('seo-ai-search-optimization'), '/services/seo-ai-search-optimization/');
  assert.equal(formatSlugLabel('seo-ai-search-optimization'), 'SEO & AI Search Optimization');
});

test('validateEnquiryForm rejects empty or malformed inputs', () => {
  const emptyErrors = validateEnquiryForm({
    name: '',
    businessName: '',
    email: 'invalid-email',
    whatsapp: '123',
    service: '',
    description: 'Too short',
  });
  assert.equal(hasEnquiryErrors(emptyErrors), true);
  assert.ok(emptyErrors.name);
  assert.ok(emptyErrors.businessName);
  assert.ok(emptyErrors.email);
  assert.ok(emptyErrors.whatsapp);
  assert.ok(emptyErrors.service);
  assert.ok(emptyErrors.description);
});

test('validateEnquiryForm accepts valid submission and builds WhatsApp/mailto URLs', () => {
  const valid = {
    name: 'Tariq Mahmood',
    businessName: 'Crescent Textiles',
    email: 'tariq@crescent.example',
    whatsapp: '+92 300 1234567',
    service: 'Web Design & Development',
    description: 'We need a clean business website and SEO setup for export buyers.',
  };
  const errors = validateEnquiryForm(valid);
  assert.equal(hasEnquiryErrors(errors), false);

  const msg = buildEnquiryMessage(valid);
  assert.match(msg, /Crescent Textiles/);
  assert.match(msg, /Web Design & Development/);

  const waUrl = buildWhatsAppUrl(msg);
  assert.ok(waUrl.startsWith('https://wa.me/923304062910?text='));

  const mailUrl = buildMailtoUrl(valid);
  assert.ok(mailUrl.startsWith('mailto:aiaxisdma@gmail.com?subject='));
});

test('filterPortfolioItems filters deterministically', () => {
  const portfolio = [
    {
      id: '1',
      category: 'Web Design',
      projectType: 'Demo Project' as const,
      title: 'Storefront Demo',
      summary: 'Editorial shop',
      services: ['Web'],
    },
    {
      id: '2',
      category: 'AI Automation',
      projectType: 'Concept Study' as const,
      title: 'Clinic Enquiry Flow',
      summary: 'WhatsApp workflow',
      services: ['Automation'],
    },
  ];

  assert.equal(filterPortfolioItems(portfolio, 'All').length, 2);
  assert.equal(filterPortfolioItems(portfolio, 'Web Design').length, 1);
  assert.equal(filterPortfolioItems(portfolio, 'All', 'Concept Study').length, 1);
});

test('events route resolves cleanly in parseRoute', () => {
  const route = parseRoute('/events');
  assert.equal(route.page, 'events');
  assert.equal(route.normalizedPath, '/events/');
});

test('event URL safety and YouTube parsing block unsafe schemes', () => {
  assert.equal(isSafeMediaUrl('/assets/webp/hero_founder_led.webp'), true);
  assert.equal(isSafeMediaUrl('https://cdn.example.com/photo.webp'), true);
  assert.equal(isSafeMediaUrl('http://insecure.example.com/photo.jpg'), false);
  assert.equal(isSafeMediaUrl('javascript:alert(1)'), false);
  assert.equal(isSafeMediaUrl('data:image/svg+xml,<svg/>'), false);
  assert.equal(isSafeMediaUrl('/assets/../secrets.txt'), false);

  assert.equal(isSafeHttpsUrl('https://forms.example.com/rsvp'), true);
  assert.equal(isSafeHttpsUrl('javascript:alert(1)'), false);

  assert.equal(extractYouTubeId('https://www.youtube.com/watch?v=dQw4w9WgXcQ'), 'dQw4w9WgXcQ');
  assert.equal(extractYouTubeId('https://youtu.be/dQw4w9WgXcQ'), 'dQw4w9WgXcQ');
  assert.equal(extractYouTubeId('https://youtube.com/shorts/dQw4w9WgXcQ'), 'dQw4w9WgXcQ');
  assert.equal(extractYouTubeId('https://www.youtube.com/live/dQw4w9WgXcQ'), 'dQw4w9WgXcQ');
  assert.equal(extractYouTubeId('https://evil.example.com/watch?v=dQw4w9WgXcQ'), null);
  assert.equal(
    buildYouTubeEmbedUrl('https://youtu.be/dQw4w9WgXcQ'),
    'https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ?rel=0&autoplay=1'
  );

  assert.deepEqual(
    parseGalleryUrls('https://cdn.example.com/a.webp\njavascript:alert(1)\n/assets/webp/b.webp'),
    ['https://cdn.example.com/a.webp', '/assets/webp/b.webp']
  );
});

test('event filtering, date formatting, and spotlight expiry work deterministically', () => {
  const sample: EventItem[] = [
    {
      id: 'u-old',
      title: 'Expired Workshop',
      category: 'workshop',
      status: 'upcoming',
      eventDate: '2026-12-01',
      location: 'Online',
      summary: 'Already passed date.',
      imageUrl: '',
      galleryUrls: [],
      videoUrl: '',
      registrationUrl: '',
    },
    {
      id: 'u-next',
      title: 'Upcoming Live Workshop',
      category: 'workshop',
      status: 'upcoming',
      eventDate: '2027-03-10',
      location: 'Lahore',
      summary: 'Hands-on digital growth workshop.',
      imageUrl: '',
      galleryUrls: [],
      videoUrl: '',
      registrationUrl: '',
    },
    {
      id: 'p-vid',
      title: 'Event Recap Video',
      category: 'video',
      status: 'past',
      eventDate: '2026-11-10',
      location: 'YouTube',
      summary: 'Short highlights from the session.',
      imageUrl: '',
      galleryUrls: [],
      videoUrl: 'https://youtu.be/dQw4w9WgXcQ',
      registrationUrl: '',
    },
    {
      id: 'hidden-1',
      title: 'Hidden Draft',
      category: 'event',
      status: 'hidden',
      eventDate: '2027-04-01',
      location: 'TBD',
      summary: 'Should never be public.',
      imageUrl: '',
      galleryUrls: [],
      videoUrl: '',
      registrationUrl: '',
    },
  ];

  assert.equal(formatEventDate('2027-03-10'), 'Mar 10, 2027');
  assert.equal(isEventDatePast('2026-12-01', '2027-01-01'), true);
  assert.equal(isEventDatePast('2027-03-10', '2027-01-01'), false);

  assert.equal(filterVisibleEvents(sample, 'all').length, 3);
  assert.equal(filterVisibleEvents(sample, 'upcoming').length, 2);
  assert.equal(filterVisibleEvents(sample, 'videos').length, 1);
  assert.equal(getActiveUpcomingSpotlight(sample, '2027-01-01')?.id, 'u-next');
  assert.equal(getActiveUpcomingSpotlight(sample, '2027-05-01'), null);

  const multiple: EventItem[] = [
    ...sample,
    {
      id: 'u-sooner',
      title: 'Sooner Workshop',
      category: 'program',
      status: 'upcoming',
      eventDate: '2027-01-15',
      location: 'HQ',
      summary: 'Happens first.',
      imageUrl: '',
      galleryUrls: [],
      videoUrl: '',
      registrationUrl: '',
    },
  ];
  assert.deepEqual(
    getActiveUpcomingEvents(multiple, '2027-01-01').map((e) => e.id),
    ['u-sooner', 'u-next']
  );

  const liveEvent: EventItem = {
    id: 'u-live',
    title: 'Live Q&A Session',
    category: 'workshop',
    status: 'upcoming',
    eventDate: '2027-04-10',
    location: 'Online · YouTube Live',
    summary: 'Currently streaming live.',
    imageUrl: '',
    galleryUrls: [],
    videoUrl: '',
    isLive: true,
    liveUrl: 'https://www.youtube.com/live/dQw4w9WgXcQ',
    registrationUrl: '',
  };
  const zoomLiveEvent: EventItem = {
    ...liveEvent,
    id: 'u-zoom',
    liveUrl: 'https://zoom.us/j/1234567890',
  };
  const emptyLiveEvent: EventItem = {
    ...liveEvent,
    id: 'u-live-empty',
    liveUrl: '',
    videoUrl: '',
  };

  assert.equal(isEventCurrentlyLive(liveEvent), true);
  assert.equal(isEventCurrentlyLive(zoomLiveEvent), true);
  assert.equal(isEventCurrentlyLive(emptyLiveEvent), false);
  assert.equal(getEventLiveTarget(liveEvent).type, 'youtube-embed');
  assert.equal(getEventLiveTarget(zoomLiveEvent).type, 'external');
  assert.equal(getEventLiveTarget(emptyLiveEvent).type, 'none');
  assert.equal(getActiveUpcomingEvents([...multiple, liveEvent], '2027-01-01')[0]?.id, 'u-live');

  assert.deepEqual(extractStartTimeFromText('11:00 AM – 4:00 PM · AiAxis Office'), {
    hour24: 11,
    minute: 0,
  });
  assert.deepEqual(extractStartTimeFromText('2:30 PM Online'), {
    hour24: 14,
    minute: 30,
  });
  assert.equal(extractStartTimeFromText('AiAxis HQ'), null);

  assert.deepEqual(
    getEventCountdown('2027-01-06', '11:00 AM', new Date(2027, 0, 1, 9, 0)),
    { label: 'In 5 Days', kind: 'days' }
  );
  assert.deepEqual(
    getEventCountdown('2027-01-02', '11:00 AM', new Date(2027, 0, 1, 9, 0)),
    { label: 'Tomorrow', kind: 'tomorrow' }
  );
  assert.deepEqual(
    getEventCountdown('2027-01-02', '11:00 AM – 4:00 PM', new Date(2027, 0, 2, 6, 48)),
    { label: '04h : 12m left', kind: 'hours' }
  );
  assert.deepEqual(
    getEventCountdown('2027-01-02', '11:00 AM', new Date(2027, 0, 2, 10, 35)),
    { label: '25m left', kind: 'hours' }
  );
  assert.deepEqual(extractTimeRangeFromText('11:00 AM – 4:00 PM · AiAxis Office'), {
    start: { hour24: 11, minute: 0 },
    end: { hour24: 16, minute: 0 },
  });
  assert.equal(
    getEventScheduleState('2027-01-02', '11:00 AM – 4:00 PM', new Date(2027, 0, 2, 10, 30)),
    'upcoming'
  );
  assert.equal(
    getEventScheduleState('2027-01-02', '11:00 AM – 4:00 PM', new Date(2027, 0, 2, 13, 15)),
    'in-progress'
  );
  assert.equal(
    getEventScheduleState('2027-01-02', '11:00 AM – 4:00 PM', new Date(2027, 0, 2, 17, 46)),
    'ended'
  );

  const timedWorkshop: EventItem = {
    id: 'ws-timed',
    title: 'Timed Workshop',
    category: 'workshop',
    status: 'upcoming',
    eventDate: '2027-01-02',
    location: '11:00 AM – 4:00 PM · HQ',
    summary: 'On-site session.',
    imageUrl: '',
    galleryUrls: [],
    videoUrl: '',
    registrationUrl: '',
  };
  assert.equal(getEffectiveEventStatus(timedWorkshop, new Date(2027, 0, 2, 17, 46)), 'past');
  assert.equal(getActiveUpcomingEvents([timedWorkshop], undefined, new Date(2027, 0, 2, 17, 46)).length, 0);
  assert.equal(getActiveUpcomingEvents([timedWorkshop], undefined, new Date(2027, 0, 2, 12, 30)).length, 1);

  assert.equal(
    getEventCountdown('2027-01-02', '11:00 AM – 4:00 PM', new Date(2027, 0, 2, 12, 0)),
    null
  );
  assert.equal(
    getEventCountdown('2027-01-02', '11:00 AM – 4:00 PM', new Date(2027, 0, 2, 17, 46)),
    null
  );
  assert.equal(
    getEventCountdown('2026-12-30', '11:00 AM', new Date(2027, 0, 1, 9, 0)),
    null
  );

  const staticWs: EventItem = {
    id: 'static-ws-1',
    title: 'Turn the Words You Speak Into Money',
    category: 'workshop',
    status: 'upcoming',
    eventDate: '2027-01-02',
    location: '11:00 AM – 4:00 PM · HQ',
    summary: 'Original static event.',
    imageUrl: '/assets/webp/event_turn_words_money.webp',
    galleryUrls: [],
    videoUrl: '',
    registrationUrl: '',
    source: 'static',
  };
  const liveOverride: EventItem = {
    ...staticWs,
    id: 'firestore-doc-99',
    summary: 'Updated live with recap video and photos.',
    videoUrl: 'https://youtu.be/dQw4w9WgXcQ',
    galleryUrls: ['/assets/webp/event_turn_words_money.webp'],
    source: 'live',
  };
  const merged = mergeEventsPreferringLive([liveOverride], [staticWs]);
  assert.equal(merged.length, 1);
  assert.equal(merged[0]?.id, 'firestore-doc-99');
  assert.equal(merged[0]?.videoUrl, 'https://youtu.be/dQw4w9WgXcQ');
});

test('WebP data URL safety and event media hydration work cleanly', () => {
  const validWebp = 'data:image/webp;base64,UklGRh4AAABXRUJQVlA4TBEAAAAvAAAAAAfQ//73v/+BiOh/AAA=';
  assert.equal(isSafeWebpDataUrl(validWebp), true);
  assert.equal(isSafeWebpDataUrl('data:image/svg+xml;base64,PHN2Zz4='), false);
  assert.equal(isSafeWebpDataUrl('data:text/html;base64,PGh0bWw+'), false);
  assert.equal(isSafeWebpDataUrl(`data:image/webp;base64,${'A'.repeat(185_000)}`), false);
  assert.equal(isSafeMediaUrl(validWebp), false);
  assert.equal(isSafeDisplayImageUrl(validWebp), true);
  assert.equal(isSafeDisplayImageUrl('https://cdn.example.com/a.webp'), true);
  assert.equal(isSafeDisplayImageUrl('javascript:alert(1)'), false);

  assert.equal(formatFileSize(512), '512 B');
  assert.equal(formatFileSize(64 * 1024), '64 KB');
  assert.equal(formatFileSize(2.4 * 1024 * 1024), '2.4 MB');

  const baseEvent: EventItem = {
    id: 'evt-1',
    title: 'WebP Photo Event',
    category: 'workshop',
    status: 'past',
    eventDate: '2027-01-02',
    location: 'HQ',
    summary: 'Workshop with mixed URL and PC WebP photos.',
    imageUrl: '',
    galleryUrls: ['https://cdn.example.com/url-photo.webp'],
    videoUrl: '',
    registrationUrl: '',
    mediaCount: 2,
  };
  const hydrated = hydrateEventWithMedia(baseEvent, [
    {
      id: 'm-cover',
      role: 'cover',
      dataUrl: validWebp,
      width: 1200,
      height: 1200,
      byteSize: 48_000,
    },
    {
      id: 'm-gal-1',
      role: 'gallery',
      dataUrl: 'data:image/webp;base64,UklGRiAAAABXRUJQVlA4TBQAAAAvAAAAAAfQ//73v/+BiOh/AAA=',
      width: 1000,
      height: 750,
      byteSize: 42_000,
    },
  ]);

  assert.equal(getEventCoverPhoto(hydrated), validWebp);
  assert.equal(getEventPhotos(hydrated).length, 3);
  assert.equal(getEventPhotos(hydrated)[0], validWebp);
  assert.equal(getEventPhotos(hydrated)[1], 'https://cdn.example.com/url-photo.webp');
});

test('reviews helpers auto-hide sample reviews, compute initials, wrap smoothly, and cap avatar WebP size', () => {
  assert.equal(getReviewerInitials('Kashif Wazir'), 'KW');
  assert.equal(getReviewerInitials('Tariq'), 'TA');
  assert.equal(getReviewerInitials('  B   Maalik '), 'BM');
  assert.equal(getReviewerInitials(''), 'A');

  assert.equal(wrapReviewIndex(-1, 3), 2);
  assert.equal(wrapReviewIndex(3, 3), 0);
  assert.equal(wrapReviewIndex(5, 3), 2);

  assert.equal(getCircularOffset(0, 0, 3), 0);
  assert.equal(getCircularOffset(1, 0, 3), 1);
  assert.equal(getCircularOffset(2, 0, 3), -1);
  assert.equal(getCircularOffset(0, 2, 3), 1);

  const sample = [
    { id: 's1', tag: 'Sample Review', service: 'Web', quote: 'Sample one', roleLabel: 'Client 1', tone: 'light' as const },
    { id: 's2', tag: 'Sample Review', service: 'SEO', quote: 'Sample two', roleLabel: 'Client 2', tone: 'navy' as const },
  ];

  // When no live approved reviews exist, keep sample reviews
  assert.equal(buildDisplayedReviews([], sample).length, 2);
  assert.equal(buildDisplayedReviews([], sample)[0]?.tag, 'Sample Review');

  // As soon as 1+ live review exists, sample reviews automatically hide
  const validAvatar = 'data:image/webp;base64,UklGRh4AAABXRUJQVlA4TBEAAAAvAAAAAAfQ//73v/+BiOh/AAA=';
  const displayedLive = buildDisplayedReviews(
    [{ id: 'live-1', name: 'Ali Khan', service: 'Web Design', quote: 'Fast and sharp work!', avatarUrl: validAvatar }],
    sample
  );
  assert.equal(displayedLive.length, 1);
  assert.equal(displayedLive[0]?.tag, 'Client Review');
  assert.equal(displayedLive[0]?.roleLabel, 'Ali Khan');
  assert.equal(displayedLive[0]?.avatarUrl, validAvatar);

  assert.equal(isSafeAvatarWebpDataUrl(validAvatar), true);
  assert.equal(isSafeAvatarWebpDataUrl('data:image/svg+xml;base64,PHN2Zz4='), false);
  assert.equal(isSafeAvatarWebpDataUrl(`data:image/webp;base64,${'A'.repeat(35_000)}`), false);
});

test('audit lead helpers validate WhatsApp/email, sanitize URLs, and build follow-up links', () => {
  assert.equal(isValidLeadContact('aiaxisdma@gmail.com'), true);
  assert.equal(isValidLeadContact('+92 330 4062910'), true);
  assert.equal(isValidLeadContact('123'), false);
  assert.equal(isValidLeadContact('bad-email@'), false);

  assert.equal(normalizeWebsiteUrl(''), '');
  assert.equal(normalizeWebsiteUrl('aiaxisdma.com'), 'https://aiaxisdma.com');
  assert.equal(normalizeWebsiteUrl('https://instagram.com/aiaxis1/'), 'https://instagram.com/aiaxis1/');
  assert.equal(normalizeWebsiteUrl('javascript:alert(1)'), '');
  assert.equal(normalizeWebsiteUrl('data:text/html,<script>'), '');
  assert.equal(normalizeWebsiteUrl('not a url'), '');

  assert.equal(buildContactHref('owner@example.com'), 'mailto:owner@example.com');
  assert.equal(buildContactHref('+92 300 1234567'), 'https://wa.me/923001234567');
  assert.equal(buildContactHref('abc'), null);

  const bad = validateAuditLeadForm({
    name: 'A',
    contact: '123',
    websiteUrl: '',
    goal: 'website',
  });
  assert.equal(bad.valid, false);

  const badUrl = validateAuditLeadForm({
    name: 'Tariq Ali',
    contact: 'tariq@example.com',
    websiteUrl: 'javascript:alert(1)',
    goal: 'seo',
  });
  assert.equal(badUrl.valid, false);

  const ok = validateAuditLeadForm({
    name: '  Tariq Ali  ',
    contact: '+92 300 1234567',
    websiteUrl: 'crescent.pk',
    goal: 'automation',
  });
  assert.equal(ok.valid, true);
  assert.equal(ok.sanitized?.name, 'Tariq Ali');
  assert.equal(ok.sanitized?.websiteUrl, 'https://crescent.pk');
  assert.equal(getAuditGoalLabel('automation'), 'AI Automation & WhatsApp');

  const msg = buildAuditWhatsAppMessage(ok.sanitized!);
  assert.match(msg, /Tariq Ali/);
  assert.match(msg, /https:\/\/crescent\.pk/);
  assert.match(msg, /AI Automation & WhatsApp/);
});


