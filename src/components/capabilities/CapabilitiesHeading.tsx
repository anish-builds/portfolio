"use client";

import { useEffect, useRef, type RefObject } from "react";

interface CapabilitiesHeadingProps {
  pointerRef: RefObject<{ x: number; y: number; active: boolean }>;
  reducedMotion: boolean;
}

export function CapabilitiesHeading({
  pointerRef,
  reducedMotion,
}: CapabilitiesHeadingProps) {
  const dotRef = useRef<HTMLSpanElement>(null);

  // Subtle cobalt dot inside the target reticle reacts to pointer movement in the 3D ecosystem
  useEffect(() => {
    if (reducedMotion) return;
    let rafId = 0;
    let cx = 0;
    let cy = 0;

    const tick = () => {
      const ptr = pointerRef.current;
      const tx = ptr.active ? ptr.x * 4.5 : 0;
      const ty = ptr.active ? -ptr.y * 4.5 : 0;
      cx += (tx - cx) * 0.14;
      cy += (ty - cy) * 0.14;

      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${cx.toFixed(2)}px, ${cy.toFixed(2)}px, 0)`;
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [pointerRef, reducedMotion]);

  return (
    <div className="flex flex-col items-start">
      {/* Upper-Left Section Marker */}
      <div className="cap-marker mb-7 flex items-center gap-3.5 sm:mb-9 lg:mb-12">
        <span className="font-mono-tech text-[10.5px] sm:text-[11.5px] font-medium uppercase tracking-[0.06em] text-[#2a2b30]">
          03 / CAPABILITIES
        </span>
        <span
          className="cap-marker-line inline-block h-px w-14 sm:w-[76px] origin-left bg-black/18"
          aria-hidden="true"
        />
      </div>

      {/* Main Two-Line Editorial Headline */}
      <h2 className="flex flex-col font-bold tracking-[-0.042em] leading-[1.04] text-[clamp(2.25rem,8.2vw,3.5rem)] lg:text-[clamp(2.85rem,4.55vw,5.0rem)] xl:text-[clamp(3.3rem,4.8vw,5.15rem)]">
        <span className="block overflow-hidden pb-[0.06em]">
          <span className="cap-headline-line block text-[#0c0c0e]">
            Capabilities.
          </span>
        </span>
        <span className="block overflow-hidden pb-[0.08em]">
          <span className="cap-headline-line block text-[#8e9094] lg:whitespace-nowrap">
            Core Stack &amp; Focus
            <span
              className="ml-[0.07em] inline-block h-[0.2em] w-[0.2em] rounded-full bg-[#1a46f5] align-baseline"
              aria-hidden="true"
            />
          </span>
        </span>
      </h2>

      {/* Supporting Editorial Copy */}
      <p className="cap-copy font-mono-tech mt-5 sm:mt-6 lg:mt-7 max-w-[420px] text-[13px] sm:text-[14px] lg:text-[clamp(0.82rem,0.92vw,0.98rem)] leading-[1.7] tracking-[-0.012em] text-[#1c1c20]">
        The tools behind the thinking — a curated stack of technologies I use to
        build, explore and solve real problems.
      </p>

      {/* Understated Interactive Instruction with Pointer-Reactive Target Reticle */}
      <div className="cap-cta mt-7 sm:mt-8 lg:mt-9 inline-flex items-center gap-3 select-none">
        <span
          className="relative inline-flex h-[22px] w-[22px] items-center justify-center rounded-full border border-black/22 bg-white/45"
          aria-hidden="true"
        >
          <span
            ref={dotRef}
            className="h-[6px] w-[6px] rounded-full bg-[#1a46f5] will-change-transform"
          />
        </span>
        <span className="font-mono-tech text-[10.5px] sm:text-[11px] font-medium uppercase tracking-[0.11em] text-[#4c4e55]">
          HOVER THE OBJECTS TO EXPLORE
        </span>
      </div>
    </div>
  );
}
