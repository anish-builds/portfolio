"use client";

import type { ReactNode } from "react";
import { AboutAsciiPortrait } from "./AboutAsciiPortrait";

interface AboutPortraitStageProps {
  isMobile: boolean;
  reducedMotion: boolean;
  /** Only render static fallback portrait inside About when prefers-reduced-motion disables shared travel */
  renderStaticFallback?: boolean;
  children?: ReactNode;
}

/**
 * Editorial head-and-shoulders destination stage for Section 02 (About Me).
 * Exposes `#about-portrait-destination` as an invisible layout anchor for
 * `SharedPortraitTransition` (no duplicate portrait in normal motion mode).
 */
export function AboutPortraitStage({
  isMobile,
  reducedMotion,
  renderStaticFallback = false,
  children,
}: AboutPortraitStageProps) {
  return (
    <div className="pointer-events-none relative z-30 mx-auto mt-14 flex w-full max-w-[380px] items-center justify-center sm:max-w-[440px] lg:mt-0 lg:max-w-none lg:absolute lg:top-[16.5%] lg:left-[44.5%] lg:w-[37.5vw] lg:max-w-[630px] xl:left-[45.2%]">
      {/* Cropped head-and-shoulders editorial viewport anchor (top ~65% of portrait) */}
      <div
        id="about-portrait-destination"
        data-portrait-destination="about"
        aria-hidden={!renderStaticFallback}
        className="relative w-full aspect-[1.58/1] overflow-hidden"
        style={
          renderStaticFallback
            ? {
                maskImage:
                  "linear-gradient(to bottom, black 0%, black 62%, rgba(0,0,0,0.85) 76%, rgba(0,0,0,0.35) 90%, transparent 100%)",
                WebkitMaskImage:
                  "linear-gradient(to bottom, black 0%, black 62%, rgba(0,0,0,0.85) 76%, rgba(0,0,0,0.35) 90%, transparent 100%)",
              }
            : undefined
        }
      >
        {renderStaticFallback && (
          <div className="w-full" style={{ aspectRatio: "1298 / 1212" }}>
            <AboutAsciiPortrait
              isMobile={isMobile}
              reducedMotion={reducedMotion}
            />
          </div>
        )}
      </div>

      {/* Stage-anchored annotations (handwritten label, speech bubble) */}
      {children}
    </div>
  );
}
