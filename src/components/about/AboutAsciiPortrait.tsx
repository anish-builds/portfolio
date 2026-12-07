"use client";

import { useEffect, useRef } from "react";
import { siteConfig } from "@/config/site";

// Dense-to-light monospace character ramp matching exact tonal weight
const ASCII_RAMP = "@#%8&S$?*+=:;. ";

interface CachedGlyph {
  x: number;
  y: number;
  nx: number;
  ny: number;
  charIdx: number;
  lum: number;
  alpha: number;
  isCobalt: boolean;
  isFaceRegion: boolean;
  seed: number;
}

interface MicroSpark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
}

interface AboutAsciiPortraitProps {
  className?: string;
  isMobile?: boolean;
  reducedMotion?: boolean;
  /** Shared blend parameter (0 = pure monochrome photo, 1 = full two-layer ASCII portrait) */
  asciiProgress?: number;
}

/**
 * Perceptual luminance curve tailored to Anish's monochrome portrait:
 * keeps sunglasses & dark hair deep and crisp, preserves nose/jawline midtones,
 * and keeps lit skin clean without muddy over-inking.
 */
function mapPortraitLuminance(r: number, g: number, b: number): number {
  const raw = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  const gamma = Math.pow(Math.max(0, Math.min(1, raw)), 0.9);
  // Subtle S-curve contrast around midtones
  const contrasted = (gamma - 0.48) * 1.24 + 0.48;
  return Math.max(0, Math.min(1, contrasted));
}

/**
 * High-accuracy Two-Layer ASCII Portrait Renderer for Section 02 (About Me).
 *
 * Layer 1: Original transparent monochrome photograph (30-34% opacity in ASCII mode)
 *          preserving unmistakable facial identity, sunglasses shape, nose, jawline, and hair.
 * Layer 2: High-resolution pixel-sampled ASCII canvas (128-140 cols desktop, ~82 cols mobile)
 *          locked 1:1 to the photograph with strict alpha-mask silhouette and soft shoulder dissolve.
 */
export function AboutAsciiPortrait({
  className = "",
  isMobile = false,
  reducedMotion = false,
  asciiProgress = 1,
}: AboutAsciiPortraitProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const photoRef = useRef<HTMLImageElement>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);
  const glyphsRef = useRef<CachedGlyph[]>([]);
  const sparksRef = useRef<MicroSpark[]>([]);
  const dimsRef = useRef({ width: 0, height: 0, dpr: 1, fontSize: 6 });
  const pointerRef = useRef({ x: -999, y: -999, active: false, lastSparkMs: 0 });
  const rafRef = useRef<number | null>(null);
  const progressRef = useRef(asciiProgress);
  progressRef.current = asciiProgress;

  const drawFrame = (timeMs = 0) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const { width, height, dpr, fontSize } = dimsRef.current;
    const glyphs = glyphsRef.current;
    if (width === 0 || height === 0 || glyphs.length === 0) return;

    const blend = Math.max(0, Math.min(1, progressRef.current));

    // Layer 1: Photo remains subtly visible (~32%) underneath ASCII for unmistakable likeness
    if (photoRef.current) {
      const photoOpacity = 1 - blend * 0.68; // 1.0 -> 0.32
      photoRef.current.style.opacity = photoOpacity.toFixed(3);
    }

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);

    if (blend <= 0.01) return;

    ctx.font = `600 ${fontSize}px var(--font-geist-mono), ui-monospace, SFMono-Regular, monospace`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    const ptr = pointerRef.current;
    const interactR = isMobile ? 54 : 84;
    const interactRSq = interactR * interactR;
    const t = timeMs * 0.001;
    const rampLen = ASCII_RAMP.length - 1;

    for (let i = 0; i < glyphs.length; i++) {
      const g = glyphs[i];
      let chIdx = g.charIdx;
      let dx = 0;
      let dy = 0;
      let blueBoost = g.isCobalt;
      let localOpacity = 1;

      if (!reducedMotion && ptr.active) {
        const vx = g.x - ptr.x;
        const vy = g.y - ptr.y;
        const distSq = vx * vx + vy * vy;
        if (distSq < interactRSq && distSq > 0.01) {
          const dist = Math.sqrt(distSq);
          const strength = 1 - dist / interactR;
          dx = (vx / dist) * strength * strength * 7.5;
          dy = (vy / dist) * strength * strength * 7.5;

          // Brief localized character scramble
          const tick = Math.floor(t * 10 + g.seed * 19);
          if (strength > 0.25 && (tick + i) % 3 === 0) {
            chIdx = (chIdx + (tick % 3) + 1) % rampLen;
          }
          if (strength > 0.42 && g.seed < 0.36) {
            blueBoost = true;
          }
          // Let the underlying photograph peek through more clearly near cursor
          localOpacity = 1 - strength * 0.42;
        }
      }

      const finalAlpha = g.alpha * blend * localOpacity;
      if (finalAlpha <= 0.02) continue;

      if (blueBoost) {
        ctx.fillStyle = `rgba(26, 70, 245, ${(finalAlpha * 0.88).toFixed(3)})`;
      } else {
        const ink = Math.round(12 + g.lum * 112);
        const op = Math.min(0.95, finalAlpha * (0.94 - g.lum * 0.34));
        ctx.fillStyle = `rgba(${ink}, ${ink + 1}, ${ink + 4}, ${op.toFixed(3)})`;
      }

      ctx.fillText(ASCII_RAMP[chIdx], g.x + dx, g.y + dy);
    }

    // Update & render subtle cobalt micro-particles emitted on portrait hover
    const sparks = sparksRef.current;
    if (sparks.length > 0) {
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.x += s.vx;
        s.y += s.vy;
        s.vx *= 0.94;
        s.vy *= 0.94;
        s.life += 1;
        if (s.life >= s.maxLife) {
          sparks.splice(i, 1);
          continue;
        }
        const a = (1 - s.life / s.maxLife) * 0.85 * blend;
        ctx.fillStyle = `rgba(26, 70, 245, ${a.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
        ctx.fill();
      }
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

    // High-resolution grid: ~132 cols desktop, ~82 cols mobile so facial features stay sharp
    const cols = isMobile
      ? Math.max(72, Math.min(92, Math.round(width / 4.4)))
      : Math.max(118, Math.min(144, Math.round(width / 4.3)));
    const cellW = width / cols;
    const cellH = cellW * 1.12;
    const fontSize = Math.max(4.6, Number((cellW * 1.24).toFixed(2)));

    dimsRef.current = { width, height, dpr, fontSize };

    const rows = Math.floor(height / cellH);
    if (cols <= 0 || rows <= 0) return;

    const offscreen = document.createElement("canvas");
    offscreen.width = cols;
    offscreen.height = rows;
    const octx = offscreen.getContext("2d", { willReadFrequently: true });
    if (!octx) return;

    // Match <img> object-contain object-top alignment exactly
    const imgAspect = img.naturalWidth / img.naturalHeight;
    const boxAspect = width / height;
    let drawW = cols;
    let drawH = rows;
    let drawX = 0;
    let drawY = 0;

    if (imgAspect > boxAspect) {
      drawW = cols;
      drawH = (cols * cellW) / (imgAspect * cellH);
      drawX = 0;
      drawY = 0;
    } else {
      drawH = rows;
      drawW = (rows * cellH * imgAspect) / cellW;
      drawX = (cols - drawW) * 0.5;
      drawY = 0;
    }

    octx.imageSmoothingEnabled = true;
    octx.imageSmoothingQuality = "high";
    octx.clearRect(0, 0, cols, rows);
    octx.drawImage(img, drawX, drawY, drawW, drawH);

    const { data } = octx.getImageData(0, 0, cols, rows);
    const glyphs: CachedGlyph[] = [];
    const rampMax = ASCII_RAMP.length - 1;

    for (let r = 0; r < rows; r++) {
      const ny = (r + 0.5) / rows;
      for (let c = 0; c < cols; c++) {
        const idx = (r * cols + c) * 4;
        const alphaByte = data[idx + 3];
        if (alphaByte < 42) continue;

        const lum = mapPortraitLuminance(data[idx], data[idx + 1], data[idx + 2]);
        const hash = Math.sin(c * 12.9898 + r * 78.233) * 43758.5453;
        const seed = hash - Math.floor(hash);

        const nx = (c + 0.5) / cols;
        const edgeDist = Math.min(nx, 1 - nx);
        let fadeAlpha = alphaByte / 255;

        // Soft organic shoulder dissolve near lower chest — never fade the face
        if (ny > 0.78) {
          const bottomFactor = (ny - 0.78) / 0.22;
          if (seed < bottomFactor * 0.65) continue;
          fadeAlpha *= Math.max(0.14, 1 - bottomFactor * 0.75);
        }
        if (ny > 0.54 && edgeDist < 0.14) {
          const sideFactor = (0.14 - edgeDist) / 0.14;
          if (seed < sideFactor * 0.48) continue;
          fadeAlpha *= Math.max(0.25, 1 - sideFactor * 0.55);
        }

        const charIdx = Math.min(rampMax - 1, Math.max(0, Math.round(lum * (rampMax - 1))));
        if (ASCII_RAMP[charIdx] === " ") continue;

        // Keep face region pure monochrome for maximum identity clarity; subtle cobalt on edges/shoulders
        const isFaceRegion = nx > 0.34 && nx < 0.66 && ny > 0.04 && ny < 0.44;
        const isCobalt =
          !isFaceRegion &&
          ((seed < 0.05 && lum > 0.18 && lum < 0.85) ||
            (ny > 0.52 && edgeDist < 0.22 && seed < 0.11));

        glyphs.push({
          x: (c + 0.5) * cellW,
          y: (r + 0.5) * cellH,
          nx,
          ny,
          charIdx,
          lum,
          alpha: fadeAlpha,
          isCobalt,
          isFaceRegion,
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

  useEffect(() => {
    drawFrame(performance.now());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [asciiProgress]);

  const startLoop = () => {
    if (rafRef.current !== null || reducedMotion) return;
    const step = (now: number) => {
      drawFrame(now);
      if (pointerRef.current.active || sparksRef.current.length > 0) {
        rafRef.current = requestAnimationFrame(step);
      } else {
        rafRef.current = null;
      }
    };
    rafRef.current = requestAnimationFrame(step);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (reducedMotion || isMobile) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const lx = e.clientX - rect.left;
    const ly = e.clientY - rect.top;
    pointerRef.current.x = lx;
    pointerRef.current.y = ly;
    pointerRef.current.active = true;

    // Emit delicate cobalt micro-sparks near pointer
    const now = performance.now();
    if (now - pointerRef.current.lastSparkMs > 48 && sparksRef.current.length < 24) {
      pointerRef.current.lastSparkMs = now;
      for (let k = 0; k < 2; k++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 0.55 + Math.random() * 1.15;
        sparksRef.current.push({
          x: lx + (Math.random() - 0.5) * 14,
          y: ly + (Math.random() - 0.5) * 14,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 0.25,
          life: 0,
          maxLife: 24 + Math.random() * 18,
          size: 1.2 + Math.random() * 1.3,
        });
      }
    }

    startLoop();
  };

  const handlePointerLeave = () => {
    pointerRef.current.active = false;
    pointerRef.current.x = -999;
    pointerRef.current.y = -999;
    drawFrame(performance.now());
  };

  return (
    <div
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      role="img"
      aria-label="ASCII character portrait of Anish Dahal"
      className={`relative h-full w-full cursor-crosshair select-none ${className}`}
    >
      {/* Layer 1: Original monochrome photograph subtly visible underneath (~32%) */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        ref={photoRef}
        src={siteConfig.hero.portraitSrc}
        alt=""
        aria-hidden="true"
        width={1298}
        height={1212}
        draggable={false}
        style={{ opacity: 0.32 }}
        className="pointer-events-none block h-full w-full object-contain object-top"
      />

      {/* Layer 2: High-resolution pixel-accurate ASCII canvas overlay */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 block h-full w-full"
      />
    </div>
  );
}
