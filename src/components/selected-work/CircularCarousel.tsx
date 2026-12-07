"use client";

import { useRef, useState, type RefObject } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { dampLerp } from "@/lib/HeroParallax";
import { PROJECTS, type Project } from "@/data/projects";
import { ProjectBrowserCard } from "./ProjectBrowserCard";
import { CarouselOrbit } from "./CarouselOrbit";
import { CarouselParticles } from "./CarouselParticles";

export const IDLE_ANGULAR_VELOCITY = 0.11; // radians per second (configurable)
const RESUME_IDLE_DELAY_MS = 1750;

export interface CarouselControlRefs {
  angle: number;
  angularVelocity: number;
  targetAngle: number | null;
  isDragging: boolean;
  lastInteractionMs: number;
}

interface CircularCarouselProps {
  controlRef: RefObject<CarouselControlRefs>;
  pointerRef: RefObject<{ x: number; y: number; active: boolean }>;
  transitionProgressRef: RefObject<number>;
  workExitRef?: RefObject<number>;
  selectedProject: Project | null;
  reducedMotion: boolean;
  isMobile: boolean;
  isTablet: boolean;
  onSelectProject: (project: Project) => void;
  onActiveIndexChange: (index: number) => void;
}

export function CircularCarousel({
  controlRef,
  pointerRef,
  transitionProgressRef,
  workExitRef,
  selectedProject,
  reducedMotion,
  isMobile,
  isTablet,
  onSelectProject,
  onActiveIndexChange,
}: CircularCarouselProps) {
  const parentGroupRef = useRef<THREE.Group>(null);
  const carouselAngleRef = useRef(0);
  const angularVelocityRef = useRef(0);
  const isDraggingRef = useRef(false);
  const lastReportedIndexRef = useRef(0);

  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const radiusX = isMobile ? 1.85 : isTablet ? 2.35 : 2.68;
  const radiusZ = isMobile ? 1.35 : isTablet ? 1.65 : 1.92;
  const positionOffset: [number, number, number] = isMobile
    ? [0, 0.05, 0]
    : isTablet
      ? [0.95, 0.08, 0]
      : [1.38, 0.08, 0];

  useFrame((_state, delta) => {
    const dt = Math.min(delta, 0.05);
    const ctrl = controlRef.current;
    const ptr = pointerRef.current;
    const transition = reducedMotion ? 1 : transitionProgressRef.current;
    const exitProgress = reducedMotion ? 0 : (workExitRef?.current ?? 0);

    isDraggingRef.current = ctrl.isDragging;

    // Only run carousel physics once Capabilities -> Selected Work transition has settled
    const isInteractiveReady = transition >= 0.88 || reducedMotion;

    if (ctrl.isDragging) {
      // Angle is updated directly by drag handler
      ctrl.targetAngle = null;
    } else if (ctrl.targetAngle !== null) {
      // Smooth spring-like rotation toward clicked card or prev/next target
      const diff = ctrl.targetAngle - ctrl.angle;
      ctrl.angle += diff * Math.min(1, dt * 6.5);
      ctrl.angularVelocity = diff * 2.5;
      if (Math.abs(diff) < 0.004) {
        ctrl.angle = ctrl.targetAngle;
        ctrl.angularVelocity = 0;
        if (!selectedProject) {
          ctrl.targetAngle = null;
        }
      }
    } else if (selectedProject) {
      // Hold steady while a project is expanded
      ctrl.angularVelocity *= Math.pow(0.05, dt);
    } else if (isInteractiveReady) {
      const idleElapsed = performance.now() - ctrl.lastInteractionMs;
      const shouldResumeIdle =
        !reducedMotion && hoveredId === null && idleElapsed > RESUME_IDLE_DELAY_MS;

      if (shouldResumeIdle) {
        // Smoothly damp angular velocity back to gentle idle auto-rotation (attenuated during Footer transition)
        const targetIdleVel = IDLE_ANGULAR_VELOCITY * (1 - exitProgress * 0.72);
        ctrl.angularVelocity = dampLerp(
          ctrl.angularVelocity,
          targetIdleVel,
          1.8,
          dt
        );
      } else {
        // Realistic inertia friction after drag release or while hovering a card
        ctrl.angularVelocity *= Math.pow(0.1, dt);
      }

      ctrl.angle += ctrl.angularVelocity * dt;
    }

    carouselAngleRef.current = ctrl.angle;
    angularVelocityRef.current = ctrl.angularVelocity;

    // Subtle cursor-controlled viewing perspective & tilt on parent carousel group
    if (parentGroupRef.current) {
      const targetTiltX =
        0.09 + (ptr.active && !reducedMotion && !isMobile ? -ptr.y * 0.09 : 0);
      const targetTiltY =
        ptr.active && !reducedMotion && !isMobile ? ptr.x * 0.14 : 0;

      parentGroupRef.current.rotation.x = dampLerp(
        parentGroupRef.current.rotation.x,
        targetTiltX,
        3.2,
        dt
      );
      parentGroupRef.current.rotation.y = dampLerp(
        parentGroupRef.current.rotation.y,
        targetTiltY,
        3.2,
        dt
      );
      // Gently recede and lift the carousel as the cobalt-blue footer enters
      const targetExitZ = -exitProgress * 0.75;
      const targetExitScale = 1 - exitProgress * 0.08;
      parentGroupRef.current.position.z = dampLerp(
        parentGroupRef.current.position.z,
        targetExitZ,
        4.0,
        dt
      );
      parentGroupRef.current.scale.setScalar(
        dampLerp(parentGroupRef.current.scale.x, targetExitScale, 4.0, dt)
      );
    }

    // Determine front-facing active card index (0..3) — only notify React when index changes
    let bestIdx = 0;
    let bestCos = -2;
    for (let i = 0; i < 4; i++) {
      const c = Math.cos(i * (Math.PI / 2) + ctrl.angle);
      if (c > bestCos) {
        bestCos = c;
        bestIdx = i;
      }
    }
    if (bestIdx !== lastReportedIndexRef.current) {
      lastReportedIndexRef.current = bestIdx;
      onActiveIndexChange(bestIdx);
    }
  });

  return (
    <group ref={parentGroupRef} position={positionOffset} rotation={[0.09, 0, 0]}>
      <CarouselOrbit
        carouselAngleRef={carouselAngleRef}
        transitionProgressRef={transitionProgressRef}
        radiusX={radiusX}
        radiusZ={radiusZ}
        reducedMotion={reducedMotion}
        isMobile={isMobile}
      />

      <CarouselParticles
        carouselAngleRef={carouselAngleRef}
        angularVelocityRef={angularVelocityRef}
        transitionProgressRef={transitionProgressRef}
        reducedMotion={reducedMotion}
        isMobile={isMobile}
      />

      {/* Exactly FOUR 3D project browser-window cards spaced 90 degrees apart */}
      {PROJECTS.map((project, idx) => (
        <ProjectBrowserCard
          key={project.id}
          project={project}
          index={idx}
          selectedId={selectedProject?.id ?? null}
          hoveredId={hoveredId}
          carouselAngleRef={carouselAngleRef}
          transitionProgressRef={transitionProgressRef}
          radiusX={radiusX}
          radiusZ={radiusZ}
          isDraggingRef={isDraggingRef}
          reducedMotion={reducedMotion}
          isMobile={isMobile}
          onSelect={onSelectProject}
          onHoverChange={setHoveredId}
        />
      ))}
    </group>
  );
}
