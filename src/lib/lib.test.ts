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
