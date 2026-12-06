"use client";

import { Environment, Lightformer } from "@react-three/drei";

export function StudioEnvironment() {
  return (
    <>
      {/* Bright editorial base illumination matching the warm-grey backdrop */}
      <ambientLight intensity={0.95} color="#f8f9fc" />
      <directionalLight
        position={[-5, 8, 7]}
        intensity={2.1}
        color="#ffffff"
      />
      <directionalLight
        position={[6, 3, 6]}
        intensity={1.35}
        color="#e6eeff"
      />
      <directionalLight
        position={[1, -5, 5]}
        intensity={0.8}
        color="#eef1f6"
      />
      <pointLight
        position={[4.0, 2.2, 4.0]}
        intensity={2.2}
        color="#2a5cff"
        distance={14}
      />
      <pointLight
        position={[-2.0, 2.2, 3.0]}
        intensity={1.6}
        color="#2454ff"
        distance={10}
      />

      {/* Bright studio HDRI lightformers — no harsh black front blocks so chrome stays liquid-silver */}
      <Environment resolution={256} frames={1}>
        {/* Broad bright studio ceiling softbox */}
        <Lightformer
          form="rect"
          intensity={4.2}
          color="#ffffff"
          scale={[18, 10, 1]}
          position={[0, 8, 2]}
          rotation={[Math.PI / 2, 0, 0]}
        />
        {/* Bright front-left key softbox */}
        <Lightformer
          form="rect"
          intensity={3.8}
          color="#fbfcff"
          scale={[10, 10, 1]}
          position={[-6, 3, 7]}
          rotation={[0, Math.PI / 4, 0]}
        />
        {/* Bright right fill softbox */}
        <Lightformer
          form="rect"
          intensity={4.4}
          color="#ffffff"
          scale={[8, 12, 1]}
          position={[8, 2, 4]}
          rotation={[0, -Math.PI / 2.5, 0]}
        />
        {/* Soft cool-silver studio bounce walls (never dark black) for bright editorial chrome */}
        <Lightformer
          form="rect"
          intensity={2.1}
          color="#c9d0de"
          scale={[16, 12, 1]}
          position={[-9, -1, 0]}
          rotation={[0, Math.PI / 2, 0]}
        />
        <Lightformer
          form="rect"
          intensity={1.9}
          color="#d5dbe8"
          scale={[18, 12, 1]}
          position={[0, 0, -9]}
          rotation={[0, 0, 0]}
        />
        <Lightformer
          form="rect"
          intensity={1.4}
          color="#b2bacb"
          scale={[16, 6, 1]}
          position={[0, -4, 7]}
          rotation={[0, Math.PI, 0]}
        />
        {/* Electric cobalt-blue reflection bands */}
        <Lightformer
          form="rect"
          intensity={7.5}
          color="#1a4aff"
          scale={[9, 3.2, 1]}
          position={[5, 4.5, 4]}
          rotation={[0.35, -0.65, 0.28]}
        />
        <Lightformer
          form="ring"
          intensity={6.2}
          color="#2859ff"
          scale={5.5}
          position={[-4, 4, 5]}
          rotation={[0.25, 0.55, 0]}
        />
        <Lightformer
          form="rect"
          intensity={4.8}
          color="#1440eb"
          scale={[8, 2.5, 1]}
          position={[3, -4.5, 4.5]}
          rotation={[-0.75, -0.2, 0]}
        />
        {/* Bright warm-grey studio floor bounce */}
        <Lightformer
          form="rect"
          intensity={2.4}
          color="#ededeb"
          scale={[22, 22, 1]}
          position={[0, -7, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
        />
      </Environment>
    </>
  );
}
