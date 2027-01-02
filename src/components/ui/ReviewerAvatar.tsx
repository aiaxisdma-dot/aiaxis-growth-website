import React, { useEffect, useState } from 'react';
import { getReviewerInitials } from '../../lib/reviews';

interface ReviewerAvatarProps {
  name: string;
  src?: string;
  tone?: 'light' | 'navy' | 'royal';
  sizeClass?: string;
}

export function ReviewerAvatar({
  name,
  src,
  tone = 'light',
  sizeClass = 'w-12 h-12',
}: ReviewerAvatarProps) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  const initials = getReviewerInitials(name);
  const showImage = Boolean(src && !failed);

  const fallbackClass =
    tone === 'navy'
      ? 'bg-[#DFFA05] text-[#051635]'
      : tone === 'royal'
        ? 'bg-white text-[#0037B1]'
        : 'bg-[#051635] text-[#DFFA05]';

  const ringClass =
    tone === 'navy' || tone === 'royal'
      ? 'ring-2 ring-white/25'
      : 'ring-2 ring-[#0037B1]/15';

  if (showImage) {
    return (
      <img
        src={src}
        alt={`${name} profile photo`}
        loading="lazy"
        onError={() => setFailed(true)}
        className={`${sizeClass} rounded-full object-cover shrink-0 ${ringClass}`}
      />
    );
  }

  return (
    <span
      aria-hidden="true"
      className={`${sizeClass} rounded-full shrink-0 flex items-center justify-center font-poster text-[17px] tracking-[0.04em] leading-none select-none ${fallbackClass} ${ringClass}`}
    >
      {initials}
    </span>
  );
}
