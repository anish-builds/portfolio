"use client";

import { useRef } from "react";
import { motion, useMotionValue, useSpring } from "motion/react";

interface BackToTopProps {
  reducedMotion: boolean;
}

export function BackToTop({ reducedMotion }: BackToTopProps) {
  const ref = useRef<HTMLButtonElement>(null);
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 360, damping: 24 });
  const sy = useSpring(my, { stiffness: 360, damping: 24 });

  const onMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (reducedMotion || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    mx.set((e.clientX - (r.left + r.width / 2)) * 0.16);
    my.set((e.clientY - (r.top + r.height / 2)) * 0.22);
  };

  const onLeave = () => {
    mx.set(0);
    my.set(0);
  };

  const handleBackToTop = () => {
    try {
      window.scrollTo({
        top: 0,
        behavior: reducedMotion ? "auto" : "smooth",
      });
    } catch {
      window.scrollTo(0, 0);
    }
  };

  return (
    <motion.button
      ref={ref}
      type="button"
      onClick={handleBackToTop}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      style={reducedMotion ? undefined : { x: sx, y: sy }}
      whileHover={reducedMotion ? undefined : { y: -3 }}
      whileTap={reducedMotion ? undefined : { scale: 0.97 }}
      className="footer-back-top group inline-flex h-[44px] sm:h-[46px] cursor-pointer items-center gap-2.5 rounded-full border-[1.6px] border-[#0c1228]/85 bg-white px-5 sm:px-6 text-[13.5px] sm:text-[14px] font-semibold text-[#0d1120] shadow-[0_4px_0_rgba(10,16,40,0.28)] transition-shadow duration-200 hover:shadow-[0_8px_0_rgba(10,16,40,0.34)] focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
    >
      <svg
        width="14"
        height="14"
        viewBox="0 0 16 16"
        fill="none"
        className="transition-transform duration-200 group-hover:-translate-y-0.5"
        aria-hidden="true"
      >
        <path
          d="M8 13V3M8 3L3.5 7.5M8 3L12.5 7.5"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <span>Back to top</span>
    </motion.button>
  );
}
