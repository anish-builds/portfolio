"use client";

import { useEffect, useMemo, useRef, type RefObject } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { CursorState } from "@/lib/CursorTracker";
import { dampLerp, PARALLAX_INTENSITY } from "@/lib/HeroParallax";

interface ChromeBlueTorusProps {
  cursorRef: RefObject<CursorState>;
  reducedMotion: boolean;
  isMobile: boolean;
  isTablet: boolean;
}

/**
 * Generates a bright liquid-silver & cobalt-blue metallic reflection band texture.
 * Avoids harsh dark bands so the torus reads as polished silver chrome with integrated cobalt reflections.
 */
function createTorusMetallicTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, 0, 512);
    grad.addColorStop(0.0, "#f7f9fc");
    grad.addColorStop(0.18, "#e3e8f2");
    grad.addColorStop(0.32, "#2455ff");
    grad.addColorStop(0.46, "#1442f0");
    grad.addColorStop(0.58, "#3363ff");
    grad.addColorStop(0.72, "#dde4f5");
    grad.addColorStop(0.86, "#cfd5e2");
    grad.addColorStop(1.0, "#f7f9fc");

    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 512);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

export function ChromeBlueTorus({
  cursorRef,
  reducedMotion,
  isMobile,
  isTablet,
}: ChromeBlueTorusProps) {
  const meshRef = useRef<THREE.Mesh>(null);
  const velRef = useRef({ rx: 0, ry: 0 });

  const { geometry, material, texture } = useMemo(() => {
    const geo = new THREE.TorusGeometry(0.66, 0.23, 72, 144);
    const tex = createTorusMetallicTexture();

    const mat = new THREE.MeshPhysicalMaterial({
      map: tex,
      color: new THREE.Color("#ffffff"),
      metalness: 1.0,
      roughness: 0.12,
      clearcoat: 0.9,
      clearcoatRoughness: 0.15,
      envMapIntensity: 1.65,
      reflectivity: 1.0,
    });

    return { geometry: geo, material: mat, texture: tex };
  }, []);

  useEffect(() => {
    return () => {
      geometry.dispose();
      material.dispose();
      texture.dispose();
    };
  }, [geometry, material, texture]);

  const basePos: [number, number, number] = isMobile
    ? [1.1, -0.2, 0.2]
    : isTablet
      ? [2.85, 0.54, 0.42]
      : [3.34, 0.54, 0.42];
  const baseScale = isMobile ? 0.42 : isTablet ? 0.84 : 1.0;

  useFrame((state, delta) => {
    const mesh = meshRef.current;
    if (!mesh) return;
    const t = state.clock.elapsedTime;
    const dt = Math.min(delta, 0.05);
    const cursor = cursorRef.current;

    const floatY = reducedMotion ? 0 : Math.sin(t * 0.78 + 1.2) * 0.085;
    const scrollOffsetY = cursor.scrollProgress * 0.95;
    const targetX = basePos[0] + cursor.smoothX * PARALLAX_INTENSITY.torus.x;
    const targetY =
      basePos[1] + floatY + scrollOffsetY + cursor.smoothY * PARALLAX_INTENSITY.torus.y;

    mesh.position.x = dampLerp(mesh.position.x, targetX, 4.5, dt);
    mesh.position.y = dampLerp(mesh.position.y, targetY, 4.5, dt);

    const baseRotX = -0.66;
    const baseRotY = -0.5;
    const baseRotZ = 0.46;

    const targetRotX =
      baseRotX +
      cursor.smoothY * 0.28 +
      cursor.scrollProgress * 0.35 +
      (reducedMotion ? 0 : Math.sin(t * 0.42) * 0.08);
    const targetRotY =
      baseRotY +
      cursor.smoothX * 0.32 +
      (reducedMotion ? 0 : Math.cos(t * 0.36) * 0.1);

    // Smooth spring tilt
    const stiffness = 16;
    const damping = 5.4;
    velRef.current.rx +=
      ((targetRotX - mesh.rotation.x) * stiffness - velRef.current.rx * damping) * dt;
    velRef.current.ry +=
      ((targetRotY - mesh.rotation.y) * stiffness - velRef.current.ry * damping) * dt;

    mesh.rotation.x += velRef.current.rx * dt;
    mesh.rotation.y += velRef.current.ry * dt;
    mesh.rotation.z =
      baseRotZ + (reducedMotion ? 0 : Math.sin(t * 0.28) * 0.055);
  });

  return (
    <mesh
      ref={meshRef}
      geometry={geometry}
      material={material}
      position={basePos}
      rotation={[-0.66, -0.5, 0.46]}
      scale={baseScale}
    />
  );
}
