"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";

interface ParticleSystemProps {
  pointer: React.MutableRefObject<{ x: number; y: number }>;
  portraitHovered: React.MutableRefObject<boolean>;
  burstTrigger: React.MutableRefObject<{ x: number; y: number; active: boolean }>;
  reducedMotion: boolean;
  isMobile: boolean;
}

const VERTEX_SHADER = `
  attribute float aSize;
  attribute float aAlpha;
  attribute vec3 aColor;
  varying float vAlpha;
  varying vec3 vColor;

  void main() {
    vAlpha = aAlpha;
    vColor = aColor;
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    gl_PointSize = aSize * (280.0 / -mvPosition.z);
    gl_Position = projectionMatrix * mvPosition;
  }
`;

const FRAGMENT_SHADER = `
  varying float vAlpha;
  varying vec3 vColor;

  void main() {
    float dist = length(gl_PointCoord - vec2(0.5));
    if (dist > 0.5) discard;
    float edge = smoothstep(0.5, 0.12, dist);
    gl_FragColor = vec4(vColor, edge * vAlpha);
  }
`;

export function ParticleSystem({
  pointer,
  portraitHovered,
  burstTrigger,
  reducedMotion,
  isMobile,
}: ParticleSystemProps) {
  const { viewport } = useThree();
  const pointsRef = useRef<THREE.Points>(null);

  const count = isMobile ? 55 : 155;
  const trailCount = isMobile ? 16 : 36;
  const totalCount = count + trailCount;

  const { geometry, material, basePositions, velocities, alphas, trailIdxRef } =
    useMemo(() => {
      const positions = new Float32Array(totalCount * 3);
      const basePos = new Float32Array(totalCount * 3);
      const vels = new Float32Array(totalCount * 3);
      const sizes = new Float32Array(totalCount);
      const alphaArr = new Float32Array(totalCount);
      const colors = new Float32Array(totalCount * 3);

      const blue = new THREE.Color("#1a46f5");
      const lightBlue = new THREE.Color("#4f75ff");
      const grey = new THREE.Color("#7f8490");

      // Ambient sparse particles concentrated around orbital zone & edges
      for (let i = 0; i < count; i++) {
        let x: number;
        let y: number;
        if (i < count * 0.65) {
          // Orbital ring distribution around portrait
          const angle = Math.random() * Math.PI * 2;
          const r = 1.3 + Math.random() * 2.4;
          x = 0.65 + Math.cos(angle) * r * 1.25;
          y = 0.05 + Math.sin(angle) * r * 0.92;
        } else {
          // Subtle field scatter
          x = (Math.random() - 0.5) * 10.2;
          y = (Math.random() - 0.5) * 5.6;
        }
        const z = -0.5 + (Math.random() - 0.5) * 1.4;

        positions[i * 3] = x;
        positions[i * 3 + 1] = y;
        positions[i * 3 + 2] = z;

        basePos[i * 3] = x;
        basePos[i * 3 + 1] = y;
        basePos[i * 3 + 2] = z;

        sizes[i] = 0.05 + Math.random() * 0.085;
        alphaArr[i] = 0.28 + Math.random() * 0.45;

        const pick = Math.random();
        const col = pick < 0.58 ? blue : pick < 0.78 ? lightBlue : grey;
        colors[i * 3] = col.r;
        colors[i * 3 + 1] = col.g;
        colors[i * 3 + 2] = col.b;
      }

      // Interactive cursor trail + burst pool
      for (let i = count; i < totalCount; i++) {
        positions[i * 3] = 0;
        positions[i * 3 + 1] = 0;
        positions[i * 3 + 2] = 0.4;
        sizes[i] = 0.075 + Math.random() * 0.08;
        alphaArr[i] = 0;
        const col = Math.random() < 0.75 ? blue : lightBlue;
        colors[i * 3] = col.r;
        colors[i * 3 + 1] = col.g;
        colors[i * 3 + 2] = col.b;
      }

      const geo = new THREE.BufferGeometry();
      geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
      geo.setAttribute("aSize", new THREE.BufferAttribute(sizes, 1));
      geo.setAttribute("aAlpha", new THREE.BufferAttribute(alphaArr, 1));
      geo.setAttribute("aColor", new THREE.BufferAttribute(colors, 3));

      const mat = new THREE.ShaderMaterial({
        vertexShader: VERTEX_SHADER,
        fragmentShader: FRAGMENT_SHADER,
        transparent: true,
        depthWrite: false,
      });

      return {
        geometry: geo,
        material: mat,
        basePositions: basePos,
        velocities: vels,
        alphas: alphaArr,
        trailIdxRef: { current: 0 },
      };
    }, [count, totalCount]);

  useEffect(() => {
    return () => {
      geometry.dispose();
      material.dispose();
    };
  }, [geometry, material]);

  const lastPointerRef = useRef({ x: 0, y: 0 });
  const burstCooldownRef = useRef(0);

  useFrame((state, delta) => {
    if (!pointsRef.current || reducedMotion) return;
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;

    const posAttr = geometry.getAttribute("position") as THREE.BufferAttribute;
    const alphaAttr = geometry.getAttribute("aAlpha") as THREE.BufferAttribute;
    const posArr = posAttr.array as Float32Array;
    const alphaArr = alphaAttr.array as Float32Array;

    const mx = pointer.current.x * (viewport.width * 0.5);
    const my = pointer.current.y * (viewport.height * 0.5);
    const pointerSpeed = Math.hypot(
      mx - lastPointerRef.current.x,
      my - lastPointerRef.current.y
    );

    // 1. Ambient particles: subtle drift + cursor repulsion + spring return
    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      const bx = basePositions[i3] + Math.sin(t * 0.35 + i) * 0.08;
      const by = basePositions[i3 + 1] + Math.cos(t * 0.3 + i * 1.3) * 0.08;

      let px = posArr[i3];
      let py = posArr[i3 + 1];

      // Repel near cursor
      const dx = px - mx;
      const dy = py - my;
      const dist = Math.hypot(dx, dy);
      if (dist < 1.25 && dist > 0.001) {
        const force = (1.25 - dist) * 0.9 * dt;
        velocities[i3] += (dx / dist) * force;
        velocities[i3 + 1] += (dy / dist) * force;
      }

      // Portrait hover subtle outward shimmer around silhouette perimeter
      if (portraitHovered.current) {
        const pdx = px - 0.55;
        const pdy = py + 0.15;
        const pdist = Math.hypot(pdx, pdy);
        if (pdist > 0.9 && pdist < 2.2) {
          velocities[i3] += (pdx / pdist) * 0.18 * dt;
          velocities[i3 + 1] += (pdy / pdist) * 0.18 * dt;
        }
      }

      // Spring back to base position
      velocities[i3] += (bx - px) * 2.2 * dt;
      velocities[i3 + 1] += (by - py) * 2.2 * dt;
      velocities[i3] *= 0.91;
      velocities[i3 + 1] *= 0.91;

      px += velocities[i3];
      py += velocities[i3 + 1];

      posArr[i3] = px;
      posArr[i3 + 1] = py;
    }

    // 2. Spawn cursor trail particle when moving
    if (pointerSpeed > 0.035 && !isMobile) {
      const idx = count + (trailIdxRef.current % trailCount);
      trailIdxRef.current++;
      const i3 = idx * 3;
      posArr[i3] = mx + (Math.random() - 0.5) * 0.12;
      posArr[i3 + 1] = my + (Math.random() - 0.5) * 0.12;
      posArr[i3 + 2] = 0.35;
      velocities[i3] = (Math.random() - 0.5) * 0.45;
      velocities[i3 + 1] = (Math.random() - 0.5) * 0.45 + 0.12;
      alphaArr[idx] = 0.72;
    }

    // 3. Portrait edge micro-burst on hover (never over face)
    burstCooldownRef.current -= dt;
    if (portraitHovered.current && burstCooldownRef.current <= 0) {
      burstCooldownRef.current = 0.16;
      const idx = count + (trailIdxRef.current % trailCount);
      trailIdxRef.current++;
      const i3 = idx * 3;
      // Perimeter arc around shoulders/body (avoiding upper face center)
      const angle = (Math.random() < 0.5 ? -0.35 : Math.PI + 0.35) + (Math.random() - 0.5) * 1.1;
      const r = 1.45 + Math.random() * 0.35;
      posArr[i3] = 0.58 + Math.cos(angle) * r;
      posArr[i3 + 1] = -0.35 + Math.sin(angle) * r * 0.85;
      posArr[i3 + 2] = 0.25;
      velocities[i3] = Math.cos(angle) * 0.75;
      velocities[i3 + 1] = Math.sin(angle) * 0.65;
      alphaArr[idx] = 0.78;
    }

    // 4. Touch/click burst trigger (especially for mobile)
    if (burstTrigger.current.active) {
      const bx = burstTrigger.current.x * (viewport.width * 0.5);
      const by = burstTrigger.current.y * (viewport.height * 0.5);
      for (let b = 0; b < 6; b++) {
        const idx = count + (trailIdxRef.current % trailCount);
        trailIdxRef.current++;
        const i3 = idx * 3;
        const ang = (b / 6) * Math.PI * 2 + Math.random() * 0.4;
        posArr[i3] = bx;
        posArr[i3 + 1] = by;
        posArr[i3 + 2] = 0.4;
        velocities[i3] = Math.cos(ang) * (0.9 + Math.random() * 0.6);
        velocities[i3 + 1] = Math.sin(ang) * (0.9 + Math.random() * 0.6);
        alphaArr[idx] = 0.85;
      }
      burstTrigger.current.active = false;
    }

    // 5. Update active trail/burst particles
    for (let i = count; i < totalCount; i++) {
      if (alphaArr[i] > 0.005) {
        const i3 = i * 3;
        posArr[i3] += velocities[i3] * dt;
        posArr[i3 + 1] += velocities[i3 + 1] * dt;
        velocities[i3] *= 0.96;
        velocities[i3 + 1] *= 0.96;
        alphaArr[i] = Math.max(0, alphaArr[i] - dt * 0.85);
      }
    }

    lastPointerRef.current.x = mx;
    lastPointerRef.current.y = my;

    posAttr.needsUpdate = true;
    alphaAttr.needsUpdate = true;
  });

  // Reference unused alphas cleanly
  void alphas;

  return <points ref={pointsRef} geometry={geometry} material={material} />;
}
