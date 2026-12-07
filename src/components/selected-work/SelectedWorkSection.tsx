"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState, type RefObject } from "react";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { PROJECTS, type Project } from "@/data/projects";
import { CarouselControls } from "./CarouselControls";
import { ProjectInfoPanel } from "./ProjectInfoPanel";
import { setupSelectedWorkAnimations } from "./SelectedWorkAnimations";
import type { CarouselControlRefs } from "./CircularCarousel";

const ProjectCarouselScene = dynamic(
  () => import("./ProjectCarouselScene").then((m) => m.ProjectCarouselScene),
  { ssr: false }
);

interface SelectedWorkSectionProps {
  capabilitiesExitRef?: RefObject<number>;
  workExitRef?: RefObject<number>;
}

/**
 * Computes the shortest target angle from `currentAngle` so that slot `index` (0..3)
 * faces directly forward toward the camera (`slotAngle = 0 mod 2π`).
 */
function shortestAngleToIndex(currentAngle: number, index: number): number {
  const desired = -index * (Math.PI / 2);
  const twoPi = Math.PI * 2;
  const delta = ((((desired - currentAngle) % twoPi) + twoPi + Math.PI) % twoPi) - Math.PI;
  return currentAngle + delta;
}

export function SelectedWorkSection({
  capabilitiesExitRef,
  workExitRef,
}: SelectedWorkSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const pointerRef = useRef({ x: 0, y: 0, active: false });
  const transitionProgressRef = useRef(0);

  const controlRef = useRef<CarouselControlRefs>({
    angle: 0,
    angularVelocity: 0,
    targetAngle: null,
    isDragging: false,
    lastInteractionMs: 0,
  });

  const dragMetaRef = useRef({
    pointerId: -1,
    startX: 0,
    lastX: 0,
    lastTime: 0,
    captured: false,
  });

  const [isVisible, setIsVisible] = useState(false);
  const [isDraggingUI, setIsDraggingUI] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);

  const reducedMotion = useReducedMotion();
  const isMobile = useMediaQuery("(max-width: 767px)");
  const isTablet = useMediaQuery("(min-width: 768px) and (max-width: 1180px)");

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

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const ctx = setupSelectedWorkAnimations(
      el,
      transitionProgressRef,
      capabilitiesExitRef,
      reducedMotion
    );
    return () => ctx.revert();
  }, [capabilitiesExitRef, reducedMotion]);

  const rotateToIndex = useCallback((nextIndex: number) => {
    const wrapped = ((nextIndex % 4) + 4) % 4;
    const ctrl = controlRef.current;
    ctrl.targetAngle = shortestAngleToIndex(ctrl.angle, wrapped);
    ctrl.lastInteractionMs = performance.now();
    setActiveIndex(wrapped);
  }, []);

  const handlePrev = useCallback(() => {
    setSelectedProject(null);
    rotateToIndex(activeIndex - 1);
  }, [activeIndex, rotateToIndex]);

  const handleNext = useCallback(() => {
    setSelectedProject(null);
    rotateToIndex(activeIndex + 1);
  }, [activeIndex, rotateToIndex]);

  const handleSelectProject = useCallback(
    (project: Project) => {
      const idx = PROJECTS.findIndex((p) => p.id === project.id);
      if (selectedProject?.id === project.id) {
        setSelectedProject(null);
        controlRef.current.targetAngle = null;
        controlRef.current.lastInteractionMs = performance.now();
        return;
      }
      if (idx >= 0) {
        rotateToIndex(idx);
      }
      setSelectedProject(project);
    },
    [rotateToIndex, selectedProject]
  );

  const handleClearSelection = useCallback(() => {
    setSelectedProject(null);
    controlRef.current.targetAngle = null;
    controlRef.current.lastInteractionMs = performance.now();
  }, []);

  // Keyboard navigation: Left / Right arrows when section is visible, Escape to close panel
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && selectedProject) {
        handleClearSelection();
        return;
      }
      if (!isVisible) return;
      if (e.key === "ArrowLeft") {
        handlePrev();
      } else if (e.key === "ArrowRight") {
        handleNext();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [handleClearSelection, handleNext, handlePrev, isVisible, selectedProject]);

  // Drag-to-spin pointer handlers: only capture pointer after 6px horizontal drag so R3F card clicks always work
  const handleStagePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === "mouse") return;
    dragMetaRef.current = {
      pointerId: e.pointerId,
      startX: e.clientX,
      lastX: e.clientX,
      lastTime: performance.now(),
      captured: false,
    };
  };

  const handleStagePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    pointerRef.current.x = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
    pointerRef.current.y = -(((e.clientY - rect.top) / Math.max(1, rect.height)) * 2 - 1);
    pointerRef.current.active = true;

    if (dragMetaRef.current.pointerId !== e.pointerId) {
      return;
    }

    // Wait for >6px horizontal travel before engaging drag capture so clicks reach R3F cards
    if (!dragMetaRef.current.captured) {
      if (Math.abs(e.clientX - dragMetaRef.current.startX) < 6) {
        return;
      }
      e.currentTarget.setPointerCapture(e.pointerId);
      dragMetaRef.current.captured = true;
      controlRef.current.isDragging = true;
      controlRef.current.targetAngle = null;
      controlRef.current.lastInteractionMs = performance.now();
      setIsDraggingUI(true);
    }

    const now = performance.now();
    const dx = e.clientX - dragMetaRef.current.lastX;
    const dtSec = Math.max(0.008, (now - dragMetaRef.current.lastTime) / 1000);
    const sensitivity = isMobile ? 0.0085 : 0.0055;
    const deltaAngle = dx * sensitivity;

    controlRef.current.angle += deltaAngle;
    controlRef.current.angularVelocity = Math.max(
      -5.5,
      Math.min(5.5, deltaAngle / dtSec)
    );
    controlRef.current.lastInteractionMs = now;

    dragMetaRef.current.lastX = e.clientX;
    dragMetaRef.current.lastTime = now;
  };

  const endDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    if (dragMetaRef.current.pointerId !== e.pointerId) return;
    if (dragMetaRef.current.captured && e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    dragMetaRef.current.pointerId = -1;
    dragMetaRef.current.captured = false;
    controlRef.current.isDragging = false;
    controlRef.current.lastInteractionMs = performance.now();
    setIsDraggingUI(false);
  };

  return (
    <section
      id="work"
      ref={sectionRef}
      className="hero-bg-surface relative flex min-h-[100svh] w-full flex-col justify-between overflow-x-clip border-t border-black/[0.06] pt-14 pb-10 sm:pt-16 sm:pb-12 lg:pt-12 lg:pb-10"
    >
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
          style={{ left: "65.2%" }}
        />
        <div
          className="hidden lg:block absolute inset-y-0 w-px bg-[var(--grid-line)]"
          style={{ left: "95.5%" }}
        />
      </div>

      {/* Subtle blurred cobalt-and-chrome corner orb matching reference */}
      {!isMobile && (
        <div
          className="pointer-events-none absolute inset-0 z-[5] overflow-hidden"
          aria-hidden="true"
        >
          <div
            className="absolute -right-[76px] -bottom-[84px] h-[230px] w-[170px] rounded-full opacity-80"
            style={{
              background:
                "radial-gradient(circle at 38% 36%, #eef3ff 0%, #2454ff 36%, #101626 74%, #9da8c2 100%)",
              filter: "blur(10px)",
            }}
          />
        </div>
      )}

      {/* Top Row: Section Marker & Upper-Right Label */}
      <div className="relative z-30 flex w-full items-center justify-between px-4 sm:px-[4.5%] lg:px-[4.3%]">
        <div className="work-marker flex items-center gap-3.5">
          <span className="font-mono-tech text-[10.5px] sm:text-[11.5px] font-medium uppercase tracking-[0.06em] text-[#2a2b30]">
            04 / 04 — SELECTED WORK
          </span>
          <span
            className="work-marker-line inline-block h-px w-12 sm:w-[76px] origin-left bg-black/18"
            aria-hidden="true"
          />
        </div>

        <div className="work-top-right hidden sm:inline-flex items-center gap-2">
          <span
            className="inline-block h-[8px] w-[8px] rounded-[2px] bg-[#1a46f5]"
            aria-hidden="true"
          />
          <span className="font-mono-tech text-[10.5px] sm:text-[11px] font-medium uppercase tracking-[0.06em] text-[#1c1c20]">
            PROJECTS / PORTFOLIO
          </span>
        </div>
      </div>

      {/* Main Middle Stage: Left Editorial Heading + Dominant 4-Card 3D Circular Carousel */}
      <div className="relative flex flex-1 flex-col justify-center lg:min-h-[610px]">
        {/* Interactive Drag-to-Spin 3D Carousel Stage */}
        <div
          onPointerDown={handleStagePointerDown}
          onPointerMove={handleStagePointerMove}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
          onPointerLeave={() => {
            pointerRef.current.active = false;
          }}
          style={{ touchAction: "pan-y" }}
          className={`order-2 relative z-20 mx-auto mt-3 h-[410px] w-full select-none sm:h-[470px] lg:order-none lg:mt-0 lg:absolute lg:inset-0 lg:h-full ${
            isDraggingUI ? "cursor-grabbing" : "cursor-grab"
          }`}
        >
          <ProjectCarouselScene
            controlRef={controlRef}
            pointerRef={pointerRef}
            transitionProgressRef={transitionProgressRef}
            selectedProject={selectedProject}
            isVisible={isVisible}
            isMobile={isMobile}
            isTablet={isTablet}
            reducedMotion={reducedMotion}
            workExitRef={workExitRef}
            onSelectProject={handleSelectProject}
            onClearSelection={handleClearSelection}
            onActiveIndexChange={setActiveIndex}
          />
        </div>

        {/* Left Editorial Typography (pointer-events-none wrapper so carousel drag stays fluid) */}
        <div className="order-1 pointer-events-none relative z-30 w-full px-4 pt-6 sm:px-[4.5%] lg:order-none lg:max-w-[34vw] lg:px-[4.3%] lg:py-8">
          <div className="pointer-events-auto">
            <h2 className="flex flex-col font-bold tracking-[-0.042em] leading-[1.01] text-[clamp(2.35rem,8.4vw,3.5rem)] lg:text-[clamp(2.85rem,4.35vw,4.65rem)]">
              <span className="block overflow-hidden pb-[0.04em]">
                <span className="work-headline-line block text-[#0c0c0e]">
                  Selected
                </span>
              </span>
              <span className="block overflow-hidden pb-[0.06em]">
                <span className="work-headline-line block text-[#0c0c0e]">
                  Work
                  <span
                    className="ml-[0.06em] inline-block h-[0.18em] w-[0.18em] rounded-full bg-[#1a46f5] align-baseline"
                    aria-hidden="true"
                  />
                </span>
              </span>
              <span className="block overflow-hidden pb-[0.08em]">
                <span className="work-headline-line block text-[#8e9094] lg:whitespace-nowrap">
                  Built to last
                  <span
                    className="ml-[0.07em] inline-block h-[0.19em] w-[0.19em] rounded-full bg-[#1a46f5] align-baseline"
                    aria-hidden="true"
                  />
                </span>
              </span>
            </h2>

            <p className="work-copy font-mono-tech mt-5 max-w-[340px] text-[13px] sm:text-[13.5px] lg:text-[clamp(0.8rem,0.88vw,0.94rem)] leading-[1.7] tracking-[-0.012em] text-[#1c1c20]">
              A collection of experiments, applications and ideas — presented as
              they grow.
            </p>

            {/* Interactive Drag Indicator */}
            <div className="work-drag-hint mt-6 lg:mt-10 inline-flex items-center gap-3 select-none">
              <span
                className={`relative inline-flex h-[24px] w-[24px] items-center justify-center rounded-full border transition-colors duration-200 ${
                  isDraggingUI
                    ? "border-[#1a46f5] bg-[#1a46f5]/12"
                    : "border-[#1a46f5]/45 bg-white/50"
                }`}
                aria-hidden="true"
              >
                <span
                  className={`h-[6px] w-[6px] rounded-full bg-[#1a46f5] transition-transform duration-200 ${
                    isDraggingUI ? "scale-125" : "scale-100"
                  }`}
                />
              </span>
              <span className="font-mono-tech text-[10.5px] sm:text-[11px] font-medium uppercase tracking-[0.11em] text-[#282a30]">
                {isDraggingUI ? "SPINNING CAROUSEL" : "DRAG TO EXPLORE"}
              </span>
            </div>
          </div>
        </div>

        {/* Expanded Project Details Panel on Card Selection */}
        <ProjectInfoPanel
          project={selectedProject}
          onClose={handleClearSelection}
        />
      </div>

      {/* Bottom Row: Technical Tagline (left) + Circular Prev/Next Controls & 01 / 04 (center) */}
      <div className="relative z-30 mt-6 flex flex-col items-center justify-between gap-4 px-4 sm:flex-row sm:px-[4.5%] lg:mt-4 lg:px-[4.3%]">
        <div className="work-bottom-left hidden sm:flex items-center gap-3">
          <span className="font-mono-tech text-[10.5px] font-medium uppercase tracking-[0.08em] text-[#2a2b30]">
            EXPLORE / DISCOVER / EXPERIENCE
          </span>
          <span className="inline-block h-px w-14 bg-black/18" aria-hidden="true" />
        </div>

        <div className="sm:absolute sm:left-1/2 sm:-translate-x-1/2">
          <CarouselControls
            activeIndex={activeIndex}
            total={PROJECTS.length}
            onPrev={handlePrev}
            onNext={handleNext}
            reducedMotion={reducedMotion}
          />
        </div>

        <div className="hidden sm:block w-[160px]" aria-hidden="true" />
      </div>
    </section>
  );
}
