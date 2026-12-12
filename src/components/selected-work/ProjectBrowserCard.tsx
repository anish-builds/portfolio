"use client";

import { useEffect, useMemo, useRef, useState, type RefObject } from "react";
import { useFrame, type ThreeEvent } from "@react-three/fiber";
import * as THREE from "three";
import { dampLerp } from "@/lib/HeroParallax";
import type { Project } from "@/data/projects";
import { CARD_HEIGHT, CARD_WIDTH, ProjectCardFrame } from "./ProjectCardFrame";

interface ProjectBrowserCardProps {
  project: Project;
  index: number;
  selectedId: string | null;
  hoveredId: string | null;
  carouselAngleRef: RefObject<number>;
  transitionProgressRef: RefObject<number>;
  radiusX: number;
  radiusZ: number;
  isDraggingRef: RefObject<boolean>;
  reducedMotion: boolean;
  isMobile: boolean;
  onSelect: (project: Project) => void;
  onHoverChange: (id: string | null) => void;
}

/**
 * Draws an abstract chrome-and-cobalt studio placeholder visual inside the browser viewport
 * so temporary cards look cohesive and sculptural without inventing fake websites.
 */
function drawAbstractPlaceholderArt(
  ctx: CanvasRenderingContext2D,
  style: Project["placeholderStyle"],
  x: number,
  y: number,
  w: number,
  h: number
) {
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 14);
  ctx.clip();

  // Soft studio paper-silver background
  const bg = ctx.createLinearGradient(x, y, x + w, y + h);
  bg.addColorStop(0, "#f5f7fb");
  bg.addColorStop(0.55, "#e6eaf2");
  bg.addColorStop(1, "#dbe2f0");
  ctx.fillStyle = bg;
  ctx.fillRect(x, y, w, h);

  if (style === "chrome-wave") {
    // Flowing liquid-silver ribbon waves matching reference hero card
    for (let layer = 0; layer < 4; layer++) {
      ctx.beginPath();
      const baseY = y + h * (0.44 + layer * 0.14);
      ctx.moveTo(x - 20, y + h + 20);
      ctx.lineTo(x - 20, baseY);
      ctx.bezierCurveTo(
        x + w * 0.25,
        baseY - 120 + layer * 18,
        x + w * 0.58,
        baseY + 115 - layer * 16,
        x + w + 20,
        baseY - 45 + layer * 12
      );
      ctx.lineTo(x + w + 20, y + h + 20);
      ctx.closePath();

      const waveGrad = ctx.createLinearGradient(x, baseY - 90, x + w, baseY + 120);
      if (layer === 0) {
        waveGrad.addColorStop(0, "#1c202a");
        waveGrad.addColorStop(0.42, "#d8dee9");
        waveGrad.addColorStop(0.68, "#292f3d");
        waveGrad.addColorStop(1, "#f4f6fa");
      } else if (layer === 1) {
        waveGrad.addColorStop(0, "#f2f5fb");
        waveGrad.addColorStop(0.48, "#5d6575");
        waveGrad.addColorStop(0.72, "#1a46f5");
        waveGrad.addColorStop(1, "#eef2f9");
      } else {
        waveGrad.addColorStop(0, "rgba(255,255,255,0.85)");
        waveGrad.addColorStop(0.55, "rgba(42,48,62,0.55)");
        waveGrad.addColorStop(1, "rgba(220,228,244,0.8)");
      }
      ctx.fillStyle = waveGrad;
      ctx.fill();
    }
  } else if (style === "cobalt-ribbon") {
    // Sculptural cobalt-blue liquid torus loop
    const cx = x + w * 0.52;
    const cy = y + h * 0.52;
    const radial = ctx.createRadialGradient(cx - 50, cy - 40, 20, cx, cy, 240);
    radial.addColorStop(0, "#ffffff");
    radial.addColorStop(0.28, "#4c79ff");
    radial.addColorStop(0.62, "#1644f5");
    radial.addColorStop(0.88, "#10288f");
    radial.addColorStop(1, "rgba(22,68,245,0)");
    ctx.fillStyle = radial;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 230, 145, -0.25, 0, Math.PI * 2);
    ctx.fill();

    // Inner bright studio cutout ring
    ctx.strokeStyle = "rgba(255,255,255,0.75)";
    ctx.lineWidth = 28;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 130, 76, -0.25, 0, Math.PI * 2);
    ctx.stroke();
  } else if (style === "glass-prism") {
    // Architectural monochrome chrome geometric folds
    const poly1 = ctx.createLinearGradient(x, y, x + w, y + h);
    poly1.addColorStop(0, "#ffffff");
    poly1.addColorStop(0.45, "#8b92a1");
    poly1.addColorStop(1, "#1e222c");
    ctx.fillStyle = poly1;
    ctx.beginPath();
    ctx.moveTo(x + w * 0.12, y + h);
    ctx.lineTo(x + w * 0.48, y + h * 0.16);
    ctx.lineTo(x + w * 0.88, y + h);
    ctx.closePath();
    ctx.fill();

    const poly2 = ctx.createLinearGradient(x + w * 0.3, y, x + w, y + h);
    poly2.addColorStop(0, "rgba(26,70,245,0.72)");
    poly2.addColorStop(0.55, "rgba(240,244,252,0.85)");
    poly2.addColorStop(1, "rgba(24,28,38,0.65)");
    ctx.fillStyle = poly2;
    ctx.beginPath();
    ctx.moveTo(x + w * 0.36, y + h);
    ctx.lineTo(x + w * 0.68, y + h * 0.28);
    ctx.lineTo(x + w, y + h * 0.78);
    ctx.lineTo(x + w, y + h);
    ctx.closePath();
    ctx.fill();
  } else {
    // Editorial orbital mesh & cobalt focal sphere
    ctx.strokeStyle = "rgba(26,70,245,0.28)";
    ctx.lineWidth = 2.5;
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.ellipse(
        x + w * 0.5,
        y + h * 0.52,
        110 + i * 65,
        55 + i * 32,
        -0.18 + i * 0.08,
        0,
        Math.PI * 2
      );
      ctx.stroke();
    }
    const orb = ctx.createRadialGradient(
      x + w * 0.46,
      y + h * 0.44,
      10,
      x + w * 0.5,
      y + h * 0.5,
      95
    );
    orb.addColorStop(0, "#ffffff");
    orb.addColorStop(0.35, "#3a69ff");
    orb.addColorStop(0.85, "#1238d4");
    orb.addColorStop(1, "#0b1e75");
    ctx.fillStyle = orb;
    ctx.beginPath();
    ctx.arc(x + w * 0.5, y + h * 0.5, 86, 0, Math.PI * 2);
    ctx.fill();
  }

  // Subtle frosted editorial overlay strip clearly marking temporary placeholder
  ctx.fillStyle = "rgba(255,255,255,0.72)";
  ctx.beginPath();
  ctx.roundRect(x + 28, y + h - 86, 336, 58, 10);
  ctx.fill();

  ctx.fillStyle = "#1a46f5";
  ctx.font = '600 16px "Geist Mono", ui-monospace, monospace';
  ctx.fillText("PROJECT PREVIEW", x + 46, y + h - 59);

  ctx.fillStyle = "#3a3d45";
  ctx.font = '500 14px "Geist Mono", ui-monospace, monospace';
  ctx.fillText("CONTENT WILL BE ADDED", x + 46, y + h - 38);

  ctx.restore();
}

function createBrowserCardTexture(
  project: Project,
  previewImg?: HTMLImageElement | null
): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 752;
  const ctx = canvas.getContext("2d");

  if (ctx) {
    // Pale translucent studio card base
    const baseGrad = ctx.createLinearGradient(0, 0, 0, 752);
    baseGrad.addColorStop(0, "#fbfcfe");
    baseGrad.addColorStop(0.65, "#f2f4f8");
    baseGrad.addColorStop(1, "#e9edf5");
    ctx.fillStyle = baseGrad;
    ctx.fillRect(0, 0, 1024, 752);

    // 1. Thin browser top bar
    ctx.fillStyle = "rgba(255,255,255,0.88)";
    ctx.fillRect(0, 0, 1024, 52);
    ctx.fillStyle = "rgba(17,17,22,0.08)";
    ctx.fillRect(0, 52, 1024, 1.5);

    // 2. Three small browser control dots
    const dotColors = ["#d1d5df", "#c5cad6", "#1a46f5"];
    dotColors.forEach((col, i) => {
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(36 + i * 22, 26, 6, 0, Math.PI * 2);
      ctx.fill();
    });

    // Subtle URL pill in top bar
    ctx.fillStyle = "rgba(17,17,22,0.05)";
    ctx.beginPath();
    ctx.roundRect(118, 13, 380, 26, 13);
    ctx.fill();
    ctx.fillStyle = "#6c707a";
    ctx.font = '500 13px "Geist Mono", ui-monospace, monospace';
    const rawUrlLabel = project.temporary
      ? `preview / project-${project.id}`
      : (project.liveUrl ?? project.title).replace(/^https?:\/\//, "");
    const urlLabel =
      rawUrlLabel.length > 38 ? `${rawUrlLabel.slice(0, 35)}...` : rawUrlLabel;
    ctx.fillText(urlLabel, 136, 30);

    // 3. Large preview viewport
    const vx = 26;
    const vy = 68;
    const vw = 972;
    const vh = 434;

    if (previewImg && previewImg.complete && previewImg.naturalWidth > 0) {
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(vx, vy, vw, vh, 14);
      ctx.clip();
      // Object-cover scaling so real screenshots never look squished or stretched
      const imgAspect = previewImg.naturalWidth / previewImg.naturalHeight;
      const boxAspect = vw / vh;
      let sx = 0;
      let sy = 0;
      let sw = previewImg.naturalWidth;
      let sh = previewImg.naturalHeight;
      if (imgAspect > boxAspect) {
        sw = previewImg.naturalHeight * boxAspect;
        sx = (previewImg.naturalWidth - sw) * 0.5;
      } else {
        sh = previewImg.naturalWidth / boxAspect;
        sy = (previewImg.naturalHeight - sh) * 0.42;
      }
      ctx.drawImage(previewImg, sx, sy, sw, sh, vx, vy, vw, vh);
      ctx.restore();
    } else {
      drawAbstractPlaceholderArt(ctx, project.placeholderStyle, vx, vy, vw, vh);
    }

    // Fine viewport border
    ctx.strokeStyle = "rgba(17,17,22,0.08)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(vx, vy, vw, vh, 14);
    ctx.stroke();

    // 4. Lower editorial metadata area
    ctx.fillStyle = "#0d0d10";
    ctx.font = '700 40px "Geist", -apple-system, BlinkMacSystemFont, sans-serif';
    ctx.fillText(project.title, 34, 566);

    ctx.fillStyle = "#565963";
    ctx.font = '400 22px "Geist", -apple-system, BlinkMacSystemFont, sans-serif';
    ctx.fillText(project.description, 34, 604);

    // Technology tags on right side of metadata row
    let tagX = 990;
    ctx.font = '600 16px "Geist Mono", ui-monospace, monospace';
    for (let i = project.technologies.length - 1; i >= 0; i--) {
      const label = project.technologies[i];
      const textW = ctx.measureText(label).width;
      const pillW = textW + 28;
      tagX -= pillW;
      ctx.fillStyle = i === 0 ? "#111216" : "rgba(17,17,22,0.07)";
      ctx.beginPath();
      ctx.roundRect(tagX, 542, pillW, 36, 18);
      ctx.fill();
      ctx.fillStyle = i === 0 ? "#ffffff" : "#22242a";
      ctx.fillText(label, tagX + 14, 565);
      tagX -= 10;
    }

    // Bottom horizontal divider
    ctx.fillStyle = "rgba(17,17,22,0.1)";
    ctx.fillRect(34, 648, 956, 1.5);

    // Bottom row: View Project + Index
    ctx.fillStyle = "#0e0e12";
    ctx.font = '600 22px "Geist", -apple-system, BlinkMacSystemFont, sans-serif';
    ctx.fillText("View Project", 34, 698);

    ctx.fillStyle = "#1a46f5";
    ctx.font = '700 24px "Geist", sans-serif';
    ctx.fillText("↗", 174, 699);

    ctx.fillStyle = "#4c4f58";
    ctx.font = '600 21px "Geist Mono", ui-monospace, monospace';
    ctx.fillText(project.indexLabel, 902, 698);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

export function ProjectBrowserCard({
  project,
  index,
  selectedId,
  hoveredId,
  carouselAngleRef,
  transitionProgressRef,
  radiusX,
  radiusZ,
  isDraggingRef,
  reducedMotion,
  isMobile,
  onSelect,
  onHoverChange,
}: ProjectBrowserCardProps) {
  const groupRef = useRef<THREE.Group>(null);
  const [localHovered, setLocalHovered] = useState(false);
  const pointerTiltRef = useRef({ x: 0, y: 0 });
  const dragStartRef = useRef({ x: 0, y: 0 });

  const isSelected = selectedId === project.id;
  const anySelected = selectedId !== null;
  const otherHovered = hoveredId !== null && hoveredId !== project.id;

  const { faceGeo, backGeo, chromeMat, rimMat, faceMat, texture } = useMemo(() => {
    const fGeo = new THREE.PlaneGeometry(CARD_WIDTH - 0.08, CARD_HEIGHT - 0.08);
    const bGeo = new THREE.PlaneGeometry(CARD_WIDTH - 0.08, CARD_HEIGHT - 0.08);

    const cMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color("#f0f3fa"),
      metalness: 0.96,
      roughness: 0.1,
      clearcoat: 1.0,
      clearcoatRoughness: 0.1,
      envMapIntensity: 1.75,
    });

    const rMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color("#1a46f5"),
      transparent: true,
      opacity: 0.22,
      side: THREE.DoubleSide,
    });

    const tex = createBrowserCardTexture(project, null);
    const fMat = new THREE.MeshPhysicalMaterial({
      map: tex,
      metalness: 0.04,
      roughness: 0.22,
      clearcoat: 0.6,
      clearcoatRoughness: 0.18,
      transparent: true,
      opacity: 0.98,
    });

    return {
      faceGeo: fGeo,
      backGeo: bGeo,
      chromeMat: cMat,
      rimMat: rMat,
      faceMat: fMat,
      texture: tex,
    };
  }, [project]);

  // If a real previewImage URL is later provided in projects.ts, load & apply it automatically
  useEffect(() => {
    if (!project.previewImage) return;
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.src = project.previewImage;
    img.onload = () => {
      const updated = createBrowserCardTexture(project, img);
      const old = faceMat.map;
      faceMat.map = updated;
      faceMat.needsUpdate = true;
      old?.dispose();
    };
  }, [project, faceMat]);

  useEffect(() => {
    return () => {
      faceGeo.dispose();
      backGeo.dispose();
      chromeMat.dispose();
      rimMat.dispose();
      faceMat.dispose();
      texture.dispose();
    };
  }, [faceGeo, backGeo, chromeMat, rimMat, faceMat, texture]);

  useFrame((state, delta) => {
    const group = groupRef.current;
    if (!group) return;

    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const transition = reducedMotion ? 1 : transitionProgressRef.current;

    // Stage D (55% -> 88%): 4 browser cards emerge sequentially from the 4 orbital nodes
    const cardStart = 0.52 + index * 0.07;
    const assemble = Math.max(0, Math.min(1, (transition - cardStart) / 0.34));
    const easedAssemble = 1 - Math.pow(1 - assemble, 3);

    // 90-degree spacing around the elliptical circular carousel
    const slotAngle = index * (Math.PI / 2) + carouselAngleRef.current;
    const orbitX = Math.sin(slotAngle) * radiusX;
    const orbitZ = Math.cos(slotAngle) * radiusZ;

    // Normalized frontness [-1 (back) .. +1 (front facing camera)]
    const frontFactor = Math.cos(slotAngle);
    const depthScale = THREE.MathUtils.lerp(0.76, 1.06, (frontFactor + 1) * 0.5);

    const floatY = reducedMotion ? 0 : Math.sin(t * 0.9 + index * 1.57) * 0.055;
    const hoverPush = isSelected ? 0.52 : localHovered ? 0.24 : 0;

    // During assembly, cards expand outward from orbital nodes
    const targetX = orbitX * (0.4 + 0.6 * easedAssemble);
    const targetY = floatY + (1 - easedAssemble) * 0.35 + (isSelected ? 0.08 : 0);
    const targetZ = orbitZ * (0.4 + 0.6 * easedAssemble) + hoverPush;

    group.position.x = dampLerp(group.position.x, targetX, 6.2, dt);
    group.position.y = dampLerp(group.position.y, targetY, 6.2, dt);
    group.position.z = dampLerp(group.position.z, targetZ, 6.2, dt);

    // Keep every card's browser face oriented gracefully toward the viewer (never showing blank backs)
    const baseRotY = -Math.sin(slotAngle) * 0.44;
    const hoverTiltX = localHovered && !isDraggingRef.current ? -pointerTiltRef.current.y * 0.14 : 0;
    const hoverTiltY = localHovered && !isDraggingRef.current ? pointerTiltRef.current.x * 0.16 : 0;

    group.rotation.y = dampLerp(group.rotation.y, baseRotY + hoverTiltY, 6.0, dt);
    group.rotation.x = dampLerp(group.rotation.x, hoverTiltX, 6.0, dt);

    // Scale with depth, hover (+6.5%), selection (+12%), and subtle dim on other cards
    const mobileScale = isMobile ? 0.72 : 1.0;
    const focusBoost = isSelected ? 1.12 : localHovered ? 1.065 : anySelected || otherHovered ? 0.96 : 1.0;
    const targetScale = mobileScale * depthScale * focusBoost * easedAssemble;
    group.scale.setScalar(dampLerp(group.scale.x, Math.max(0.001, targetScale), 6.8, dt));

    // Opacity & chrome bevel highlight
    const depthAlpha = THREE.MathUtils.lerp(0.58, 1.0, (frontFactor + 1) * 0.5);
    const emphasisAlpha = isSelected || localHovered ? 1.0 : anySelected ? 0.65 : otherHovered ? 0.84 : depthAlpha;
    faceMat.opacity = dampLerp(faceMat.opacity, emphasisAlpha * easedAssemble, 6.0, dt);

    const targetEnv = isSelected || localHovered ? 2.55 : 1.75;
    chromeMat.envMapIntensity = dampLerp(chromeMat.envMapIntensity, targetEnv, 6.0, dt);

    const pulseRim = localHovered || isSelected ? 0.72 + Math.sin(t * 3.0) * 0.15 : 0.24 * depthAlpha;
    rimMat.opacity = dampLerp(rimMat.opacity, pulseRim * easedAssemble, 6.0, dt);
  });

  const handlePointerOver = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    if (isDraggingRef.current) return;
    setLocalHovered(true);
    document.body.style.cursor = "pointer";
    onHoverChange(project.id);
  };

  const handlePointerMove = (e: ThreeEvent<PointerEvent>) => {
    if (!groupRef.current) return;
    pointerTiltRef.current.x = THREE.MathUtils.clamp(
      e.point.x - groupRef.current.position.x,
      -1,
      1
    );
    pointerTiltRef.current.y = THREE.MathUtils.clamp(
      e.point.y - groupRef.current.position.y,
      -1,
      1
    );
  };

  const handlePointerOut = () => {
    setLocalHovered(false);
    pointerTiltRef.current = { x: 0, y: 0 };
    if (!isDraggingRef.current) {
      document.body.style.cursor = "auto";
    }
    onHoverChange(null);
  };

  const handlePointerDown = (e: ThreeEvent<PointerEvent>) => {
    dragStartRef.current = { x: e.clientX, y: e.clientY };
  };

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    // Only select if pointer didn't drag the carousel
    const moved = Math.hypot(
      e.clientX - dragStartRef.current.x,
      e.clientY - dragStartRef.current.y
    );
    if (moved < 8) {
      onSelect(project);
    }
  };

  return (
    <group
      ref={groupRef}
      onPointerOver={handlePointerOver}
      onPointerMove={handlePointerMove}
      onPointerOut={handlePointerOut}
      onPointerDown={handlePointerDown}
      onClick={handleClick}
    >
      <ProjectCardFrame chromeMat={chromeMat} rimMat={rimMat} />

      {/* Front Browser Face */}
      <mesh geometry={faceGeo} material={faceMat} position={[0, 0, 0.064]} />

      {/* Clean Metallic Back Face */}
      <mesh
        geometry={backGeo}
        material={chromeMat}
        position={[0, 0, -0.064]}
        rotation={[0, Math.PI, 0]}
      />
    </group>
  );
}
