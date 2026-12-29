export interface EnquiryFormData {
  name: string;
  businessName: string;
  email: string;
  whatsapp: string;
  service: string;
  description: string;
}

export type EnquiryFormErrors = Partial<Record<keyof EnquiryFormData, string>>;

export const AIAXIS_WHATSAPP_INTL = '923304062910';
export const AIAXIS_WHATSAPP_DISPLAY = '+92 330 4062910';
export const AIAXIS_EMAIL = 'aiaxisdma@gmail.com';
export const AIAXIS_WEBSITE = 'https://aiaxisdma.com';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_PATTERN = /^[+\d\s()-]{7,20}$/;

export function validateEnquiryForm(data: EnquiryFormData): EnquiryFormErrors {
  const errors: EnquiryFormErrors = {};

  if (!data.name.trim() || data.name.trim().length < 2) {
    errors.name = 'Please enter your full name.';
  }

  if (!data.businessName.trim()) {
    errors.businessName = 'Please enter your business or brand name.';
  }

  if (!data.email.trim() || !EMAIL_PATTERN.test(data.email.trim())) {
    errors.email = 'Please enter a valid email address.';
  }

  if (!data.whatsapp.trim() || !PHONE_PATTERN.test(data.whatsapp.trim())) {
    errors.whatsapp = 'Please enter a valid WhatsApp or phone number.';
  }

  if (!data.service.trim()) {
    errors.service = 'Please select the service you need.';
  }

  if (!data.description.trim() || data.description.trim().length < 15) {
    errors.description = 'Please share a short project summary (at least 15 characters).';
  }

  return errors;
}

export function hasEnquiryErrors(errors: EnquiryFormErrors): boolean {
  return Object.keys(errors).length > 0;
}

export function buildEnquiryMessage(data: EnquiryFormData): string {
  return [
    'Hello AiAxis, I would like to discuss a project.',
    '',
    `Name: ${data.name.trim()}`,
    `Business: ${data.businessName.trim()}`,
    `Email: ${data.email.trim()}`,
    `WhatsApp: ${data.whatsapp.trim()}`,
    `Required Service: ${data.service.trim()}`,
    `Project Brief: ${data.description.trim()}`,
  ].join('\n');
}

export function buildWhatsAppUrl(message?: string): string {
  const base = `https://wa.me/${AIAXIS_WHATSAPP_INTL}`;
  if (!message || !message.trim()) {
    return `${base}?text=${encodeURIComponent('Hello AiAxis, I would like to enquire about your digital growth services.')}`;
  }
  return `${base}?text=${encodeURIComponent(message)}`;
}

export function buildMailtoUrl(data: EnquiryFormData): string {
  const subject = `Project Enquiry: ${data.businessName.trim()} — ${data.service.trim()}`;
  const body = buildEnquiryMessage(data);
  return `mailto:${AIAXIS_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}
