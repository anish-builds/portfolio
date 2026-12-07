"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useSpring,
} from "motion/react";

export interface SpeechMessage {
  id: string;
  text: string;
  showHand?: boolean;
  isContactCta?: boolean;
}

/**
 * Configurable 5-step playful conversation sequence.
 */
export const SPEECH_MESSAGES: readonly SpeechMessage[] = [
  { id: "intro", text: "Hi, I'm Anish.", showHand: true },
  { id: "center-div", text: "Yes, I can center a div." },
  { id: "pixel-perfect", text: "Pixel-perfect? Mostly." },
  { id: "eventually", text: "It clicks... eventually." },
  { id: "contact-cta", text: "Fine, let's talk", isContactCta: true },
] as const;

const CONTACT_PARTICLES = [
  { dx: -26, dy: -22, delay: 0, size: 5 },
  { dx: -8, dy: -30, delay: 0.03, size: 4 },
  { dx: 14, dy: -28, delay: 0.05, size: 5.5 },
  { dx: 30, dy: -16, delay: 0.02, size: 4 },
  { dx: 24, dy: 18, delay: 0.06, size: 4.5 },
  { dx: -20, dy: 16, delay: 0.04, size: 4 },
];

interface InteractiveSpeechBubbleProps {
  reducedMotion?: boolean;
  /** Optional callback triggered on each interaction so nearby orbital markers can respond subtly */
  onInteract?: () => void;
}

/**
 * Playful clickable character speech bubble for Section 02 (About Me).
 * Advances through 5 witty messages with smooth clipped text-swap and width morphing,
 * culminating in a magnetic Contact CTA that smoothly scrolls to `#contact`.
 */
export function InteractiveSpeechBubble({
  reducedMotion = false,
  onInteract,
}: InteractiveSpeechBubbleProps) {
  const [stepIndex, setStepIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const [waveNonce, setWaveNonce] = useState(0);
  const [showBurst, setShowBurst] = useState(false);
  const [hasEnteredOnce, setHasEnteredOnce] = useState(false);

  const buttonRef = useRef<HTMLButtonElement>(null);
  const lockRef = useRef(false);
  const lockTimerRef = useRef<number | null>(null);
  const burstTimerRef = useRef<number | null>(null);

  // Subtle magnetic attraction in the final Contact CTA state
  const magX = useMotionValue(0);
  const magY = useMotionValue(0);
  const springMagX = useSpring(magX, { stiffness: 320, damping: 22 });
  const springMagY = useSpring(magY, { stiffness: 320, damping: 22 });

  const current = SPEECH_MESSAGES[stepIndex];
  const isFinal = Boolean(current.isContactCta);

  // Gently wave the cobalt hand once when the bubble first becomes visible in viewport
  useEffect(() => {
    const el = buttonRef.current;
    if (!el || reducedMotion || typeof IntersectionObserver === "undefined") {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry?.isIntersecting && !hasEnteredOnce) {
          setHasEnteredOnce(true);
          setWaveNonce((n) => n + 1);
          observer.disconnect();
        }
      },
      { threshold: 0.5 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [hasEnteredOnce, reducedMotion]);

  useEffect(() => {
    return () => {
      if (lockTimerRef.current !== null) window.clearTimeout(lockTimerRef.current);
      if (burstTimerRef.current !== null) window.clearTimeout(burstTimerRef.current);
    };
  }, []);

  const handleClick = useCallback(() => {
    if (lockRef.current) return;

    onInteract?.();

    if (isFinal) {
      const contactEl = document.getElementById("contact");
      if (contactEl) {
        contactEl.scrollIntoView({
          behavior: reducedMotion ? "auto" : "smooth",
          block: "start",
        });
      }
      return;
    }

    // Controlled lock prevents double-click from accidentally skipping a message
    lockRef.current = true;
    const nextIndex = Math.min(SPEECH_MESSAGES.length - 1, stepIndex + 1);
    setStepIndex(nextIndex);

    if (nextIndex === SPEECH_MESSAGES.length - 1 && !reducedMotion) {
      setShowBurst(true);
      if (burstTimerRef.current !== null) window.clearTimeout(burstTimerRef.current);
      burstTimerRef.current = window.setTimeout(() => setShowBurst(false), 680);
    }

    if (lockTimerRef.current !== null) window.clearTimeout(lockTimerRef.current);
    lockTimerRef.current = window.setTimeout(() => {
      lockRef.current = false;
    }, 280);
  }, [isFinal, onInteract, reducedMotion, stepIndex]);

  const handlePointerEnter = () => {
    setIsHovered(true);
    if (!reducedMotion && current.showHand) {
      setWaveNonce((n) => n + 1);
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (reducedMotion || !isFinal || !buttonRef.current) return;
    const rect = buttonRef.current.getBoundingClientRect();
    const dx = e.clientX - (rect.left + rect.width / 2);
    const dy = e.clientY - (rect.top + rect.height / 2);
    magX.set(dx * 0.14);
    magY.set(dy * 0.18);
  };

  const handlePointerLeave = () => {
    setIsHovered(false);
    magX.set(0);
    magY.set(0);
  };

  const ariaLabel = isFinal
    ? "Fine, let's talk — jump to contact section"
    : `${current.text} (click for next message, ${stepIndex + 1} of ${SPEECH_MESSAGES.length})`;

  return (
    <div className="about-speech-bubble pointer-events-auto absolute top-[6%] -right-2 z-30 rotate-[3.5deg] select-none sm:top-[12%] sm:-right-4 lg:top-[28.5%] lg:-right-[11%] xl:-right-[8%]">
      <motion.button
        ref={buttonRef}
        type="button"
        layout={!reducedMotion}
        onClick={handleClick}
        onPointerEnter={handlePointerEnter}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        aria-label={ariaLabel}
        style={reducedMotion ? undefined : { x: springMagX, y: springMagY }}
        whileHover={
          reducedMotion
            ? undefined
            : {
                y: -4,
                scale: 1.025,
                rotate: isFinal ? -1 : -1.5,
              }
        }
        whileTap={reducedMotion ? undefined : { scale: 0.955, y: 1 }}
        transition={{
          layout: { type: "spring", stiffness: 380, damping: 28 },
          type: "spring",
          stiffness: 420,
          damping: 24,
        }}
        className={`group relative inline-flex cursor-pointer items-center gap-2 rounded-[16px] border-[1.6px] px-4 py-2.5 text-left transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1a46f5] focus-visible:ring-offset-2 sm:px-5 sm:py-3 ${
          isFinal
            ? "border-[#1a46f5] bg-[#f4f7ff] shadow-[3px_4px_0_#1a46f5,0_10px_24px_rgba(26,70,245,0.2)] hover:bg-white hover:shadow-[4px_6px_0_#1a46f5,0_14px_28px_rgba(26,70,245,0.28)]"
            : "border-[#141416] bg-white shadow-[2.5px_3.5px_0_#141416,0_8px_20px_rgba(14,14,18,0.08)] hover:border-[#1a46f5] hover:shadow-[3.5px_5.5px_0_#1a46f5,0_12px_24px_rgba(26,70,245,0.14)]"
        }`}
      >
        {/* Subtle progress dot accent on hover (non-final states) */}
        <span
          aria-hidden="true"
          className={`h-[6px] w-[6px] shrink-0 rounded-full transition-all duration-200 ${
            isFinal
              ? "bg-[#1a46f5] scale-110 shadow-[0_0_8px_rgba(26,70,245,0.7)]"
              : isHovered
                ? "bg-[#1a46f5] scale-100"
                : "bg-[#1a46f5]/45 scale-90"
          }`}
        />

        {/* Smooth clipped vertical text-swap container */}
        <span
          aria-live="polite"
          className="relative inline-flex overflow-hidden py-0.5"
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={current.id}
              initial={reducedMotion ? { opacity: 1 } : { y: 15, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={reducedMotion ? { opacity: 0 } : { y: -15, opacity: 0 }}
              transition={{
                duration: reducedMotion ? 0.01 : 0.28,
                ease: [0.22, 1, 0.36, 1],
              }}
              className={`whitespace-nowrap text-[13.5px] font-semibold tracking-[-0.02em] sm:text-[15.5px] lg:text-[16.5px] ${
                isFinal ? "text-[#1437c8]" : "text-[#111114]"
              }`}
            >
              {current.text}
            </motion.span>
          </AnimatePresence>
        </span>

        {/* State 01: Sculpted cobalt-blue waving hand */}
        {current.showHand && (
          <div className="relative -my-3 -mr-2.5 ml-0.5 flex items-center justify-center">
            <svg
              viewBox="0 0 24 16"
              fill="none"
              className={`absolute -top-3 right-0 h-3 w-4 transition-colors duration-200 ${
                isHovered ? "text-[#1a46f5]" : "text-[#141416]"
              }`}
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
              key={`hand-${waveNonce}`}
              viewBox="0 0 40 40"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              initial={false}
              animate={
                reducedMotion || waveNonce === 0
                  ? { rotate: 0 }
                  : { rotate: [0, 18, -10, 14, -4, 0] }
              }
              transition={{
                duration: 0.95,
                ease: "easeInOut",
              }}
              style={{ originX: "65%", originY: "80%" }}
              className="h-7 w-7 sm:h-8 sm:w-8 drop-shadow-[0_2px_6px_rgba(26,70,245,0.28)]"
              aria-hidden="true"
            >
              <defs>
                <linearGradient
                  id="cobaltHandGradInteractive"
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
              <path
                d="M14.2 19.2 L10.2 12.6 C9.4 11.3 10.7 9.8 12.1 10.6 L16.2 15.8 L15.4 7.8 C15.2 6.3 17.3 5.8 17.9 7.2 L20.2 14.5 L21.4 6.8 C21.7 5.3 23.9 5.5 24 7.1 L24.2 15.2 L27.3 9.2 C28 7.8 30 8.8 29.4 10.3 L26.5 18.6 L30.8 15.6 C32 14.8 33.4 16.3 32.3 17.6 L26.9 25.4 C25.2 29.4 21.8 32.5 17.6 32.5 C12.5 32.5 9.2 28.4 9.5 23.4 C9.6 21.2 11.5 19.6 14.2 19.2 Z"
                fill="url(#cobaltHandGradInteractive)"
                stroke="#1235b8"
                strokeWidth="0.9"
                strokeLinejoin="round"
              />
            </motion.svg>
          </div>
        )}

        {/* State 05: Cobalt Contact CTA arrow */}
        {isFinal && (
          <motion.span
            initial={reducedMotion ? { opacity: 1 } : { scale: 0.6, opacity: 0, x: -4 }}
            animate={{ scale: 1, opacity: 1, x: 0 }}
            transition={{ type: "spring", stiffness: 420, damping: 20 }}
            className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#1a46f5] text-white transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
            aria-hidden="true"
          >
            <svg
              viewBox="0 0 16 16"
              fill="none"
              className="h-3.5 w-3.5"
            >
              <path
                d="M4.5 11.5L11.5 4.5M11.5 4.5H5.5M11.5 4.5V10.5"
                stroke="currentColor"
                strokeWidth="1.9"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </motion.span>
        )}

        {/* Small celebratory cobalt particle burst on reaching final Contact state */}
        {showBurst && !reducedMotion && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 overflow-visible"
          >
            {CONTACT_PARTICLES.map((p, idx) => (
              <motion.span
                key={idx}
                initial={{ opacity: 0.95, scale: 0.4, x: 0, y: 0 }}
                animate={{ opacity: 0, scale: 1.1, x: p.dx, y: p.dy }}
                transition={{
                  duration: 0.58,
                  delay: p.delay,
                  ease: [0.16, 1, 0.3, 1],
                }}
                style={{
                  width: p.size,
                  height: p.size,
                }}
                className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#1a46f5]"
              />
            ))}
          </span>
        )}

        {/* Speech bubble pointer tail pointing down-left toward Anish's portrait */}
        <svg
          viewBox="0 0 18 14"
          fill="none"
          className="pointer-events-none absolute -bottom-[11px] left-5 h-[13px] w-[17px]"
          aria-hidden="true"
        >
          <path
            d="M2 0 L15 0 L3 12 Z"
            fill={isFinal ? "#f4f7ff" : "#ffffff"}
          />
          <path
            d="M2.5 0 L3 11.5 L14.5 0.5"
            stroke={isFinal || isHovered ? "#1a46f5" : "#141416"}
            strokeWidth="1.6"
            strokeLinejoin="round"
            className="transition-colors duration-200"
          />
        </svg>
      </motion.button>
    </div>
  );
}
