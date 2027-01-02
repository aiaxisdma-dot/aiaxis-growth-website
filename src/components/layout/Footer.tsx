import React from 'react';
import { CORE_SERVICES, MAIN_NAV, SITE_INFO } from '../../data/siteContent';
import { buildWhatsAppUrl } from '../../lib/contact';
import { buildServicePath } from '../../lib/routing';
import { BrandMark } from '../ui/Primitives';
import { SocialLinks } from '../ui/SocialLinks';

interface FooterProps {
  onNavigate: (path: string) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  const go = (e: React.MouseEvent, path: string) => {
    e.preventDefault();
    onNavigate(path);
  };

  return (
    <footer className="bg-[#051635] text-white overflow-hidden">
      <div className="ax-container pt-14 md:pt-20 pb-8">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-14 border-b border-white/12">
          <div className="md:col-span-4 space-y-4">
            <a
              href="/"
              onClick={(e) => go(e, '/')}
              aria-label="AiAxis Home"
              className="inline-block"
            >
              <BrandMark inverted />
            </a>
            <p className="text-sm text-white/70 max-w-xs leading-relaxed">
              Websites, marketing, SEO, visuals, outreach &amp; AI automation for ambitious small businesses.
            </p>
            <p className="ax-index text-[11px] text-[#DFFA05]">
              Build → Optimize → Rank → Convert → Automate
            </p>
          </div>

          <div className="md:col-span-3 space-y-3">
            <h3 className="ax-index text-[10px] text-white/45">Services</h3>
            <ul className="space-y-2 text-sm text-white/80">
              {CORE_SERVICES.map((service) => (
                <li key={service.slug}>
                  <a
                    href={buildServicePath(service.slug)}
                    onClick={(e) => go(e, buildServicePath(service.slug))}
                    className="hover:text-[#DFFA05] transition-colors inline-flex items-baseline gap-2"
                  >
                    <span className="ax-index text-[10px] text-white/40">{service.index}</span>
                    <span>{service.shortTitle}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-2 space-y-3">
            <h3 className="ax-index text-[10px] text-white/45">Studio</h3>
            <ul className="space-y-2 text-sm text-white/80">
              {MAIN_NAV.map((item) => (
                <li key={item.path}>
                  <a
                    href={item.path}
                    onClick={(e) => go(e, item.path)}
                    className="hover:text-white transition-colors"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-3 space-y-3">
            <h3 className="ax-index text-[10px] text-white/45">Connect</h3>
            <ul className="space-y-2 text-sm text-white/85">
              <li>
                <a
                  href={`mailto:${SITE_INFO.email}`}
                  className="hover:text-[#DFFA05] transition-colors break-all"
                >
                  {SITE_INFO.email}
                </a>
              </li>
              <li>
                <a
                  href={buildWhatsAppUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#DFFA05] transition-colors tabular-nums"
                >
                  {SITE_INFO.whatsappDisplay}
                </a>
              </li>
            </ul>
            <div className="pt-4 space-y-2.5">
              <span className="block ax-index text-[10px] text-white/45">Follow</span>
              <SocialLinks variant="footer" />
            </div>
          </div>
        </div>

        {/* Monumental KUYA-style edge-to-edge brand wordmark */}
        <div className="pt-8 pb-4 flex items-center justify-center overflow-hidden">
          <span
            aria-hidden="true"
            className="ax-wordmark-giant text-white w-full text-center tracking-[0.01em]"
          >
            AI<span className="text-[#0062FD]">AXIS</span>
            <span className="text-[#DFFA05]">.</span>
          </span>
        </div>

        <div className="pt-4 border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[11px] text-white/45 ax-index">
          <span>© 2026 AiAxis · All rights reserved</span>
          <span>AiAxis · Digital Growth Agency</span>
        </div>
      </div>
    </footer>
  );
}
