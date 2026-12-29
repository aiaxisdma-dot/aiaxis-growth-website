import React, { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, ChevronDown, X } from 'lucide-react';
import { CORE_SERVICES, MAIN_NAV } from '../../data/siteContent';
import { buildWhatsAppUrl } from '../../lib/contact';
import { buildServicePath, type PageKey } from '../../lib/routing';
import { BrandMark } from '../ui/Primitives';

interface HeaderProps {
  currentPage: PageKey;
  currentPath: string;
  onNavigate: (path: string) => void;
}

export function Header({ currentPage, currentPath, onNavigate }: HeaderProps) {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileServicesOpen, setMobileServicesOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setDropdownOpen(false);
        setMobileOpen(false);
      }
    };
    const onPointerDown = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('mousedown', onPointerDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('mousedown', onPointerDown);
    };
  }, []);

  const handleLinkClick = (path: string) => {
    setDropdownOpen(false);
    setMobileOpen(false);
    onNavigate(path);
  };

  const isNavActive = (path: string) => {
    if (path === '/') return currentPage === 'home';
    if (path === '/services/') {
      return currentPage === 'services' || currentPage === 'service-detail';
    }
    return currentPath === path;
  };

  return (
    <header
      className={`sticky top-0 z-50 transition-all duration-200 border-b ${
        scrolled
          ? 'bg-[#F6F7FA]/95 backdrop-blur-md border-[#D4DAE6]'
          : 'bg-[#F6F7FA]/90 backdrop-blur-sm border-[#E4E8F0]'
      }`}
    >
      <div className="ax-container h-[64px] lg:h-[72px] flex items-center justify-between gap-6">
        {/* Left: Bold Brand Mark */}
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            handleLinkClick('/');
          }}
          className="shrink-0"
          aria-label="AiAxis Home"
        >
          <BrandMark />
        </a>

        {/* Center: Clean 6-item Swiss Nav */}
        <nav aria-label="Main navigation" className="hidden lg:flex items-center gap-7">
          {MAIN_NAV.map((item) => {
            const active = isNavActive(item.path);
            if ('hasDropdown' in item && item.hasDropdown) {
              return (
                <div
                  key={item.path}
                  ref={dropdownRef}
                  className="relative"
                  onMouseEnter={() => setDropdownOpen(true)}
                  onMouseLeave={() => setDropdownOpen(false)}
                >
                  <button
                    type="button"
                    aria-expanded={dropdownOpen}
                    aria-haspopup="menu"
                    onClick={() => setDropdownOpen((prev) => !prev)}
                    className={`inline-flex items-center gap-1 text-[12px] uppercase tracking-[0.06em] whitespace-nowrap shrink-0 py-2 transition-colors ${
                      active
                        ? 'text-[#0037B1] font-bold'
                        : 'text-[#051635] font-medium hover:text-[#0037B1]'
                    }`}
                  >
                    <span>{item.label}</span>
                    <ChevronDown
                      className={`w-3 h-3 transition-transform duration-150 ${
                        dropdownOpen ? 'rotate-180' : ''
                      }`}
                      aria-hidden="true"
                    />
                  </button>

                  {dropdownOpen ? (
                    <div
                      role="menu"
                      aria-label="Core Services"
                      className="absolute left-1/2 -translate-x-1/2 top-full pt-2 w-[380px]"
                    >
                      <div className="bg-[#051635] text-white rounded-2xl border border-white/10 shadow-[0_24px_60px_rgba(5,22,53,0.28)] p-2.5">
                        <div className="divide-y divide-white/10">
                          {CORE_SERVICES.map((service) => (
                            <a
                              key={service.slug}
                              role="menuitem"
                              href={buildServicePath(service.slug)}
                              onClick={(e) => {
                                e.preventDefault();
                                handleLinkClick(buildServicePath(service.slug));
                              }}
                              className="flex items-center justify-between gap-3 px-3.5 py-2.5 hover:bg-white/5 transition-colors group"
                            >
                              <div className="flex items-baseline gap-3">
                                <span className="ax-index text-[10px] text-[#DFFA05]">
                                  {service.index}
                                </span>
                                <span className="text-[13px] font-medium text-white group-hover:text-[#DFFA05] transition-colors">
                                  {service.title}
                                </span>
                              </div>
                              <ArrowUpRight
                                className="w-3.5 h-3.5 text-white/45 group-hover:text-[#DFFA05] shrink-0 transition-colors"
                                aria-hidden="true"
                              />
                            </a>
                          ))}
                        </div>
                        <div className="pt-2.5 pb-1 px-3.5 border-t border-white/15 flex items-center justify-between">
                          <a
                            role="menuitem"
                            href="/services/"
                            onClick={(e) => {
                              e.preventDefault();
                              handleLinkClick('/services/');
                            }}
                            className="ax-index text-[10px] text-[#DFFA05] hover:text-white"
                          >
                            All Six Services →
                          </a>
                        </div>
                      </div>
                    </div>
                  ) : null}
                </div>
              );
            }

            return (
              <a
                key={item.path}
                href={item.path}
                onClick={(e) => {
                  e.preventDefault();
                  handleLinkClick(item.path);
                }}
                aria-current={active ? 'page' : undefined}
                className={`text-[12px] uppercase tracking-[0.06em] whitespace-nowrap shrink-0 py-2 relative transition-colors ${
                  active
                    ? 'text-[#0037B1] font-bold'
                    : 'text-[#051635] font-medium hover:text-[#0037B1]'
                }`}
              >
                {item.label}
                {active ? (
                  <span
                    aria-hidden="true"
                    className="absolute left-0 right-0 -bottom-[1px] h-[2px] bg-[#0037B1]"
                  />
                ) : null}
              </a>
            );
          })}
        </nav>

        {/* Right: Lusion-inspired Pill Actions */}
        <div className="flex items-center gap-2.5 shrink-0">
          <a
            href="/contact/"
            onClick={(e) => {
              e.preventDefault();
              handleLinkClick('/contact/');
            }}
            className="hidden sm:inline-flex items-center gap-2 px-5 py-2 rounded-full bg-[#051635] text-white text-[11px] uppercase tracking-[0.08em] font-semibold hover:bg-[#0037B1] transition-colors whitespace-nowrap shrink-0"
          >
            <span>Let’s Talk</span>
            <span className="w-1.5 h-1.5 rounded-full bg-[#DFFA05]" aria-hidden="true" />
          </a>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="lg:hidden inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#E8ECF4] text-[#051635] text-[11px] uppercase tracking-[0.08em] font-bold"
          >
            {mobileOpen ? (
              <>
                <span>Close</span>
                <X className="w-3.5 h-3.5" aria-hidden="true" />
              </>
            ) : (
              <>
                <span>Menu</span>
                <span className="flex items-center gap-0.5" aria-hidden="true">
                  <span className="w-1 h-1 rounded-full bg-[#051635]" />
                  <span className="w-1 h-1 rounded-full bg-[#051635]" />
                </span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Fullscreen-feel Mobile Drawer */}
      {mobileOpen ? (
        <div className="lg:hidden bg-[#051635] text-white border-t border-white/10 max-h-[calc(100vh-64px)] overflow-y-auto">
          <nav aria-label="Mobile navigation" className="ax-container py-6">
            <div className="divide-y divide-white/12">
              {MAIN_NAV.map((item) => {
                if ('hasDropdown' in item && item.hasDropdown) {
                  return (
                    <div key={item.path}>
                      <div className="flex items-center justify-between">
                        <a
                          href="/services/"
                          onClick={(e) => {
                            e.preventDefault();
                            handleLinkClick('/services/');
                          }}
                          className="py-4 font-poster text-4xl uppercase tracking-wide text-white flex-1"
                        >
                          Services
                        </a>
                        <button
                          type="button"
                          onClick={() => setMobileServicesOpen((prev) => !prev)}
                          aria-expanded={mobileServicesOpen}
                          aria-label="Toggle service sub-links"
                          className="p-3 text-[#DFFA05]"
                        >
                          <ChevronDown
                            className={`w-5 h-5 transition-transform ${
                              mobileServicesOpen ? 'rotate-180' : ''
                            }`}
                            aria-hidden="true"
                          />
                        </button>
                      </div>
                      {mobileServicesOpen ? (
                        <div className="pb-4 pl-2 space-y-2.5">
                          {CORE_SERVICES.map((service) => (
                            <a
                              key={service.slug}
                              href={buildServicePath(service.slug)}
                              onClick={(e) => {
                                e.preventDefault();
                                handleLinkClick(buildServicePath(service.slug));
                              }}
                              className="flex items-baseline gap-3 py-1 text-sm text-white/80 hover:text-[#DFFA05]"
                            >
                              <span className="ax-index text-[10px] text-[#DFFA05]">
                                {service.index}
                              </span>
                              <span>{service.title}</span>
                            </a>
                          ))}
                        </div>
                      ) : null}
                    </div>
                  );
                }

                return (
                  <a
                    key={item.path}
                    href={item.path}
                    onClick={(e) => {
                      e.preventDefault();
                      handleLinkClick(item.path);
                    }}
                    className={`block py-4 font-poster text-4xl uppercase tracking-wide ${
                      isNavActive(item.path) ? 'text-[#DFFA05]' : 'text-white'
                    }`}
                  >
                    {item.label}
                  </a>
                );
              })}
            </div>

            <div className="pt-6 grid grid-cols-1 sm:grid-cols-2 gap-3">
              <a
                href="/contact/"
                onClick={(e) => {
                  e.preventDefault();
                  handleLinkClick('/contact/');
                }}
                className="flex items-center justify-center gap-2 py-3.5 px-5 rounded-full bg-[#DFFA05] text-[#051635] text-xs uppercase tracking-[0.08em] font-bold"
              >
                <span>Let’s Talk</span>
                <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
              </a>
              <a
                href={buildWhatsAppUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center py-3.5 px-5 rounded-full border border-white/30 text-white text-xs uppercase tracking-[0.08em] font-semibold"
              >
                WhatsApp Us
              </a>
            </div>
          </nav>
        </div>
      ) : null}
    </header>
  );
}
