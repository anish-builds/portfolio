"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState, type RefObject } from "react";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { CapabilitiesHeading } from "./CapabilitiesHeading";
import { TechnologyCategories } from "./TechnologyCategories";
import { TechnologyInfo } from "./TechnologyInfo";
import { setupCapabilitiesAnimations } from "./CapabilitiesAnimations";
import type { CapabilityCategoryId, TechTileSpec } from "./capabilitiesData";

const TechnologyScene = dynamic(
  () => import("./TechnologyScene").then((m) => m.TechnologyScene),
  { ssr: false }
);

interface CapabilitiesSectionProps {
  aboutExitRef?: RefObject<number>;
  capabilitiesExitRef?: RefObject<number>;
}

export function CapabilitiesSection({
  aboutExitRef,
  capabilitiesExitRef,
}: CapabilitiesSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const pointerRef = useRef({ x: 0, y: 0, active: false });
  const transitionProgressRef = useRef(0);

  const [isVisible, setIsVisible] = useState(false);
  const [hoveredCategory, setHoveredCategory] = useState<CapabilityCategoryId | null>(null);
  const [pinnedCategory, setPinnedCategory] = useState<CapabilityCategoryId | null>(null);
  const [hoveredTech, setHoveredTech] = useState<TechTileSpec | null>(null);
  const [selectedTech, setSelectedTech] = useState<TechTileSpec | null>(null);

  const reducedMotion = useReducedMotion();
  const isMobile = useMediaQuery("(max-width: 767px)");
  const isTablet = useMediaQuery("(min-width: 768px) and (max-width: 1180px)");

  // Selected tile also highlights its matching category in cobalt blue
  const activeCategory =
    hoveredCategory ?? selectedTech?.category ?? pinnedCategory;

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) setIsVisible(entry.isIntersecting);
      },
      { threshold: 0.02 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Keyboard Escape clears selected technology tile
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setSelectedTech(null);
        setPinnedCategory(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const ctx = setupCapabilitiesAnimations(
      el,
      transitionProgressRef,
      aboutExitRef,
      reducedMotion
    );
    return () => ctx.revert();
  }, [aboutExitRef, reducedMotion]);

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    pointerRef.current.x = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
    pointerRef.current.y = -(((e.clientY - rect.top) / Math.max(1, rect.height)) * 2 - 1);
    pointerRef.current.active = true;
  };

  const handlePointerLeave = () => {
    pointerRef.current.active = false;
  };

  const handleCategoryToggle = (id: CapabilityCategoryId) => {
    setSelectedTech(null);
    setPinnedCategory((prev) => (prev === id ? null : id));
  };

  const handleSelectTech = (spec: TechTileSpec) => {
    setPinnedCategory(null);
    setSelectedTech((prev) => (prev?.id === spec.id ? null : spec));
  };

  const handleClearSelection = () => {
    setSelectedTech(null);
  };

  return (
    <section
      id="capabilities"
      ref={sectionRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="hero-bg-surface relative flex min-h-[100svh] w-full flex-col justify-between overflow-x-clip border-t border-black/[0.06] pt-14 sm:pt-16 lg:pt-12"
    >
      {/* Anchor alias for #skills links */}
      <span id="skills" className="sr-only" aria-hidden="true" />

      {/* Continuing architectural vertical grid lines */}
      <div className="pointer-events-none absolute inset-0 z-0" aria-hidden="true">
        <div className="hero-grain absolute inset-0" />
        <div
          className="absolute inset-y-0 w-px bg-[var(--grid-line)]"
          style={{ left: "13.5%" }}
        />
        <div
          className="hidden md:block absolute inset-y-0 w-px bg-[var(--grid-line)]"
          style={{ left: "43.5%" }}
        />
        <div
          className="hidden lg:block absolute inset-y-0 w-px bg-[var(--grid-line)]"
          style={{ left: "73.5%" }}
        />
        <div
          className="hidden lg:block absolute inset-y-0 w-px bg-[var(--grid-line)]"
          style={{ left: "95.5%" }}
        />
      </div>

      {/* Subtle cropped blurred chrome-and-cobalt framing accents (desktop only) */}
      {!isMobile && (
        <div
          className="pointer-events-none absolute inset-0 z-[5] overflow-hidden"
          aria-hidden="true"
        >
          <div
            className="absolute -top-[40px] -right-[78px] h-[250px] w-[160px] rounded-full opacity-85"
            style={{
              background:
                "radial-gradient(circle at 38% 35%, #ffffff 0%, #7ea4ff 20%, #1644f5 46%, #111626 75%, #cad3e8 100%)",
              filter: "blur(9px)",
            }}
          />
          <div
            className="absolute -bottom-[95px] -right-[70px] h-[210px] w-[145px] rounded-full opacity-70"
            style={{
              background:
                "radial-gradient(circle at 42% 38%, #eef3ff 0%, #2454ff 34%, #101626 72%, #9da8c2 100%)",
              filter: "blur(11px)",
            }}
          />
          <div
            className="absolute -bottom-[110px] -left-[60px] h-[190px] w-[240px] rounded-full opacity-65"
            style={{
              background:
                "radial-gradient(circle at 55% 32%, #f4f7ff 0%, #2454ff 34%, #121728 70%, #b5bfd4 100%)",
              filter: "blur(11px)",
            }}
          />
        </div>
      )}

      {/* Upper-Right Technical Label */}
      <div className="cap-top-right relative z-30 flex w-full items-center justify-start px-4 sm:px-[4.5%] lg:justify-end lg:px-[4.3%]">
        <div className="inline-flex items-center gap-2">
          <span
            className="inline-block h-[8px] w-[8px] rounded-[2px] bg-[#1a46f5]"
            aria-hidden="true"
          />
          <span className="font-mono-tech text-[10.5px] sm:text-[11px] font-medium uppercase tracking-[0.06em] text-[#1c1c20]">
            CORE STACK &amp; FOCUS
          </span>
        </div>
      </div>

      {/* Main Middle Stage: Left Editorial Typography + Interactive 3D Ecosystem */}
      <div className="relative flex flex-1 flex-col justify-center lg:min-h-[600px]">
        {/* Interactive 3D Technology Ecosystem Canvas (full-bleed on desktop, stacked on mobile) */}
        <div className="order-2 relative z-20 mx-auto mt-4 h-[380px] w-full sm:h-[440px] lg:order-none lg:mt-0 lg:absolute lg:inset-0 lg:h-full">
          <TechnologyScene
            pointerRef={pointerRef}
            transitionProgressRef={transitionProgressRef}
            capabilitiesExitRef={capabilitiesExitRef}
            activeCategory={activeCategory}
            selectedTech={selectedTech}
            isVisible={isVisible}
            isMobile={isMobile}
            isTablet={isTablet}
            reducedMotion={reducedMotion}
            onSelectTech={handleSelectTech}
            onClearSelection={handleClearSelection}
            onHoverTech={setHoveredTech}
          />
        </div>

        {/* Left Editorial Content */}
        <div className="order-1 pointer-events-none relative z-30 w-full px-4 pt-5 sm:px-[4.5%] lg:order-none lg:max-w-[44vw] lg:px-[4.3%] lg:py-8">
          <div className="pointer-events-auto">
            <CapabilitiesHeading
              pointerRef={pointerRef}
              reducedMotion={reducedMotion}
            />
          </div>
        </div>

        {/* Compact Hover / Click Technical Info Card */}
        <TechnologyInfo
          hoveredTech={hoveredTech}
          selectedTech={selectedTech}
          onClose={handleClearSelection}
        />
      </div>

      {/* Bottom Four Editorial Technology Categories — always completely visible in normal flex flow */}
      <TechnologyCategories
        activeCategory={activeCategory}
        onCategoryHover={setHoveredCategory}
        onCategoryToggle={handleCategoryToggle}
      />
    </section>
  );
}
