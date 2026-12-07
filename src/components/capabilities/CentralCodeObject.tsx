"use client";

import { useEffect, useMemo, useRef, type RefObject } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { dampLerp } from "@/lib/HeroParallax";

interface CentralCodeObjectProps {
  pointerRef: RefObject<{ x: number; y: number; active: boolean }>;
  ecosystemOffset: [number, number, number];
  centralProximityRef: RefObject<number>;
  transitionProgressRef: RefObject<number>;
  capabilitiesExitRef?: RefObject<number>;
  reducedMotion: boolean;
  isMobile: boolean;
}

/**
 * Clean, bold architectural `<` / `>` chevron geometry for the central 3D code sculpture.
 */
function createBoldChevronShape(direction: -1 | 1): THREE.Shape {
  const s = new THREE.Shape();
  const w = 0.28;
  const h = 0.3;
  const t = 0.095;

  if (direction === -1) {
    // "<"
    s.moveTo(w * 0.52, h);
    s.lineTo(-w * 0.56, 0);
    s.lineTo(w * 0.52, -h);
    s.lineTo(w * 0.52 + t, -h + t * 0.62);
    s.lineTo(-w * 0.56 + t * 1.18, 0);
    s.lineTo(w * 0.52 + t, h - t * 0.62);
    s.closePath();
  } else {
    // ">"
    s.moveTo(-w * 0.52, h);
    s.lineTo(w * 0.56, 0);
    s.lineTo(-w * 0.52, -h);
    s.lineTo(-w * 0.52 - t, -h + t * 0.62);
    s.lineTo(w * 0.56 - t * 1.18, 0);
    s.lineTo(-w * 0.52 - t, h - t * 0.62);
    s.closePath();
  }
  return s;
}

function createBoldSlashShape(): THREE.Shape {
  const s = new THREE.Shape();
  const halfW = 0.048;
  const tilt = 0.135;
  const h = 0.4;
  s.moveTo(tilt - halfW, h);
  s.lineTo(tilt + halfW, h);
  s.lineTo(-tilt + halfW, -h);
  s.lineTo(-tilt - halfW, -h);
  s.closePath();
  return s;
}

function createChromeFrameTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, 0, 512);
    grad.addColorStop(0.0, "#f8faff");
    grad.addColorStop(0.2, "#e1e7f4");
    grad.addColorStop(0.36, "#2454ff");
    grad.addColorStop(0.5, "#153ee8");
    grad.addColorStop(0.66, "#dde4f5");
    grad.addColorStop(0.84, "#c2cbde");
    grad.addColorStop(1.0, "#f8faff");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 512);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Central 3D Coding Sculpture:
 * - Foreground: Large, bold, beveled electric-cobalt 3D `</>` symbol at z = +0.58.
 * - Background Frame: Polished chrome & cobalt orbital ring at z = -0.34, framing
 *   the symbol cleanly without ever crossing in front of or obscuring it.
 * - Signature proximity interaction: symbol tilts toward cursor, highlights brighten,
 *   and the framing ring responds with a subtle counter-rotation.
 */
export function CentralCodeObject({
  pointerRef,
  ecosystemOffset,
  centralProximityRef,
  transitionProgressRef,
  capabilitiesExitRef,
  reducedMotion,
  isMobile,
}: CentralCodeObjectProps) {
  const rootRef = useRef<THREE.Group>(null);
  const symbolRef = useRef<THREE.Group>(null);
  const ringGroupRef = useRef<THREE.Group>(null);
  const { viewport } = useThree();

  const {
    ringGeo,
    innerBevelGeo,
    leftGeo,
    slashGeo,
    rightGeo,
    ringMat,
    cobaltSymbolMat,
    ringTexture,
  } = useMemo(() => {
    const rGeo = new THREE.TorusGeometry(0.98, 0.165, 64, 144);
    const iGeo = new THREE.TorusGeometry(0.98, 0.042, 24, 96);

    const extrudeOpts: THREE.ExtrudeGeometryOptions = {
      depth: 0.14,
      bevelEnabled: true,
      bevelThickness: 0.04,
      bevelSize: 0.03,
      bevelSegments: 6,
    };

    const lGeo = new THREE.ExtrudeGeometry(createBoldChevronShape(-1), extrudeOpts);
    lGeo.center();
    lGeo.computeVertexNormals();

    const sGeo = new THREE.ExtrudeGeometry(createBoldSlashShape(), extrudeOpts);
    sGeo.center();
    sGeo.computeVertexNormals();

    const riGeo = new THREE.ExtrudeGeometry(createBoldChevronShape(1), extrudeOpts);
    riGeo.center();
    riGeo.computeVertexNormals();

    const rTex = createChromeFrameTexture();
    const rMat = new THREE.MeshPhysicalMaterial({
      map: rTex,
      color: new THREE.Color("#ffffff"),
      metalness: 1.0,
      roughness: 0.11,
      clearcoat: 0.94,
      clearcoatRoughness: 0.12,
      envMapIntensity: 1.75,
    });

    const cMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color("#1d4dff"),
      emissive: new THREE.Color("#1032cc"),
      emissiveIntensity: 0.34,
      metalness: 0.56,
      roughness: 0.14,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08,
      envMapIntensity: 1.75,
    });

    return {
      ringGeo: rGeo,
      innerBevelGeo: iGeo,
      leftGeo: lGeo,
      slashGeo: sGeo,
      rightGeo: riGeo,
      ringMat: rMat,
      cobaltSymbolMat: cMat,
      ringTexture: rTex,
    };
  }, []);

  useEffect(() => {
    return () => {
      ringGeo.dispose();
      innerBevelGeo.dispose();
      leftGeo.dispose();
      slashGeo.dispose();
      rightGeo.dispose();
      ringMat.dispose();
      cobaltSymbolMat.dispose();
      ringTexture.dispose();
    };
  }, [
    ringGeo,
    innerBevelGeo,
    leftGeo,
    slashGeo,
    rightGeo,
    ringMat,
    cobaltSymbolMat,
    ringTexture,
  ]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const ptr = pointerRef.current;
    const progress = reducedMotion ? 1 : transitionProgressRef.current;

    // Compute world-space cursor distance to the central </> sculpture
    const worldCursorX = ptr.x * (viewport.width * 0.5) - ecosystemOffset[0];
    const worldCursorY = ptr.y * (viewport.height * 0.5) - ecosystemOffset[1];
    const dist = Math.hypot(worldCursorX, worldCursorY);
    const proximity =
      ptr.active && !reducedMotion && !isMobile
        ? Math.max(0, 1 - dist / 2.2)
        : 0;

    centralProximityRef.current = dampLerp(
      centralProximityRef.current,
      proximity,
      5.5,
      dt
    );
    const prox = centralProximityRef.current;

    const reveal = Math.max(0, Math.min(1, (progress - 0.12) / 0.58));

    if (rootRef.current) {
      const baseScale = isMobile ? 0.68 : 1.0;
      const targetScale = baseScale * (0.62 + 0.38 * reveal);
      rootRef.current.scale.setScalar(
        dampLerp(rootRef.current.scale.x, targetScale, 5.5, dt)
      );

      const floatY = reducedMotion ? 0 : Math.sin(t * 0.8) * 0.06;
      rootRef.current.position.y = dampLerp(
        rootRef.current.position.y,
        floatY + ptr.y * 0.08,
        3.8,
        dt
      );
      rootRef.current.position.x = dampLerp(
        rootRef.current.position.x,
        ptr.x * 0.1,
        3.8,
        dt
      );
    }

    // Foreground </> symbol: gently tilts toward cursor & brightens highlights on proximity
    if (symbolRef.current) {
      const idleRy = reducedMotion ? 0 : Math.sin(t * 0.45) * 0.12;
      const idleRx = reducedMotion ? 0 : Math.cos(t * 0.38) * 0.05;
      const spinEntry = (1 - reveal) * 0.75;

      const targetRy = idleRy + spinEntry + THREE.MathUtils.clamp(worldCursorX, -1.5, 1.5) * 0.16 * (0.35 + prox);
      const targetRx = idleRx - THREE.MathUtils.clamp(worldCursorY, -1.5, 1.5) * 0.14 * (0.35 + prox);

      symbolRef.current.rotation.y = dampLerp(symbolRef.current.rotation.y, targetRy, 5.0, dt);
      symbolRef.current.rotation.x = dampLerp(symbolRef.current.rotation.x, targetRx, 5.0, dt);
      symbolRef.current.position.y =
        0.16 + (reducedMotion ? 0 : Math.sin(t * 1.1 + 0.4) * 0.04) + prox * 0.05;
    }

    // Brighten cobalt metallic highlights subtly when cursor approaches
    cobaltSymbolMat.emissiveIntensity = dampLerp(
      cobaltSymbolMat.emissiveIntensity,
      0.34 + prox * 0.36,
      5.0,
      dt
    );
    cobaltSymbolMat.envMapIntensity = dampLerp(
      cobaltSymbolMat.envMapIntensity,
      1.75 + prox * 0.65,
      5.0,
      dt
    );

    // Background framing chrome ring: expands & tilts horizontally as Capabilities morphs into Selected Work
    if (ringGroupRef.current) {
      const exitMorph = reducedMotion ? 0 : (capabilitiesExitRef?.current ?? 0);
      const counterZ = -THREE.MathUtils.clamp(worldCursorX, -1.5, 1.5) * 0.14 * prox;
      const counterY = -THREE.MathUtils.clamp(worldCursorX, -1.5, 1.5) * 0.12 * prox;
      const idleRotZ = reducedMotion ? 0 : t * 0.14;

      ringGroupRef.current.rotation.x = dampLerp(
        ringGroupRef.current.rotation.x,
        0.62 + exitMorph * 0.72 + ptr.y * 0.1,
        3.2,
        dt
      );
      ringGroupRef.current.rotation.y = dampLerp(
        ringGroupRef.current.rotation.y,
        0.18 + counterY,
        3.2,
        dt
      );
      ringGroupRef.current.rotation.z = idleRotZ + counterZ;
      ringGroupRef.current.scale.setScalar(
        dampLerp(ringGroupRef.current.scale.x, 1 + exitMorph * 0.42, 4.0, dt)
      );
    }
  });

  return (
    <group ref={rootRef}>
      {/* Layer 3: Sculptural chrome & cobalt orbital ring framing the symbol from BEHIND (z = -0.34) */}
      <group ref={ringGroupRef} position={[0, -0.06, -0.34]} rotation={[0.62, 0.18, 0]}>
        <mesh geometry={ringGeo} material={ringMat} scale={[1.08, 1.02, 0.9]} />
        <mesh
          geometry={innerBevelGeo}
          material={cobaltSymbolMat}
          position={[0, 0, 0.04]}
          scale={[0.9, 0.85, 0.9]}
        />
      </group>

      {/* Layer 4 (FOREGROUND): Bold, unmistakable 3D electric-cobalt </> symbol (z = +0.58) */}
      <group ref={symbolRef} position={[0, 0.16, 0.58]} scale={1.12}>
        <mesh geometry={leftGeo} material={cobaltSymbolMat} position={[-0.44, 0, 0]} />
        <mesh geometry={slashGeo} material={cobaltSymbolMat} position={[0, 0.01, 0.03]} />
        <mesh geometry={rightGeo} material={cobaltSymbolMat} position={[0.44, 0, 0]} />
      </group>
    </group>
  );
}
