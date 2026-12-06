"use client";

import { useRef } from "react";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { createCursorState } from "@/lib/CursorTracker";
import { Hero } from "@/components/hero/Hero";
import { AboutSection } from "@/components/about/AboutSection";
import { CapabilitiesSection } from "@/components/capabilities/CapabilitiesSection";
import { SharedPortraitTransition } from "./SharedPortraitTransition";

/**
 * Common relative story wrapper containing:
 * 01 — Hero
 * 02 — About Me
 * 03 — Capabilities / Core Stack & Focus
 * Plus ONE single persistent SharedPortraitTransition that travels from Hero -> About
 * and dissolves its outer ASCII glyphs into particle streams feeding into Capabilities.
 */
export function HeroAboutStory() {
  const storyRef = useRef<HTMLDivElement>(null);
  const cursorRef = useRef(createCursorState());
  const aboutExitRef = useRef(0);
  const reducedMotion = useReducedMotion();
  const isMobile = useMediaQuery("(max-width: 1023px)");

  return (
    <div ref={storyRef} className="relative w-full">
      <Hero sharedCursorRef={cursorRef} />
      <AboutSection reducedMotionFallback={reducedMotion} />
      <CapabilitiesSection aboutExitRef={aboutExitRef} />

      {/* Single persistent shared portrait travelling between Hero and About */}
      <SharedPortraitTransition
        storyRef={storyRef}
        cursorRef={cursorRef}
        aboutExitRef={aboutExitRef}
        reducedMotion={reducedMotion}
        isMobile={isMobile}
      />
    </div>
  );
}
