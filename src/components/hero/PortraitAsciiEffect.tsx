"use client";

import { useEffect, useRef, type RefObject } from "react";

const ASCII_PALETTE = "@#%S?*+;:,.";

interface AsciiCell {
  x: number;
  y: number;
  charIndex: number;
  alpha: number;
  /** 0 = charcoal, 1 = mid-grey, 2 = white highlight, 3 = cobalt blue accent */
  tone: 0 | 1 | 2 | 3;
  revealThreshold: number;
  seed: number;
  offsetX: number;
  offsetY: number;
  driftVx: number;
  driftVy: number;
  willDrift: boolean;
}

export interface PortraitPointerLocal {
  x: number;
  y: number;
  inside: boolean;
}

interface PortraitAsciiEffectProps {
  src: string;
  active: boolean;
  localPointerRef: RefObject<PortraitPointerLocal>;
  reducedMotion: boolean;
  isMobile: boolean;
  onProgressChange?: (progress: number) => void;
}

export function PortraitAsciiEffect({
  src,
  active,
  localPointerRef,
  reducedMotion,
  isMobile,
  onProgressChange,
}: PortraitAsciiEffectProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const cellsRef = useRef<AsciiCell[]>([]);
  const imageRef = useRef<HTMLImageElement | null>(null);
  const activeRef = useRef(active);
  const progressRef = useRef(0);
  const rafRef = useRef<number | null>(null);
  const cellSizeRef = useRef(9);
  const dimsRef = useRef({ width: 0, height: 0, dpr: 1 });
  const exitBurstTimeRef = useRef(0);

  activeRef.current = active;

  // Rebuild cached ASCII grid from offscreen pixel buffer ONLY on load or resize
  const rebuildGrid = () => {
    const canvas = canvasRef.current;
    const img = imageRef.current;
    if (!canvas || !img || !img.complete || img.naturalWidth === 0) return;

    const rect = canvas.getBoundingClientRect();
    if (rect.width < 10 || rect.height < 10) return;

    const dpr = Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2);
    const width = Math.round(rect.width);
    const height = Math.round(rect.height);

    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    dimsRef.current = { width, height, dpr };

    // Responsive character density
    const cellSize = isMobile
      ? Math.max(9, Math.round(width / 46))
      : Math.max(8, Math.min(10, Math.round(width / 76)));
    cellSizeRef.current = cellSize;

    const cols = Math.floor(width / cellSize);
    const rows = Math.floor(height / cellSize);
    if (cols <= 0 || rows <= 0) return;

    // Sample image at grid resolution via offscreen canvas (object-fit: contain; object-position: bottom center)
    const offscreen = document.createElement("canvas");
    offscreen.width = cols;
    offscreen.height = rows;
    const octx = offscreen.getContext("2d", { willReadFrequently: true });
    if (!octx) return;

    const imgAspect = img.naturalWidth / img.naturalHeight;
    const boxAspect = cols / rows;
    let drawW = cols;
    let drawH = rows;
    let drawX = 0;
    let drawY = 0;

    if (imgAspect > boxAspect) {
      drawW = cols;
      drawH = cols / imgAspect;
      drawX = 0;
      drawY = rows - drawH; // object-bottom
    } else {
      drawH = rows;
      drawW = rows * imgAspect;
      drawX = (cols - drawW) * 0.5; // center
      drawY = 0;
    }

    octx.clearRect(0, 0, cols, rows);
    octx.drawImage(img, drawX, drawY, drawW, drawH);

    const { data } = octx.getImageData(0, 0, cols, rows);
    const cells: AsciiCell[] = [];
    const paletteMax = ASCII_PALETTE.length - 1;

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const idx = (r * cols + c) * 4;
        const alphaByte = data[idx + 3];
        // Strict alpha silhouette mask: no glyphs outside the person
        if (alphaByte < 42) continue;

        const red = data[idx];
        const green = data[idx + 1];
        const blue = data[idx + 2];
        const lum = (0.299 * red + 0.587 * green + 0.114 * blue) / 255;

        // Deterministic per-cell hash
        const hash = Math.sin(c * 12.9898 + r * 78.233) * 43758.5453;
        const seed = hash - Math.floor(hash);

        // Darker pixels map to denser characters (@ # % S), brighter to sparse (: , .)
        const charIndex = Math.min(
          paletteMax,
          Math.max(0, Math.round(lum * paletteMax))
        );

        let tone: 0 | 1 | 2 | 3 = 0;
        if (seed < 0.13 && lum > 0.12 && lum < 0.82) {
          tone = 3; // Electric cobalt-blue code glyph accent
        } else if (lum < 0.34) {
          tone = 0; // Deep charcoal
        } else if (lum < 0.72) {
          tone = 1; // Graphite
        } else {
          tone = 2; // Crisp white highlight
        }

        // Progressive wave reveal threshold (0..0.72)
        const ny = r / Math.max(1, rows);
        const revealThreshold = Math.min(0.72, ny * 0.42 + seed * 0.32);

        const angle = (seed - 0.5) * Math.PI * 2;
        const driftSpeed = 14 + seed * 28;

        cells.push({
          x: (c + 0.5) * cellSize,
          y: (r + 0.5) * cellSize,
          charIndex,
          alpha: alphaByte / 255,
          tone,
          revealThreshold,
          seed,
          offsetX: 0,
          offsetY: 0,
          driftVx: Math.cos(angle) * driftSpeed,
          driftVy: Math.sin(angle) * driftSpeed - 8,
          willDrift: seed > 0.76,
        });
      }
    }

    cellsRef.current = cells;
  };

  // Load portrait image & observe container resizing
  useEffect(() => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.src = src;
    imageRef.current = img;

    const handleLoad = () => {
      rebuildGrid();
    };

    if (img.complete && img.naturalWidth > 0) {
      rebuildGrid();
    } else {
      img.addEventListener("load", handleLoad);
    }

    const canvas = canvasRef.current;
    let ro: ResizeObserver | null = null;
    if (canvas && typeof ResizeObserver !== "undefined") {
      ro = new ResizeObserver(() => {
        rebuildGrid();
      });
      ro.observe(canvas);
    }

    return () => {
      img.removeEventListener("load", handleLoad);
      ro?.disconnect();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [src, isMobile]);

  // Trigger render loop whenever `active` changes
  useEffect(() => {
    if (!active && progressRef.current > 0.05) {
      exitBurstTimeRef.current = performance.now();
    }

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let lastTime = performance.now();

    const render = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const target = activeRef.current ? 1 : 0;
      const speed = target > progressRef.current ? 2.4 : 2.1; // ~420-480ms transition

      if (reducedMotion) {
        progressRef.current = target;
      } else {
        const diff = target - progressRef.current;
        if (Math.abs(diff) < 0.002) {
          progressRef.current = target;
        } else {
          progressRef.current += diff * Math.min(1, dt * speed * 2.8);
        }
      }

      const p = progressRef.current;
      onProgressChange?.(p);

      const { width, height, dpr } = dimsRef.current;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      const cells = cellsRef.current;
      if (p <= 0.002 || cells.length === 0) {
        if (target === 0) {
          rafRef.current = null;
          return;
        }
      } else {
        const fontSize = Math.max(8, Math.round(cellSizeRef.current * 1.05));
        ctx.font = `600 ${fontSize}px var(--font-geist-mono), ui-monospace, monospace`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";

        const ptr = localPointerRef.current;
        const interactRadius = isMobile ? 70 : 102;
        const interactRadiusSq = interactRadius * interactRadius;
        const timeSec = now * 0.001;
        const isExiting = !activeRef.current && p < 0.99;

        for (let i = 0; i < cells.length; i++) {
          const cell = cells[i];

          // Progressive reveal curve per cell
          const localReveal = Math.max(
            0,
            Math.min(1, (p - cell.revealThreshold * 0.65) / 0.45)
          );
          if (localReveal <= 0.01) continue;

          let charIdx = cell.charIndex;
          let targetOffX = 0;
          let targetOffY = 0;
          let localAlphaScale = 1;
          let forceBlue = false;

          // Local cursor interaction radius
          if (!reducedMotion && ptr.inside && activeRef.current) {
            const dx = cell.x - ptr.x;
            const dy = cell.y - ptr.y;
            const distSq = dx * dx + dy * dy;
            // Subtle organic irregularity on the interaction radius
            const wobble = 1 + 0.14 * Math.sin(cell.seed * 12 + timeSec * 2.5);
            const effRadiusSq = interactRadiusSq * wobble * wobble;

            if (distSq < effRadiusSq && distSq > 0.01) {
              const dist = Math.sqrt(distSq);
              const effRadius = interactRadius * wobble;
              const strength = 1 - dist / effRadius;

              // Gently scatter characters outward from cursor
              const push = strength * strength * 14;
              targetOffX = (dx / dist) * push;
              targetOffY = (dy / dist) * push;

              // Subtle glyph flicker inside cursor halo
              const flickerTick = Math.floor(timeSec * 10 + cell.seed * 19);
              if ((flickerTick + i) % 3 === 0) {
                charIdx = (charIdx + (flickerTick % 3) + 1) % ASCII_PALETTE.length;
              }

              // Softly dissolve core under cursor so the real photo peeks through
              localAlphaScale = 1 - strength * 0.55;
              if (strength > 0.35 && strength < 0.78 && cell.seed < 0.48) {
                forceBlue = true;
              }
            }
          }

          // Hover exit: selected characters gently drift away as fading particles
          if (!reducedMotion && isExiting && cell.willDrift) {
            const exitFactor = 1 - p;
            targetOffX += cell.driftVx * exitFactor;
            targetOffY += cell.driftVy * exitFactor;
          }

          // Smooth spring interpolation for offsets
          const spring = reducedMotion ? 1 : Math.min(1, dt * 11);
          cell.offsetX += (targetOffX - cell.offsetX) * spring;
          cell.offsetY += (targetOffY - cell.offsetY) * spring;

          const drawX = cell.x + cell.offsetX;
          const drawY = cell.y + cell.offsetY;
          const alpha = cell.alpha * localReveal * localAlphaScale;
          if (alpha <= 0.02) continue;

          if (forceBlue || cell.tone === 3) {
            ctx.fillStyle = `rgba(26, 70, 245, ${Math.min(1, alpha * 0.95)})`;
          } else if (cell.tone === 0) {
            ctx.fillStyle = `rgba(15, 16, 20, ${Math.min(1, alpha * 0.94)})`;
          } else if (cell.tone === 1) {
            ctx.fillStyle = `rgba(52, 55, 64, ${Math.min(1, alpha * 0.85)})`;
          } else {
            ctx.fillStyle = `rgba(248, 249, 252, ${Math.min(1, alpha * 0.92)})`;
          }

          ctx.fillText(ASCII_PALETTE[charIdx], drawX, drawY);
        }
      }

      // Continue loop while active or animating back to 0
      if (activeRef.current || progressRef.current > 0.002) {
        rafRef.current = requestAnimationFrame(render);
      } else {
        rafRef.current = null;
      }
    };

    if (active || progressRef.current > 0.002) {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      rafRef.current = requestAnimationFrame(render);
    }

    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [active, isMobile, localPointerRef, onProgressChange, reducedMotion]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full"
    />
  );
}
