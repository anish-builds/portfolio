"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { AboutHeading } from "./AboutHeading";
import { AboutIntroduction } from "./AboutIntroduction";
import { AboutPortraitStage } from "./AboutPortraitStage";
import { HandwrittenAnnotation } from "./HandwrittenAnnotation";
import { InteractiveSpeechBubble } from "./InteractiveSpeechBubble";
import { AboutPrinciples } from "./AboutPrinciples";
import { setupAboutAnimations } from "./AboutAnimations";
import type { AboutPointerState } from "./AboutOrbit";

const AboutOrbit = dynamic(
  () => import("./AboutOrbit").then((m) => m.AboutOrbit),
  { ssr: false }
);

interface AboutSectionProps {
  reducedMotionFallback?: boolean;
}

export function AboutSection({ reducedMotionFallback = false }: AboutSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const pointerRef = useRef<AboutPointerState>({ x: 0, y: 0, active: false });
  const [isVisible, setIsVisible] = useState(false);

  const reducedMotion = useReducedMotion();
  const isMobile = useMediaQuery("(max-width: 1023px)");

  // Pause 3D orbit rendering when section is offscreen
  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) setIsVisible(entry.isIntersecting);
      },
      { threshold: 0.05 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Coordinated GSAP ScrollTrigger entrance animation
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const ctx = setupAboutAnimations(el, reducedMotion);
    return () => ctx.revert();
  }, [reducedMotion]);

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    pointerRef.current.x = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
    pointerRef.current.y = -(((e.clientY - rect.top) / Math.max(1, rect.height)) * 2 - 1);
    pointerRef.current.active = true;
  };

  const handlePointerLeave = () => {
    pointerRef.current.active = false;
  };

  return (
    <section
      id="about"
      ref={sectionRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="hero-bg-surface relative flex min-h-[100svh] w-full flex-col justify-between overflow-hidden border-t border-black/[0.06] py-16 sm:py-20 lg:block lg:h-[104svh] lg:min-h-[740px] lg:max-h-[1080px] lg:py-0"
    >
      {/* Continuing architectural vertical grid lines matching Hero */}
      <div className="pointer-events-none absolute inset-0 z-0" aria-hidden="true">
        <div className="hero-grain absolute inset-0" />
        <div
          className="absolute inset-y-0 w-px bg-[var(--grid-line)]"
          style={{ left: "13.5%" }}
        />
        <div
          className="hidden md:block absolute inset-y-0 w-px bg-[var(--grid-line)]"
          style={{ left: "35.1%" }}
        />
        <div
          className="hidden lg:block absolute inset-y-0 w-px bg-[var(--grid-line)]"
          style={{ left: "73.1%" }}
        />
        <div
          className="hidden lg:block absolute inset-y-0 w-px bg-[var(--grid-line)]"
          style={{ left: "95.5%" }}
        />
      </div>

      {/* Surrounding 3D Orbital Graphics, Reflective Chrome Spheres & Cobalt Particles */}
      <AboutOrbit
        pointerRef={pointerRef}
        isVisible={isVisible}
        isMobile={isMobile}
        reducedMotion={reducedMotion}
      />

      {/* Upper-Right Technical Label */}
      <div className="about-top-right relative z-30 mb-5 flex items-center gap-2 px-4 sm:px-[4.5%] lg:mb-0 lg:px-0 lg:absolute lg:top-[10.2%] lg:right-[5.2%]">
        <span
          className="inline-block h-[8px] w-[8px] rounded-[2px] bg-[#1a46f5]"
          aria-hidden="true"
        />
        <span className="font-mono-tech text-[10.5px] sm:text-[11px] font-medium uppercase tracking-[0.06em] text-[#1c1c20]">
          NEPAL / SOFTWARE / SECURITY
        </span>
      </div>

      {/* Left Editorial Zone: Section Marker, Main Headline & Introduction */}
      <div className="relative z-30 w-full px-4 sm:px-[4.5%] lg:w-auto lg:px-0 lg:absolute lg:top-[17.5%] lg:left-[4.3%] lg:max-w-[44vw]">
        <AboutHeading />
        <AboutIntroduction />
      </div>

      {/* Center-Right ASCII Portrait Stage Anchor + Handwritten Annotation & Interactive Speech Bubble */}
      <AboutPortraitStage
        isMobile={isMobile}
        reducedMotion={reducedMotion}
        renderStaticFallback={reducedMotionFallback}
      >
        <HandwrittenAnnotation reducedMotion={reducedMotion} />
        <InteractiveSpeechBubble
          reducedMotion={reducedMotion}
          onInteract={() => {
            pointerRef.current.pulse = 1;
          }}
        />
      </AboutPortraitStage>

      {/* Bottom Three Editorial Principle Columns */}
      <AboutPrinciples />
    </section>
  );
}
