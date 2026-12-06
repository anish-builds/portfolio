"use client";

import { useEffect, useMemo, useRef, type RefObject } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { CursorState } from "@/lib/CursorTracker";
import { dampLerp, PARALLAX_INTENSITY } from "@/lib/HeroParallax";

interface CobaltSphereProps {
  cursorRef: RefObject<CursorState>;
  reducedMotion: boolean;
  isMobile: boolean;
  isTablet: boolean;
}

export function CobaltSphere({
  cursorRef,
  reducedMotion,
  isMobile,
  isTablet,
}: CobaltSphereProps) {
  const meshRef = useRef<THREE.Mesh>(null);

  const { geometry, material } = useMemo(() => {
    const geo = new THREE.SphereGeometry(0.92, 64, 64);
    const mat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color("#1848f5"),
      emissive: new THREE.Color("#0b2496"),
      emissiveIntensity: 0.22,
      metalness: 0.08,
      roughness: 0.34,
      clearcoat: 0.28,
      clearcoatRoughness: 0.42,
      envMapIntensity: 0.55,
    });
    return { geometry: geo, material: mat };
  }, []);

  useEffect(() => {
    return () => {
      geometry.dispose();
      material.dispose();
    };
  }, [geometry, material]);

  const basePos: [number, number, number] = isMobile
    ? [0.55, -0.95, -0.9]
    : isTablet
      ? [1.28, -0.34, -0.95]
      : [1.46, -0.34, -0.95];
  const baseScale = isMobile ? 0.52 : isTablet ? 0.86 : 1.0;

  useFrame((state, delta) => {
    const mesh = meshRef.current;
    if (!mesh) return;
    const t = state.clock.elapsedTime;
    const dt = Math.min(delta, 0.05);
    const cursor = cursorRef.current;

    const floatY = reducedMotion ? 0 : Math.sin(t * 0.52 + 0.6) * 0.035;
    const scrollOffsetY = cursor.scrollProgress * 0.4;
    const targetX = basePos[0] + cursor.smoothX * PARALLAX_INTENSITY.cobaltSphere.x;
    const targetY =
      basePos[1] + floatY + scrollOffsetY + cursor.smoothY * PARALLAX_INTENSITY.cobaltSphere.y;

    mesh.position.x = dampLerp(mesh.position.x, targetX, 3.2, dt);
    mesh.position.y = dampLerp(mesh.position.y, targetY, 3.2, dt);
  });

  return (
    <mesh
      ref={meshRef}
      geometry={geometry}
      material={material}
      position={basePos}
      scale={baseScale}
    />
  );
}
