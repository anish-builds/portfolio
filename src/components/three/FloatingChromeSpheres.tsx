"use client";

import { useEffect, useMemo, useRef, type RefObject } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { CursorState } from "@/lib/CursorTracker";
import { dampLerp } from "@/lib/HeroParallax";

interface FloatingChromeSpheresProps {
  cursorRef: RefObject<CursorState>;
  reducedMotion: boolean;
  isMobile: boolean;
  isTablet: boolean;
}

interface SphereSpec {
  pos: [number, number, number];
  radius: number;
  phase: number;
  amp: number;
  parallax: number;
  blueAccent?: boolean;
  showOnMobile?: boolean;
}

const SPHERE_SPECS: SphereSpec[] = [
  { pos: [-1.54, -1.32, 0.15], radius: 0.195, phase: 0.4, amp: 0.05, parallax: 0.14, blueAccent: true, showOnMobile: true },
  { pos: [-0.45, 0.9, 0.02], radius: 0.085, phase: 1.7, amp: 0.038, parallax: 0.1, showOnMobile: false },
  { pos: [0.06, 2.26, -0.22], radius: 0.092, phase: 2.8, amp: 0.042, parallax: 0.09, blueAccent: true, showOnMobile: false },
  { pos: [2.04, 1.1, -0.14], radius: 0.052, phase: 3.5, amp: 0.032, parallax: 0.075, showOnMobile: false },
  { pos: [4.54, 0.82, 0.1], radius: 0.064, phase: 4.6, amp: 0.038, parallax: 0.12, showOnMobile: false },
  { pos: [3.3, -2.32, 0.2], radius: 0.11, phase: 5.4, amp: 0.045, parallax: 0.13, showOnMobile: true },
];

export function FloatingChromeSpheres({
  cursorRef,
  reducedMotion,
  isMobile,
  isTablet,
}: FloatingChromeSpheresProps) {
  const meshRefs = useRef<(THREE.Mesh | null)[]>([]);

  const { geometry, chromeMat, blueChromeMat } = useMemo(() => {
    const geo = new THREE.SphereGeometry(1, 48, 48);

    // Clean satin-chrome finish without harsh black pupil-like reflections
    const chrome = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color("#f5f7fb"),
      metalness: 1.0,
      roughness: 0.11,
      clearcoat: 0.9,
      clearcoatRoughness: 0.14,
      envMapIntensity: 1.55,
    });

    const blueChrome = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color("#d4e1ff"),
      metalness: 1.0,
      roughness: 0.12,
      clearcoat: 0.9,
      clearcoatRoughness: 0.14,
      envMapIntensity: 1.65,
    });

    return { geometry: geo, chromeMat: chrome, blueChromeMat: blueChrome };
  }, []);

  useEffect(() => {
    return () => {
      geometry.dispose();
      chromeMat.dispose();
      blueChromeMat.dispose();
    };
  }, [geometry, chromeMat, blueChromeMat]);

  const activeSpecs = isMobile
    ? SPHERE_SPECS.filter((s) => s.showOnMobile)
    : SPHERE_SPECS;

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    const dt = Math.min(delta, 0.05);
    const cursor = cursorRef.current;

    activeSpecs.forEach((spec, idx) => {
      const mesh = meshRefs.current[idx];
      if (!mesh) return;

      const scaleFactor = isMobile ? 0.65 : isTablet ? 0.86 : 1;
      const baseX = spec.pos[0] * scaleFactor;
      const baseY = spec.pos[1] * scaleFactor;
      const floatY = reducedMotion ? 0 : Math.sin(t * 0.82 + spec.phase) * spec.amp;
      const scrollY = cursor.scrollProgress * (0.45 + idx * 0.08);

      const targetX = baseX + cursor.smoothX * spec.parallax;
      const targetY =
        baseY + floatY + scrollY + cursor.smoothY * (spec.parallax * 0.78);

      mesh.position.x = dampLerp(mesh.position.x, targetX, 3.8, dt);
      mesh.position.y = dampLerp(mesh.position.y, targetY, 3.8, dt);
      if (!reducedMotion) {
        mesh.rotation.y = t * 0.22 + spec.phase;
      }
    });
  });

  return (
    <group>
      {activeSpecs.map((spec, idx) => (
        <mesh
          key={idx}
          ref={(el) => {
            meshRefs.current[idx] = el;
          }}
          geometry={geometry}
          material={spec.blueAccent ? blueChromeMat : chromeMat}
          position={spec.pos}
          scale={spec.radius * (isMobile ? 0.76 : isTablet ? 0.88 : 1)}
        />
      ))}
    </group>
  );
}
