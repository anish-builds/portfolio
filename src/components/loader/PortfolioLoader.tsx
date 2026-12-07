"use client";

import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { ADMonogram } from "./ADMonogram";
import {
  hasLoaderCompleted,
  markLoaderCompleted,
  runMinimalLoaderEntrance,
  runMinimalLoaderExit,
  trackCriticalReadiness,
} from "./LoaderTransition";

interface PortfolioLoaderProps {
  onComplete?: () => void;
}

/**
 * Minimal, strictly readiness-driven AD-only preloader.
 *
 * - Full-screen warm off-white surface matching the portfolio
 * - Large centered geometric AD monogram with clipped per-letter GSAP reveal
 * - Thin cobalt-blue loading line reflecting actual measured readiness:
 *   hydration + critical fonts + hero portrait decode + essential 3D scene (or fallback)
 * - Zero arbitrary dismissal timers; exits immediately once essential resources are ready
 */
export function PortfolioLoader({ onComplete }: PortfolioLoaderProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [mounted, setMounted] = useState(() => !hasLoaderCompleted());
  const [readiness, setReadiness] = useState(0);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (!mounted) return;
    if (hasLoaderCompleted()) {
      setMounted(false);
      return;
    }

    const el = containerRef.current;
    if (!el) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const entranceCtx = runMinimalLoaderEntrance(el, reducedMotion);

    const tracker = trackCriticalReadiness((ratio) => {
      setReadiness(ratio);
    });

    let exitTl: gsap.core.Timeline | null = null;
    let rafA = 0;
    let rafB = 0;
    let disposed = false;

    // Strictly readiness-driven: dismisses as soon as all essential resources have settled
    tracker.done.then(() => {
      if (disposed || !containerRef.current) return;
      // Allow two animation frames so the cobalt line visibly reaches 100% before exit
      rafA = requestAnimationFrame(() => {
        rafB = requestAnimationFrame(() => {
          if (disposed || !containerRef.current) return;
          exitTl = runMinimalLoaderExit(
            containerRef.current,
            reducedMotion,
            () => {
              document.body.style.overflow = prevOverflow;
              setMounted(false);
              onComplete?.();
            }
          );
        });
      });
    });

    return () => {
      disposed = true;
      cancelAnimationFrame(rafA);
      cancelAnimationFrame(rafB);
      tracker.cancel();
      entranceCtx.revert();
      exitTl?.kill();
      document.body.style.overflow = prevOverflow;
      if (!hasLoaderCompleted()) {
        markLoaderCompleted();
      }
    };
  }, [mounted, onComplete, reducedMotion]);

  if (!mounted) return null;

  const lineWidth = `${Math.max(0, Math.min(100, readiness * 100)).toFixed(1)}%`;

  return (
    <div
      ref={containerRef}
      role="status"
      aria-live="polite"
      aria-label="Loading Anish Dahal Portfolio"
      className="hero-bg-surface fixed inset-0 z-[100] flex flex-col items-center justify-center overflow-hidden px-6 select-none"
    >
      <div className="flex flex-col items-center">
        <ADMonogram />

        {/* Very thin cobalt-blue loading line reflecting genuine measured readiness */}
        <div
          aria-hidden="true"
          className="loader-line-wrap mt-5 h-[1.5px] w-[min(148px,42vw)] overflow-hidden bg-black/[0.08]"
        >
          <div
            className="h-full bg-[#1a46f5] transition-[width] duration-200 ease-out"
            style={{ width: lineWidth }}
          />
        </div>
      </div>
    </div>
  );
}
