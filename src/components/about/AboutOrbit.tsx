"use client";

import { useEffect, useMemo, useRef, useState, type RefObject } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { StudioEnvironment } from "@/components/three/StudioEnvironment";
import { dampLerp } from "@/lib/HeroParallax";

export interface AboutPointerState {
  x: number;
  y: number;
  active: boolean;
  /** Subtle impulse (0..1) decayed smoothly when the user interacts with the portrait or speech bubble */
  pulse?: number;
}

interface AboutOrbitSceneProps {
  pointerRef: RefObject<AboutPointerState>;
  isMobile: boolean;
  reducedMotion: boolean;
}

function buildEllipseTube(rx: number, ry: number, tubeRadius: number, segments = 160) {
  const pts: THREE.Vector3[] = [];
  for (let i = 0; i <= segments; i++) {
    const a = (i / segments) * Math.PI * 2;
    pts.push(new THREE.Vector3(Math.cos(a) * rx, Math.sin(a) * ry, 0));
  }
  const curve = new THREE.CatmullRomCurve3(pts, true);
  return new THREE.TubeGeometry(curve, segments, tubeRadius, 8, true);
}

const CHROME_SPHERES = [
  // Top-center sphere above orbit
  { pos: [-0.04, 2.72, 0.15] as [number, number, number], r: 0.135, phase: 0.5, parallax: 0.14 },
  // Left-of-face chrome sphere
  { pos: [0.14, 0.92, 0.2] as [number, number, number], r: 0.145, phase: 2.1, parallax: 0.16 },
  // Lower-left chrome sphere on sweeping orbit
  { pos: [-1.25, -1.02, 0.25] as [number, number, number], r: 0.175, phase: 3.9, parallax: 0.18 },
];

function About3DElements({
  pointerRef,
  isMobile,
  reducedMotion,
}: AboutOrbitSceneProps) {
  const orbitGroupRef = useRef<THREE.Group>(null);
  const markerRef = useRef<THREE.Mesh>(null);
  const sphereRefs = useRef<(THREE.Mesh | null)[]>([]);
  const { viewport } = useThree();

  const particleCount = isMobile ? 28 : 72;

  const {
    primaryGeo,
    secondaryGeo,
    lineMat,
    markerGeo,
    markerMat,
    sphereGeo,
    chromeMat,
    particleGeo,
    particleMat,
    particleState,
  } = useMemo(() => {
    const primary = buildEllipseTube(2.22, 2.18, 0.0046, 180);

    const sweepPts = [
      new THREE.Vector3(-2.55, -1.85, -0.35),
      new THREE.Vector3(-0.95, -1.42, -0.45),
      new THREE.Vector3(1.15, -0.82, -0.45),
      new THREE.Vector3(3.45, -0.15, -0.35),
      new THREE.Vector3(5.65, 0.45, -0.2),
    ];
    const sweepCurve = new THREE.CatmullRomCurve3(sweepPts);
    const secondary = new THREE.TubeGeometry(sweepCurve, 120, 0.004, 8, false);

    const lMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color("#636770"),
      transparent: true,
      opacity: 0.48,
    });

    const mGeo = new THREE.SphereGeometry(0.055, 24, 24);
    const mMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color("#1a46f5"),
    });

    const sGeo = new THREE.SphereGeometry(1, 44, 44);
    const cMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color("#f4f6fb"),
      metalness: 1.0,
      roughness: 0.11,
      clearcoat: 0.92,
      clearcoatRoughness: 0.14,
      envMapIntensity: 1.6,
    });

    // Sparse cobalt-blue ambient particles around the portrait & orbit
    const positions = new Float32Array(particleCount * 3);
    const homes = new Float32Array(particleCount * 3);
    const velocities = new Float32Array(particleCount * 3);
    let seed = 61903;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    for (let i = 0; i < particleCount; i++) {
      const i3 = i * 3;
      const angle = rand() * Math.PI * 2;
      const rad = 0.8 + Math.pow(rand(), 0.75) * 2.6;
      const x = (isMobile ? 0 : 1.35) + Math.cos(angle) * rad * 1.15;
      const y = (isMobile ? -0.4 : 0.0) + Math.sin(angle) * rad * 0.95;
      const z = (rand() - 0.5) * 0.9 - 0.1;
      positions[i3] = x;
      positions[i3 + 1] = y;
      positions[i3 + 2] = z;
      homes[i3] = x;
      homes[i3 + 1] = y;
      homes[i3 + 2] = z;
    }

    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    const pMat = new THREE.PointsMaterial({
      color: new THREE.Color("#1a46f5"),
      size: isMobile ? 0.045 : 0.052,
      transparent: true,
      opacity: 0.65,
      sizeAttenuation: true,
      depthWrite: false,
    });

    return {
      primaryGeo: primary,
      secondaryGeo: secondary,
      lineMat: lMat,
      markerGeo: mGeo,
      markerMat: mMat,
      sphereGeo: sGeo,
      chromeMat: cMat,
      particleGeo: pGeo,
      particleMat: pMat,
      particleState: { positions, homes, velocities },
    };
  }, [isMobile, particleCount]);

  useEffect(() => {
    return () => {
      primaryGeo.dispose();
      secondaryGeo.dispose();
      lineMat.dispose();
      markerGeo.dispose();
      markerMat.dispose();
      sphereGeo.dispose();
      chromeMat.dispose();
      particleGeo.dispose();
      particleMat.dispose();
    };
  }, [
    primaryGeo,
    secondaryGeo,
    lineMat,
    markerGeo,
    markerMat,
    sphereGeo,
    chromeMat,
    particleGeo,
    particleMat,
  ]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const ptr = pointerRef.current;

    if (orbitGroupRef.current) {
      orbitGroupRef.current.rotation.x = dampLerp(
        orbitGroupRef.current.rotation.x,
        0.04 + ptr.y * 0.04,
        2.6,
        dt
      );
      orbitGroupRef.current.rotation.y = dampLerp(
        orbitGroupRef.current.rotation.y,
        -0.06 + ptr.x * 0.05,
        2.6,
        dt
      );
    }

    if (markerRef.current && !reducedMotion) {
      const pulse = ptr.pulse ?? 0;
      if (pulse > 0.005) {
        ptr.pulse = Math.max(0, pulse - dt * 2.4);
      }
      const hoverBoost = ptr.active ? 0.14 : 0;
      markerRef.current.scale.setScalar(
        1 + Math.sin(t * 2.2) * 0.12 + hoverBoost + pulse * 0.55
      );
    }

    if (!isMobile) {
      CHROME_SPHERES.forEach((spec, idx) => {
        const mesh = sphereRefs.current[idx];
        if (!mesh) return;
        const floatY = reducedMotion ? 0 : Math.sin(t * 0.85 + spec.phase) * 0.055;
        mesh.position.x = dampLerp(
          mesh.position.x,
          spec.pos[0] + ptr.x * spec.parallax,
          3.4,
          dt
        );
        mesh.position.y = dampLerp(
          mesh.position.y,
          spec.pos[1] + floatY + ptr.y * (spec.parallax * 0.8),
          3.4,
          dt
        );
      });
    }

    // Subtle pointer-reactive cobalt micro-particles
    const { positions, homes, velocities } = particleState;
    const worldX = ptr.x * (viewport.width * 0.5);
    const worldY = ptr.y * (viewport.height * 0.5);
    const repelR = 1.25;
    const repelRSq = repelR * repelR;

    for (let i = 0; i < particleCount; i++) {
      const i3 = i * 3;
      const hx = homes[i3];
      const hy = homes[i3 + 1];
      const driftX = reducedMotion ? 0 : Math.sin(t * 0.45 + i * 0.8) * 0.07;
      const driftY = reducedMotion ? 0 : Math.cos(t * 0.4 + i * 1.1) * 0.07;

      let px = positions[i3];
      let py = positions[i3 + 1];
      let vx = velocities[i3];
      let vy = velocities[i3 + 1];

      if (!reducedMotion && ptr.active) {
        const dx = px - worldX;
        const dy = py - worldY;
        const distSq = dx * dx + dy * dy;
        if (distSq < repelRSq && distSq > 0.0001) {
          const dist = Math.sqrt(distSq);
          const f = (1 - dist / repelR) * 3.0;
          vx += (dx / dist) * f * dt;
          vy += (dy / dist) * f * dt;
        }
      }

      vx += (hx + driftX - px) * 2.2 * dt;
      vy += (hy + driftY - py) * 2.2 * dt;
      const drag = Math.pow(0.2, dt);
      vx *= drag;
      vy *= drag;
      px += vx;
      py += vy;

      positions[i3] = px;
      positions[i3 + 1] = py;
      velocities[i3] = vx;
      velocities[i3 + 1] = vy;
    }

    particleGeo.attributes.position.needsUpdate = true;
  });

  return (
    <>
      <group ref={orbitGroupRef}>
        {isMobile ? (
          <group position={[0, -0.55, -0.6]} scale={0.58} rotation={[0.12, -0.18, 0.04]}>
            <mesh geometry={primaryGeo} material={lineMat} />
            <mesh
              ref={markerRef}
              geometry={markerGeo}
              material={markerMat}
              position={[Math.cos(0.75) * 2.22, Math.sin(0.75) * 2.18, 0]}
            />
          </group>
        ) : (
          <>
            {/* Primary large thin circular orbital ring behind ASCII portrait */}
            <group position={[1.45, 0.35, -0.55]} rotation={[0.1, -0.18, 0.04]}>
              <mesh geometry={primaryGeo} material={lineMat} />
              <mesh
                ref={markerRef}
                geometry={markerGeo}
                material={markerMat}
                position={[Math.cos(0.78) * 2.22, Math.sin(0.78) * 2.18, 0]}
              />
            </group>

            {/* Secondary sweeping orbital curve */}
            <mesh geometry={secondaryGeo} material={lineMat} />
          </>
        )}
      </group>

      {/* Reflective metallic chrome spheres (desktop/tablet) */}
      {!isMobile &&
        CHROME_SPHERES.map((spec, idx) => (
          <mesh
            key={idx}
            ref={(el) => {
              sphereRefs.current[idx] = el;
            }}
            geometry={sphereGeo}
            material={chromeMat}
            position={spec.pos}
            scale={spec.r}
          />
        ))}

      {/* Subtle cobalt-blue floating particles */}
      <points geometry={particleGeo} material={particleMat} />
    </>
  );
}

interface AboutOrbitProps {
  pointerRef: RefObject<AboutPointerState>;
  isVisible: boolean;
  isMobile: boolean;
  reducedMotion: boolean;
}

export function AboutOrbit({
  pointerRef,
  isVisible,
  isMobile,
  reducedMotion,
}: AboutOrbitProps) {
  const [webglReady, setWebglReady] = useState(true);

  useEffect(() => {
    try {
      const c = document.createElement("canvas");
      setWebglReady(
        Boolean(window.WebGLRenderingContext && (c.getContext("webgl2") || c.getContext("webgl")))
      );
    } catch {
      setWebglReady(false);
    }
  }, []);

  return (
    <>
      {/* Main 3D Orbital & Chrome Sphere Canvas behind ASCII portrait */}
      <div
        className="about-orbit-layer pointer-events-none absolute inset-0 z-10 overflow-hidden"
        aria-hidden="true"
      >
        {webglReady ? (
          <Canvas
            dpr={isMobile ? [1, 1.35] : [1, 1.75]}
            frameloop={isVisible ? "always" : "demand"}
            camera={{ position: [0, 0, 10], fov: 35, near: 0.1, far: 45 }}
            gl={{
              antialias: true,
              alpha: true,
              powerPreference: "high-performance",
              toneMapping: THREE.ACESFilmicToneMapping,
              toneMappingExposure: 1.08,
            }}
            style={{ background: "transparent" }}
          >
            <StudioEnvironment />
            <About3DElements
              pointerRef={pointerRef}
              isMobile={isMobile}
              reducedMotion={reducedMotion}
            />
          </Canvas>
        ) : (
          <svg
            viewBox="0 0 1672 941"
            className="h-full w-full"
            preserveAspectRatio="xMidYMid slice"
            fill="none"
          >
            <circle
              cx="1060"
              cy="420"
              r="320"
              stroke="rgba(99,103,112,0.45)"
              strokeWidth="1.2"
            />
            <circle cx="1245" cy="138" r="6" fill="#1a46f5" />
          </svg>
        )}
      </div>

      {/* Crisp 4-point cobalt-blue star glint to the lower-right of the portrait */}
      <svg
        viewBox="0 0 24 24"
        fill="none"
        className="about-orbit-layer pointer-events-none hidden lg:block absolute right-[12.2%] top-[61.5%] z-15 h-5 w-5 text-[#1a46f5]"
        aria-hidden="true"
      >
        <path
          d="M12 1 L14.4 9.6 L23 12 L14.4 14.4 L12 23 L9.6 14.4 L1 12 L9.6 9.6 Z"
          fill="currentColor"
        />
      </svg>

      {/* Cropped blurred cobalt-and-chrome atmospheric accents on far edges (desktop only) */}
      {!isMobile && (
        <div
          className="pointer-events-none absolute inset-0 z-[5] overflow-hidden"
          aria-hidden="true"
        >
          {/* Far-right cropped metallic cobalt sphere */}
          <div
            className="absolute -right-[75px] top-[20%] h-[280px] w-[165px] rounded-full opacity-85"
            style={{
              background:
                "radial-gradient(circle at 38% 35%, #ffffff 0%, #7aa0ff 18%, #1644f5 44%, #101624 72%, #c9d2e6 100%)",
              filter: "blur(9px)",
            }}
          />
          {/* Subtle lower-left cropped metallic cobalt edge */}
          <div
            className="absolute -bottom-[90px] -left-[75px] h-[230px] w-[220px] rounded-full opacity-75"
            style={{
              background:
                "radial-gradient(circle at 60% 35%, #eef3ff 0%, #2454ff 32%, #111626 68%, #9da8c2 100%)",
              filter: "blur(11px)",
            }}
          />
        </div>
      )}
    </>
  );
}
