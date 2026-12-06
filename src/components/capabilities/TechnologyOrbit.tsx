"use client";

import { useEffect, useMemo, useRef, type RefObject } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { dampLerp } from "@/lib/HeroParallax";

interface TechnologyOrbitProps {
  pointerRef: RefObject<{ x: number; y: number }>;
  transitionProgressRef: RefObject<number>;
  reducedMotion: boolean;
  isMobile: boolean;
}

function buildEllipseCurve(rx: number, ry: number, segments = 140) {
  const pts: THREE.Vector3[] = [];
  for (let i = 0; i < segments; i++) {
    const a = (i / segments) * Math.PI * 2;
    pts.push(new THREE.Vector3(Math.cos(a) * rx, Math.sin(a) * ry, 0));
  }
  return new THREE.CatmullRomCurve3(pts, true);
}

const CHROME_NODES: { pos: [number, number, number]; r: number; phase: number }[] = [
  { pos: [-2.18, 1.32, -0.1], r: 0.13, phase: 0.3 },
  { pos: [-2.52, -0.58, 0.25], r: 0.16, phase: 1.8 },
  { pos: [-0.72, -1.68, 0.2], r: 0.14, phase: 3.1 },
  { pos: [2.72, 1.28, -0.15], r: 0.11, phase: 4.5 },
  { pos: [3.22, -0.62, 0.15], r: 0.12, phase: 5.4 },
];

export function TechnologyOrbit({
  pointerRef,
  transitionProgressRef,
  reducedMotion,
  isMobile,
}: TechnologyOrbitProps) {
  const groupRef = useRef<THREE.Group>(null);
  const dbStackRef = useRef<THREE.Group>(null);
  const marker1Ref = useRef<THREE.Mesh>(null);
  const marker2Ref = useRef<THREE.Mesh>(null);
  const marker3Ref = useRef<THREE.Mesh>(null);
  const sphereRefs = useRef<(THREE.Mesh | null)[]>([]);

  const {
    curve1,
    curve2,
    curve3,
    geo1,
    geo2,
    geo3,
    greyLineMat,
    blueLineMat,
    markerGeo,
    markerMat,
    sphereGeo,
    chromeMat,
    dbDiscGeo,
  } = useMemo(() => {
    const c1 = buildEllipseCurve(2.95, 1.82, 160);
    const c2 = buildEllipseCurve(2.38, 1.48, 140);
    const c3 = buildEllipseCurve(3.42, 1.25, 160);

    const g1 = new THREE.TubeGeometry(c1, 160, 0.0052, 8, true);
    const g2 = new THREE.TubeGeometry(c2, 140, 0.0044, 8, true);
    const g3 = new THREE.TubeGeometry(c3, 160, 0.0042, 8, true);

    const gMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color("#6b707a"),
      transparent: true,
      opacity: 0.45,
    });
    const bMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color("#1a46f5"),
      transparent: true,
      opacity: 0.34,
    });

    const mGeo = new THREE.SphereGeometry(0.052, 20, 20);
    const mMat = new THREE.MeshBasicMaterial({ color: new THREE.Color("#1a46f5") });

    const sGeo = new THREE.SphereGeometry(1, 36, 36);
    const cMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color("#f4f6fb"),
      metalness: 1.0,
      roughness: 0.11,
      clearcoat: 0.92,
      clearcoatRoughness: 0.12,
      envMapIntensity: 1.65,
    });

    const dGeo = new THREE.CylinderGeometry(0.24, 0.24, 0.11, 36);

    return {
      curve1: c1,
      curve2: c2,
      curve3: c3,
      geo1: g1,
      geo2: g2,
      geo3: g3,
      greyLineMat: gMat,
      blueLineMat: bMat,
      markerGeo: mGeo,
      markerMat: mMat,
      sphereGeo: sGeo,
      chromeMat: cMat,
      dbDiscGeo: dGeo,
    };
  }, []);

  useEffect(() => {
    return () => {
      geo1.dispose();
      geo2.dispose();
      geo3.dispose();
      greyLineMat.dispose();
      blueLineMat.dispose();
      markerGeo.dispose();
      markerMat.dispose();
      sphereGeo.dispose();
      chromeMat.dispose();
      dbDiscGeo.dispose();
    };
  }, [geo1, geo2, geo3, greyLineMat, blueLineMat, markerGeo, markerMat, sphereGeo, chromeMat, dbDiscGeo]);

  const tmpVec = useMemo(() => new THREE.Vector3(), []);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const ptr = pointerRef.current;
    const progress = reducedMotion ? 1 : transitionProgressRef.current;

    // Progressive orbital expansion during About -> Capabilities transition
    const orbitReveal = Math.max(0, Math.min(1, progress / 0.65));

    if (groupRef.current) {
      const targetScale = (isMobile ? 0.68 : 1) * (0.72 + 0.28 * orbitReveal);
      groupRef.current.scale.setScalar(
        dampLerp(groupRef.current.scale.x, targetScale, 4.5, dt)
      );
      groupRef.current.rotation.x = dampLerp(
        groupRef.current.rotation.x,
        0.16 + ptr.y * 0.06,
        3.0,
        dt
      );
      groupRef.current.rotation.y = dampLerp(
        groupRef.current.rotation.y,
        -0.12 + ptr.x * 0.08,
        3.0,
        dt
      );
    }

    greyLineMat.opacity = 0.45 * orbitReveal;
    blueLineMat.opacity = 0.34 * orbitReveal;

    // Moving cobalt markers along the 3D orbital paths
    const speed = reducedMotion ? 0 : t * 0.032;
    if (marker1Ref.current) {
      curve1.getPointAt((0.12 + speed) % 1, tmpVec);
      marker1Ref.current.position.copy(tmpVec);
    }
    if (marker2Ref.current) {
      curve2.getPointAt((0.62 + speed * 0.85) % 1, tmpVec);
      marker2Ref.current.position.copy(tmpVec);
    }
    if (marker3Ref.current) {
      curve3.getPointAt((0.35 + speed * 0.7) % 1, tmpVec);
      marker3Ref.current.position.copy(tmpVec);
    }

    // Gentle floating on chrome database stack
    if (dbStackRef.current) {
      const floatY = reducedMotion ? 0 : Math.sin(t * 0.9 + 0.7) * 0.06;
      dbStackRef.current.position.y = 1.98 + floatY;
      if (!reducedMotion) {
        dbStackRef.current.rotation.y = t * 0.22;
      }
      dbStackRef.current.scale.setScalar(orbitReveal);
    }

    if (!isMobile) {
      CHROME_NODES.forEach((n, idx) => {
        const mesh = sphereRefs.current[idx];
        if (!mesh) return;
        const fy = reducedMotion ? 0 : Math.sin(t * 0.85 + n.phase) * 0.05;
        mesh.position.y = n.pos[1] + fy;
        mesh.scale.setScalar(n.r * orbitReveal);
      });
    }
  });

  return (
    <group ref={groupRef} position={[0, 0, -0.58]}>
      {/* Primary tilted grey orbit — kept cleanly behind central </> */}
      <group rotation={[0.38, -0.22, 0.24]}>
        <mesh geometry={geo1} material={greyLineMat} />
        <mesh ref={marker1Ref} geometry={markerGeo} material={markerMat} />
      </group>

      {/* Secondary cobalt-tinted inclined orbit */}
      <group rotation={[-0.42, 0.26, -0.18]}>
        <mesh geometry={geo2} material={blueLineMat} />
        <mesh ref={marker2Ref} geometry={markerGeo} material={markerMat} />
      </group>

      {/* Outer sweeping orbit (desktop) */}
      {!isMobile && (
        <group rotation={[0.52, 0.14, 0.14]}>
          <mesh geometry={geo3} material={greyLineMat} />
          <mesh ref={marker3Ref} geometry={markerGeo} material={markerMat} />
        </group>
      )}

      {/* Sculptural 3D metallic database stack at top of constellation (matching reference) */}
      {!isMobile && (
        <group ref={dbStackRef} position={[0.25, 1.98, -0.15]} rotation={[0.18, 0, -0.08]}>
          <mesh geometry={dbDiscGeo} material={chromeMat} position={[0, 0.16, 0]} />
          <mesh geometry={dbDiscGeo} material={chromeMat} position={[0, 0, 0]} />
          <mesh geometry={dbDiscGeo} material={chromeMat} position={[0, -0.16, 0]} />
        </group>
      )}

      {/* Reflective chrome spheres around the orbital constellation */}
      {!isMobile &&
        CHROME_NODES.map((n, idx) => (
          <mesh
            key={idx}
            ref={(el) => {
              sphereRefs.current[idx] = el;
            }}
            geometry={sphereGeo}
            material={chromeMat}
            position={n.pos}
            scale={n.r}
          />
        ))}
    </group>
  );
}
