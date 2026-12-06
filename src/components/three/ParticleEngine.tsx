"use client";

import { useEffect, useMemo, useRef, type RefObject } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { stepCursorSmoothing, type CursorState } from "@/lib/CursorTracker";

interface ParticleEngineProps {
  cursorRef: RefObject<CursorState>;
  reducedMotion: boolean;
  isMobile: boolean;
}

const VERTEX_SHADER = /* glsl */ `
  attribute float aSize;
  attribute float aAlpha;
  attribute vec3 aColor;
  attribute float aGlow;
  varying float vAlpha;
  varying vec3 vColor;
  varying float vGlow;

  void main() {
    vAlpha = aAlpha;
    vColor = aColor;
    vGlow = aGlow;
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    gl_PointSize = aSize * (290.0 / max(1.0, -mvPosition.z));
    gl_Position = projectionMatrix * mvPosition;
  }
`;

const FRAGMENT_SHADER = /* glsl */ `
  varying float vAlpha;
  varying vec3 vColor;
  varying float vGlow;

  void main() {
    vec2 uv = gl_PointCoord - vec2(0.5);
    float d = length(uv);
    if (d > 0.5) discard;

    // Crisp bright core + soft controlled halo
    float core = smoothstep(0.32, 0.05, d);
    float halo = smoothstep(0.5, 0.14, d) * (0.45 + vGlow * 0.45);
    float alpha = clamp(core * 0.85 + halo * 0.55, 0.0, 1.0) * vAlpha;

    // Subtle specular highlight in center for metallic/electric feel
    vec3 finalColor = mix(vColor, vec3(1.0), core * vGlow * 0.35);
    gl_FragColor = vec4(finalColor, alpha);
  }
`;

const COLOR_COBALT = new THREE.Color("#1a47f5");
const COLOR_ELECTRIC = new THREE.Color("#3b6cff");
const COLOR_WHITE = new THREE.Color("#ffffff");
const COLOR_LIGHT_GREY = new THREE.Color("#9fa4ae");
const COLOR_METALLIC = new THREE.Color("#d8e2ff");

export function ParticleEngine({
  cursorRef,
  reducedMotion,
  isMobile,
}: ParticleEngineProps) {
  const { viewport } = useThree();

  // Desktop: ~1150 total pooled particles; Mobile: ~380
  const ambientCount = isMobile ? 70 : 170;
  const poolCount = isMobile ? 310 : 980;
  const totalCount = ambientCount + poolCount;

  const poolCursorRef = useRef(0);
  const lastEmitPosRef = useRef({ x: 0, y: 0, initialized: false });
  const lastEnterNonceRef = useRef(0);
  const lastClickNonceRef = useRef(0);
  const lastTouchNonceRef = useRef(0);

  const { geometry, material, buffers } = useMemo(() => {
    const positions = new Float32Array(totalCount * 3);
    const homePositions = new Float32Array(totalCount * 3);
    const velocities = new Float32Array(totalCount * 3);
    const sizes = new Float32Array(totalCount);
    const baseSizes = new Float32Array(totalCount);
    const alphas = new Float32Array(totalCount);
    const baseAlphas = new Float32Array(totalCount);
    const colors = new Float32Array(totalCount * 3);
    const glows = new Float32Array(totalCount);
    const life = new Float32Array(totalCount); // 0..1 remaining
    const maxLife = new Float32Array(totalCount); // seconds (0.9..1.5)
    // Particle behavior mode for pooled particles:
    // 0 = free trail/burst, 1 = attract back to ambient field, 2 = brief silhouette orbit
    const modes = new Uint8Array(totalCount);
    const orbitAngles = new Float32Array(totalCount);
    const orbitRadii = new Float32Array(totalCount);

    // Deterministic pseudo-random generator for curated non-uniform ambient layout
    let seed = 88421;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    for (let i = 0; i < ambientCount; i++) {
      const i3 = i * 3;
      // Non-uniform organic clustering: orbital band + star/torus halo + sparse corners
      const roll = rand();
      let x = 0;
      let y = 0;
      if (roll < 0.58) {
        // Around orbital ring & portrait silhouette perimeter (avoiding center face)
        const angle = rand() * Math.PI * 2;
        const r = 1.65 + (rand() - 0.3) * 1.45;
        x = 0.85 + Math.cos(angle) * r * 1.15;
        y = 0.1 + Math.sin(angle) * r * 0.92;
      } else if (roll < 0.82) {
        // Near star & torus focal zones
        const nearStar = rand() < 0.5;
        const cx = nearStar ? -1.45 : 3.35;
        const cy = nearStar ? 1.55 : 0.55;
        const a = rand() * Math.PI * 2;
        const r = 0.4 + rand() * 1.1;
        x = cx + Math.cos(a) * r;
        y = cy + Math.sin(a) * r;
      } else {
        x = (rand() - 0.5) * 10.4;
        y = (rand() - 0.5) * 5.8;
      }

      const z = (rand() - 0.5) * 1.6 - 0.25;
      positions[i3] = x;
      positions[i3 + 1] = y;
      positions[i3 + 2] = z;
      homePositions[i3] = x;
      homePositions[i3 + 1] = y;
      homePositions[i3 + 2] = z;

      const cRoll = rand();
      let col = COLOR_COBALT;
      let glow = 0.55;
      if (cRoll < 0.46) {
        col = COLOR_COBALT;
        glow = 0.65;
      } else if (cRoll < 0.68) {
        col = COLOR_ELECTRIC;
        glow = 0.7;
      } else if (cRoll < 0.82) {
        col = COLOR_WHITE;
        glow = 0.9;
      } else if (cRoll < 0.93) {
        col = COLOR_LIGHT_GREY;
        glow = 0.2;
      } else {
        col = COLOR_METALLIC;
        glow = 1.0;
      }

      colors[i3] = col.r;
      colors[i3 + 1] = col.g;
      colors[i3 + 2] = col.b;
      glows[i] = glow;

      const sz = 0.08 + Math.pow(rand(), 1.8) * 0.22;
      sizes[i] = sz;
      baseSizes[i] = sz;
      const al = 0.24 + rand() * 0.52;
      alphas[i] = al;
      baseAlphas[i] = al;
      life[i] = -1;
      maxLife[i] = 1;
    }

    // Initialize pooled dynamic particles (inactive offscreen)
    for (let i = ambientCount; i < totalCount; i++) {
      const i3 = i * 3;
      positions[i3] = 0;
      positions[i3 + 1] = 0;
      positions[i3 + 2] = -20;
      sizes[i] = 0;
      baseSizes[i] = 0.16;
      alphas[i] = 0;
      baseAlphas[i] = 0;
      life[i] = 0;
      maxLife[i] = 1.1;
      glows[i] = 0.8;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geo.setAttribute("aSize", new THREE.BufferAttribute(sizes, 1));
    geo.setAttribute("aAlpha", new THREE.BufferAttribute(alphas, 1));
    geo.setAttribute("aColor", new THREE.BufferAttribute(colors, 3));
    geo.setAttribute("aGlow", new THREE.BufferAttribute(glows, 1));

    const mat = new THREE.ShaderMaterial({
      vertexShader: VERTEX_SHADER,
      fragmentShader: FRAGMENT_SHADER,
      transparent: true,
      depthWrite: false,
      blending: THREE.NormalBlending,
    });

    return {
      geometry: geo,
      material: mat,
      buffers: {
        positions,
        homePositions,
        velocities,
        sizes,
        baseSizes,
        alphas,
        baseAlphas,
        colors,
        glows,
        life,
        maxLife,
        modes,
        orbitAngles,
        orbitRadii,
      },
    };
  }, [ambientCount, totalCount]);

  useEffect(() => {
    return () => {
      geometry.dispose();
      material.dispose();
    };
  }, [geometry, material]);

  const spawnPooled = (
    x: number,
    y: number,
    z: number,
    vx: number,
    vy: number,
    size: number,
    durationSec: number,
    color: THREE.Color,
    glow: number,
    mode: 0 | 1 | 2 = 0,
    orbitAngle = 0,
    orbitRadius = 1.6
  ) => {
    const idx = ambientCount + (poolCursorRef.current % poolCount);
    poolCursorRef.current += 1;

    const i3 = idx * 3;
    const {
      positions,
      velocities,
      sizes,
      baseSizes,
      alphas,
      colors,
      glows,
      life,
      maxLife,
      modes,
      orbitAngles,
      orbitRadii,
    } = buffers;

    positions[i3] = x;
    positions[i3 + 1] = y;
    positions[i3 + 2] = z;

    velocities[i3] = vx;
    velocities[i3 + 1] = vy;
    velocities[i3 + 2] = (Math.random() - 0.5) * 0.25;

    sizes[idx] = size;
    baseSizes[idx] = size;
    alphas[idx] = 0.92;
    colors[i3] = color.r;
    colors[i3 + 1] = color.g;
    colors[i3 + 2] = color.b;
    glows[idx] = glow;

    life[idx] = 1.0;
    maxLife[idx] = durationSec;
    modes[idx] = mode;
    orbitAngles[idx] = orbitAngle;
    orbitRadii[idx] = orbitRadius;
  };

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const cursor = cursorRef.current;

    stepCursorSmoothing(cursor, dt);

    // Gradually attenuate particle activity as user scrolls out of hero
    const activityScale = Math.max(0.08, 1 - cursor.scrollProgress * 0.92);

    const worldX = cursor.x * (viewport.width * 0.5);
    const worldY = cursor.y * (viewport.height * 0.5);
    const smoothWorldX = cursor.smoothX * (viewport.width * 0.5);
    const smoothWorldY = cursor.smoothY * (viewport.height * 0.5);

    const {
      positions,
      homePositions,
      velocities,
      sizes,
      baseSizes,
      alphas,
      baseAlphas,
      life,
      maxLife,
      modes,
      orbitAngles,
      orbitRadii,
    } = buffers;

    // 1. Update subtle ambient floating particles
    const repelRadius = 1.45;
    const repelRadiusSq = repelRadius * repelRadius;

    for (let i = 0; i < ambientCount; i++) {
      const i3 = i * 3;
      const hx = homePositions[i3];
      const hy = homePositions[i3 + 1];

      const driftX = reducedMotion ? 0 : Math.sin(t * 0.42 + i * 0.73) * 0.09;
      const driftY = reducedMotion ? 0 : Math.cos(t * 0.36 + i * 1.17) * 0.09;

      let px = positions[i3];
      let py = positions[i3 + 1];
      let vx = velocities[i3];
      let vy = velocities[i3 + 1];

      if (!reducedMotion && cursor.active) {
        const dx = px - smoothWorldX;
        const dy = py - smoothWorldY;
        const distSq = dx * dx + dy * dy;
        if (distSq < repelRadiusSq && distSq > 0.0001) {
          const dist = Math.sqrt(distSq);
          const force = (1 - dist / repelRadius) * 4.2 * activityScale;
          vx += (dx / dist) * force * dt;
          vy += (dy / dist) * force * dt;
        }
      }

      // Spring gently back toward home coordinate
      vx += (hx + driftX - px) * 2.2 * dt;
      vy += (hy + driftY - py) * 2.2 * dt;

      const damp = Math.pow(0.18, dt);
      vx *= damp;
      vy *= damp;
      px += vx;
      py += vy;

      positions[i3] = px;
      positions[i3 + 1] = py;
      velocities[i3] = vx;
      velocities[i3 + 1] = vy;

      const shimmer = reducedMotion ? 1 : 0.76 + 0.24 * Math.sin(t * 1.35 + i * 0.9);
      alphas[i] = baseAlphas[i] * shimmer * activityScale;
    }

    // 2. Distance- & speed-based cursor stream emission (only while moving!)
    if (!reducedMotion && cursor.active && !isMobile && activityScale > 0.2) {
      if (!lastEmitPosRef.current.initialized) {
        lastEmitPosRef.current = { x: worldX, y: worldY, initialized: true };
      } else if (cursor.moving) {
        const dx = worldX - lastEmitPosRef.current.x;
        const dy = worldY - lastEmitPosRef.current.y;
        const dist = Math.hypot(dx, dy);

        // Emit proportionally along cursor path based on distance & speed
        const speedNorm = Math.min(1, cursor.speed * 14);
        const stepThreshold = THREE.MathUtils.lerp(0.085, 0.032, speedNorm);

        if (dist >= stepThreshold) {
          const count = Math.min(isMobile ? 4 : 12, Math.max(1, Math.floor(dist / stepThreshold)));
          const dirX = dx / Math.max(0.0001, dist);
          const dirY = dy / Math.max(0.0001, dist);
          const perpX = -dirY;
          const perpY = dirX;

          for (let s = 0; s < count; s++) {
            const frac = (s + 0.5) / count;
            const sx = lastEmitPosRef.current.x + dx * frac;
            const sy = lastEmitPosRef.current.y + dy * frac;

            // Directional scattering + momentum retention
            const spread = (Math.random() - 0.5) * (0.28 + speedNorm * 0.65);
            const forwardMomentum = (0.35 + speedNorm * 1.65) * (0.6 + Math.random() * 0.6);
            const vx = dirX * forwardMomentum + perpX * spread;
            const vy = dirY * forwardMomentum + perpY * spread;

            // Color mix: vibrant cobalt blue, crisp white, light grey, occasional metallic highlight
            const rCol = Math.random();
            let col = COLOR_COBALT;
            let glow = 0.75;
            if (rCol < 0.45) {
              col = COLOR_COBALT;
              glow = 0.8;
            } else if (rCol < 0.72) {
              col = COLOR_ELECTRIC;
              glow = 0.85;
            } else if (rCol < 0.9) {
              col = COLOR_WHITE;
              glow = 0.95;
            } else {
              col = COLOR_METALLIC;
              glow = 1.0;
            }

            // Fast movement = bolder energetic particles; slow = delicate fine particles
            const size =
              THREE.MathUtils.lerp(0.09, 0.24, speedNorm) * (0.7 + Math.random() * 0.65);
            const duration = 0.9 + Math.random() * 0.6; // 900–1500ms

            // ~18% of trail particles gently attract back toward ambient field
            const mode: 0 | 1 = Math.random() < 0.18 ? 1 : 0;

            spawnPooled(
              sx + (Math.random() - 0.5) * 0.05,
              sy + (Math.random() - 0.5) * 0.05,
              0.35 + (Math.random() - 0.5) * 0.35,
              vx,
              vy,
              size,
              duration,
              col,
              glow,
              mode
            );
          }

          lastEmitPosRef.current.x = worldX;
          lastEmitPosRef.current.y = worldY;
        }
      } else {
        // Keep lastEmitPos synced so next movement doesn't jump-spawn
        lastEmitPosRef.current.x = worldX;
        lastEmitPosRef.current.y = worldY;
      }
    }

    // 3. Portrait hover-enter circular burst + brief silhouette orbiters
    if (!reducedMotion && cursor.portraitEnterNonce !== lastEnterNonceRef.current) {
      lastEnterNonceRef.current = cursor.portraitEnterNonce;
      const portraitCx = viewport.width * 0.056;
      const portraitCy = -viewport.height * 0.04;
      const burstCount = isMobile ? 24 : 46;

      for (let k = 0; k < burstCount; k++) {
        const angle = (k / burstCount) * Math.PI * 2 + (Math.random() - 0.5) * 0.15;
        const rx = 1.38 + (Math.random() - 0.5) * 0.22;
        const ry = 1.95 + (Math.random() - 0.5) * 0.25;
        const sx = portraitCx + Math.cos(angle) * rx;
        const sy = portraitCy + Math.sin(angle) * ry;
        const speed = 1.05 + Math.random() * 1.15;
        const isOrbiter = k % 4 === 0;
        const col = k % 3 === 0 ? COLOR_WHITE : k % 2 === 0 ? COLOR_ELECTRIC : COLOR_COBALT;

        spawnPooled(
          sx,
          sy,
          0.25,
          Math.cos(angle) * speed,
          Math.sin(angle) * speed,
          0.14 + Math.random() * 0.15,
          isOrbiter ? 1.5 : 1.05 + Math.random() * 0.35,
          col,
          0.9,
          isOrbiter ? 2 : 0,
          angle,
          1.55 + Math.random() * 0.35
        );
      }
    }

    // 4. Portrait click elegant blue burst
    if (!reducedMotion && cursor.portraitClickNonce !== lastClickNonceRef.current) {
      lastClickNonceRef.current = cursor.portraitClickNonce;
      const bx = cursor.burstX * (viewport.width * 0.5);
      const by = cursor.burstY * (viewport.height * 0.5);
      const clickCount = isMobile ? 28 : 54;

      for (let k = 0; k < clickCount; k++) {
        const angle = (k / clickCount) * Math.PI * 2 + (Math.random() - 0.5) * 0.18;
        const speed = 1.45 + Math.random() * 1.65;
        const col = k % 4 === 0 ? COLOR_WHITE : k % 2 === 0 ? COLOR_ELECTRIC : COLOR_COBALT;
        spawnPooled(
          bx,
          by,
          0.4,
          Math.cos(angle) * speed,
          Math.sin(angle) * speed,
          0.16 + Math.random() * 0.16,
          0.95 + Math.random() * 0.45,
          col,
          1.0,
          0
        );
      }
    }

    // 5. Mobile touch burst
    if (!reducedMotion && cursor.touchBurstNonce !== lastTouchNonceRef.current) {
      lastTouchNonceRef.current = cursor.touchBurstNonce;
      const bx = cursor.burstX * (viewport.width * 0.5);
      const by = cursor.burstY * (viewport.height * 0.5);
      const count = 24;
      for (let k = 0; k < count; k++) {
        const angle = (k / count) * Math.PI * 2 + Math.random() * 0.25;
        const speed = 1.0 + Math.random() * 1.25;
        const col = k % 3 === 0 ? COLOR_WHITE : COLOR_COBALT;
        spawnPooled(
          bx,
          by,
          0.35,
          Math.cos(angle) * speed,
          Math.sin(angle) * speed,
          0.15 + Math.random() * 0.13,
          0.95 + Math.random() * 0.4,
          col,
          0.9,
          0
        );
      }
    }

    // 6. Integrate pooled dynamic particles
    const portraitCx = viewport.width * 0.056;
    const portraitCy = -viewport.height * 0.04;

    for (let i = ambientCount; i < totalCount; i++) {
      if (life[i] <= 0) continue;
      const i3 = i * 3;

      life[i] -= dt / Math.max(0.2, maxLife[i]);
      if (life[i] <= 0) {
        life[i] = 0;
        alphas[i] = 0;
        sizes[i] = 0;
        continue;
      }

      const mode = modes[i];
      if (mode === 1) {
        // Gently attract back toward a nearby ambient anchor
        const anchorIdx = (i % ambientCount) * 3;
        const ax = homePositions[anchorIdx];
        const ay = homePositions[anchorIdx + 1];
        velocities[i3] += (ax - positions[i3]) * 1.15 * dt;
        velocities[i3 + 1] += (ay - positions[i3 + 1]) * 1.15 * dt;
      } else if (mode === 2) {
        // Briefly orbit the portrait silhouette
        orbitAngles[i] += dt * 1.15;
        const targetX = portraitCx + Math.cos(orbitAngles[i]) * orbitRadii[i];
        const targetY = portraitCy + Math.sin(orbitAngles[i]) * (orbitRadii[i] * 1.32);
        velocities[i3] += (targetX - positions[i3]) * 2.8 * dt;
        velocities[i3 + 1] += (targetY - positions[i3 + 1]) * 2.8 * dt;
      }

      // Smooth velocity damping
      const drag = Math.pow(mode === 2 ? 0.24 : 0.22, dt);
      velocities[i3] *= drag;
      velocities[i3 + 1] *= drag;
      velocities[i3 + 2] *= drag;

      positions[i3] += velocities[i3] * dt;
      positions[i3 + 1] += velocities[i3 + 1] * dt;
      positions[i3 + 2] += velocities[i3 + 2] * dt;

      // Smooth ease-in-out fade & slight size taper
      const l = life[i];
      const fadeIn = Math.min(1, (1 - l) * 7.5);
      const fadeOut = Math.pow(l, 1.35);
      alphas[i] = fadeIn * fadeOut * 0.92 * activityScale;
      sizes[i] = baseSizes[i] * (0.55 + 0.45 * l);
    }

    geometry.attributes.position.needsUpdate = true;
    geometry.attributes.aAlpha.needsUpdate = true;
    geometry.attributes.aSize.needsUpdate = true;
    geometry.attributes.aColor.needsUpdate = true;
    geometry.attributes.aGlow.needsUpdate = true;
  });

  return <points geometry={geometry} material={material} />;
}
