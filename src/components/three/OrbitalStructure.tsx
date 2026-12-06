"use client";

import { useEffect, useMemo, useRef, type RefObject } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { CursorState } from "@/lib/CursorTracker";
import { dampLerp, PARALLAX_INTENSITY } from "@/lib/HeroParallax";

interface OrbitalStructureProps {
  cursorRef: RefObject<CursorState>;
  reducedMotion: boolean;
  isMobile: boolean;
  isTablet: boolean;
}

function buildEllipseTube(
  rx: number,
  ry: number,
  tubeRadius: number,
  segments = 180
): THREE.TubeGeometry {
  const pts: THREE.Vector3[] = [];
  for (let i = 0; i <= segments; i++) {
    const theta = (i / segments) * Math.PI * 2;
    pts.push(new THREE.Vector3(Math.cos(theta) * rx, Math.sin(theta) * ry, 0));
  }
  const curve = new THREE.CatmullRomCurve3(pts, true);
  return new THREE.TubeGeometry(curve, segments, tubeRadius, 8, true);
}

export function OrbitalStructure({
  cursorRef,
  reducedMotion,
  isMobile,
  isTablet,
}: OrbitalStructureProps) {
  const groupRef = useRef<THREE.Group>(null);
  const dot1Ref = useRef<THREE.Mesh>(null);
  const dot2Ref = useRef<THREE.Mesh>(null);
  const dot3Ref = useRef<THREE.Mesh>(null);

  const {
    primaryGeo,
    secondaryGeo,
    innerArcGeo,
    lineMat,
    faintLineMat,
    dotGeo,
    dotMat,
  } = useMemo(() => {
    const primary = buildEllipseTube(2.24, 2.2, 0.0048, 200);

    // Sweeping secondary orbital curve kept cleanly below/right of headline & CTA buttons
    const sweepPts = [
      new THREE.Vector3(-1.85, -1.78, -0.38),
      new THREE.Vector3(-0.75, -1.52, -0.44),
      new THREE.Vector3(0.95, -1.0, -0.52),
      new THREE.Vector3(3.15, -0.34, -0.38),
      new THREE.Vector3(5.55, 0.4, -0.22),
    ];
    const sweepCurve = new THREE.CatmullRomCurve3(sweepPts);
    const secondary = new THREE.TubeGeometry(sweepCurve, 120, 0.0042, 8, false);

    const inner = buildEllipseTube(1.46, 1.46, 0.0034, 140);

    const line = new THREE.MeshBasicMaterial({
      color: new THREE.Color("#585c64"),
      transparent: true,
      opacity: 0.54,
    });

    const faint = new THREE.MeshBasicMaterial({
      color: new THREE.Color("#6e727a"),
      transparent: true,
      opacity: 0.2,
    });

    const dGeo = new THREE.SphereGeometry(0.042, 24, 24);
    const dMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color("#1a46f5"),
    });

    return {
      primaryGeo: primary,
      secondaryGeo: secondary,
      innerArcGeo: inner,
      lineMat: line,
      faintLineMat: faint,
      dotGeo: dGeo,
      dotMat: dMat,
    };
  }, []);

  useEffect(() => {
    return () => {
      primaryGeo.dispose();
      secondaryGeo.dispose();
      innerArcGeo.dispose();
      lineMat.dispose();
      faintLineMat.dispose();
      dotGeo.dispose();
      dotMat.dispose();
    };
  }, [primaryGeo, secondaryGeo, innerArcGeo, lineMat, faintLineMat, dotGeo, dotMat]);

  useFrame((state, delta) => {
    const group = groupRef.current;
    if (!group) return;
    const t = state.clock.elapsedTime;
    const dt = Math.min(delta, 0.05);
    const cursor = cursorRef.current;

    // Orbit stays almost stationary with ultra-subtle depth tilt & gentle scroll shift
    const targetRotX = 0.03 + cursor.smoothY * PARALLAX_INTENSITY.orbit.y;
    const targetRotY = -0.03 + cursor.smoothX * PARALLAX_INTENSITY.orbit.x;
    const targetPosY = cursor.scrollProgress * 0.35;

    group.rotation.x = dampLerp(group.rotation.x, targetRotX, 2.5, dt);
    group.rotation.y = dampLerp(group.rotation.y, targetRotY, 2.5, dt);
    group.position.y = dampLerp(group.position.y, targetPosY, 3.0, dt);

    if (!reducedMotion) {
      if (dot1Ref.current) dot1Ref.current.scale.setScalar(1 + Math.sin(t * 2.0) * 0.09);
      if (dot2Ref.current) dot2Ref.current.scale.setScalar(1 + Math.cos(t * 1.8) * 0.09);
      if (dot3Ref.current) dot3Ref.current.scale.setScalar(1 + Math.sin(t * 2.1 + 1.1) * 0.09);
    }
  });

  if (isMobile) {
    return (
      <group ref={groupRef} position={[0.05, -0.85, -0.75]} scale={0.56}>
        <mesh geometry={primaryGeo} material={lineMat} rotation={[0.18, -0.2, 0.08]} />
        <mesh ref={dot1Ref} geometry={dotGeo} material={dotMat} position={[1.42, 1.64, 0.05]} />
      </group>
    );
  }

  return (
    <group ref={groupRef} scale={isTablet ? 0.88 : 1}>
      <group position={[0.88, 0.12, -0.58]} rotation={[0.14, -0.24, 0.06]}>
        <mesh geometry={primaryGeo} material={lineMat} />
        <mesh
          ref={dot1Ref}
          geometry={dotGeo}
          material={dotMat}
          position={[Math.cos(0.95) * 2.24, Math.sin(0.95) * 2.2, 0]}
        />
        <mesh
          ref={dot2Ref}
          geometry={dotGeo}
          material={dotMat}
          position={[Math.cos(-0.42) * 2.24, Math.sin(-0.42) * 2.2, 0]}
        />
      </group>

      <group position={[0.86, 0.06, -0.74]} rotation={[0.22, 0.25, -0.18]}>
        <mesh geometry={innerArcGeo} material={faintLineMat} />
      </group>

      <mesh geometry={secondaryGeo} material={lineMat} />

      <mesh
        ref={dot3Ref}
        geometry={dotGeo}
        material={dotMat}
        position={[-1.45, -1.68, -0.4]}
      />
    </group>
  );
}
