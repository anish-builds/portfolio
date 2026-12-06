"use client";

import { useEffect, useMemo, useRef, type RefObject } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";

interface ParticleNetworkProps {
  pointerRef: RefObject<{ x: number; y: number; active: boolean }>;
  ecosystemOffset: [number, number, number];
  hoveredTileRef: RefObject<{ id: string | null; x: number; y: number; z: number }>;
  centralProximityRef: RefObject<number>;
  clickBurstRef: RefObject<{ x: number; y: number; z: number; nonce: number }>;
  transitionProgressRef: RefObject<number>;
  reducedMotion: boolean;
  isMobile: boolean;
}

const VERTEX_SHADER = /* glsl */ `
  attribute float aSize;
  attribute float aAlpha;
  attribute vec3 aColor;
  varying float vAlpha;
  varying vec3 vColor;

  void main() {
    vAlpha = aAlpha;
    vColor = aColor;
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    gl_PointSize = aSize * (260.0 / max(1.0, -mvPos.z));
    gl_Position = projectionMatrix * mvPos;
  }
`;

const FRAGMENT_SHADER = /* glsl */ `
  varying float vAlpha;
  varying vec3 vColor;

  void main() {
    vec2 uv = gl_PointCoord - vec2(0.5);
    float d = length(uv);
    if (d > 0.5) discard;
    float soft = smoothstep(0.5, 0.1, d);
    gl_FragColor = vec4(vColor, vAlpha * soft);
  }
`;

/**
 * Interactive particle network + About->Capabilities curved particle streams +
 * subtle cursor trail, central </> swirl response, and localized tile click bursts.
 */
export function ParticleNetwork({
  pointerRef,
  ecosystemOffset,
  hoveredTileRef,
  centralProximityRef,
  clickBurstRef,
  transitionProgressRef,
  reducedMotion,
  isMobile,
}: ParticleNetworkProps) {
  const ambientCount = isMobile ? 42 : 104;
  const burstPoolCount = isMobile ? 28 : 72;
  const totalCount = ambientCount + burstPoolCount;
  const maxLines = isMobile ? 22 : 52;

  const lineRef = useRef<THREE.LineSegments>(null);
  const burstCursorRef = useRef(0);
  const lastBurstNonceRef = useRef(0);
  const lastTrailPosRef = useRef({ x: 0, y: 0, init: false });
  const { viewport } = useThree();

  const { pointGeo, pointMat, lineGeo, lineMat, data } = useMemo(() => {
    const positions = new Float32Array(totalCount * 3);
    const homes = new Float32Array(totalCount * 3);
    const streamOrigins = new Float32Array(totalCount * 3);
    const velocities = new Float32Array(totalCount * 3);
    const sizes = new Float32Array(totalCount);
    const alphas = new Float32Array(totalCount);
    const baseAlphas = new Float32Array(totalCount);
    const colors = new Float32Array(totalCount * 3);
    const life = new Float32Array(totalCount);

    const cobalt = new THREE.Color("#1a46f5");
    const brightBlue = new THREE.Color("#3b6bff");
    const silver = new THREE.Color("#b4bccb");
    const white = new THREE.Color("#ffffff");

    let seed = 91827;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    for (let i = 0; i < ambientCount; i++) {
      const i3 = i * 3;
      const angle = rand() * Math.PI * 2;
      const r = 0.85 + Math.pow(rand(), 0.72) * 2.75;
      const hx = Math.cos(angle) * r * 1.15;
      const hy = Math.sin(angle) * r * 0.82;
      const hz = (rand() - 0.5) * 1.4 - 0.15;

      homes[i3] = hx;
      homes[i3 + 1] = hy;
      homes[i3 + 2] = hz;
      positions[i3] = hx;
      positions[i3 + 1] = hy;
      positions[i3 + 2] = hz;

      // Incoming stream origin from About portrait & 3 principle lines
      streamOrigins[i3] = -3.8 + (rand() - 0.5) * 2.2;
      streamOrigins[i3 + 1] = 2.6 + (rand() - 0.5) * 1.6;
      streamOrigins[i3 + 2] = (rand() - 0.5) * 0.8;

      const cRoll = rand();
      const c = cRoll < 0.52 ? cobalt : cRoll < 0.74 ? brightBlue : cRoll < 0.9 ? silver : white;
      colors[i3] = c.r;
      colors[i3 + 1] = c.g;
      colors[i3 + 2] = c.b;

      sizes[i] = 0.08 + rand() * 0.13;
      baseAlphas[i] = 0.35 + rand() * 0.45;
      alphas[i] = baseAlphas[i];
      life[i] = -1;
    }

    // Dynamic burst & pointer trail pool
    for (let i = ambientCount; i < totalCount; i++) {
      const i3 = i * 3;
      positions[i3] = 0;
      positions[i3 + 1] = 0;
      positions[i3 + 2] = -20;
      const c = i % 3 === 0 ? white : i % 2 === 0 ? brightBlue : cobalt;
      colors[i3] = c.r;
      colors[i3 + 1] = c.g;
      colors[i3 + 2] = c.b;
      sizes[i] = 0.12;
      alphas[i] = 0;
      life[i] = 0;
    }

    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    pGeo.setAttribute("aSize", new THREE.BufferAttribute(sizes, 1));
    pGeo.setAttribute("aAlpha", new THREE.BufferAttribute(alphas, 1));
    pGeo.setAttribute("aColor", new THREE.BufferAttribute(colors, 3));

    const pMat = new THREE.ShaderMaterial({
      vertexShader: VERTEX_SHADER,
      fragmentShader: FRAGMENT_SHADER,
      transparent: true,
      depthWrite: false,
    });

    const linePositions = new Float32Array(maxLines * 2 * 3);
    const lGeo = new THREE.BufferGeometry();
    lGeo.setAttribute("position", new THREE.BufferAttribute(linePositions, 3));
    lGeo.setDrawRange(0, 0);

    const lMat = new THREE.LineBasicMaterial({
      color: new THREE.Color("#1a46f5"),
      transparent: true,
      opacity: 0.15,
      depthWrite: false,
    });

    return {
      pointGeo: pGeo,
      pointMat: pMat,
      lineGeo: lGeo,
      lineMat: lMat,
      data: {
        positions,
        homes,
        streamOrigins,
        velocities,
        sizes,
        alphas,
        baseAlphas,
        life,
        linePositions,
      },
    };
  }, [ambientCount, totalCount, maxLines]);

  useEffect(() => {
    return () => {
      pointGeo.dispose();
      pointMat.dispose();
      lineGeo.dispose();
      lineMat.dispose();
    };
  }, [pointGeo, pointMat, lineGeo, lineMat]);

  const spawnDynamic = (
    x: number,
    y: number,
    z: number,
    vx: number,
    vy: number,
    vz: number,
    size: number
  ) => {
    const idx = ambientCount + (burstCursorRef.current % burstPoolCount);
    burstCursorRef.current += 1;
    const i3 = idx * 3;
    data.positions[i3] = x;
    data.positions[i3 + 1] = y;
    data.positions[i3 + 2] = z;
    data.velocities[i3] = vx;
    data.velocities[i3 + 1] = vy;
    data.velocities[i3 + 2] = vz;
    data.sizes[idx] = size;
    data.alphas[idx] = 0.9;
    data.life[idx] = 1.0;
  };

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const progress = reducedMotion ? 1 : transitionProgressRef.current;
    const hoveredTile = hoveredTileRef.current;
    const centralProx = centralProximityRef.current;
    const ptr = pointerRef.current;

    const worldCursorX = ptr.x * (viewport.width * 0.5) - ecosystemOffset[0];
    const worldCursorY = ptr.y * (viewport.height * 0.5) - ecosystemOffset[1];

    const { positions, homes, streamOrigins, velocities, alphas, baseAlphas, life, linePositions } =
      data;

    const streamEase = Math.max(0, Math.min(1, progress / 0.78));
    const eased = 1 - Math.pow(1 - streamEase, 3);

    // 1. Ambient orbital particles + central </> swirl + hover attraction
    for (let i = 0; i < ambientCount; i++) {
      const i3 = i * 3;
      const arcLift = Math.sin(eased * Math.PI) * 0.5;
      const targetX =
        THREE.MathUtils.lerp(streamOrigins[i3], homes[i3], eased) +
        (reducedMotion ? 0 : Math.sin(t * 0.5 + i * 0.6) * 0.08);
      const targetY =
        THREE.MathUtils.lerp(streamOrigins[i3 + 1], homes[i3 + 1], eased) +
        arcLift +
        (reducedMotion ? 0 : Math.cos(t * 0.45 + i * 0.9) * 0.08);
      const targetZ = THREE.MathUtils.lerp(streamOrigins[i3 + 2], homes[i3 + 2], eased);

      let px = positions[i3];
      let py = positions[i3 + 1];
      let pz = positions[i3 + 2];
      let vx = velocities[i3];
      let vy = velocities[i3 + 1];

      if (!reducedMotion && hoveredTile.id) {
        const dx = hoveredTile.x - px;
        const dy = hoveredTile.y - py;
        const distSq = dx * dx + dy * dy;
        if (distSq < 2.25 && distSq > 0.05) {
          const dist = Math.sqrt(distSq);
          const pull = (1 - dist / 1.5) * 2.0;
          vx += (dx / dist) * pull * dt;
          vy += (dy / dist) * pull * dt;
        }
      } else if (!reducedMotion && centralProx > 0.15) {
        // Gentle orbital swirl around central </> when cursor approaches it
        const dCenter = Math.hypot(px, py);
        if (dCenter < 1.85 && dCenter > 0.2) {
          const tx = -py / dCenter;
          const ty = px / dCenter;
          vx += tx * centralProx * 1.45 * dt;
          vy += ty * centralProx * 1.45 * dt;
        }
      } else if (!reducedMotion && ptr.active) {
        const dx = px - worldCursorX;
        const dy = py - worldCursorY;
        const distSq = dx * dx + dy * dy;
        if (distSq < 1.25 && distSq > 0.001) {
          const dist = Math.sqrt(distSq);
          vx += (dx / dist) * (1 - dist / 1.12) * 1.9 * dt;
          vy += (dy / dist) * (1 - dist / 1.12) * 1.9 * dt;
        }
      }

      vx += (targetX - px) * 3.1 * dt;
      vy += (targetY - py) * 3.1 * dt;
      const drag = Math.pow(0.18, dt);
      vx *= drag;
      vy *= drag;

      px += vx;
      py += vy;
      pz += (targetZ - pz) * Math.min(1, dt * 4.5);

      positions[i3] = px;
      positions[i3 + 1] = py;
      positions[i3 + 2] = pz;
      velocities[i3] = vx;
      velocities[i3 + 1] = vy;

      alphas[i] =
        baseAlphas[i] *
        (0.25 + 0.75 * eased) *
        (reducedMotion ? 1 : 0.78 + 0.22 * Math.sin(t * 1.3 + i));
    }

    // 2. Subtle cobalt pointer trail inside the 3D technology ecosystem
    if (!reducedMotion && !isMobile && ptr.active && eased > 0.7) {
      if (!lastTrailPosRef.current.init) {
        lastTrailPosRef.current = { x: worldCursorX, y: worldCursorY, init: true };
      } else {
        const mdx = worldCursorX - lastTrailPosRef.current.x;
        const mdy = worldCursorY - lastTrailPosRef.current.y;
        if (Math.hypot(mdx, mdy) > 0.14) {
          spawnDynamic(
            worldCursorX + (Math.random() - 0.5) * 0.08,
            worldCursorY + (Math.random() - 0.5) * 0.08,
            0.3,
            mdx * 0.6 + (Math.random() - 0.5) * 0.35,
            mdy * 0.6 + (Math.random() - 0.5) * 0.35,
            (Math.random() - 0.5) * 0.15,
            0.09 + Math.random() * 0.08
          );
          lastTrailPosRef.current.x = worldCursorX;
          lastTrailPosRef.current.y = worldCursorY;
        }
      }
    }

    // 3. Localized cobalt burst when any technology tile is clicked
    if (!reducedMotion && clickBurstRef.current.nonce !== lastBurstNonceRef.current) {
      lastBurstNonceRef.current = clickBurstRef.current.nonce;
      const { x, y, z } = clickBurstRef.current;
      const burstCount = isMobile ? 12 : 22;
      for (let k = 0; k < burstCount; k++) {
        const angle = (k / burstCount) * Math.PI * 2 + (Math.random() - 0.5) * 0.2;
        const spd = 0.85 + Math.random() * 1.1;
        spawnDynamic(
          x,
          y,
          z,
          Math.cos(angle) * spd,
          Math.sin(angle) * spd,
          (Math.random() - 0.5) * 0.4,
          0.12 + Math.random() * 0.1
        );
      }
    }

    // 4. Integrate dynamic trail & burst particles
    for (let i = ambientCount; i < totalCount; i++) {
      if (life[i] <= 0) continue;
      const i3 = i * 3;
      life[i] -= dt * 1.15;
      if (life[i] <= 0) {
        life[i] = 0;
        alphas[i] = 0;
        continue;
      }
      const drag = Math.pow(0.22, dt);
      velocities[i3] *= drag;
      velocities[i3 + 1] *= drag;
      velocities[i3 + 2] *= drag;
      positions[i3] += velocities[i3] * dt;
      positions[i3 + 1] += velocities[i3 + 1] * dt;
      positions[i3 + 2] += velocities[i3 + 2] * dt;
      alphas[i] = Math.pow(life[i], 1.35) * 0.85;
    }

    // 5. Fine cobalt connection lines between nearby ambient particles
    let segCount = 0;
    const connectDistSq = 0.82 * 0.82;
    for (let i = 0; i < ambientCount && segCount < maxLines; i++) {
      const ix = positions[i * 3];
      const iy = positions[i * 3 + 1];
      const iz = positions[i * 3 + 2];
      for (let j = i + 1; j < ambientCount && segCount < maxLines; j++) {
        const jx = positions[j * 3];
        const jy = positions[j * 3 + 1];
        const jz = positions[j * 3 + 2];
        const dSq = (ix - jx) ** 2 + (iy - jy) ** 2 + (iz - jz) ** 2;
        if (dSq < connectDistSq) {
          const base = segCount * 6;
          linePositions[base] = ix;
          linePositions[base + 1] = iy;
          linePositions[base + 2] = iz;
          linePositions[base + 3] = jx;
          linePositions[base + 4] = jy;
          linePositions[base + 5] = jz;
          segCount++;
        }
      }
    }

    lineGeo.setDrawRange(0, segCount * 2);
    lineGeo.attributes.position.needsUpdate = true;
    pointGeo.attributes.position.needsUpdate = true;
    pointGeo.attributes.aAlpha.needsUpdate = true;
    pointGeo.attributes.aSize.needsUpdate = true;
    if (lineRef.current) {
      lineMat.opacity = 0.15 * eased;
    }
  });

  return (
    <group>
      <points geometry={pointGeo} material={pointMat} />
      <lineSegments ref={lineRef} geometry={lineGeo} material={lineMat} />
    </group>
  );
}
