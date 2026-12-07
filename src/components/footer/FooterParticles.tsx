"use client";

import { useEffect, useMemo, useRef, type RefObject } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

interface FooterParticlesProps {
  pointerRef: RefObject<{ x: number; y: number; active: boolean }>;
  transitionProgressRef: RefObject<number>;
  reducedMotion: boolean;
  isMobile: boolean;
}

function seeded(seed: number): number {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
}

/**
 * Sparse white, ice-blue, and silver ambient particles + sweeping thin orbital
 * curves + small reflective chrome accent spheres orbiting behind the sculpture.
 */
export function FooterParticles({
  pointerRef,
  transitionProgressRef,
  reducedMotion,
  isMobile,
}: FooterParticlesProps) {
  const pointsRef = useRef<THREE.Points>(null);
  const curvesGroupRef = useRef<THREE.Group>(null);
  const satelliteRefs = useRef<Array<THREE.Mesh | null>>([]);

  const count = isMobile ? 38 : 74;

  const { geometry, basePositions, phases } = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    const positions = new Float32Array(count * 3);
    const base = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const ph = new Float32Array(count);

    const cWhite = new THREE.Color("#ffffff");
    const cIce = new THREE.Color("#b8d0ff");
    const cSilver = new THREE.Color("#dce7ff");

    for (let i = 0; i < count; i++) {
      const rx = (seeded(i * 3.1 + 1) - 0.5) * (isMobile ? 9.5 : 15.5);
      const ry = (seeded(i * 5.7 + 2) - 0.5) * (isMobile ? 5.2 : 6.4);
      const rz = -1.8 + seeded(i * 7.3 + 3) * 2.8;

      positions[i * 3] = rx;
      positions[i * 3 + 1] = ry;
      positions[i * 3 + 2] = rz;

      base[i * 3] = rx;
      base[i * 3 + 1] = ry;
      base[i * 3 + 2] = rz;

      ph[i] = seeded(i * 11.9 + 5) * Math.PI * 2;

      const pick = seeded(i * 13.7 + 7);
      const col = pick < 0.52 ? cWhite : pick < 0.84 ? cIce : cSilver;
      colors[i * 3] = col.r;
      colors[i * 3 + 1] = col.g;
      colors[i * 3 + 2] = col.b;
    }

    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    return { geometry: geo, basePositions: base, phases: ph };
  }, [count, isMobile]);

  const pointTexture = useMemo(() => {
    if (typeof document === "undefined") return null;
    const size = 64;
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;
    const grad = ctx.createRadialGradient(
      size / 2,
      size / 2,
      1,
      size / 2,
      size / 2,
      size / 2
    );
    grad.addColorStop(0, "rgba(255,255,255,1)");
    grad.addColorStop(0.4, "rgba(220,235,255,0.75)");
    grad.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
    const tex = new THREE.CanvasTexture(canvas);
    tex.needsUpdate = true;
    return tex;
  }, []);

  const pointMaterial = useMemo(
    () =>
      new THREE.PointsMaterial({
        size: isMobile ? 0.085 : 0.095,
        map: pointTexture ?? undefined,
        vertexColors: true,
        transparent: true,
        opacity: 0.72,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        sizeAttenuation: true,
      }),
    [isMobile, pointTexture]
  );

  // Sweeping thin orbital curves matching the reference visual
  const { primaryCurve, secondaryCurve, primaryTube, secondaryTube, curveMat } =
    useMemo(() => {
      const c1 = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-7.6, -2.1, -1.1),
        new THREE.Vector3(-3.3, -1.25, -0.35),
        new THREE.Vector3(0.45, -0.25, -0.1),
        new THREE.Vector3(4.2, 0.45, -0.3),
        new THREE.Vector3(8.0, 1.35, -0.9),
      ]);

      const c2 = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-4.4, -1.65, -0.8),
        new THREE.Vector3(-2.6, 0.35, -0.45),
        new THREE.Vector3(1.1, 1.15, -0.65),
        new THREE.Vector3(5.8, 1.9, -1.05),
      ]);

      const t1 = new THREE.TubeGeometry(c1, 96, 0.009, 6, false);
      const t2 = new THREE.TubeGeometry(c2, 84, 0.0075, 6, false);

      const mat = new THREE.MeshBasicMaterial({
        color: "#c8dcff",
        transparent: true,
        opacity: 0.42,
        depthWrite: false,
      });

      return {
        primaryCurve: c1,
        secondaryCurve: c2,
        primaryTube: t1,
        secondaryTube: t2,
        curveMat: mat,
      };
    }, []);

  const { satelliteGeo, satelliteMat } = useMemo(() => {
    const geo = new THREE.SphereGeometry(1, 32, 32);
    const mat = new THREE.MeshPhysicalMaterial({
      color: "#e8f0ff",
      metalness: 0.98,
      roughness: 0.06,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05,
      reflectivity: 1.0,
      envMapIntensity: 1.65,
    });
    return { satelliteGeo: geo, satelliteMat: mat };
  }, []);

  const satellites = useMemo(
    () => [
      { curve: "secondary" as const, baseT: 0.28, speed: 0.008, radius: 0.135, offset: [0, 0, 0.2] as const },
      { curve: "primary" as const, baseT: 0.25, speed: 0.006, radius: 0.11, offset: [0, 0.08, 0.15] as const },
      { curve: "primary" as const, baseT: 0.78, speed: 0.007, radius: 0.165, offset: [0, -0.22, 0.35] as const },
      { curve: "secondary" as const, baseT: 0.86, speed: 0.005, radius: 0.095, offset: [0, 0.05, 0.1] as const },
    ],
    []
  );

  useEffect(() => {
    return () => {
      geometry.dispose();
      pointMaterial.dispose();
      pointTexture?.dispose();
      primaryTube.dispose();
      secondaryTube.dispose();
      curveMat.dispose();
      satelliteGeo.dispose();
      satelliteMat.dispose();
    };
  }, [
    geometry,
    pointMaterial,
    pointTexture,
    primaryTube,
    secondaryTube,
    curveMat,
    satelliteGeo,
    satelliteMat,
  ]);

  const tmpVec = useMemo(() => new THREE.Vector3(), []);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    const ptr = pointerRef.current;
    const progress = reducedMotion ? 1 : transitionProgressRef.current;

    const px = ptr.active && !reducedMotion && !isMobile ? ptr.x : 0;
    const py = ptr.active && !reducedMotion && !isMobile ? ptr.y : 0;

    // Update ambient particle drift + subtle pointer parallax
    if (pointsRef.current) {
      const posAttr = geometry.getAttribute("position") as THREE.BufferAttribute;
      const arr = posAttr.array as Float32Array;
      const driftScale = reducedMotion ? 0 : 1;

      for (let i = 0; i < count; i++) {
        const idx = i * 3;
        const ph = phases[i];
        arr[idx] =
          basePositions[idx] +
          Math.sin(t * 0.32 + ph) * 0.16 * driftScale +
          px * 0.28;
        arr[idx + 1] =
          basePositions[idx + 1] +
          Math.cos(t * 0.28 + ph * 1.1) * 0.14 * driftScale +
          py * 0.22;
        arr[idx + 2] = basePositions[idx + 2];
      }
      posAttr.needsUpdate = true;
      pointMaterial.opacity = 0.22 + progress * 0.52;
    }

    // Gentle orbital curve breath + parallax
    if (curvesGroupRef.current) {
      curvesGroupRef.current.rotation.z = Math.sin(t * 0.18) * 0.014 * (reducedMotion ? 0 : 1);
      curvesGroupRef.current.position.x = THREE.MathUtils.lerp(
        curvesGroupRef.current.position.x,
        px * 0.18,
        0.04
      );
      curvesGroupRef.current.position.y = THREE.MathUtils.lerp(
        curvesGroupRef.current.position.y,
        py * 0.12,
        0.04
      );
      curveMat.opacity = 0.15 + progress * 0.32;
    }

    // Position orbiting accent chrome spheres along the curves
    satellites.forEach((sat, idx) => {
      const mesh = satelliteRefs.current[idx];
      if (!mesh) return;
      const curve = sat.curve === "primary" ? primaryCurve : secondaryCurve;
      const u = reducedMotion
        ? sat.baseT
        : (sat.baseT + Math.sin(t * sat.speed * 10 + idx * 1.4) * 0.035 + 1) % 1;
      curve.getPointAt(u, tmpVec);
      mesh.position.set(
        tmpVec.x + sat.offset[0],
        tmpVec.y + sat.offset[1] + (reducedMotion ? 0 : Math.sin(t * 0.9 + idx) * 0.05),
        tmpVec.z + sat.offset[2]
      );
    });
  });

  return (
    <group>
      <points ref={pointsRef} geometry={geometry} material={pointMaterial} />

      <group ref={curvesGroupRef}>
        <mesh geometry={primaryTube} material={curveMat} />
        <mesh geometry={secondaryTube} material={curveMat} />

        {satellites.map((sat, idx) => (
          <mesh
            key={idx}
            ref={(el) => {
              satelliteRefs.current[idx] = el;
            }}
            geometry={satelliteGeo}
            material={satelliteMat}
            scale={isMobile ? sat.radius * 0.78 : sat.radius}
          />
        ))}
      </group>
    </group>
  );
}
