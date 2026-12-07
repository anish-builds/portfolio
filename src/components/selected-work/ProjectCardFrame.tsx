"use client";

import { useEffect, useMemo } from "react";
import * as THREE from "three";

export const CARD_WIDTH = 2.75;
export const CARD_HEIGHT = 2.02;
export const CARD_RADIUS = 0.14;

function createRoundedRectShape(w: number, h: number, r: number): THREE.Shape {
  const s = new THREE.Shape();
  const hw = w / 2;
  const hh = h / 2;
  s.moveTo(-hw + r, -hh);
  s.lineTo(hw - r, -hh);
  s.quadraticCurveTo(hw, -hh, hw, -hh + r);
  s.lineTo(hw, hh - r);
  s.quadraticCurveTo(hw, hh, hw - r, hh);
  s.lineTo(-hw + r, hh);
  s.quadraticCurveTo(-hw, hh, -hw, hh - r);
  s.lineTo(-hw, -hh + r);
  s.quadraticCurveTo(-hw, -hh, -hw + r, -hh);
  return s;
}

function createBevelFrameGeometry(w: number, h: number, r: number): THREE.ExtrudeGeometry {
  const outer = createRoundedRectShape(w, h, r);
  const geo = new THREE.ExtrudeGeometry(outer, {
    depth: 0.06,
    bevelEnabled: true,
    bevelThickness: 0.032,
    bevelSize: 0.028,
    bevelSegments: 5,
  });
  geo.center();
  geo.computeVertexNormals();
  return geo;
}

function createCobaltRimGeometry(w: number, h: number, r: number): THREE.BufferGeometry {
  const outer = createRoundedRectShape(w + 0.06, h + 0.06, r + 0.02);
  const inner = createRoundedRectShape(w - 0.01, h - 0.01, r);
  outer.holes.push(inner);
  const geo = new THREE.ShapeGeometry(outer, 16);
  geo.center();
  return geo;
}

interface ProjectCardFrameProps {
  chromeMat: THREE.MeshPhysicalMaterial;
  rimMat: THREE.MeshBasicMaterial;
}

/**
 * Physical 3D beveled metallic chrome browser-window frame + subtle cobalt rim highlight.
 */
export function ProjectCardFrame({ chromeMat, rimMat }: ProjectCardFrameProps) {
  const { frameGeo, rimGeo } = useMemo(() => {
    return {
      frameGeo: createBevelFrameGeometry(CARD_WIDTH, CARD_HEIGHT, CARD_RADIUS),
      rimGeo: createCobaltRimGeometry(CARD_WIDTH, CARD_HEIGHT, CARD_RADIUS),
    };
  }, []);

  useEffect(() => {
    return () => {
      frameGeo.dispose();
      rimGeo.dispose();
    };
  }, [frameGeo, rimGeo]);

  return (
    <group>
      {/* Polished silver/chrome beveled browser frame */}
      <mesh geometry={frameGeo} material={chromeMat} />
      {/* Subtle cobalt-blue edge highlight rim */}
      <mesh geometry={rimGeo} material={rimMat} position={[0, 0, 0.048]} />
    </group>
  );
}
