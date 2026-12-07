"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useSpring,
} from "motion/react";
import { siteConfig } from "@/config/site";

export interface EmailSpeechBubbleProps {
  variant: "navbar" | "footer";
  reducedMotion?: boolean;
  className?: string;
}

type CopyStatus = "idle" | "copied" | "error";

/**
 * Copies text using the modern Clipboard API with an execCommand fallback
 * for browsers/contexts where navigator.clipboard is unavailable.
 */
async function copyTextToClipboard(text: string): Promise<boolean> {
  if (!text) return false;

  try {
    if (
      typeof navigator !== "undefined" &&
      navigator.clipboard &&
      typeof navigator.clipboard.writeText === "function"
    ) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fall through to legacy textarea fallback
  }

  try {
    if (typeof document === "undefined") return false;
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.top = "-9999px";
    textarea.style.left = "-9999px";
    textarea.style.opacity = "0";
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

/**
 * Reusable tactile speech-bubble sticker component shared between the
 * compact Navbar email copier and the larger Footer contact invitation.
 * Reads exclusively from `siteConfig.email` — never fabricates an address.
 */
export function EmailSpeechBubble({
  variant,
  reducedMotion = false,
  className = "",
}: EmailSpeechBubbleProps) {
  const configuredEmail = (siteConfig.email ?? "").trim();
  const hasEmail = configuredEmail.length > 0;
  const isDev = process.env.NODE_ENV === "development";

  const [copyStatus, setCopyStatus] = useState<CopyStatus>("idle");
  const [isHovered, setIsHovered] = useState(false);

  const resetTimerRef = useRef<number | null>(null);
  const copyLockRef = useRef(false);
  const copyBtnRef = useRef<HTMLButtonElement>(null);
  const footerBubbleRef = useRef<HTMLDivElement>(null);

  // Subtle magnetic pull on the navbar Copy button
  const btnMagX = useMotionValue(0);
  const btnMagY = useMotionValue(0);
  const springBtnX = useSpring(btnMagX, { stiffness: 360, damping: 24 });
  const springBtnY = useSpring(btnMagY, { stiffness: 360, damping: 24 });

  // Subtle pointer-following tilt on the footer bubble
  const footerTilt = useMotionValue(-1);
  const springFooterTilt = useSpring(footerTilt, { stiffness: 260, damping: 24 });

  useEffect(() => {
    return () => {
      if (resetTimerRef.current !== null) {
        window.clearTimeout(resetTimerRef.current);
      }
    };
  }, []);

  const handleCopy = useCallback(async () => {
    if (!hasEmail || copyLockRef.current) return;

    copyLockRef.current = true;
    const ok = await copyTextToClipboard(configuredEmail);

    if (ok) {
      setCopyStatus("copied");
    } else {
      setCopyStatus("error");
    }

    if (resetTimerRef.current !== null) {
      window.clearTimeout(resetTimerRef.current);
    }
    resetTimerRef.current = window.setTimeout(() => {
      setCopyStatus("idle");
      copyLockRef.current = false;
    }, 1800);
  }, [configuredEmail, hasEmail]);

  const handleBtnMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (reducedMotion || !copyBtnRef.current || !hasEmail) return;
    const r = copyBtnRef.current.getBoundingClientRect();
    btnMagX.set((e.clientX - (r.left + r.width / 2)) * 0.16);
    btnMagY.set((e.clientY - (r.top + r.height / 2)) * 0.2);
  };

  const handleBtnLeave = () => {
    btnMagX.set(0);
    btnMagY.set(0);
  };

  const handleFooterMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (reducedMotion || !footerBubbleRef.current) return;
    const r = footerBubbleRef.current.getBoundingClientRect();
    const nx = ((e.clientX - r.left) / Math.max(1, r.width)) * 2 - 1;
    footerTilt.set(nx * 1.4);
  };

  const handleFooterLeave = () => {
    setIsHovered(false);
    footerTilt.set(-1);
  };

  const mailtoHref = hasEmail
    ? `mailto:${encodeURIComponent(configuredEmail)}?subject=${encodeURIComponent(
        siteConfig.emailSubject
      )}`
    : undefined;

  // ==========================================================
  // VARIANT 1: COMPACT NAVBAR EMAIL SPEECH BUBBLE
  // ==========================================================
  if (variant === "navbar") {
    return (
      <motion.div
        onPointerEnter={() => setIsHovered(true)}
        onPointerLeave={() => setIsHovered(false)}
        initial={false}
        animate={
          reducedMotion
            ? undefined
            : {
                y: copyStatus === "copied" ? -3.5 : isHovered ? -2 : 0,
                scale: copyStatus === "copied" ? 1.02 : 1,
                rotate: isHovered || copyStatus === "copied" ? 0 : -0.8,
              }
        }
        transition={{
          type: "spring",
          stiffness: 420,
          damping: 22,
        }}
        className={`relative inline-flex items-center gap-2 rounded-[13px_15px_14px_12px] border-[2px] border-[#111114] bg-white py-1 pl-3 pr-1.5 transition-shadow duration-200 sm:gap-2.5 sm:py-1.5 sm:pl-3.5 sm:pr-1.5 ${
          isHovered
            ? "shadow-[3.5px_5px_0_#111114]"
            : "shadow-[2.5px_3.5px_0_#111114]"
        } ${className}`}
      >
        {/* Cobalt-blue indicator dot */}
        <motion.span
          aria-hidden="true"
          animate={
            reducedMotion
              ? undefined
              : {
                  x: isHovered ? 1.5 : 0,
                  scale: copyStatus === "copied" ? 1.2 : isHovered ? 1.12 : 1,
                }
          }
          transition={{ type: "spring", stiffness: 400, damping: 22 }}
          className="h-[7px] w-[7px] shrink-0 rounded-full bg-[#1a46f5]"
        />

        {/* Configured email text (never fabricated) */}
        {hasEmail ? (
          <a
            href={mailtoHref}
            className="max-w-[165px] truncate text-[11.5px] font-bold tracking-[-0.02em] text-[#111114] transition-colors hover:text-[#1a46f5] focus:outline-none focus-visible:underline sm:max-w-[215px] sm:text-[12.5px]"
          >
            {configuredEmail}
          </a>
        ) : (
          <span
            className="whitespace-nowrap text-[11.5px] font-bold tracking-[-0.02em] text-[#111114]/70 sm:text-[12.5px]"
            title={isDev ? "Set siteConfig.email in src/config/site.ts" : undefined}
          >
            {isDev ? "Configure email" : "Email"}
          </span>
        )}

        {/* Electric-blue Copy button */}
        <motion.button
          ref={copyBtnRef}
          type="button"
          onClick={handleCopy}
          disabled={!hasEmail}
          onPointerMove={handleBtnMove}
          onPointerLeave={handleBtnLeave}
          style={reducedMotion ? undefined : { x: springBtnX, y: springBtnY }}
          whileTap={reducedMotion || !hasEmail ? undefined : { scale: 0.93 }}
          aria-label={
            hasEmail
              ? copyStatus === "copied"
                ? "Email copied to clipboard"
                : `Copy email address ${configuredEmail}`
              : "Email address not configured yet"
          }
          className={`relative inline-flex h-[26px] min-w-[66px] items-center justify-center gap-1.5 overflow-hidden rounded-[8px_9px_9px_8px] px-2.5 text-[11px] font-semibold tracking-[-0.01em] text-white transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#111114] focus-visible:ring-offset-1 sm:h-[28px] sm:min-w-[72px] sm:px-3 sm:text-[11.5px] ${
            !hasEmail
              ? "cursor-not-allowed bg-[#1a46f5]/45 text-white/90"
              : copyStatus === "copied"
                ? "cursor-pointer bg-[#1439d6]"
                : copyStatus === "error"
                  ? "cursor-pointer bg-[#dc2626]"
                  : isHovered
                    ? "cursor-pointer bg-[#2552ff]"
                    : "cursor-pointer bg-[#1a46f5] hover:bg-[#2552ff]"
          }`}
        >
          <AnimatePresence mode="wait" initial={false}>
            {copyStatus === "copied" ? (
              <motion.span
                key="copied"
                initial={reducedMotion ? { opacity: 1 } : { y: 10, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={reducedMotion ? { opacity: 0 } : { y: -10, opacity: 0 }}
                transition={{ duration: reducedMotion ? 0.01 : 0.2, ease: "easeOut" }}
                className="inline-flex items-center gap-1 whitespace-nowrap"
              >
                <svg
                  viewBox="0 0 14 14"
                  fill="none"
                  className="h-3 w-3 shrink-0"
                  aria-hidden="true"
                >
                  <path
                    d="M2.5 7.4L5.6 10.5L11.5 3.8"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                <span>Copied!</span>
              </motion.span>
            ) : copyStatus === "error" ? (
              <motion.span
                key="error"
                initial={reducedMotion ? { opacity: 1 } : { y: 10, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={reducedMotion ? { opacity: 0 } : { y: -10, opacity: 0 }}
                transition={{ duration: reducedMotion ? 0.01 : 0.2, ease: "easeOut" }}
                className="whitespace-nowrap"
              >
                Failed
              </motion.span>
            ) : (
              <motion.span
                key="idle"
                initial={reducedMotion ? { opacity: 1 } : { y: 10, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={reducedMotion ? { opacity: 0 } : { y: -10, opacity: 0 }}
                transition={{ duration: reducedMotion ? 0.01 : 0.2, ease: "easeOut" }}
                className="inline-flex items-center gap-1 whitespace-nowrap"
              >
                <svg
                  viewBox="0 0 14 14"
                  fill="none"
                  className="h-3 w-3 shrink-0"
                  aria-hidden="true"
                >
                  <rect
                    x="4.5"
                    y="4.5"
                    width="7"
                    height="7"
                    rx="1.4"
                    stroke="currentColor"
                    strokeWidth="1.4"
                  />
                  <path
                    d="M9.5 4.5V3.4C9.5 2.63 8.87 2 8.1 2H3.4C2.63 2 2 2.63 2 3.4V8.1C2 8.87 2.63 9.5 3.4 9.5H4.5"
                    stroke="currentColor"
                    strokeWidth="1.4"
                    strokeLinecap="round"
                  />
                </svg>
                <span>Copy</span>
              </motion.span>
            )}
          </AnimatePresence>
        </motion.button>

        {/* Accessible screen-reader status announcement */}
        <span className="sr-only" aria-live="polite" role="status">
          {copyStatus === "copied"
            ? "Email address copied to clipboard."
            : copyStatus === "error"
              ? "Unable to copy email address."
              : ""}
        </span>

        {/* Crisp triangular speech-bubble tail extending from bottom-left */}
        <svg
          viewBox="0 0 18 13"
          fill="none"
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-[11px] left-3.5 h-[12px] w-[16px]"
        >
          <path d="M2 0 L15 0 L3 11 Z" fill="#ffffff" />
          <path
            d="M2.2 0 L3 10.6 L14.4 0.4"
            stroke="#111114"
            strokeWidth="2"
            strokeLinejoin="round"
          />
        </svg>
      </motion.div>
    );
  }

  // ==========================================================
  // VARIANT 2: LARGER FOOTER CONTACT SPEECH BUBBLE
  // ==========================================================
  return (
    <motion.div
      ref={footerBubbleRef}
      onPointerEnter={() => setIsHovered(true)}
      onPointerMove={handleFooterMove}
      onPointerLeave={handleFooterLeave}
      style={reducedMotion ? undefined : { rotate: springFooterTilt }}
      whileHover={reducedMotion ? undefined : { y: -4 }}
      transition={{ type: "spring", stiffness: 360, damping: 24 }}
      className={`footer-email-bubble relative inline-flex w-full max-w-[440px] flex-col gap-3 rounded-[18px_21px_19px_16px] border-[2.2px] border-[#111114] bg-white px-5 py-4 text-[#111114] transition-shadow duration-200 sm:w-auto sm:flex-row sm:items-center sm:gap-4 sm:px-6 sm:py-4 ${
        isHovered
          ? "shadow-[5.5px_7.5px_0_#111114]"
          : "shadow-[4px_5.5px_0_#111114]"
      } ${className}`}
    >
      {/* Left: Cobalt dot + invitation copy */}
      <div className="flex items-start gap-2.5 sm:items-center">
        <motion.span
          aria-hidden="true"
          animate={
            reducedMotion
              ? undefined
              : {
                  x: isHovered ? 1.5 : 0,
                  scale: isHovered ? 1.15 : 1,
                }
          }
          transition={{ type: "spring", stiffness: 380, damping: 22 }}
          className="mt-1.5 h-[9px] w-[9px] shrink-0 rounded-full bg-[#1a46f5] sm:mt-0"
        />
        <div className="flex flex-col">
          <span className="text-[14.5px] font-bold leading-snug tracking-[-0.02em] text-[#111114] sm:text-[15.5px]">
            Have something interesting in mind?
          </span>
          {hasEmail ? (
            <span className="font-mono-tech mt-0.5 text-[11.5px] font-medium text-[#111114]/60">
              {configuredEmail}
            </span>
          ) : isDev ? (
            <span className="font-mono-tech mt-0.5 text-[11px] font-medium text-[#111114]/55">
              Set email in src/config/site.ts
            </span>
          ) : null}
        </div>
      </div>

      {/* Right: Prominent Cobalt "Let's talk ↗" Email Action */}
      {hasEmail ? (
        <motion.a
          href={mailtoHref}
          whileTap={reducedMotion ? undefined : { scale: 0.96 }}
          className="group inline-flex h-[40px] shrink-0 items-center justify-center gap-2 rounded-[10px_12px_11px_10px] border-[1.6px] border-[#111114] bg-[#1a46f5] px-4 text-[13.5px] font-semibold tracking-[-0.015em] text-white shadow-[2px_2.5px_0_#111114] transition-colors duration-150 hover:bg-[#2552ff] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#111114] focus-visible:ring-offset-2 sm:px-5"
        >
          <span>Let&apos;s talk</span>
          <svg
            viewBox="0 0 16 16"
            fill="none"
            className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
            aria-hidden="true"
          >
            <path
              d="M4.5 11.5L11.5 4.5M11.5 4.5H5.5M11.5 4.5V10.5"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </motion.a>
      ) : (
        <span
          aria-disabled="true"
          title={isDev ? "Configure siteConfig.email to activate mailto link" : undefined}
          className="inline-flex h-[40px] shrink-0 cursor-default items-center justify-center gap-2 rounded-[10px_12px_11px_10px] border-[1.6px] border-[#111114]/40 bg-[#1a46f5]/55 px-4 text-[13.5px] font-semibold tracking-[-0.015em] text-white/95 sm:px-5"
        >
          <span>Let&apos;s talk</span>
          <svg
            viewBox="0 0 16 16"
            fill="none"
            className="h-3.5 w-3.5 opacity-85"
            aria-hidden="true"
          >
            <path
              d="M4.5 11.5L11.5 4.5M11.5 4.5H5.5M11.5 4.5V10.5"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </span>
      )}

      {/* Matching larger triangular speech-bubble tail at bottom-left */}
      <svg
        viewBox="0 0 22 15"
        fill="none"
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-[13px] left-6 h-[14px] w-[20px]"
      >
        <path d="M2 0 L19 0 L3.5 13 Z" fill="#ffffff" />
        <path
          d="M2.2 0 L3.5 12.6 L18.2 0.4"
          stroke="#111114"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
      </svg>
    </motion.div>
  );
}
