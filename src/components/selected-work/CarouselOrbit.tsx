"use client";

import { useEffect, useMemo, useRef, type RefObject } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { dampLerp } from "@/lib/HeroParallax";

interface CarouselOrbitProps {
  carouselAngleRef: RefObject<number>;
  transitionProgressRef: RefObject<number>;
  radiusX: number;
  radiusZ: number;
  reducedMotion: boolean;
  isMobile: boolean;
}

function buildEllipse3D(rx: number, rz: number, yOffset = 0, segments = 180) {
  const pts: THREE.Vector3[] = [];
  for (let i = 0; i < segments; i++) {
    const a = (i / segments) * Math.PI * 2;
    pts.push(new THREE.Vector3(Math.sin(a) * rx, yOffset, Math.cos(a) * rz));
  }
  return new THREE.CatmullRomCurve3(pts, true);
}

const ORBIT_SPHERES = [
  { angle: 0.32, rxMult: 1.08, rzMult: 1.15, y: -1.32, r: 0.16, phase: 0.4 },
  { angle: 1.48, rxMult: 1.24, rzMult: 1.12, y: 0.65, r: 0.145, phase: 1.9 },
  { angle: 2.6, rxMult: 1.15, rzMult: 1.15, y: 1.48, r: 0.17, phase: 3.2 },
  { angle: -1.12, rxMult: 1.22, rzMult: 1.08, y: -0.92, r: 0.135, phase: 4.4 },
  { angle: -2.28, rxMult: 1.12, rzMult: 1.1, y: 1.38, r: 0.155, phase: 5.5 },
];

/**
 * Shared 3D orbital track, understated central chrome-and-cobalt carousel hub,
 * moving cobalt markers, and floating reflective chrome spheres.
 */
export function CarouselOrbit({
  carouselAngleRef,
  transitionProgressRef,
  radiusX,
  radiusZ,
  reducedMotion,
  isMobile,
}: CarouselOrbitProps) {
  const hubRef = useRef<THREE.Mesh>(null);
  const trackGroupRef = useRef<THREE.Group>(null);
  const marker1Ref = useRef<THREE.Mesh>(null);
  const marker2Ref = useRef<THREE.Mesh>(null);
  const marker3Ref = useRef<THREE.Mesh>(null);
  const sphereRefs = useRef<(THREE.Mesh | null)[]>([]);

  const {
    lowerCurve,
    upperCurve,
    lowerGeo,
    upperGeo,
    hubGeo,
    greyLineMat,
    cobaltLineMat,
    chromeMat,
    markerGeo,
    markerMat,
    sphereGeo,
  } = useMemo(() => {
    const lCurve = buildEllipse3D(radiusX * 1.26, radiusZ * 1.18, -1.24, 180);
    const uCurve = buildEllipse3D(radiusX * 1.12, radiusZ * 1.06, 1.34, 160);

    const lGeo = new THREE.TubeGeometry(lCurve, 180, 0.006, 8, true);
    const uGeo = new THREE.TubeGeometry(uCurve, 160, 0.0046, 8, true);

    // Central chrome-and-cobalt orbital hub ring (evolved from Capabilities central ring)
    const hGeo = new THREE.TorusGeometry(0.95, 0.055, 32, 120);

    const gMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color("#636873"),
      transparent: true,
      opacity: 0.48,
    });
    const bMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color("#1a46f5"),
      transparent: true,
      opacity: 0.36,
    });

    const cMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color("#f3f6fc"),
      metalness: 1.0,
      roughness: 0.1,
      clearcoat: 0.95,
      clearcoatRoughness: 0.12,
      envMapIntensity: 1.75,
    });

    const mGeo = new THREE.SphereGeometry(0.056, 20, 20);
    const mMat = new THREE.MeshBasicMaterial({ color: new THREE.Color("#1a46f5") });
    const sGeo = new THREE.SphereGeometry(1, 36, 36);

    return {
      lowerCurve: lCurve,
      upperCurve: uCurve,
      lowerGeo: lGeo,
      upperGeo: uGeo,
      hubGeo: hGeo,
      greyLineMat: gMat,
      cobaltLineMat: bMat,
      chromeMat: cMat,
      markerGeo: mGeo,
      markerMat: mMat,
      sphereGeo: sGeo,
    };
  }, [radiusX, radiusZ]);

  useEffect(() => {
    return () => {
      lowerGeo.dispose();
      upperGeo.dispose();
      hubGeo.dispose();
      greyLineMat.dispose();
      cobaltLineMat.dispose();
      chromeMat.dispose();
      markerGeo.dispose();
      markerMat.dispose();
      sphereGeo.dispose();
    };
  }, [
    lowerGeo,
    upperGeo,
    hubGeo,
    greyLineMat,
    cobaltLineMat,
    chromeMat,
    markerGeo,
    markerMat,
    sphereGeo,
  ]);

  const tmp = useMemo(() => new THREE.Vector3(), []);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const progress = reducedMotion ? 1 : transitionProgressRef.current;

    // Stage C (35% -> 70%): Central ring expands into the carousel track
    const trackExpand = Math.max(0, Math.min(1, (progress - 0.25) / 0.45));
    const eased = 1 - Math.pow(1 - trackExpand, 3);

    if (trackGroupRef.current) {
      const targetScale = 0.55 + 0.45 * eased;
      trackGroupRef.current.scale.setScalar(
        dampLerp(trackGroupRef.current.scale.x, targetScale, 4.8, dt)
      );
    }

    greyLineMat.opacity = 0.48 * eased;
    cobaltLineMat.opacity = 0.36 * eased;

    if (hubRef.current) {
      hubRef.current.rotation.z = carouselAngleRef.current * 0.5 + (reducedMotion ? 0 : t * 0.12);
      hubRef.current.scale.setScalar(0.75 + 0.45 * eased);
    }

    const drift = reducedMotion ? 0 : t * 0.028;
    if (marker1Ref.current) {
      lowerCurve.getPointAt((0.18 + drift) % 1, tmp);
      marker1Ref.current.position.copy(tmp);
    }
    if (marker2Ref.current) {
      lowerCurve.getPointAt((0.68 + drift) % 1, tmp);
      marker2Ref.current.position.copy(tmp);
    }
    if (marker3Ref.current) {
      upperCurve.getPointAt((0.42 + drift * 0.85) % 1, tmp);
      marker3Ref.current.position.copy(tmp);
    }

    if (!isMobile) {
      ORBIT_SPHERES.forEach((s, idx) => {
        const mesh = sphereRefs.current[idx];
        if (!mesh) return;
        const a = s.angle + carouselAngleRef.current * 0.35;
        const fy = reducedMotion ? 0 : Math.sin(t * 0.8 + s.phase) * 0.06;
        mesh.position.x = Math.sin(a) * radiusX * s.rxMult;
        mesh.position.z = Math.cos(a) * radiusZ * s.rzMult;
        mesh.position.y = s.y + fy;
        mesh.scale.setScalar(s.r * eased);
      });
    }
  });

  return (
    <group ref={trackGroupRef}>
      {/* Central understated chrome carousel hub ring */}
      <mesh
        ref={hubRef}
        geometry={hubGeo}
        material={chromeMat}
        position={[0, -1.16, 0]}
        rotation={[Math.PI / 2, 0, 0]}
      />

      {/* Primary lower elliptical orbital track */}
      <mesh geometry={lowerGeo} material={greyLineMat} />
      <mesh ref={marker1Ref} geometry={markerGeo} material={markerMat} />
      <mesh ref={marker2Ref} geometry={markerGeo} material={markerMat} />

      {/* Secondary upper orbital arc */}
      {!isMobile && (
        <>
          <mesh geometry={upperGeo} material={cobaltLineMat} />
          <mesh ref={marker3Ref} geometry={markerGeo} material={markerMat} />
        </>
      )}

      {/* Reflective floating chrome spheres along the orbital constellation */}
      {!isMobile &&
        ORBIT_SPHERES.map((s, idx) => (
          <mesh
            key={idx}
            ref={(el) => {
              sphereRefs.current[idx] = el;
            }}
            geometry={sphereGeo}
            material={chromeMat}
            scale={s.r}
          />
        ))}
    </group>
  );
}
