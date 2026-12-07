"use client";

import { useEffect, useState, type RefObject } from "react";
import { Canvas } from "@react-three/fiber";
import * as THREE from "three";
import { StudioEnvironment } from "@/components/three/StudioEnvironment";
import { PROJECTS, type Project } from "@/data/projects";
import { CircularCarousel, type CarouselControlRefs } from "./CircularCarousel";

interface ProjectCarouselSceneProps {
  controlRef: RefObject<CarouselControlRefs>;
  pointerRef: RefObject<{ x: number; y: number; active: boolean }>;
  transitionProgressRef: RefObject<number>;
  workExitRef?: RefObject<number>;
  selectedProject: Project | null;
  isVisible: boolean;
  isMobile: boolean;
  isTablet: boolean;
  reducedMotion: boolean;
  onSelectProject: (project: Project) => void;
  onClearSelection: () => void;
  onActiveIndexChange: (index: number) => void;
}

export function ProjectCarouselScene({
  controlRef,
  pointerRef,
  transitionProgressRef,
  workExitRef,
  selectedProject,
  isVisible,
  isMobile,
  isTablet,
  reducedMotion,
  onSelectProject,
  onClearSelection,
  onActiveIndexChange,
}: ProjectCarouselSceneProps) {
  const [webglReady, setWebglReady] = useState(true);

  useEffect(() => {
    try {
      const c = document.createElement("canvas");
      setWebglReady(
        Boolean(window.WebGLRenderingContext && (c.getContext("webgl2") || c.getContext("webgl")))
      );
    } catch {
      setWebglReady(false);
    }
  }, []);

  if (!webglReady) {
    return (
      <div className="grid grid-cols-1 gap-4 px-4 sm:grid-cols-2">
        {PROJECTS.map((project) => (
          <button
            key={project.id}
            type="button"
            onClick={() => onSelectProject(project)}
            className="rounded-xl border border-black/12 bg-white/75 p-5 text-left transition-colors hover:border-[#1a46f5]"
          >
            <span className="font-mono-tech text-[11px] text-[#1a46f5]">
              {project.indexLabel}
            </span>
            <h3 className="mt-2 text-lg font-semibold text-[#111114]">
              {project.title}
            </h3>
            <p className="mt-1 text-xs text-[#55575e]">{project.description}</p>
          </button>
        ))}
      </div>
    );
  }

  return (
    <Canvas
      dpr={isMobile ? [1, 1.35] : [1, 1.85]}
      frameloop={isVisible ? "always" : "demand"}
      camera={{
        position: [0, 0.12, isMobile ? 8.8 : isTablet ? 8.3 : 7.8],
        fov: 36,
        near: 0.1,
        far: 50,
      }}
      onPointerMissed={() => onClearSelection()}
      gl={{
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.08,
      }}
      style={{ background: "transparent" }}
    >
      <StudioEnvironment />
      <CircularCarousel
        controlRef={controlRef}
        pointerRef={pointerRef}
        transitionProgressRef={transitionProgressRef}
        workExitRef={workExitRef}
        selectedProject={selectedProject}
        reducedMotion={reducedMotion}
        isMobile={isMobile}
        isTablet={isTablet}
        onSelectProject={onSelectProject}
        onActiveIndexChange={onActiveIndexChange}
      />
    </Canvas>
  );
}
