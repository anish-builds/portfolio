"use client";

import { useRef } from "react";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { createCursorState } from "@/lib/CursorTracker";
import { Hero } from "@/components/hero/Hero";
import { AboutSection } from "@/components/about/AboutSection";
import { CapabilitiesSection } from "@/components/capabilities/CapabilitiesSection";
import { SelectedWorkSection } from "@/components/selected-work/SelectedWorkSection";
import { FooterSection } from "@/components/footer/FooterSection";
import { SharedPortraitTransition } from "./SharedPortraitTransition";

/**
 * Unified story wrapper orchestrating all 5 continuous editorial sections:
 * 01 — Hero
 * 02 — About Me (SharedPortraitTransition from Hero -> About)
 * 03 — Capabilities (ASCII outer-silhouette dissolution -> 3D tech ecosystem)
 * 04 — Selected Work (Capabilities orbit/ring expansion -> 4-card 3D project carousel)
 * 05 — Final Footer / Let's Connect (Selected Work -> Cobalt Blue signature footer)
 */
export function HeroAboutStory() {
  const storyRef = useRef<HTMLDivElement>(null);
  const cursorRef = useRef(createCursorState());
  const aboutExitRef = useRef(0);
  const capabilitiesExitRef = useRef(0);
  const workExitRef = useRef(0);
  const reducedMotion = useReducedMotion();
  const isMobile = useMediaQuery("(max-width: 1023px)");

  return (
    <div ref={storyRef} className="relative w-full">
      <Hero sharedCursorRef={cursorRef} />
      <AboutSection reducedMotionFallback={reducedMotion} />
      <CapabilitiesSection
        aboutExitRef={aboutExitRef}
        capabilitiesExitRef={capabilitiesExitRef}
      />
      <SelectedWorkSection
        capabilitiesExitRef={capabilitiesExitRef}
        workExitRef={workExitRef}
      />
      <FooterSection workExitRef={workExitRef} />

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
