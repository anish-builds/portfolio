"use client";

import { motion } from "motion/react";

interface HandwrittenAnnotationProps {
  reducedMotion?: boolean;
}

export function HandwrittenAnnotation({
  reducedMotion = false,
}: HandwrittenAnnotationProps) {
  return (
    <motion.div
      animate={
        reducedMotion
          ? undefined
          : {
              y: [0, -3.5, 0],
            }
      }
      transition={
        reducedMotion
          ? undefined
          : {
              duration: 5.2,
              repeat: Infinity,
              ease: "easeInOut",
            }
      }
      className="about-handwriting pointer-events-none absolute -top-7 left-3 z-30 select-none sm:left-4 lg:top-[8.5%] lg:-left-[19%] xl:-left-[16%]"
      aria-label="Anish Dahal, if we're being formal"
    >
      <div className="relative -rotate-[9deg] lg:-rotate-[11deg]">
        <p
          className="text-[14.5px] leading-[1.18] font-medium tracking-[-0.01em] text-[#1a46f5] sm:text-[19px] lg:text-[clamp(1.15rem,1.45vw,1.55rem)]"
          style={{
            fontFamily:
              '"Segoe Script", "Bradley Hand", "Brush Script MT", "Comic Sans MS", cursive',
          }}
        >
          <span className="about-handwriting-line block pl-1">Anish Dahal,</span>
          <span className="about-handwriting-line block -mt-0.5">if we&apos;re being formal</span>
        </p>

        {/* Curved hand-drawn SVG arrow pointing toward Anish's portrait */}
        <svg
          viewBox="0 0 116 44"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="ml-8 mt-1.5 h-[30px] w-[78px] text-[#1a46f5] sm:ml-11 sm:h-[36px] sm:w-[96px] lg:ml-14 lg:h-[40px] lg:w-[108px]"
          aria-hidden="true"
        >
          <path
            d="M8 6 C 24 28, 62 34, 102 22"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeDasharray="120"
            className="about-handwriting-arrow"
          />
          <path
            d="M91 15 L 104 21.5 L 95 32"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray="45"
            className="about-handwriting-arrowhead"
          />
        </svg>
      </div>
    </motion.div>
  );
}
