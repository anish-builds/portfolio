"use client";

import { useEffect, useState, type RefObject } from "react";
import { Canvas } from "@react-three/fiber";
import * as THREE from "three";
import type { CursorState } from "@/lib/CursorTracker";
import { signalHeroSceneReady } from "@/components/loader/LoaderTransition";
import { StudioEnvironment } from "./StudioEnvironment";
import { OrbitalStructure } from "./OrbitalStructure";
import { ChromeStar } from "./ChromeStar";
import { ChromeBlueTorus } from "./ChromeBlueTorus";
import { CobaltSphere } from "./CobaltSphere";
import { FloatingChromeSpheres } from "./FloatingChromeSpheres";
import { ParticleEngine } from "./ParticleEngine";
import { ForegroundBlurredForms } from "./ForegroundBlurredForms";

export interface HeroSceneProps {
  cursorRef: RefObject<CursorState>;
  isVisible: boolean;
  reducedMotion: boolean;
  isMobile: boolean;
  isTablet: boolean;
}

function detectWebGL(): boolean {
  if (typeof window === "undefined") return true;
  try {
    const canvas = document.createElement("canvas");
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext("webgl2") || canvas.getContext("webgl"))
    );
  } catch {
    return false;
  }
}

/**
 * Graceful static editorial fallback when WebGL is unavailable.
 */
function StaticSceneFallback() {
  return (
    <div
      className="pointer-events-none absolute inset-0 z-10 overflow-hidden"
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 1672 941"
        className="h-full w-full"
        preserveAspectRatio="xMidYMid slice"
        fill="none"
      >
        <circle
          cx="975"
          cy="455"
          r="320"
          stroke="rgba(88,92,100,0.45)"
          strokeWidth="1.2"
        />
        <circle cx="1055" cy="520" r="128" fill="rgba(26,73,245,0.9)" />
        <circle cx="1152" cy="184" r="6" fill="#1a46f5" />
        <circle cx="1220" cy="586" r="6" fill="#1a46f5" />
      </svg>
    </div>
  );
}

export function HeroBackgroundScene({
  cursorRef,
  isVisible,
  reducedMotion,
  isMobile,
  isTablet,
}: HeroSceneProps) {
  const [webglReady, setWebglReady] = useState(true);

  useEffect(() => {
    const supported = detectWebGL();
    setWebglReady(supported);
    if (!supported) {
      signalHeroSceneReady();
    }
  }, []);

  if (!webglReady) {
    return <StaticSceneFallback />;
  }

  return (
    <div
      className="hero-3d-bg pointer-events-none absolute inset-0 z-10"
      aria-hidden="true"
    >
      <Canvas
        dpr={isMobile ? [1, 1.35] : [1, 2]}
        frameloop={isVisible ? "always" : "demand"}
        camera={{ position: [0, 0, 10], fov: 35, near: 0.1, far: 50 }}
        onCreated={() => {
          // Wait one animation frame after WebGL context creation so initial geometries & environment paint
          requestAnimationFrame(() => {
            signalHeroSceneReady();
          });
        }}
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
        <OrbitalStructure
          cursorRef={cursorRef}
          reducedMotion={reducedMotion}
          isMobile={isMobile}
          isTablet={isTablet}
        />
        <CobaltSphere
          cursorRef={cursorRef}
          reducedMotion={reducedMotion}
          isMobile={isMobile}
          isTablet={isTablet}
        />
        <ChromeStar
          cursorRef={cursorRef}
          reducedMotion={reducedMotion}
          isMobile={isMobile}
          isTablet={isTablet}
        />
        <ChromeBlueTorus
          cursorRef={cursorRef}
          reducedMotion={reducedMotion}
          isMobile={isMobile}
          isTablet={isTablet}
        />
        <FloatingChromeSpheres
          cursorRef={cursorRef}
          reducedMotion={reducedMotion}
          isMobile={isMobile}
          isTablet={isTablet}
        />
        <ParticleEngine
          cursorRef={cursorRef}
          reducedMotion={reducedMotion}
          isMobile={isMobile}
        />
      </Canvas>
    </div>
  );
}

/**
 * Distant blurred atmospheric framing objects — placed at Layer 3 (z-[5]),
 * strictly behind orbital rings, portrait, and all UI text/indicators.
 */
export function HeroBlurredEdgeScene({
  cursorRef,
  isVisible,
  reducedMotion,
  isMobile,
}: Pick<HeroSceneProps, "cursorRef" | "isVisible" | "reducedMotion" | "isMobile">) {
  const [webglReady, setWebglReady] = useState(true);

  useEffect(() => {
    const supported = detectWebGL();
    setWebglReady(supported);
    if (!supported) {
      signalHeroSceneReady();
    }
  }, []);

  if (isMobile || !webglReady) return null;

  return (
    <div
      className="hero-3d-fg pointer-events-none absolute inset-0 z-[5] overflow-hidden opacity-80"
      style={{ filter: "blur(12px)" }}
      aria-hidden="true"
    >
      <Canvas
        dpr={[1, 1.2]}
        frameloop={isVisible ? "always" : "demand"}
        camera={{ position: [0, 0, 10], fov: 35, near: 0.1, far: 40 }}
        gl={{
          antialias: true,
          alpha: true,
          powerPreference: "high-performance",
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.06,
        }}
        style={{ background: "transparent" }}
      >
        <StudioEnvironment />
        <ForegroundBlurredForms
          cursorRef={cursorRef}
          reducedMotion={reducedMotion}
        />
      </Canvas>
    </div>
  );
}

export { HeroBackgroundScene as HeroScene };
