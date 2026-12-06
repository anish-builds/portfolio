"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { siteConfig } from "@/config/site";
import { useReducedMotion } from "@/hooks/useReducedMotion";

interface PortfolioLoaderProps {
  onComplete?: () => void;
}

function getStatusLabel(progress: number): string {
  if (progress < 34) return "01 / LOADING ARCHITECTURE";
  if (progress < 68) return "02 / COMPILING 3D SCENE";
  if (progress < 96) return "03 / CALIBRATING OPTICS";
  return "04 / READY";
}

export function PortfolioLoader({ onComplete }: PortfolioLoaderProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const progressObj = useRef({ value: 0 });
  const [progress, setProgress] = useState(0);
  const [mounted, setMounted] = useState(true);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (!mounted) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const el = containerRef.current;
    if (!el) {
      document.body.style.overflow = prevOverflow;
      return;
    }

    const finish = () => {
      document.body.style.overflow = prevOverflow;
      setMounted(false);
      onComplete?.();
    };

    const ctx = gsap.context(() => {
      if (reducedMotion) {
        setProgress(100);
        gsap.to(el, {
          opacity: 0,
          duration: 0.35,
          delay: 0.15,
          ease: "power2.out",
          onComplete: finish,
        });
        return;
      }

      const tl = gsap.timeline({
        onComplete: finish,
      });

      // 1. Subtle architectural grid & chrome fade-in
      tl.from(".loader-meta", {
        opacity: 0,
        y: 8,
        duration: 0.4,
        stagger: 0.05,
        ease: "power2.out",
      });

      // 2. Draw the geometric AD monogram strokes
      tl.fromTo(
        ".loader-stroke",
        { strokeDashoffset: 120 },
        {
          strokeDashoffset: 0,
          duration: 0.95,
          stagger: 0.1,
          ease: "power3.inOut",
        },
        0.1
      );

      // 3. Smoothly drive progress 0 -> 100 with editorial pacing
      tl.to(
        progressObj.current,
        {
          value: 100,
          duration: 1.55,
          ease: "power2.inOut",
          onUpdate: () => {
            setProgress(Math.round(progressObj.current.value));
          },
        },
        0.08
      );

      // 4. Center emblem breathes out
      tl.to(
        ".loader-center",
        {
          opacity: 0,
          scale: 0.92,
          y: -14,
          duration: 0.42,
          ease: "power3.in",
        },
        "+=0.14"
      );

      tl.to(
        ".loader-meta",
        {
          opacity: 0,
          y: -8,
          duration: 0.32,
          ease: "power2.in",
        },
        "<"
      );

      // 5. Crisp architectural upward curtain wipe revealing the Hero
      tl.to(
        el,
        {
          clipPath: "inset(0% 0% 100% 0%)",
          duration: 0.82,
          ease: "power4.inOut",
        },
        "-=0.18"
      );
    }, containerRef);

    return () => {
      ctx.revert();
      document.body.style.overflow = prevOverflow;
    };
  }, [mounted, onComplete, reducedMotion]);

  if (!mounted) return null;

  const formattedProgress = String(progress).padStart(2, "0");
  // Circumference for r=92 progress ring
  const radius = 92;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - progress / 100);

  return (
    <div
      ref={containerRef}
      role="status"
      aria-live="polite"
      aria-label={`Loading portfolio ${progress}%`}
      style={{ clipPath: "inset(0% 0% 0% 0%)" }}
      className="hero-bg-surface fixed inset-0 z-[100] flex flex-col justify-between overflow-hidden select-none"
    >
      {/* Matching architectural grid lines */}
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <div className="absolute top-0 bottom-0 left-[14.1%] w-px bg-[var(--grid-line)]" />
        <div className="absolute top-0 bottom-0 left-[61.5%] w-px bg-[var(--grid-line)]" />
        <div className="absolute top-0 bottom-0 left-[81.2%] w-px bg-[var(--grid-line)]" />
        <div className="absolute top-1/2 right-0 left-0 h-px bg-black/[0.045]" />
      </div>

      {/* Top Editorial Bar */}
      <div className="loader-meta relative z-10 flex items-center justify-between px-[5vw] pt-[4vh] sm:px-[3.9%]">
        <div className="flex items-center gap-2.5 font-mono text-[11px] tracking-[0.12em] text-[#141416]/80 uppercase">
          <span className="inline-block h-1.5 w-1.5 rounded-full bg-[#1a45f5]" />
          <span>{siteConfig.name}</span>
          <span className="hidden text-black/30 sm:inline">{"//"}</span>
          <span className="hidden text-black/45 sm:inline">PORTFOLIO</span>
        </div>

        <div className="flex items-center gap-2 rounded-full border border-black/[0.1] bg-white/45 px-3.5 py-1.5 font-mono text-[11px] tracking-[0.06em] text-[#18181b]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#1a45f5] animate-pulse" />
          <span>{siteConfig.location.city}</span>
        </div>
      </div>

      {/* Centerpiece: Orbital Scientific Ring + Animated AD Monogram */}
      <div className="loader-center relative z-10 flex flex-1 items-center justify-center">
        <div className="relative flex h-[240px] w-[240px] items-center justify-center sm:h-[280px] sm:w-[280px]">
          {/* Outer tilted scientific orbital ring */}
          <svg
            viewBox="0 0 260 260"
            fill="none"
            className="absolute inset-0 h-full w-full animate-[spin_14s_linear_infinite]"
            aria-hidden="true"
          >
            <ellipse
              cx="130"
              cy="130"
              rx="122"
              ry="72"
              transform="rotate(-24 130 130)"
              stroke="rgba(17,17,20,0.14)"
              strokeWidth="1"
            />
            <circle cx="240" cy="82" r="3.5" fill="#1a45f5" />
          </svg>

          {/* Primary circular progress orbit */}
          <svg
            viewBox="0 0 220 220"
            fill="none"
            className="absolute inset-4 h-[calc(100%-2rem)] w-[calc(100%-2rem)] -rotate-90"
            aria-hidden="true"
          >
            {/* Base hairline track */}
            <circle
              cx="110"
              cy="110"
              r={radius}
              stroke="rgba(17,17,20,0.12)"
              strokeWidth="1"
            />
            {/* Active electric-blue progress arc */}
            <circle
              cx="110"
              cy="110"
              r={radius}
              stroke="#1a45f5"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={dashOffset}
            />
          </svg>

          {/* Inner counter-rotating subtle crosshair ring */}
          <svg
            viewBox="0 0 160 160"
            fill="none"
            className="absolute inset-12 h-[calc(100%-6rem)] w-[calc(100%-6rem)] animate-[spin_18s_linear_infinite_reverse]"
            aria-hidden="true"
          >
            <circle
              cx="80"
              cy="80"
              r="70"
              stroke="rgba(17,17,20,0.08)"
              strokeWidth="1"
              strokeDasharray="3 7"
            />
            <circle cx="80" cy="10" r="2.2" fill="#0b0b0c" />
          </svg>

          {/* Animated Stroke-Reveal AD Monogram */}
          <div className="relative z-10 flex flex-col items-center">
            <svg
              viewBox="0 0 64 38"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="h-10 w-auto text-[#0b0b0c] sm:h-11"
              aria-hidden="true"
            >
              <path
                d="M4 34L17.5 4.5L31 34"
                stroke="currentColor"
                strokeWidth="3.6"
                strokeLinecap="square"
                strokeLinejoin="miter"
                strokeDasharray="120"
                className="loader-stroke"
              />
              <path
                d="M11.5 23.5L21 23.5"
                stroke="currentColor"
                strokeWidth="3.2"
                strokeLinecap="square"
                strokeDasharray="120"
                className="loader-stroke"
              />
              <path
                d="M36.5 5.5H44.5C53.2 5.5 59.5 11.2 59.5 19.5C59.5 27.8 53.2 33.5 44.5 33.5H36.5"
                stroke="currentColor"
                strokeWidth="3.6"
                strokeLinecap="square"
                strokeDasharray="120"
                className="loader-stroke"
              />
              <path
                d="M36.5 11.5V27.5"
                stroke="currentColor"
                strokeWidth="3.2"
                strokeLinecap="square"
                strokeDasharray="120"
                className="loader-stroke"
              />
            </svg>
          </div>
        </div>
      </div>

      {/* Bottom Telemetry & Tabular Counter */}
      <div className="loader-meta relative z-10 px-[5vw] pb-[4.2vh] sm:px-[3.9%]">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="font-mono text-[11px] tracking-[0.1em] text-[#5a5b60] uppercase">
              {getStatusLabel(progress)}
            </p>
            <p className="mt-1 text-xs font-medium tracking-[-0.01em] text-[#111113]/75">
              {siteConfig.hero.index.tagline}
            </p>
          </div>

          <div className="flex items-baseline font-mono tabular-nums">
            <span className="text-4xl font-semibold tracking-[-0.04em] text-[#0b0b0c] sm:text-5xl">
              {formattedProgress}
            </span>
            <span className="ml-1 text-sm font-medium text-[#1a45f5]">%</span>
          </div>
        </div>

        {/* Hairline progress rail */}
        <div className="mt-4 h-px w-full overflow-hidden bg-black/[0.1]">
          <div
            className="h-full bg-[#1a45f5] transition-[width] duration-75 ease-out"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>
    </div>
  );
}
