"use client";

import { useEffect, useMemo, type RefObject } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

interface CarouselParticlesProps {
  carouselAngleRef: RefObject<number>;
  angularVelocityRef: RefObject<number>;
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
    gl_PointSize = aSize * (250.0 / max(1.0, -mvPos.z));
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
    float soft = smoothstep(0.5, 0.12, d);
    gl_FragColor = vec4(vColor, vAlpha * soft);
  }
`;

export function CarouselParticles({
  carouselAngleRef,
  angularVelocityRef,
  transitionProgressRef,
  reducedMotion,
  isMobile,
}: CarouselParticlesProps) {
  const count = isMobile ? 36 : 88;

  const { geometry, material, data } = useMemo(() => {
    const positions = new Float32Array(count * 3);
    const angles = new Float32Array(count);
    const radii = new Float32Array(count);
    const heights = new Float32Array(count);
    const sizes = new Float32Array(count);
    const alphas = new Float32Array(count);
    const baseAlphas = new Float32Array(count);
    const colors = new Float32Array(count * 3);

    const cobalt = new THREE.Color("#1a46f5");
    const blue = new THREE.Color("#3b6bff");
    const silver = new THREE.Color("#aeb6c6");

    let seed = 77319;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      angles[i] = rand() * Math.PI * 2;
      radii[i] = 1.6 + rand() * 2.4;
      heights[i] = (rand() - 0.5) * 3.1;

      positions[i3] = Math.sin(angles[i]) * radii[i];
      positions[i3 + 1] = heights[i];
      positions[i3 + 2] = Math.cos(angles[i]) * radii[i] * 0.72;

      const cRoll = rand();
      const c = cRoll < 0.58 ? cobalt : cRoll < 0.8 ? blue : silver;
      colors[i3] = c.r;
      colors[i3 + 1] = c.g;
      colors[i3 + 2] = c.b;

      sizes[i] = 0.07 + rand() * 0.13;
      baseAlphas[i] = 0.28 + rand() * 0.45;
      alphas[i] = baseAlphas[i];
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geo.setAttribute("aSize", new THREE.BufferAttribute(sizes, 1));
    geo.setAttribute("aAlpha", new THREE.BufferAttribute(alphas, 1));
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
      data: { positions, angles, radii, heights, alphas, baseAlphas },
    };
  }, [count]);

  useEffect(() => {
    return () => {
      geometry.dispose();
      material.dispose();
    };
  }, [geometry, material]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const progress = reducedMotion ? 1 : transitionProgressRef.current;
    const spinBoost = Math.min(1.5, Math.abs(angularVelocityRef.current) * 0.6);

    const { positions, angles, radii, heights, alphas, baseAlphas } = data;
    const eased = Math.max(0, Math.min(1, progress / 0.75));

    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      if (!reducedMotion) {
        angles[i] += dt * (0.04 + spinBoost * 0.12);
      }
      const a = angles[i] + carouselAngleRef.current * 0.25;
      const r = radii[i] * (0.55 + 0.45 * eased);
      positions[i3] = Math.sin(a) * r;
      positions[i3 + 1] =
        heights[i] + (1 - eased) * 1.4 + (reducedMotion ? 0 : Math.sin(t * 0.6 + i) * 0.08);
      positions[i3 + 2] = Math.cos(a) * r * 0.72;

      alphas[i] =
        baseAlphas[i] *
        (0.2 + 0.8 * eased) *
        (reducedMotion ? 1 : 0.76 + 0.24 * Math.sin(t * 1.2 + i));
    }

    geometry.attributes.position.needsUpdate = true;
    geometry.attributes.aAlpha.needsUpdate = true;
  });

  return <points geometry={geometry} material={material} />;
}
