"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import { Canvas } from "@react-three/fiber";
import * as THREE from "three";
import { StudioEnvironment } from "@/components/three/StudioEnvironment";
import { CentralCodeObject } from "./CentralCodeObject";
import { TechnologyOrbit } from "./TechnologyOrbit";
import { TechnologyTile } from "./TechnologyTile";
import { ParticleNetwork } from "./ParticleNetwork";
import {
  TECH_TILES,
  type CapabilityCategoryId,
  type TechTileSpec,
} from "./capabilitiesData";

interface TechnologySceneProps {
  pointerRef: RefObject<{ x: number; y: number; active: boolean }>;
  transitionProgressRef: RefObject<number>;
  capabilitiesExitRef?: RefObject<number>;
  activeCategory: CapabilityCategoryId | null;
  selectedTech: TechTileSpec | null;
  isVisible: boolean;
  isMobile: boolean;
  isTablet: boolean;
  reducedMotion: boolean;
  onSelectTech: (spec: TechTileSpec) => void;
  onClearSelection: () => void;
  onHoverTech: (spec: TechTileSpec | null) => void;
}

export function TechnologyScene({
  pointerRef,
  transitionProgressRef,
  capabilitiesExitRef,
  activeCategory,
  selectedTech,
  isVisible,
  isMobile,
  isTablet,
  reducedMotion,
  onSelectTech,
  onClearSelection,
  onHoverTech,
}: TechnologySceneProps) {
  const [webglReady, setWebglReady] = useState(true);
  const hoveredTileRef = useRef<{ id: string | null; x: number; y: number; z: number }>({
    id: null,
    x: 0,
    y: 0,
    z: 0,
  });
  const centralProximityRef = useRef(0);
  const clickBurstRef = useRef({ x: 0, y: 0, z: 0, nonce: 0 });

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

  const visibleTiles = isMobile
    ? TECH_TILES.filter((t) => t.showOnMobile)
    : isTablet
      ? TECH_TILES.filter((t) => t.showOnTablet)
      : TECH_TILES;

  if (!webglReady) {
    return (
      <div className="flex h-full w-full items-center justify-center p-6">
        <div className="flex flex-wrap justify-center gap-2.5">
          {visibleTiles.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => onSelectTech(t)}
              className="rounded-xl border border-black/12 bg-white/70 px-3.5 py-2 font-mono-tech text-xs font-medium text-[#111114] hover:border-[#1a46f5]"
            >
              {t.name}
            </button>
          ))}
        </div>
      </div>
    );
  }

  const ecosystemOffset: [number, number, number] = isMobile
    ? [0, 0.05, 0]
    : isTablet
      ? [1.15, 0.1, 0]
      : [1.72, 0.06, 0];

  return (
    <Canvas
      dpr={isMobile ? [1, 1.35] : [1, 1.85]}
      frameloop={isVisible ? "always" : "demand"}
      camera={{
        position: [0, 0, isMobile ? 9.4 : 8.5],
        fov: 36,
        near: 0.1,
        far: 45,
      }}
      onPointerMissed={() => onClearSelection()}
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
      <group position={ecosystemOffset}>
        {/* Layer 1: Background orbital paths */}
        <TechnologyOrbit
          pointerRef={pointerRef}
          transitionProgressRef={transitionProgressRef}
          reducedMotion={reducedMotion}
          isMobile={isMobile}
        />

        {/* Layer 2: Interactive particle network & click bursts */}
        <ParticleNetwork
          pointerRef={pointerRef}
          ecosystemOffset={ecosystemOffset}
          hoveredTileRef={hoveredTileRef}
          centralProximityRef={centralProximityRef}
          clickBurstRef={clickBurstRef}
          transitionProgressRef={transitionProgressRef}
          reducedMotion={reducedMotion}
          isMobile={isMobile}
        />

        {/* Layer 2.5: Floating beveled 3D technology tiles with magnetic field physics */}
        {visibleTiles.map((spec, idx) => (
          <TechnologyTile
            key={spec.id}
            spec={spec}
            index={idx}
            ecosystemOffset={ecosystemOffset}
            pointerRef={pointerRef}
            activeCategory={activeCategory}
            selectedId={selectedTech?.id ?? null}
            hoveredTileRef={hoveredTileRef}
            clickBurstRef={clickBurstRef}
            transitionProgressRef={transitionProgressRef}
            capabilitiesExitRef={capabilitiesExitRef}
            reducedMotion={reducedMotion}
            isMobile={isMobile}
            onSelect={onSelectTech}
            onHoverChange={onHoverTech}
          />
        ))}

        {/* Layer 3 & 4: Framing chrome ring (behind) + bold foreground electric-cobalt </> sculpture */}
        <CentralCodeObject
          pointerRef={pointerRef}
          ecosystemOffset={ecosystemOffset}
          centralProximityRef={centralProximityRef}
          transitionProgressRef={transitionProgressRef}
          capabilitiesExitRef={capabilitiesExitRef}
          reducedMotion={reducedMotion}
          isMobile={isMobile}
        />
      </group>
    </Canvas>
  );
}
