"use client";

import { useEffect, useMemo, useRef, type RefObject } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { CursorState } from "@/lib/CursorTracker";
import { dampLerp, PARALLAX_INTENSITY } from "@/lib/HeroParallax";

interface ChromeStarProps {
  cursorRef: RefObject<CursorState>;
  reducedMotion: boolean;
  isMobile: boolean;
  isTablet: boolean;
}

function createStarShape(points: number, outerRadius: number, innerRadius: number) {
  const shape = new THREE.Shape();
  const total = points * 2;
  for (let i = 0; i < total; i++) {
    const angle = (i * Math.PI) / points + Math.PI / 2 - 0.12;
    const r = i % 2 === 0 ? outerRadius : innerRadius;
    const x = Math.cos(angle) * r;
    const y = Math.sin(angle) * r;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  shape.closePath();
  return shape;
}

export function ChromeStar({
  cursorRef,
  reducedMotion,
  isMobile,
  isTablet,
}: ChromeStarProps) {
  const groupRef = useRef<THREE.Group>(null);

  const { outerGeo, coreGeo, chromeMaterial, blueMetalMaterial } = useMemo(() => {
    // Properly modeled beveled 5-point extruded star
    const outerShape = createStarShape(5, 0.68, 0.21);
    const oGeo = new THREE.ExtrudeGeometry(outerShape, {
      depth: 0.12,
      bevelEnabled: true,
      bevelThickness: 0.095,
      bevelSize: 0.055,
      bevelOffset: 0,
      bevelSegments: 7,
      curveSegments: 12,
    });
    oGeo.center();
    oGeo.computeVertexNormals();

    // Sculpted cobalt-metallic inner core star accent
    const innerShape = createStarShape(5, 0.34, 0.14);
    const cGeo = new THREE.ExtrudeGeometry(innerShape, {
      depth: 0.15,
      bevelEnabled: true,
      bevelThickness: 0.085,
      bevelSize: 0.04,
      bevelSegments: 5,
    });
    cGeo.center();
    cGeo.computeVertexNormals();

    const chrome = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color("#f5f7fc"),
      metalness: 1.0,
      roughness: 0.1,
      clearcoat: 0.95,
      clearcoatRoughness: 0.12,
      envMapIntensity: 1.75,
    });

    const blueMetal = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color("#1a48ff"),
      metalness: 0.92,
      roughness: 0.14,
      clearcoat: 1.0,
      clearcoatRoughness: 0.1,
      envMapIntensity: 1.7,
    });

    return {
      outerGeo: oGeo,
      coreGeo: cGeo,
      chromeMaterial: chrome,
      blueMetalMaterial: blueMetal,
    };
  }, []);

  useEffect(() => {
    return () => {
      outerGeo.dispose();
      coreGeo.dispose();
      chromeMaterial.dispose();
      blueMetalMaterial.dispose();
    };
  }, [outerGeo, coreGeo, chromeMaterial, blueMetalMaterial]);

  const basePos: [number, number, number] = isMobile
    ? [-1.05, -0.15, 0.1]
    : isTablet
      ? [-1.25, 1.6, 0.25]
      : [-1.42, 1.62, 0.25];
  const baseScale = isMobile ? 0.42 : isTablet ? 0.78 : 0.88;

  useFrame((state, delta) => {
    const group = groupRef.current;
    if (!group) return;
    const t = state.clock.elapsedTime;
    const dt = Math.min(delta, 0.05);
    const cursor = cursorRef.current;

    const floatY = reducedMotion ? 0 : Math.sin(t * 0.85) * 0.075;
    const scrollOffsetY = cursor.scrollProgress * 0.65;
    const targetX = basePos[0] + cursor.smoothX * PARALLAX_INTENSITY.star.x;
    const targetY =
      basePos[1] + floatY + scrollOffsetY + cursor.smoothY * PARALLAX_INTENSITY.star.y;

    group.position.x = dampLerp(group.position.x, targetX, 4.2, dt);
    group.position.y = dampLerp(group.position.y, targetY, 4.2, dt);

    const targetRotX =
      0.26 + cursor.smoothY * 0.18 + (reducedMotion ? 0 : Math.sin(t * 0.5) * 0.07);
    const targetRotY =
      -0.32 + cursor.smoothX * 0.22 + (reducedMotion ? 0 : Math.cos(t * 0.42) * 0.1);
    const targetRotZ = -0.16 + (reducedMotion ? 0 : Math.sin(t * 0.34) * 0.045);

    group.rotation.x = dampLerp(group.rotation.x, targetRotX, 3.8, dt);
    group.rotation.y = dampLerp(group.rotation.y, targetRotY, 3.8, dt);
    group.rotation.z = dampLerp(group.rotation.z, targetRotZ, 3.8, dt);
  });

  return (
    <group
      ref={groupRef}
      position={basePos}
      rotation={[0.26, -0.32, -0.16]}
      scale={baseScale}
    >
      <mesh geometry={outerGeo} material={chromeMaterial} />
      <mesh geometry={coreGeo} material={blueMetalMaterial} />
    </group>
  );
}
