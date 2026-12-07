"use client";

import { motion } from "motion/react";

interface CarouselControlsProps {
  activeIndex: number;
  total: number;
  onPrev: () => void;
  onNext: () => void;
  reducedMotion: boolean;
}

export function CarouselControls({
  activeIndex,
  total,
  onPrev,
  onNext,
  reducedMotion,
}: CarouselControlsProps) {
  const formattedCurrent = String(activeIndex + 1).padStart(2, "0");
  const formattedTotal = String(total).padStart(2, "0");

  return (
    <div className="work-controls inline-flex items-center gap-4 select-none">
      <motion.button
        type="button"
        onClick={onPrev}
        whileHover={reducedMotion ? undefined : { scale: 1.06 }}
        whileTap={reducedMotion ? undefined : { scale: 0.94 }}
        aria-label="Previous project"
        className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-black/18 bg-white/55 text-[#111114] backdrop-blur-xs transition-colors hover:border-[#1a46f5] hover:text-[#1a46f5] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1a46f5]"
      >
        <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
          <path
            d="M10.5 3.5L6 8L10.5 12.5"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </motion.button>

      <span className="min-w-[62px] text-center font-mono-tech text-[12px] font-semibold tracking-[0.06em] text-[#141418] tabular-nums">
        {formattedCurrent} <span className="text-black/35">/</span> {formattedTotal}
      </span>

      <motion.button
        type="button"
        onClick={onNext}
        whileHover={reducedMotion ? undefined : { scale: 1.06 }}
        whileTap={reducedMotion ? undefined : { scale: 0.94 }}
        aria-label="Next project"
        className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-black/18 bg-white/55 text-[#111114] backdrop-blur-xs transition-colors hover:border-[#1a46f5] hover:text-[#1a46f5] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1a46f5]"
      >
        <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
          <path
            d="M5.5 3.5L10 8L5.5 12.5"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </motion.button>
    </div>
  );
}
