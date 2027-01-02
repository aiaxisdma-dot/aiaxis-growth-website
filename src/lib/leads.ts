export type AuditGoal = 'website' | 'seo' | 'marketing' | 'automation' | 'full-growth';
export type AuditLeadStatus = 'new' | 'contacted' | 'closed';

export const AUDIT_CHECKLIST_PDF_URL = '/assets/AiAxis-Digital-Growth-Audit-Checklist.pdf';
export const AUDIT_CHECKLIST_FILENAME = 'AiAxis-Digital-Growth-Audit-Checklist.pdf';

export const AUDIT_GOAL_OPTIONS: { value: AuditGoal; label: string }[] = [
  { value: 'website', label: 'Website Design & Speed' },
  { value: 'seo', label: 'SEO & Google Visibility' },
  { value: 'marketing', label: 'Social Media & Marketing' },
  { value: 'automation', label: 'AI Automation & WhatsApp' },
  { value: 'full-growth', label: 'Full Digital Growth Plan' },
];

export const AUDIT_LEAD_STATUS_OPTIONS: { value: AuditLeadStatus; label: string }[] = [
  { value: 'new', label: 'New' },
  { value: 'contacted', label: 'Contacted' },
  { value: 'closed', label: 'Closed' },
];

export function getAuditGoalLabel(goal: string): string {
  return AUDIT_GOAL_OPTIONS.find((item) => item.value === goal)?.label ?? 'Digital Growth';
}

export function normalizeWebsiteUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (/^(javascript|data|vbscript|file):/i.test(trimmed)) return '';
  const candidate = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  try {
    const parsed = new URL(candidate);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return '';
    if (!parsed.hostname.includes('.')) return '';
    const href = parsed.toString().replace(/\/$/, trimmed.endsWith('/') ? '/' : '');
    return href.length <= 200 ? href : '';
  } catch {
    return '';
  }
}

export function isValidLeadContact(raw: string): boolean {
  const trimmed = raw.trim();
  if (trimmed.length < 5 || trimmed.length > 120) return false;
  if (trimmed.includes('@')) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed);
  }
  const digits = trimmed.replace(/\D/g, '');
  return digits.length >= 7 && digits.length <= 16;
}

export function buildContactHref(contact: string): string | null {
  const trimmed = contact.trim();
  if (!trimmed) return null;
  if (trimmed.includes('@') && isValidLeadContact(trimmed)) {
    return `mailto:${trimmed}`;
  }
  const digits = trimmed.replace(/\D/g, '');
  if (digits.length >= 7 && digits.length <= 16) {
    return `https://wa.me/${digits}`;
  }
  return null;
}

export interface AuditLeadFormInput {
  name: string;
  contact: string;
  websiteUrl: string;
  goal: AuditGoal;
}

export interface AuditLeadValidationResult {
  valid: boolean;
  error?: string;
  sanitized?: {
    name: string;
    contact: string;
    websiteUrl: string;
    goal: AuditGoal;
  };
}

export function validateAuditLeadForm(input: AuditLeadFormInput): AuditLeadValidationResult {
  const name = input.name.trim();
  const contact = input.contact.trim();
  const rawUrl = input.websiteUrl.trim();

  if (name.length < 2 || name.length > 80) {
    return { valid: false, error: 'Please enter your name (2–80 characters).' };
  }
  if (!isValidLeadContact(contact)) {
    return { valid: false, error: 'Please enter a valid WhatsApp number or email address.' };
  }

  let websiteUrl = '';
  if (rawUrl) {
    websiteUrl = normalizeWebsiteUrl(rawUrl);
    if (!websiteUrl) {
      return {
        valid: false,
        error: 'Please enter a valid website or social page link (e.g. yourbusiness.com), or leave it blank.',
      };
    }
  }

  const allowedGoal = AUDIT_GOAL_OPTIONS.some((item) => item.value === input.goal);
  if (!allowedGoal) {
    return { valid: false, error: 'Please choose your main growth goal.' };
  }

  return {
    valid: true,
    sanitized: {
      name,
      contact,
      websiteUrl,
      goal: input.goal,
    },
  };
}

export function buildAuditWhatsAppMessage(input: {
  name: string;
  contact: string;
  websiteUrl?: string;
  goal: AuditGoal;
}): string {
  const lines = [
    'Hello AiAxis, I just unlocked the Free Digital Growth & Audit Checklist.',
    `Name: ${input.name}`,
    `Contact: ${input.contact}`,
    `Main Goal: ${getAuditGoalLabel(input.goal)}`,
  ];
  if (input.websiteUrl) {
    lines.push(`Website / Page: ${input.websiteUrl}`);
  }
  lines.push('I would love a quick free audit review!');
  return lines.join('\n');
}
