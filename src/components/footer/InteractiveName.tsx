"use client";

import { useState } from "react";
import { motion } from "motion/react";
import { siteConfig } from "@/config/site";

interface InteractiveNameProps {
  reducedMotion: boolean;
}

const NAME_CHARS = siteConfig.footer.signatureName.split("");

/**
 * Full-width signature "ANISH DAHAL" interactive typography.
 * Every individual letter reacts independently to hover/focus with spring lift,
 * subtle 3D rotation, dimensional glow, and a proximity ripple across neighboring letters.
 */
export function InteractiveName({ reducedMotion }: InteractiveNameProps) {
  const [activeIdx, setActiveIdx] = useState<number | null>(null);

  return (
    <div
      className="footer-big-name relative z-20 w-full select-none pt-4 sm:pt-6"
      onMouseLeave={() => setActiveIdx(null)}
    >
      <h2
        aria-label={siteConfig.name}
        className="flex w-full items-baseline justify-between whitespace-nowrap font-black uppercase leading-[0.86] tracking-[-0.045em] text-white"
        style={{
          fontSize: "clamp(2.35rem, 12.6vw, 13.8rem)",
          perspective: "900px",
        }}
      >
        {NAME_CHARS.map((char, idx) => {
          if (char === " ") {
            return (
              <span
                key={`space-${idx}`}
                aria-hidden="true"
                className="inline-block w-[0.22em]"
              />
            );
          }

          const dist = activeIdx === null ? 99 : Math.abs(activeIdx - idx);
          const isHovered = dist === 0;

          // Smooth proximity ripple across neighboring letters
          let liftY = 0;
          let scale = 1;
          let rotateY = 0;
          let rotateZ = 0;

          if (!reducedMotion && activeIdx !== null) {
            if (dist === 0) {
              liftY = -16;
              scale = 1.07;
              rotateY = idx % 2 === 0 ? 10 : -10;
              rotateZ = idx % 2 === 0 ? -1.5 : 1.5;
            } else if (dist === 1) {
              liftY = -8;
              scale = 1.032;
              rotateY = idx < activeIdx ? -6 : 6;
            } else if (dist === 2) {
              liftY = -3;
              scale = 1.012;
            }
          }

          return (
            <motion.span
              key={`${char}-${idx}`}
              aria-hidden="true"
              tabIndex={0}
              onMouseEnter={() => setActiveIdx(idx)}
              onFocus={() => setActiveIdx(idx)}
              onBlur={() => setActiveIdx(null)}
              onClick={() => {
                if (reducedMotion) return;
                setActiveIdx(idx);
                window.setTimeout(() => setActiveIdx((cur) => (cur === idx ? null : cur)), 420);
              }}
              animate={{
                y: liftY,
                scale,
                rotateY,
                rotateZ,
              }}
              transition={{
                type: "spring",
                stiffness: 420,
                damping: 22,
                mass: 0.65,
              }}
              style={{
                display: "inline-block",
                transformStyle: "preserve-3d",
                textShadow: isHovered
                  ? "0 14px 32px rgba(8, 22, 92, 0.45), 0 0 24px rgba(180, 212, 255, 0.55)"
                  : "0 6px 18px rgba(10, 24, 96, 0.16)",
                color: isHovered ? "#eef5ff" : "#ffffff",
              }}
              className="relative cursor-pointer transition-colors duration-150 focus:outline-none focus-visible:underline"
            >
              {char}

              {/* Subtle tiny spark dot when hovering an individual letter */}
              {!reducedMotion && isHovered && (
                <motion.span
                  initial={{ opacity: 0, scale: 0.2, y: 8 }}
                  animate={{ opacity: [0, 1, 0], scale: [0.4, 1.2, 0.5], y: -14 }}
                  transition={{ duration: 0.55, ease: "easeOut" }}
                  className="pointer-events-none absolute -top-2 left-1/2 h-2 w-2 -translate-x-1/2 rounded-full bg-[#d9f99d] shadow-[0_0_10px_#ffffff]"
                />
              )}
            </motion.span>
          );
        })}
      </h2>
    </div>
  );
}
