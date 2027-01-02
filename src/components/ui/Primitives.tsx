import React, { useState } from 'react';
import { ArrowUpRight, Minus, Plus } from 'lucide-react';
import aiaxisLogo from '../../assets/aiaxis-logo.webp';

interface BrandMarkProps {
  inverted?: boolean;
  className?: string;
}

export function BrandMark({ inverted = false, className = '' }: BrandMarkProps) {
  return (
    <span className={`inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 ${className}`}>
      <img
        src={aiaxisLogo}
        alt=""
        aria-hidden="true"
        width={28}
        height={28}
        decoding="sync"
        className="w-7 h-7 object-contain shrink-0"
      />
      <span
        className={`font-poster text-[21px] tracking-[0.04em] uppercase leading-none ${
          inverted ? 'text-white' : 'text-[#051635]'
        }`}
      >
        AiAxis
      </span>
    </span>
  );
}

interface SafeImageProps {
  src: string;
  alt: string;
  className?: string;
  imgClassName?: string;
  aspectClass?: string;
  roundedClass?: string;
  fallbackTitle?: string;
  eager?: boolean;
}

export function SafeImage({
  src,
  alt,
  className = '',
  imgClassName = 'object-center',
  aspectClass = 'aspect-[16/10]',
  roundedClass = 'rounded-2xl',
  fallbackTitle = 'AiAxis Visual',
  eager = false,
}: SafeImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`relative overflow-hidden bg-[#051635] ax-dark-grid flex items-end p-6 ${roundedClass} ${aspectClass} ${className}`}
        role="img"
        aria-label={alt}
      >
        <div>
          <span className="block ax-index text-[10px] text-[#DFFA05] mb-1">AiAxis</span>
          <span className="block font-poster text-xl uppercase text-white">{fallbackTitle}</span>
        </div>
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden bg-[#0A1428] ${roundedClass} ${aspectClass} ${className}`}>
      <img
        src={src}
        alt={alt}
        loading={eager ? 'eager' : 'lazy'}
        decoding={eager ? 'sync' : 'async'}
        fetchPriority={eager ? 'high' : 'auto'}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className={`w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04] ${imgClassName}`}
      />
    </div>
  );
}

interface SectionKickerProps {
  index?: string;
  label: string;
  tone?: 'dark' | 'light' | 'lime';
}

export function SectionKicker({ index, label, tone = 'dark' }: SectionKickerProps) {
  const color =
    tone === 'light'
      ? 'text-white/75'
      : tone === 'lime'
        ? 'text-[#DFFA05]'
        : 'text-[#0037B1]';
  return (
    <div className={`flex items-center gap-2 ax-index text-[11px] font-medium ${color}`}>
      {index ? <span>({index})</span> : null}
      <span>{label}</span>
    </div>
  );
}

interface EditorialActionProps {
  label: string;
  onClick?: () => void;
  href?: string;
  external?: boolean;
  tone?: 'dark' | 'light' | 'royal';
}

export function EditorialAction({
  label,
  onClick,
  href,
  external = false,
  tone = 'dark',
}: EditorialActionProps) {
  const textTone =
    tone === 'light'
      ? 'text-white hover:text-[#DFFA05]'
      : tone === 'royal'
        ? 'text-[#0037B1] hover:text-[#051635]'
        : 'text-[#051635] hover:text-[#0037B1]';

  if (href) {
    return (
      <a
        href={href}
        target={external ? '_blank' : undefined}
        rel={external ? 'noopener noreferrer' : undefined}
        className={`ax-link-underline ax-index text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 ${textTone}`}
      >
        <span>{label}</span>
        <ArrowUpRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      </a>
    );
  }

  return (
    <button
      type="button"
      onClick={onClick}
      className={`ax-link-underline ax-index text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 ${textTone}`}
    >
      <span>{label}</span>
      <ArrowUpRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
    </button>
  );
}

interface FaqAccordionItemProps {
  index: number;
  question: string;
  answer: string;
  isOpen: boolean;
  onToggle: () => void;
}

export function FaqAccordionItem({
  index,
  question,
  answer,
  isOpen,
  onToggle,
}: FaqAccordionItemProps) {
  return (
    <div className="border-b border-[#D5DBE7]">
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={isOpen}
        className="w-full py-5 md:py-6 flex items-center justify-between gap-6 text-left group"
      >
        <div className="flex items-baseline gap-4 md:gap-6">
          <span className="ax-index text-[11px] text-[#0037B1] shrink-0">
            {String(index + 1).padStart(2, '0')}
          </span>
          <span className="font-display text-[17px] md:text-[21px] font-semibold leading-snug text-[#051635] group-hover:text-[#0037B1] transition-colors">
            {question}
          </span>
        </div>
        <span
          className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 transition-colors ${
            isOpen ? 'bg-[#0037B1] text-white' : 'bg-transparent text-[#051635] border border-[#C6CEDF]'
          }`}
        >
          {isOpen ? (
            <Minus className="w-3.5 h-3.5" aria-hidden="true" />
          ) : (
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
          )}
        </span>
      </button>
      {isOpen ? (
        <div className="pb-6 pl-9 md:pl-12 max-w-2xl">
          <p className="text-[15px] leading-relaxed text-[#38445A]">{answer}</p>
        </div>
      ) : null}
    </div>
  );
}
