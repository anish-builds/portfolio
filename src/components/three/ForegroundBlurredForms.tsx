"use client";

import { useEffect, useMemo, useRef, type RefObject } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { CursorState } from "@/lib/CursorTracker";
import { dampLerp, PARALLAX_INTENSITY } from "@/lib/HeroParallax";

interface ForegroundBlurredFormsProps {
  cursorRef: RefObject<CursorState>;
  reducedMotion: boolean;
}

function createSubtleMetallicTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, 256, 256);
    grad.addColorStop(0.0, "#c8d0df");
    grad.addColorStop(0.32, "#2454ff");
    grad.addColorStop(0.55, "#eef2fa");
    grad.addColorStop(0.8, "#5d6882");
    grad.addColorStop(1.0, "#1c4aff");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export function ForegroundBlurredForms({
  cursorRef,
  reducedMotion,
}: ForegroundBlurredFormsProps) {
  const bottomLeftRef = useRef<THREE.Mesh>(null);
  const farRightRef = useRef<THREE.Mesh>(null);

  const { leftGeo, rightGeo, material, texture } = useMemo(() => {
    // Smaller, more restrained edge framing geometry
    const lGeo = new THREE.TorusGeometry(1.12, 0.44, 40, 84);
    const rGeo = new THREE.TorusKnotGeometry(0.72, 0.25, 72, 20, 2, 3);
    const tex = createSubtleMetallicTexture();

    const mat = new THREE.MeshPhysicalMaterial({
      map: tex,
      metalness: 0.92,
      roughness: 0.16,
      clearcoat: 0.85,
      clearcoatRoughness: 0.15,
      envMapIntensity: 1.4,
    });

    return { leftGeo: lGeo, rightGeo: rGeo, material: mat, texture: tex };
  }, []);

  useEffect(() => {
    return () => {
      leftGeo.dispose();
      rightGeo.dispose();
      material.dispose();
      texture.dispose();
    };
  }, [leftGeo, rightGeo, material, texture]);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    const dt = Math.min(delta, 0.05);
    const cursor = cursorRef.current;

    if (bottomLeftRef.current) {
      // Positioned far into the lower-left edge so it never overlaps 01/04 or Scroll to explore
      const targetX = -5.65 - cursor.smoothX * PARALLAX_INTENSITY.blurredForms.x;
      const targetY = -3.72 - cursor.smoothY * PARALLAX_INTENSITY.blurredForms.y;
      bottomLeftRef.current.position.x = dampLerp(
        bottomLeftRef.current.position.x,
        targetX,
        3.0,
        dt
      );
      bottomLeftRef.current.position.y = dampLerp(
        bottomLeftRef.current.position.y,
        targetY,
        3.0,
        dt
      );
      if (!reducedMotion) {
        bottomLeftRef.current.rotation.z = 0.52 + Math.sin(t * 0.2) * 0.06;
        bottomLeftRef.current.rotation.x = 0.45 + Math.cos(t * 0.16) * 0.05;
      }
    }

    if (farRightRef.current) {
      // Pushed farther beyond the right edge so it never competes with Location, About Me, or Socials
      const targetX = 6.42 - cursor.smoothX * PARALLAX_INTENSITY.blurredForms.x;
      const targetY = 1.22 - cursor.smoothY * PARALLAX_INTENSITY.blurredForms.y;
      farRightRef.current.position.x = dampLerp(
        farRightRef.current.position.x,
        targetX,
        3.0,
        dt
      );
      farRightRef.current.position.y = dampLerp(
        farRightRef.current.position.y,
        targetY,
        3.0,
        dt
      );
      if (!reducedMotion) {
        farRightRef.current.rotation.y = -0.58 + t * 0.07;
        farRightRef.current.rotation.x = 0.32 + Math.sin(t * 0.22) * 0.05;
      }
    }
  });

  return (
    <group>
      <mesh
        ref={bottomLeftRef}
        geometry={leftGeo}
        material={material}
        position={[-5.65, -3.72, 0.5]}
        rotation={[0.45, 0.32, 0.52]}
      />
      <mesh
        ref={farRightRef}
        geometry={rightGeo}
        material={material}
        position={[6.42, 1.22, 0.6]}
        rotation={[0.32, -0.58, 0.2]}
      />
    </group>
  );
}
