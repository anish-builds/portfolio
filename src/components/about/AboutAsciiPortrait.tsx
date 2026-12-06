"use client";

import { useEffect, useRef } from "react";
import { siteConfig } from "@/config/site";

// High-resolution character ramp from densest dark ink to lightest highlight
const ASCII_RAMP = "@#%8&S?*+=:. ";

interface CachedGlyph {
  x: number;
  y: number;
  char: string;
  lum: number;
  alpha: number;
  isCobalt: boolean;
  seed: number;
}

interface AboutAsciiPortraitProps {
  className?: string;
  isMobile?: boolean;
  reducedMotion?: boolean;
}

/**
 * Genuine image-to-ASCII portrait renderer for Section 02 (About Me).
 * Samples pixels once per load/resize via an offscreen canvas, strictly masked by
 * the original portrait's alpha channel, with organic feathered bottom fade and
 * subtle cobalt-blue code glyph accents.
 */
export function AboutAsciiPortrait({
  className = "",
  isMobile = false,
  reducedMotion = false,
}: AboutAsciiPortraitProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);
  const glyphsRef = useRef<CachedGlyph[]>([]);
  const dimsRef = useRef({ width: 0, height: 0, dpr: 1, fontSize: 7 });
  const pointerRef = useRef({ x: -999, y: -999, active: false });
  const rafRef = useRef<number | null>(null);

  const drawFrame = (timeMs = 0) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const { width, height, dpr, fontSize } = dimsRef.current;
    const glyphs = glyphsRef.current;
    if (width === 0 || height === 0 || glyphs.length === 0) return;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);

    ctx.font = `600 ${fontSize}px var(--font-geist-mono), ui-monospace, SFMono-Regular, monospace`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    const ptr = pointerRef.current;
    const interactR = isMobile ? 55 : 82;
    const interactRSq = interactR * interactR;
    const t = timeMs * 0.001;

    for (let i = 0; i < glyphs.length; i++) {
      const g = glyphs[i];
      let ch = g.char;
      let dx = 0;
      let dy = 0;
      let blueBoost = g.isCobalt;

      if (!reducedMotion && ptr.active) {
        const vx = g.x - ptr.x;
        const vy = g.y - ptr.y;
        const distSq = vx * vx + vy * vy;
        if (distSq < interactRSq && distSq > 0.01) {
          const dist = Math.sqrt(distSq);
          const strength = 1 - dist / interactR;
          dx = (vx / dist) * strength * 6.5;
          dy = (vy / dist) * strength * 6.5;
          if (strength > 0.35 && (Math.floor(t * 9 + g.seed * 17) + i) % 4 === 0) {
            const altIdx = Math.floor(
              ((g.seed * 13 + t * 5) % 1) * (ASCII_RAMP.length - 2)
            );
            ch = ASCII_RAMP[Math.max(0, altIdx)];
          }
          if (strength > 0.45 && g.seed < 0.35) {
            blueBoost = true;
          }
        }
      }

      if (blueBoost) {
        ctx.fillStyle = `rgba(26, 70, 245, ${(g.alpha * 0.92).toFixed(3)})`;
      } else {
        // Map luminance to crisp editorial ink tones (deep charcoal -> soft mid-grey)
        const ink = Math.round(14 + g.lum * 118);
        const opacity = Math.min(1, g.alpha * (1.02 - g.lum * 0.32));
        ctx.fillStyle = `rgba(${ink}, ${ink + 1}, ${ink + 4}, ${opacity.toFixed(3)})`;
      }

      ctx.fillText(ch, g.x + dx, g.y + dy);
    }
  };

  const rebuildGrid = () => {
    const canvas = canvasRef.current;
    const img = imgRef.current;
    if (!canvas || !img || !img.complete || img.naturalWidth === 0) return;

    const rect = canvas.getBoundingClientRect();
    if (rect.width < 20 || rect.height < 20) return;

    const dpr = Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2);
    const width = Math.round(rect.width);
    const height = Math.round(rect.height);

    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);

    // Tight editorial character pitch for sharp sunglasses, hair, and facial detail
    const cellW = isMobile
      ? Math.max(5.5, width / 62)
      : Math.max(6.2, Math.min(7.8, width / 84));
    const cellH = cellW * 1.16;
    const fontSize = Math.max(6, Math.round(cellW * 1.18));

    dimsRef.current = { width, height, dpr, fontSize };

    const cols = Math.floor(width / cellW);
    const rows = Math.floor(height / cellH);
    if (cols <= 0 || rows <= 0) return;

    const offscreen = document.createElement("canvas");
    offscreen.width = cols;
    offscreen.height = rows;
    const octx = offscreen.getContext("2d", { willReadFrequently: true });
    if (!octx) return;

    // Fit portrait cleanly with object-fit: contain (bottom-centered)
    const imgAspect = img.naturalWidth / img.naturalHeight;
    const boxAspect = (cols * cellW) / (rows * cellH);
    let drawW = cols;
    let drawH = rows;
    let drawX = 0;
    let drawY = 0;

    if (imgAspect > boxAspect) {
      drawW = cols;
      drawH = (cols * cellW) / (imgAspect * cellH);
      drawX = 0;
      drawY = (rows - drawH) * 0.55;
    } else {
      drawH = rows;
      drawW = (rows * cellH * imgAspect) / cellW;
      drawX = (cols - drawW) * 0.5;
      drawY = 0;
    }

    octx.clearRect(0, 0, cols, rows);
    octx.drawImage(img, drawX, drawY, drawW, drawH);

    const { data } = octx.getImageData(0, 0, cols, rows);
    const glyphs: CachedGlyph[] = [];
    const rampMax = ASCII_RAMP.length - 1;

    for (let r = 0; r < rows; r++) {
      const ny = r / Math.max(1, rows);
      for (let c = 0; c < cols; c++) {
        const idx = (r * cols + c) * 4;
        const alphaByte = data[idx + 3];
        // Strict alpha silhouette mask — no characters outside the portrait
        if (alphaByte < 36) continue;

        const red = data[idx];
        const green = data[idx + 1];
        const blue = data[idx + 2];

        // Enhance contrast slightly so sunglasses, hair, and facial contours pop cleanly
        let lum = (0.299 * red + 0.587 * green + 0.114 * blue) / 255;
        lum = Math.max(0, Math.min(1, (lum - 0.5) * 1.18 + 0.5));

        const hash = Math.sin(c * 12.9898 + r * 78.233) * 43758.5453;
        const seed = hash - Math.floor(hash);

        // Soft organic feathered dissolve near the bottom 16% & far lower sides (matching reference)
        const nx = c / Math.max(1, cols);
        const edgeDist = Math.min(nx, 1 - nx);
        let fadeAlpha = alphaByte / 255;

        if (ny > 0.82) {
          const bottomFactor = (ny - 0.82) / 0.18; // 0..1
          if (seed < bottomFactor * 0.72) continue;
          fadeAlpha *= Math.max(0.15, 1 - bottomFactor * 0.75);
        }
        if (ny > 0.55 && edgeDist < 0.16) {
          const sideFactor = (0.16 - edgeDist) / 0.16;
          if (seed < sideFactor * 0.55) continue;
          fadeAlpha *= Math.max(0.25, 1 - sideFactor * 0.55);
        }

        const charIdx = Math.min(rampMax - 1, Math.max(0, Math.round(lum * (rampMax - 1))));
        const char = ASCII_RAMP[charIdx];
        if (char === " ") continue;

        // Restrained cobalt-blue glyph accents along midtone/edge areas
        const isCobalt =
          (seed < 0.065 && lum > 0.18 && lum < 0.88) ||
          (ny > 0.55 && edgeDist < 0.22 && seed < 0.14);

        glyphs.push({
          x: (c + 0.5) * cellW,
          y: (r + 0.5) * cellH,
          char,
          lum,
          alpha: fadeAlpha,
          isCobalt,
          seed,
        });
      }
    }

    glyphsRef.current = glyphs;
    drawFrame(performance.now());
  };

  useEffect(() => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.src = siteConfig.hero.portraitSrc;
    imgRef.current = img;

    const handleLoad = () => rebuildGrid();
    if (img.complete && img.naturalWidth > 0) {
      rebuildGrid();
    } else {
      img.addEventListener("load", handleLoad);
    }

    const canvas = canvasRef.current;
    let ro: ResizeObserver | null = null;
    if (canvas && typeof ResizeObserver !== "undefined") {
      ro = new ResizeObserver(() => rebuildGrid());
      ro.observe(canvas);
    }

    return () => {
      img.removeEventListener("load", handleLoad);
      ro?.disconnect();
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isMobile, reducedMotion]);

  const startLoop = () => {
    if (rafRef.current !== null || reducedMotion) return;
    const step = (now: number) => {
      drawFrame(now);
      if (pointerRef.current.active) {
        rafRef.current = requestAnimationFrame(step);
      } else {
        rafRef.current = null;
      }
    };
    rafRef.current = requestAnimationFrame(step);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (reducedMotion || isMobile) return;
    const rect = e.currentTarget.getBoundingClientRect();
    pointerRef.current.x = e.clientX - rect.left;
    pointerRef.current.y = e.clientY - rect.top;
    pointerRef.current.active = true;
    startLoop();
  };

  const handlePointerLeave = () => {
    pointerRef.current.active = false;
    pointerRef.current.x = -999;
    pointerRef.current.y = -999;
    drawFrame(performance.now());
  };

  return (
    <canvas
      ref={canvasRef}
      role="img"
      aria-label="ASCII character portrait of Anish Dahal"
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={`block h-full w-full cursor-crosshair select-none ${className}`}
    />
  );
}
