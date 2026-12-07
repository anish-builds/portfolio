"use client";

import { useEffect, useMemo, useRef, useState, type RefObject } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { StudioEnvironment } from "@/components/three/StudioEnvironment";
import { dampLerp } from "@/lib/HeroParallax";
import { FooterParticles } from "./FooterParticles";

interface FooterSculptureProps {
  pointerRef: RefObject<{ x: number; y: number; active: boolean }>;
  transitionProgressRef: RefObject<number>;
  isVisible: boolean;
  isMobile: boolean;
  reducedMotion: boolean;
}

interface ChromeRingAssemblyProps {
  pointerRef: RefObject<{ x: number; y: number; active: boolean }>;
  transitionProgressRef: RefObject<number>;
  isMobile: boolean;
  reducedMotion: boolean;
}

/**
 * Tilted polished chrome & electric cobalt-blue ring with a floating reflective
 * metallic chrome sphere perched on its front-left rim, matching the reference.
 */
function ChromeRingAssembly({
  pointerRef,
  transitionProgressRef,
  isMobile,
  reducedMotion,
}: ChromeRingAssemblyProps) {
  const assemblyRef = useRef<THREE.Group>(null);
  const ringGroupRef = useRef<THREE.Group>(null);
  const sphereRef = useRef<THREE.Mesh>(null);
  const glowLightRef = useRef<THREE.PointLight>(null);

  const {
    outerRingGeo,
    innerAccentGeo,
    heroSphereGeo,
    chromeMat,
    cobaltRimMat,
    sphereMat,
  } = useMemo(() => {
    const outer = new THREE.TorusGeometry(1.58, 0.19, 48, 128);
    const inner = new THREE.TorusGeometry(1.42, 0.055, 28, 96);
    const sphere = new THREE.SphereGeometry(0.49, 48, 48);

    const chrome = new THREE.MeshPhysicalMaterial({
      color: "#e9f0ff",
      metalness: 0.98,
      roughness: 0.05,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
      reflectivity: 1.0,
      envMapIntensity: 1.75,
    });

    const cobaltRim = new THREE.MeshPhysicalMaterial({
      color: "#1c54ff",
      emissive: "#0d35cc",
      emissiveIntensity: 0.45,
      metalness: 0.85,
      roughness: 0.14,
      clearcoat: 1.0,
      clearcoatRoughness: 0.06,
      envMapIntensity: 1.4,
    });

    const heroSphere = new THREE.MeshPhysicalMaterial({
      color: "#eef4ff",
      metalness: 0.99,
      roughness: 0.04,
      clearcoat: 1.0,
      clearcoatRoughness: 0.03,
      reflectivity: 1.0,
      envMapIntensity: 1.9,
    });

    return {
      outerRingGeo: outer,
      innerAccentGeo: inner,
      heroSphereGeo: sphere,
      chromeMat: chrome,
      cobaltRimMat: cobaltRim,
      sphereMat: heroSphere,
    };
  }, []);

  useEffect(() => {
    return () => {
      outerRingGeo.dispose();
      innerAccentGeo.dispose();
      heroSphereGeo.dispose();
      chromeMat.dispose();
      cobaltRimMat.dispose();
      sphereMat.dispose();
    };
  }, [
    outerRingGeo,
    innerAccentGeo,
    heroSphereGeo,
    chromeMat,
    cobaltRimMat,
    sphereMat,
  ]);

  // Base editorial composition: centered slightly right above "ANISH DAHAL"
  const basePosX = isMobile ? 0.06 : 0.78;
  const basePosY = isMobile ? -0.82 : -0.02;
  const baseScale = isMobile ? 0.52 : 0.68;

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.getElapsedTime();
    const ptr = pointerRef.current;
    const progress = reducedMotion ? 1 : transitionProgressRef.current;

    const px = ptr.active && !reducedMotion && !isMobile ? ptr.x : 0;
    const py = ptr.active && !reducedMotion && !isMobile ? ptr.y : 0;

    if (assemblyRef.current) {
      // Smoothly descend from slightly higher during Selected Work -> Footer transition
      const settleOffsetY = (1 - progress) * 0.95;
      const floatY = reducedMotion ? 0 : Math.sin(t * 0.85) * 0.085;
      const targetX = basePosX + px * 0.24;
      const targetY = basePosY + settleOffsetY + floatY + py * 0.14;
      const targetScale = baseScale * (0.86 + progress * 0.14);

      assemblyRef.current.position.x = dampLerp(
        assemblyRef.current.position.x,
        targetX,
        3.6,
        dt
      );
      assemblyRef.current.position.y = dampLerp(
        assemblyRef.current.position.y,
        targetY,
        3.6,
        dt
      );
      assemblyRef.current.scale.setScalar(
        dampLerp(assemblyRef.current.scale.x, targetScale, 4.2, dt)
      );
    }

    if (ringGroupRef.current) {
      // Signature diagonal tilt matching the reference image + subtle pointer tilt
      const targetRotX = 1.18 + py * 0.16 + (reducedMotion ? 0 : Math.sin(t * 0.45) * 0.035);
      const targetRotY = -0.34 + px * 0.22 + (reducedMotion ? 0 : Math.cos(t * 0.35) * 0.045);
      const targetRotZ = 0.24 + (reducedMotion ? 0 : Math.sin(t * 0.28) * 0.03);

      ringGroupRef.current.rotation.x = dampLerp(
        ringGroupRef.current.rotation.x,
        targetRotX,
        3.2,
        dt
      );
      ringGroupRef.current.rotation.y = dampLerp(
        ringGroupRef.current.rotation.y,
        targetRotY,
        3.2,
        dt
      );
      ringGroupRef.current.rotation.z = dampLerp(
        ringGroupRef.current.rotation.z,
        targetRotZ,
        3.2,
        dt
      );
    }

    if (sphereRef.current) {
      // Hero metallic chrome sphere riding the front-left curve of the ring
      const bob = reducedMotion ? 0 : Math.sin(t * 1.15 + 0.6) * 0.05;
      sphereRef.current.position.x = -0.52 + px * 0.08;
      sphereRef.current.position.y = -0.58 + bob + py * 0.06;
      sphereRef.current.position.z = 1.16;
    }

    if (glowLightRef.current) {
      // Subtle reflection shift when pointer moves near sculpture
      const proximity = ptr.active ? Math.min(1, Math.hypot(px, py)) : 0;
      glowLightRef.current.intensity = 3.2 + (1 - proximity) * 1.1;
      glowLightRef.current.position.x = 1.2 + px * 1.8;
      glowLightRef.current.position.y = 1.4 + py * 1.4;
    }
  });

  return (
    <group ref={assemblyRef} position={[basePosX, basePosY, 0]} scale={baseScale}>
      {/* Cobalt studio rim light */}
      <pointLight
        ref={glowLightRef}
        position={[1.2, 1.4, 2.8]}
        intensity={3.6}
        color="#6ea0ff"
        distance={12}
      />
      <pointLight
        position={[-2.2, -1.2, 2.2]}
        intensity={2.4}
        color="#174bff"
        distance={10}
      />

      {/* Tilted metallic chrome & cobalt ring */}
      <group ref={ringGroupRef} rotation={[1.18, -0.34, 0.24]}>
        <mesh geometry={outerRingGeo} material={chromeMat} />
        <mesh
          geometry={innerAccentGeo}
          material={cobaltRimMat}
          position={[0, 0, -0.02]}
        />
      </group>

      {/* Floating reflective metallic chrome sphere */}
      <mesh
        ref={sphereRef}
        geometry={heroSphereGeo}
        material={sphereMat}
        position={[-0.52, -0.58, 1.16]}
      />
    </group>
  );
}

/**
 * Lightweight static vector fallback when WebGL is unavailable.
 */
function SculptureFallback() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden"
    >
      <svg
        viewBox="0 0 600 300"
        className="h-auto w-[min(560px,82vw)] translate-x-[6%] opacity-85"
      >
        <defs>
          <linearGradient id="footerChromeRing" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="38%" stopColor="#8bb0ff" />
            <stop offset="68%" stopColor="#174bff" />
            <stop offset="100%" stopColor="#eef4ff" />
          </linearGradient>
          <radialGradient id="footerChromeBall" cx="35%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="45%" stopColor="#a7c4ff" />
            <stop offset="80%" stopColor="#1b46e8" />
            <stop offset="100%" stopColor="#dce7ff" />
          </radialGradient>
        </defs>
        <ellipse
          cx="320"
          cy="155"
          rx="140"
          ry="54"
          transform="rotate(-18 320 155)"
          fill="none"
          stroke="url(#footerChromeRing)"
          strokeWidth="22"
        />
        <circle cx="268" cy="192" r="38" fill="url(#footerChromeBall)" />
      </svg>
    </div>
  );
}

export function FooterSculpture({
  pointerRef,
  transitionProgressRef,
  isVisible,
  isMobile,
  reducedMotion,
}: FooterSculptureProps) {
  const [webglReady, setWebglReady] = useState(true);

  useEffect(() => {
    try {
      const c = document.createElement("canvas");
      setWebglReady(
        Boolean(
          window.WebGLRenderingContext &&
            (c.getContext("webgl2") || c.getContext("webgl"))
        )
      );
    } catch {
      setWebglReady(false);
    }
  }, []);

  if (!webglReady) {
    return <SculptureFallback />;
  }

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-[5]"
    >
      <Canvas
        dpr={isMobile ? [1, 1.35] : [1, 1.85]}
        frameloop={isVisible ? "always" : "demand"}
        camera={{
          position: [0, 0.1, isMobile ? 8.2 : 7.4],
          fov: 36,
          near: 0.1,
          far: 45,
        }}
        gl={{
          antialias: true,
          alpha: true,
          powerPreference: "high-performance",
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.12,
        }}
        style={{ background: "transparent", width: "100%", height: "100%" }}
      >
        <StudioEnvironment />
        <FooterParticles
          pointerRef={pointerRef}
          transitionProgressRef={transitionProgressRef}
          reducedMotion={reducedMotion}
          isMobile={isMobile}
        />
        <ChromeRingAssembly
          pointerRef={pointerRef}
          transitionProgressRef={transitionProgressRef}
          isMobile={isMobile}
          reducedMotion={reducedMotion}
        />
      </Canvas>
    </div>
  );
}
