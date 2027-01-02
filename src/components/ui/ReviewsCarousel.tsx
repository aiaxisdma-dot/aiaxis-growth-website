import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import type { ClientReviewSlot } from '../../data/siteContent';
import { getCircularOffset, wrapReviewIndex } from '../../lib/reviews';
import { ReviewerAvatar } from './ReviewerAvatar';

interface ReviewsCarouselProps {
  reviews: ClientReviewSlot[];
  paused?: boolean;
  autoAdvanceMs?: number;
}

export function ReviewsCarousel({
  reviews,
  paused = false,
  autoAdvanceMs = 4500,
}: ReviewsCarouselProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const touchStartX = useRef<number | null>(null);

  const total = reviews.length;

  useEffect(() => {
    setActiveIndex((prev) => wrapReviewIndex(prev, total));
  }, [total]);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setPrefersReducedMotion(mq.matches);
    sync();
    mq.addEventListener?.('change', sync);
    return () => mq.removeEventListener?.('change', sync);
  }, []);

  const canAutoPlay = total > 1 && !paused && !isHovered && !isFocused && !prefersReducedMotion;

  useEffect(() => {
    if (!canAutoPlay) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => wrapReviewIndex(prev + 1, total));
    }, autoAdvanceMs);
    return () => window.clearInterval(timer);
  }, [canAutoPlay, total, autoAdvanceMs, activeIndex]);

  const goTo = (next: number) => {
    setActiveIndex(wrapReviewIndex(next, total));
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null || total <= 1) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
    const delta = endX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(delta) < 42) return;
    goTo(delta < 0 ? activeIndex + 1 : activeIndex - 1);
  };

  if (total === 0) return null;

  const renderCardInner = (review: ClientReviewSlot, idx: number, isCenter: boolean) => {
    const isNavy = review.tone === 'navy';
    const isRoyal = review.tone === 'royal';
    return (
      <>
        <div className="space-y-5">
          <div className="flex items-center justify-between gap-3">
            <span
              className={`ax-index text-[10px] ${
                isNavy || isRoyal ? 'text-[#DFFA05]' : 'text-[#0037B1]'
              }`}
            >
              {String(idx + 1).padStart(2, '0')} · {review.tag}
            </span>
            <span
              aria-hidden="true"
              className={`font-serif italic text-4xl leading-none transition-transform duration-500 ${
                isCenter ? 'scale-110' : 'scale-95'
              } ${isNavy || isRoyal ? 'text-[#DFFA05]' : 'text-[#0037B1]'}`}
            >
              “
            </span>
          </div>

          <blockquote className="text-[15px] sm:text-[16px] leading-[1.68] opacity-95">
            “{review.quote}”
          </blockquote>
        </div>

        <div
          className={`pt-5 border-t flex items-center gap-3.5 ${
            isNavy || isRoyal ? 'border-white/15' : 'border-[#E3E7F0]'
          }`}
        >
          <ReviewerAvatar
            name={review.roleLabel}
            src={review.avatarUrl}
            tone={review.tone}
            sizeClass="w-12 h-12"
          />
          <div className="min-w-0 flex flex-col gap-0.5">
            <span className="font-poster text-xl uppercase leading-none truncate">
              {review.roleLabel}
            </span>
            <span
              className={`ax-index text-[10px] truncate ${
                isNavy || isRoyal ? 'text-white/65' : 'text-[#5A667E]'
              }`}
            >
              {review.service || 'AiAxis Client'}
            </span>
          </div>
        </div>
      </>
    );
  };

  return (
    <div
      className="space-y-6"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onFocus={() => setIsFocused(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
          setIsFocused(false);
        }
      }}
    >
      {total > 1 ? (
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            {reviews.map((item, idx) => (
              <button
                key={`dot-${item.id}`}
                type="button"
                aria-label={`Go to review ${idx + 1}`}
                aria-current={activeIndex === idx ? 'true' : undefined}
                onClick={() => goTo(idx)}
                className={`h-2 rounded-full transition-all duration-300 ${
                  activeIndex === idx
                    ? 'w-7 bg-[#0037B1]'
                    : 'w-2 bg-[#C8D1E2] hover:bg-[#051635]/45'
                }`}
              />
            ))}
            <span className="ml-2 ax-index text-[10px] text-[#5A667E]">
              {String(activeIndex + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              aria-label="Previous review"
              onClick={() => goTo(activeIndex - 1)}
              className="w-10 h-10 rounded-full border border-[#051635]/20 bg-white text-[#051635] flex items-center justify-center hover:bg-[#051635] hover:text-white transition-colors"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              aria-label="Next review"
              onClick={() => goTo(activeIndex + 1)}
              className="w-10 h-10 rounded-full border border-[#051635]/20 bg-white text-[#051635] flex items-center justify-center hover:bg-[#0037B1] hover:border-[#0037B1] hover:text-white transition-colors"
            >
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      ) : null}

      {total <= 2 ? (
        <div
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          className="relative py-4"
        >
          {reviews.map((review, idx) => {
            const isCenter = idx === activeIndex;
            const isNavy = review.tone === 'navy';
            const isRoyal = review.tone === 'royal';
            const cardClass = isNavy
              ? 'bg-[#051635] text-white'
              : isRoyal
                ? 'bg-[#0037B1] text-white'
                : 'bg-white text-[#051635] border border-[#DCE1EC]';

            if (!isCenter) return null;

            return (
              <article
                key={review.id}
                className={`${cardClass} ax-step-swap mx-auto w-full max-w-[560px] rounded-[28px] p-7 sm:p-9 flex flex-col justify-between gap-8 shadow-[0_24px_55px_rgba(5,22,53,0.14)]`}
              >
                {renderCardInner(review, idx, true)}
              </article>
            );
          })}
        </div>
      ) : (
        <div
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          className="relative min-h-[370px] sm:min-h-[360px] md:min-h-[380px] overflow-x-clip py-6"
          aria-live="polite"
        >
          {reviews.map((review, idx) => {
            const offset = getCircularOffset(idx, activeIndex, total);
            const isCenter = offset === 0;
            const isPrev = offset === -1;
            const isNext = offset === 1;
            const isNavy = review.tone === 'navy';
            const isRoyal = review.tone === 'royal';
            const cardClass = isNavy
              ? 'bg-[#051635] text-white'
              : isRoyal
                ? 'bg-[#0037B1] text-white'
                : 'bg-white text-[#051635] border border-[#DCE1EC]';

            const positionClass = isCenter
              ? '-translate-x-1/2 -translate-y-1/2 scale-[1.02] sm:scale-[1.05] lg:scale-[1.07] opacity-100 z-20 shadow-[0_28px_65px_rgba(5,22,53,0.18)]'
              : isPrev
                ? '-translate-x-[154%] sm:-translate-x-[156%] lg:-translate-x-[156%] -translate-y-1/2 scale-[0.86] md:scale-[0.88] opacity-30 sm:opacity-60 hover:opacity-85 z-10 cursor-pointer shadow-[0_14px_30px_rgba(5,22,53,0.08)]'
                : isNext
                  ? 'translate-x-[54%] sm:translate-x-[56%] lg:translate-x-[56%] -translate-y-1/2 scale-[0.86] md:scale-[0.88] opacity-30 sm:opacity-60 hover:opacity-85 z-10 cursor-pointer shadow-[0_14px_30px_rgba(5,22,53,0.08)]'
                  : offset < 0
                    ? '-translate-x-[260%] -translate-y-1/2 scale-[0.78] opacity-0 pointer-events-none z-0'
                    : 'translate-x-[160%] -translate-y-1/2 scale-[0.78] opacity-0 pointer-events-none z-0';

            return (
              <article
                key={review.id}
                onClick={isPrev || isNext ? () => goTo(idx) : undefined}
                aria-hidden={!isCenter && !isPrev && !isNext}
                data-review-slot={isCenter ? 'center' : isPrev ? 'prev' : isNext ? 'next' : 'hidden'}
                className={`${cardClass} ${positionClass} absolute left-1/2 top-1/2 w-[86%] sm:w-[400px] lg:w-[450px] min-h-[290px] sm:min-h-[300px] rounded-[26px] p-7 sm:p-8 flex flex-col justify-between gap-7 transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform`}
              >
                {renderCardInner(review, idx, isCenter)}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
