import React from 'react';
import { SOCIAL_LINKS, type SocialPlatform } from '../../data/siteContent';

function SocialIcon({ platform, className = 'w-4 h-4' }: { platform: SocialPlatform; className?: string }) {
  switch (platform) {
    case 'facebook':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
          <path d="M13.5 22v-8.2h2.75l.41-3.2H13.5V8.56c0-.93.26-1.56 1.59-1.56h1.7V4.14A22.7 22.7 0 0 0 14.32 4c-2.45 0-4.12 1.49-4.12 4.24v2.36H7.44v3.2h2.76V22h3.3Z" />
        </svg>
      );
    case 'instagram':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          className={className}
        >
          <rect x="3" y="3" width="18" height="18" rx="5" />
          <circle cx="12" cy="12" r="4" />
          <circle cx="17.5" cy="6.5" r="0.9" fill="currentColor" stroke="none" />
        </svg>
      );
    case 'tiktok':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
          <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1v-3.5a6.37 6.37 0 0 0-.79-.05A6.34 6.34 0 0 0 3.15 15.2a6.34 6.34 0 0 0 10.86 4.43c1.21-1.2 1.85-2.82 1.85-4.5V8.76a8.26 8.26 0 0 0 4.79 1.52V6.84a4.85 4.85 0 0 1-1.06-.15Z" />
        </svg>
      );
    case 'threads':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          className={className}
        >
          <path d="M19.25 8.5A8.5 8.5 0 1 0 12 20.5c3.5 0 6.5-1.35 7.25-4.2.55-2.1-.65-4.35-3.1-5.15-2.2-.72-5.1-.45-6.65.8-1 .82-1.25 2.2-.45 3.15.9 1.08 2.75 1.18 4.1.45 1.55-.85 2.4-2.7 2.2-5.15-.15-1.9-1.15-3.4-3.15-3.8-1.95-.4-3.85.25-4.85 1.7" />
        </svg>
      );
    case 'x':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
          <path d="M18.24 2.25h3.31l-7.23 8.26 8.5 11.24H16.17l-5.21-6.82L5 21.75H1.68l7.73-8.84L1.25 2.25h6.83l4.71 6.23 5.45-6.23Zm-1.16 17.52h1.83L7.08 4.13H5.12l11.96 15.64Z" />
        </svg>
      );
    case 'linkedin':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
          <path d="M6.94 8.5H3.56V19.5h3.38V8.5ZM5.25 3.5A1.96 1.96 0 1 0 5.29 7.42 1.96 1.96 0 0 0 5.25 3.5ZM20.44 13.02c0-3.28-1.75-4.8-4.08-4.8-1.88 0-2.72 1.03-3.19 1.76V8.5H9.8c.04.99 0 11 0 11h3.37v-6.14c0-.33.02-.66.12-.89.27-.66.88-1.35 1.9-1.35 1.34 0 1.88 1.02 1.88 2.52V19.5h3.37v-6.48Z" />
        </svg>
      );
    case 'youtube':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
          <path d="M21.58 7.19a2.51 2.51 0 0 0-1.77-1.77C18.25 5 12 5 12 5s-6.25 0-7.81.42a2.51 2.51 0 0 0-1.77 1.77C2 8.75 2 12 2 12s0 3.25.42 4.81a2.51 2.51 0 0 0 1.77 1.77C5.75 19 12 19 12 19s6.25 0 7.81-.42a2.51 2.51 0 0 0 1.77-1.77C22 15.25 22 12 22 12s0-3.25-.42-4.81ZM10 15V9l5.2 3-5.2 3Z" />
        </svg>
      );
  }
}

interface SocialLinksProps {
  variant?: 'footer' | 'cobalt';
  className?: string;
}

export function SocialLinks({ variant = 'footer', className = '' }: SocialLinksProps) {
  const linkClass =
    variant === 'cobalt'
      ? 'inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/25 bg-white/10 text-white hover:bg-[#DFFA05] hover:border-[#DFFA05] hover:text-[#051635] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DFFA05] transition-colors'
      : 'inline-flex h-7 w-7 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white/80 hover:bg-[#DFFA05] hover:border-[#DFFA05] hover:text-[#051635] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DFFA05] transition-colors';

  return (
    <ul
      aria-label="AiAxis social media profiles"
      className={`flex flex-wrap items-center gap-1.5 ${className}`.trim()}
    >
      {SOCIAL_LINKS.map((item) => (
        <li key={item.id}>
          <a
            href={item.url}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`AiAxis on ${item.label} (${item.handle})`}
            title={`${item.label} · ${item.handle}`}
            className={linkClass}
          >
            <SocialIcon platform={item.id} className="w-3.5 h-3.5" />
          </a>
        </li>
      ))}
    </ul>
  );
}
