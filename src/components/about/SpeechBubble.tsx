"use client";

import { motion } from "motion/react";

interface SpeechBubbleProps {
  reducedMotion?: boolean;
}

export function SpeechBubble({ reducedMotion = false }: SpeechBubbleProps) {
  return (
    <motion.div
      whileHover={reducedMotion ? undefined : { y: -5, rotate: 2.5 }}
      transition={{ type: "spring", stiffness: 360, damping: 22 }}
      className="about-speech-bubble pointer-events-auto absolute top-[18%] right-0 z-30 rotate-[4deg] cursor-default select-none sm:right-2 lg:top-[28.5%] lg:-right-[11%] xl:-right-[8%]"
    >
      <div className="relative inline-flex items-center gap-2 rounded-[16px] border-[1.5px] border-[#141416] bg-white px-4 py-2.5 shadow-[0_8px_22px_rgba(14,14,18,0.07)] sm:px-5 sm:py-3">
        <span className="whitespace-nowrap text-[14px] font-semibold tracking-[-0.02em] text-[#111114] sm:text-[16px] lg:text-[17px]">
          Hi, I&apos;m Anish.
        </span>

        {/* Sculpted cobalt-blue waving hand with editorial motion ticks */}
        <div className="relative -mr-3 -my-3 ml-0.5 flex items-center justify-center">
          {/* Playful motion accent ticks */}
          <svg
            viewBox="0 0 24 16"
            fill="none"
            className="absolute -top-3.5 right-0 h-3.5 w-5 text-[#141416]"
            aria-hidden="true"
          >
            <path
              d="M4 12 L2 4 M12 10 L13 2 M19 13 L23 7"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
            />
          </svg>

          <motion.svg
            viewBox="0 0 40 40"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            animate={
              reducedMotion
                ? undefined
                : {
                    rotate: [0, 14, -8, 12, 0],
                  }
            }
            transition={
              reducedMotion
                ? undefined
                : {
                    duration: 2.4,
                    repeat: Infinity,
                    repeatDelay: 2.2,
                    ease: "easeInOut",
                  }
            }
            style={{ originX: "65%", originY: "80%" }}
            className="h-8 w-8 sm:h-9 sm:w-9 drop-shadow-[0_2px_6px_rgba(26,70,245,0.28)]"
            aria-hidden="true"
          >
            <defs>
              <linearGradient
                id="cobaltHandGrad"
                x1="8"
                y1="6"
                x2="32"
                y2="34"
                gradientUnits="userSpaceOnUse"
              >
                <stop offset="0%" stopColor="#6c94ff" />
                <stop offset="52%" stopColor="#1e4df5" />
                <stop offset="100%" stopColor="#1034c7" />
              </linearGradient>
            </defs>
            {/* Palm & fingers stylized cobalt-blue waving hand */}
            <path
              d="M14.2 19.2 L10.2 12.6 C9.4 11.3 10.7 9.8 12.1 10.6 L16.2 15.8 L15.4 7.8 C15.2 6.3 17.3 5.8 17.9 7.2 L20.2 14.5 L21.4 6.8 C21.7 5.3 23.9 5.5 24 7.1 L24.2 15.2 L27.3 9.2 C28 7.8 30 8.8 29.4 10.3 L26.5 18.6 L30.8 15.6 C32 14.8 33.4 16.3 32.3 17.6 L26.9 25.4 C25.2 29.4 21.8 32.5 17.6 32.5 C12.5 32.5 9.2 28.4 9.5 23.4 C9.6 21.2 11.5 19.6 14.2 19.2 Z"
              fill="url(#cobaltHandGrad)"
              stroke="#1235b8"
              strokeWidth="0.9"
              strokeLinejoin="round"
            />
          </motion.svg>
        </div>

        {/* Speech bubble pointer tail pointing down-left toward Anish's face */}
        <svg
          viewBox="0 0 18 14"
          fill="none"
          className="absolute -bottom-[11px] left-5 h-[13px] w-[17px]"
          aria-hidden="true"
        >
          <path d="M2 0 L15 0 L3 12 Z" fill="#ffffff" />
          <path
            d="M2.5 0 L3 11.5 L14.5 0.5"
            stroke="#141416"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
        </svg>
      </div>
    </motion.div>
  );
}
