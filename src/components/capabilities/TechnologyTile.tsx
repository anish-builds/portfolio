"use client";

import { useEffect, useMemo, useRef, useState, type RefObject } from "react";
import { useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import * as THREE from "three";
import { dampLerp } from "@/lib/HeroParallax";
import type { CapabilityCategoryId, TechTileSpec } from "./capabilitiesData";

interface TechnologyTileProps {
  spec: TechTileSpec;
  index: number;
  ecosystemOffset: [number, number, number];
  pointerRef: RefObject<{ x: number; y: number; active: boolean }>;
  activeCategory: CapabilityCategoryId | null;
  selectedId: string | null;
  hoveredTileRef: RefObject<{ id: string | null; x: number; y: number; z: number }>;
  clickBurstRef: RefObject<{ x: number; y: number; z: number; nonce: number }>;
  transitionProgressRef: RefObject<number>;
  capabilitiesExitRef?: RefObject<number>;
  reducedMotion: boolean;
  isMobile: boolean;
  onSelect: (spec: TechTileSpec) => void;
  onHoverChange: (spec: TechTileSpec | null) => void;
}

function createRoundedSquareShape(size: number, radius: number): THREE.Shape {
  const s = new THREE.Shape();
  const h = size / 2;
  const r = radius;
  s.moveTo(-h + r, -h);
  s.lineTo(h - r, -h);
  s.quadraticCurveTo(h, -h, h, -h + r);
  s.lineTo(h, h - r);
  s.quadraticCurveTo(h, h, h - r, h);
  s.lineTo(-h + r, h);
  s.quadraticCurveTo(-h, h, -h, h - r);
  s.lineTo(-h, -h + r);
  s.quadraticCurveTo(-h, -h, -h + r, -h);
  return s;
}

/**
 * Renders the authentic official Simple Icons SVG path onto a crisp 512x512 CanvasTexture.
 */
function createLogoFaceTexture(spec: TechTileSpec): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");

  if (ctx) {
    if (spec.darkSurface) {
      const grad = ctx.createLinearGradient(0, 0, 512, 512);
      grad.addColorStop(0, "#1d2028");
      grad.addColorStop(1, "#0c0e13");
      ctx.fillStyle = grad;
    } else {
      const grad = ctx.createLinearGradient(0, 0, 512, 512);
      grad.addColorStop(0, "#ffffff");
      grad.addColorStop(0.55, "#f3f5f9");
      grad.addColorStop(1, "#e6ebf5");
      ctx.fillStyle = grad;
    }
    ctx.fillRect(0, 0, 512, 512);

    ctx.strokeStyle = spec.darkSurface
      ? "rgba(255,255,255,0.16)"
      : "rgba(26,70,245,0.14)";
    ctx.lineWidth = 10;
    ctx.strokeRect(18, 18, 476, 476);

    ctx.save();
    const iconSize = 250;
    const scale = iconSize / 24;
    ctx.translate((512 - iconSize) / 2, (512 - iconSize) / 2);
    ctx.scale(scale, scale);

    const path2d = new Path2D(spec.svgPath);
    ctx.fillStyle = spec.brandColor;
    ctx.fill(path2d);
    ctx.restore();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Individual 3D beveled chrome-and-glass technology plaque with distance-based
 * magnetic cursor field physics, damped spring velocity, and click selection.
 */
export function TechnologyTile({
  spec,
  index,
  ecosystemOffset,
  pointerRef,
  activeCategory,
  selectedId,
  hoveredTileRef,
  clickBurstRef,
  transitionProgressRef,
  capabilitiesExitRef,
  reducedMotion,
  isMobile,
  onSelect,
  onHoverChange,
}: TechnologyTileProps) {
  const groupRef = useRef<THREE.Group>(null);
  const [hovered, setHovered] = useState(false);
  const localPointerOffsetRef = useRef({ x: 0, y: 0 });
  const velRef = useRef({ x: 0, y: 0, z: 0 });
  const { viewport } = useThree();

  const isSelected = selectedId === spec.id;
  const anySelected = selectedId !== null;
  const isCategoryHighlighted =
    activeCategory === null || activeCategory === spec.category;

  const {
    tileGeo,
    faceGeo,
    glowGeo,
    chromeEdgeMat,
    faceMat,
    glowMat,
    faceTexture,
  } = useMemo(() => {
    const shape = createRoundedSquareShape(0.68, 0.14);
    const tGeo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.08,
      bevelEnabled: true,
      bevelThickness: 0.04,
      bevelSize: 0.032,
      bevelSegments: 5,
    });
    tGeo.center();

    const fGeo = new THREE.PlaneGeometry(0.62, 0.62);
    const gGeo = new THREE.RingGeometry(0.41, 0.45, 36);

    const edgeMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color("#f0f3fa"),
      metalness: 0.98,
      roughness: 0.11,
      clearcoat: 1.0,
      clearcoatRoughness: 0.1,
      envMapIntensity: 1.75,
    });

    const tex = createLogoFaceTexture(spec);
    const fMat = new THREE.MeshPhysicalMaterial({
      map: tex,
      metalness: 0.08,
      roughness: 0.18,
      clearcoat: 0.85,
      clearcoatRoughness: 0.12,
      transparent: true,
      opacity: 0.98,
    });

    const gMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color("#1a46f5"),
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
    });

    return {
      tileGeo: tGeo,
      faceGeo: fGeo,
      glowGeo: gGeo,
      chromeEdgeMat: edgeMat,
      faceMat: fMat,
      glowMat: gMat,
      faceTexture: tex,
    };
  }, [spec]);

  useEffect(() => {
    return () => {
      tileGeo.dispose();
      faceGeo.dispose();
      glowGeo.dispose();
      chromeEdgeMat.dispose();
      faceMat.dispose();
      glowMat.dispose();
      faceTexture.dispose();
    };
  }, [tileGeo, faceGeo, glowGeo, chromeEdgeMat, faceMat, glowMat, faceTexture]);

  useFrame((state, delta) => {
    const group = groupRef.current;
    if (!group) return;

    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const progress = reducedMotion ? 1 : transitionProgressRef.current;

    // Sequential curved emergence during About -> Capabilities scroll transition
    const staggerStart = 0.16 + (index % 8) * 0.055;
    const localProgress = Math.max(
      0,
      Math.min(1, (progress - staggerStart) / 0.44)
    );
    const eased = 1 - Math.pow(1 - localProgress, 3);

    const [fx, fy, fz] = spec.orbitPos;
    const startX = fx - 2.1 * (1 - eased);
    const startY = fy + 1.3 * (1 - eased) + Math.sin((1 - eased) * Math.PI) * 0.4;
    const startZ = fz - 1.0 * (1 - eased);

    const floatY = reducedMotion ? 0 : Math.sin(t * 0.9 + spec.phase) * 0.065;
    const floatX = reducedMotion ? 0 : Math.cos(t * 0.62 + spec.phase) * 0.032;

    // Distance-based magnetic cursor field calculation (desktop)
    const ptr = pointerRef.current;
    const worldCursorX = ptr.x * (viewport.width * 0.5) - ecosystemOffset[0];
    const worldCursorY = ptr.y * (viewport.height * 0.5) - ecosystemOffset[1];
    const dxToCursor = worldCursorX - fx;
    const dyToCursor = worldCursorY - fy;
    const distToCursor = Math.hypot(dxToCursor, dyToCursor);

    const magneticRadius = 2.15;
    const magneticStrength =
      !reducedMotion && !isMobile && ptr.active && eased > 0.85
        ? Math.max(0, 1 - distToCursor / magneticRadius)
        : 0;
    const magneticEase = magneticStrength * magneticStrength;

    // Magnetic attraction pull + hover/selection elevation
    const magPullX = dxToCursor * magneticEase * 0.14;
    const magPullY = dyToCursor * magneticEase * 0.14;
    const magLiftZ = magneticEase * 0.18;

    const hoverPullZ = isSelected ? 0.56 : hovered ? 0.34 : 0;
    const hoverPullX = hovered ? localPointerOffsetRef.current.x * 0.16 : 0;
    const hoverPullY = hovered ? localPointerOffsetRef.current.y * 0.16 : 0;

    // Neighbor displacement when another tile is hovered
    let neighborPushX = 0;
    let neighborPushY = 0;
    if (
      !reducedMotion &&
      !isMobile &&
      hoveredTileRef.current.id &&
      hoveredTileRef.current.id !== spec.id
    ) {
      const ndx = fx - hoveredTileRef.current.x;
      const ndy = fy - hoveredTileRef.current.y;
      const ndist = Math.hypot(ndx, ndy);
      if (ndist < 1.8 && ndist > 0.01) {
        const push = (1 - ndist / 1.8) * 0.09;
        neighborPushX = (ndx / ndist) * push;
        neighborPushY = (ndy / ndist) * push;
      }
    }

    // Stage A & B: Capabilities -> Selected Work inward pull & dissolution into particles
    const exitProgress = reducedMotion ? 0 : (capabilitiesExitRef?.current ?? 0);
    const exitCollapse = Math.max(0, Math.min(1, exitProgress / 0.58));
    const exitScaleFactor = Math.max(0, 1 - exitCollapse * 0.85);
    const inwardPull = 1 - exitCollapse * 0.55;

    const targetX = (startX + floatX + magPullX + hoverPullX + neighborPushX) * inwardPull;
    const targetY = (startY + floatY + magPullY + hoverPullY + neighborPushY) * inwardPull - exitCollapse * 0.45;
    const targetZ = startZ + magLiftZ + hoverPullZ;

    // Damped spring physics for organic physical motion
    const stiffness = 36;
    const damping = 7.6;
    const v = velRef.current;
    v.x += ((targetX - group.position.x) * stiffness - v.x * damping) * dt;
    v.y += ((targetY - group.position.y) * stiffness - v.y * damping) * dt;
    v.z += ((targetZ - group.position.z) * stiffness - v.z * damping) * dt;

    group.position.x += v.x * dt;
    group.position.y += v.y * dt;
    group.position.z += v.z * dt;

    // Subtle organic tilt toward cursor within magnetic field + stronger tilt on direct hover
    const idleRx = reducedMotion ? 0 : Math.sin(t * 0.52 + spec.phase) * 0.055;
    const idleRy = reducedMotion ? 0 : Math.cos(t * 0.45 + spec.phase) * 0.075;

    const magTiltRx = -THREE.MathUtils.clamp(dyToCursor, -1.5, 1.5) * magneticEase * 0.18;
    const magTiltRy = THREE.MathUtils.clamp(dxToCursor, -1.5, 1.5) * magneticEase * 0.2;

    const targetRx =
      spec.baseRot[0] +
      idleRx +
      magTiltRx +
      (hovered ? -localPointerOffsetRef.current.y * 0.36 : 0);
    const targetRy =
      spec.baseRot[1] +
      idleRy +
      magTiltRy +
      (hovered ? localPointerOffsetRef.current.x * 0.4 : 0) +
      (1 - eased) * 0.6;

    group.rotation.x = dampLerp(group.rotation.x, targetRx, 6.5, dt);
    group.rotation.y = dampLerp(group.rotation.y, targetRy, 6.5, dt);
    group.rotation.z = dampLerp(group.rotation.z, spec.baseRot[2], 5.0, dt);

    // Scale: +8% on hover, +20% when selected, dimmed when another tile/category is active
    const isProminent = isSelected || (!anySelected && isCategoryHighlighted);
    const dimScale = isProminent ? 1 : 0.86;
    const focusScale = isSelected ? 1.2 : hovered ? 1.09 : 1 + magneticEase * 0.04;
    const targetScale = spec.scale * eased * dimScale * focusScale * exitScaleFactor;
    group.scale.setScalar(
      dampLerp(group.scale.x, Math.max(0.001, targetScale), 7.5, dt)
    );

    const targetOpacity = (isProminent ? 0.98 * eased : 0.45 * eased) * exitScaleFactor;
    faceMat.opacity = dampLerp(faceMat.opacity, targetOpacity, 6.0, dt);

    const targetEnv = hovered || isSelected ? 2.5 : 1.75 + magneticEase * 0.55;
    chromeEdgeMat.envMapIntensity = dampLerp(
      chromeEdgeMat.envMapIntensity,
      targetEnv,
      6.0,
      dt
    );

    const targetGlow = isSelected
      ? 0.78
      : hovered
        ? 0.6
        : activeCategory === spec.category
          ? 0.4
          : magneticEase * 0.22;
    glowMat.opacity = dampLerp(glowMat.opacity, targetGlow, 6.5, dt);

    if (hovered && hoveredTileRef.current) {
      hoveredTileRef.current.x = group.position.x;
      hoveredTileRef.current.y = group.position.y;
      hoveredTileRef.current.z = group.position.z;
    }
  });

  const handlePointerOver = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    setHovered(true);
    document.body.style.cursor = "pointer";
    if (hoveredTileRef.current && groupRef.current) {
      hoveredTileRef.current.id = spec.id;
      hoveredTileRef.current.x = groupRef.current.position.x;
      hoveredTileRef.current.y = groupRef.current.position.y;
      hoveredTileRef.current.z = groupRef.current.position.z;
    }
    onHoverChange(spec);
  };

  const handlePointerMove = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    if (groupRef.current) {
      localPointerOffsetRef.current.x = THREE.MathUtils.clamp(
        e.point.x - groupRef.current.position.x,
        -0.5,
        0.5
      );
      localPointerOffsetRef.current.y = THREE.MathUtils.clamp(
        e.point.y - groupRef.current.position.y,
        -0.5,
        0.5
      );
    }
  };

  const handlePointerOut = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    setHovered(false);
    document.body.style.cursor = "auto";
    localPointerOffsetRef.current = { x: 0, y: 0 };
    if (hoveredTileRef.current && hoveredTileRef.current.id === spec.id) {
      hoveredTileRef.current.id = null;
    }
    onHoverChange(null);
  };

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    if (clickBurstRef.current && groupRef.current) {
      clickBurstRef.current.x = groupRef.current.position.x;
      clickBurstRef.current.y = groupRef.current.position.y;
      clickBurstRef.current.z = groupRef.current.position.z + 0.15;
      clickBurstRef.current.nonce += 1;
    }
    onSelect(spec);
  };

  return (
    <group
      ref={groupRef}
      position={spec.orbitPos}
      rotation={spec.baseRot}
      onPointerOver={handlePointerOver}
      onPointerMove={handlePointerMove}
      onPointerOut={handlePointerOut}
      onClick={handleClick}
    >
      <mesh geometry={tileGeo} material={chromeEdgeMat} />
      <mesh geometry={faceGeo} material={faceMat} position={[0, 0, 0.082]} />
      <mesh geometry={glowGeo} material={glowMat} position={[0, 0, -0.02]} />
    </group>
  );
}
