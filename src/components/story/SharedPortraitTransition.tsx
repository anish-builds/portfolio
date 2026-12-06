"use client";

import { useEffect, useRef, type RefObject } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { siteConfig } from "@/config/site";
import type { CursorState } from "@/lib/CursorTracker";
import { PARALLAX_INTENSITY } from "@/lib/HeroParallax";

gsap.registerPlugin(ScrollTrigger);

// Dense-to-light monospace character ramp for high-detail facial & sunglasses reconstruction
const ASCII_RAMP = "@#%8&S?*+=:. ";

interface CachedGlyph {
  nx: number; // normalized [0, 1] across portrait image width
  ny: number; // normalized [0, 1] across portrait image height
  charIdx: number;
  lum: number;
  alpha: number;
  isCobalt: boolean;
  seed: number;
  offsetX: number;
  offsetY: number;
}

interface SharedPortraitTransitionProps {
  storyRef: RefObject<HTMLDivElement | null>;
  cursorRef: RefObject<CursorState>;
  aboutExitRef?: RefObject<number>;
  reducedMotion: boolean;
  isMobile: boolean;
}

/**
 * Single persistent shared portrait element that physically travels from
 * `#hero-portrait-anchor` to `#about-portrait-destination` via GSAP ScrollTrigger.
 *
 * - Renders ONLY ONCE across Hero & About (no duplicate portraits).
 * - Smoothly interpolates position, width, height, head-and-shoulders crop,
 *   organic bottom alpha fade mask, and monochrome photo <-> living ASCII blend.
 * - Works bidirectionally on scroll up/down and recalculates cleanly on resize/refresh.
 */
export function SharedPortraitTransition({
  storyRef,
  cursorRef,
  aboutExitRef,
  reducedMotion,
  isMobile,
}: SharedPortraitTransitionProps) {
  const { hero } = siteConfig;

  const viewportBoxRef = useRef<HTMLDivElement>(null);
  const parallaxRef = useRef<HTMLDivElement>(null);
  const maskLayerRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const imgSourceRef = useRef<HTMLImageElement | null>(null);
  const glyphsRef = useRef<CachedGlyph[]>([]);
  const gridMetaRef = useRef({ cols: 0, rows: 0, width: 0, height: 0, dpr: 1 });

  // High-frequency animation refs (zero React state updates per scroll/frame)
  const animStateRef = useRef({
    scrollProgress: 0,
    hoverTarget: 0,
    hoverBlend: 0,
    mobileTapAscii: false,
    localX: -999,
    localY: -999,
    localInside: false,
    parallaxX: 0,
    parallaxY: 0,
  });

  // Sample original transparent portrait into normalized cached ASCII grid once on load / breakpoint change
  useEffect(() => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.src = hero.portraitSrc;
    imgSourceRef.current = img;

    const buildNormalizedGrid = () => {
      if (!img.complete || img.naturalWidth === 0) return;

      // High detail on desktop so face & sunglasses are sharp even when cropped smaller in About
      const cols = isMobile ? 64 : 92;
      const aspect = img.naturalWidth / img.naturalHeight; // 1298 / 1212
      const rows = Math.round(cols / (aspect * 1.15));

      const offscreen = document.createElement("canvas");
      offscreen.width = cols;
      offscreen.height = rows;
      const octx = offscreen.getContext("2d", { willReadFrequently: true });
      if (!octx) return;

      octx.clearRect(0, 0, cols, rows);
      octx.drawImage(img, 0, 0, cols, rows);

      const { data } = octx.getImageData(0, 0, cols, rows);
      const glyphs: CachedGlyph[] = [];
      const rampMax = ASCII_RAMP.length - 1;

      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const idx = (r * cols + c) * 4;
          const alphaByte = data[idx + 3];
          // Strict alpha silhouette mask — characters never appear outside the person
          if (alphaByte < 38) continue;

          const red = data[idx];
          const green = data[idx + 1];
          const blue = data[idx + 2];

          let lum = (0.299 * red + 0.587 * green + 0.114 * blue) / 255;
          lum = Math.max(0, Math.min(1, (lum - 0.5) * 1.2 + 0.5));

          const hash = Math.sin(c * 12.9898 + r * 78.233) * 43758.5453;
          const seed = hash - Math.floor(hash);

          const charIdx = Math.min(
            rampMax - 1,
            Math.max(0, Math.round(lum * (rampMax - 1)))
          );
          if (ASCII_RAMP[charIdx] === " ") continue;

          const nx = (c + 0.5) / cols;
          const ny = (r + 0.5) / rows;
          const isCobalt = seed < 0.085 && lum > 0.14 && lum < 0.86;

          glyphs.push({
            nx,
            ny,
            charIdx,
            lum,
            alpha: alphaByte / 255,
            isCobalt,
            seed,
            offsetX: 0,
            offsetY: 0,
          });
        }
      }

      glyphsRef.current = glyphs;
      gridMetaRef.current.cols = cols;
      gridMetaRef.current.rows = rows;
    };

    if (img.complete && img.naturalWidth > 0) {
      buildNormalizedGrid();
    } else {
      img.addEventListener("load", buildNormalizedGrid);
    }

    return () => {
      img.removeEventListener("load", buildNormalizedGrid);
    };
  }, [hero.portraitSrc, isMobile]);

  // Coordinated GSAP ScrollTrigger measuring Hero anchor -> About destination dynamically
  useEffect(() => {
    const storyEl = storyRef.current;
    const boxEl = viewportBoxRef.current;
    if (!storyEl || !boxEl) return;

    const getAnchorRects = () => {
      const heroAnchor = document.getElementById("hero-portrait-anchor");
      const aboutAnchor = document.getElementById("about-portrait-destination");
      if (!heroAnchor || !aboutAnchor) return null;

      const storyRect = storyEl.getBoundingClientRect();
      const hRect = heroAnchor.getBoundingClientRect();
      const aRect = aboutAnchor.getBoundingClientRect();

      return {
        hero: {
          x: hRect.left - storyRect.left,
          y: hRect.top - storyRect.top,
          width: hRect.width,
          height: hRect.height,
        },
        about: {
          x: aRect.left - storyRect.left,
          y: aRect.top - storyRect.top,
          width: aRect.width,
          height: aRect.height,
        },
      };
    };

    const applyMaskAndBlend = (p: number) => {
      animStateRef.current.scrollProgress = p;
      cursorRef.current.scrollProgress = p;

      const maskEl = maskLayerRef.current;
      if (maskEl) {
        // Smoothly engage the head-and-shoulders bottom alpha dissolve as portrait travels into About
        const fadeEngage = Math.max(0, Math.min(1, (p - 0.18) / 0.72));
        if (fadeEngage <= 0.01) {
          maskEl.style.maskImage = "none";
          maskEl.style.webkitMaskImage = "none";
        } else {
          // Interpolate fade band from bottom edge (100%) up into the soft shoulder dissolve (62%..100%)
          const solidStop = (100 - fadeEngage * 38).toFixed(1); // 100% -> 62%
          const midStop = (100 - fadeEngage * 24).toFixed(1); // 100% -> 76%
          const softStop = (100 - fadeEngage * 10).toFixed(1); // 100% -> 90%
          const endAlpha = (1 - fadeEngage).toFixed(3);
          const gradient = `linear-gradient(to bottom, black 0%, black ${solidStop}%, rgba(0,0,0,0.85) ${midStop}%, rgba(0,0,0,0.35) ${softStop}%, rgba(0,0,0,${endAlpha}) 100%)`;
          maskEl.style.maskImage = gradient;
          maskEl.style.webkitMaskImage = gradient;
        }
      }
    };

    const placeAtHero = () => {
      const rects = getAnchorRects();
      if (!rects) return;
      gsap.set(boxEl, {
        x: rects.hero.x,
        y: rects.hero.y,
        width: rects.hero.width,
        height: rects.hero.height,
      });
      applyMaskAndBlend(0);
    };

    if (reducedMotion) {
      placeAtHero();
      const onResize = () => placeAtHero();
      window.addEventListener("resize", onResize);
      return () => window.removeEventListener("resize", onResize);
    }

    const ctx = gsap.context(() => {
      const heroSection = document.getElementById("top");
      if (!heroSection) return;

      // Initial placement at Hero anchor
      placeAtHero();

      gsap.fromTo(
        boxEl,
        {
          x: () => getAnchorRects()?.hero.x ?? 0,
          y: () => getAnchorRects()?.hero.y ?? 0,
          width: () => getAnchorRects()?.hero.width ?? 400,
          height: () => getAnchorRects()?.hero.height ?? 400,
        },
        {
          x: () => getAnchorRects()?.about.x ?? 0,
          y: () => getAnchorRects()?.about.y ?? 0,
          width: () => getAnchorRects()?.about.width ?? 400,
          height: () => getAnchorRects()?.about.height ?? 300,
          ease: "none",
          scrollTrigger: {
            trigger: heroSection,
            start: "top top",
            end: "bottom top",
            scrub: 0.8,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              applyMaskAndBlend(self.progress);
            },
          },
        }
      );
    }, storyEl);

    // Refresh measurements on resize & orientation changes
    let resizeTimer: ReturnType<typeof setTimeout> | null = null;
    const handleResize = () => {
      if (resizeTimer) clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        ScrollTrigger.refresh();
      }, 120);
    };

    window.addEventListener("resize", handleResize);
    window.addEventListener("orientationchange", handleResize);

    // Trigger one refresh after fonts/images settle
    const settleTimer = setTimeout(() => ScrollTrigger.refresh(), 350);

    return () => {
      ctx.revert();
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("orientationchange", handleResize);
      if (resizeTimer) clearTimeout(resizeTimer);
      clearTimeout(settleTimer);
    };
  }, [cursorRef, reducedMotion, storyRef, isMobile]);

  // Single unified RAF loop for subtle parallax + ASCII canvas rendering
  useEffect(() => {
    let rafId = 0;
    let lastTime = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const st = animStateRef.current;
      const cursor = cursorRef.current;

      // 1. Subtle pointer parallax (desktop only)
      if (!reducedMotion && !isMobile && parallaxRef.current) {
        const targetPx = cursor.smoothX * PARALLAX_INTENSITY.portraitPx.x;
        const targetPy = -cursor.smoothY * PARALLAX_INTENSITY.portraitPx.y;
        st.parallaxX += (targetPx - st.parallaxX) * 0.08;
        st.parallaxY += (targetPy - st.parallaxY) * 0.08;
        parallaxRef.current.style.transform = `translate3d(${st.parallaxX.toFixed(2)}px, ${st.parallaxY.toFixed(2)}px, 0)`;
      }

      // 2. Smoothly blend hover ASCII state
      const targetHover = isMobile ? (st.mobileTapAscii ? 1 : 0) : st.hoverTarget;
      st.hoverBlend += (targetHover - st.hoverBlend) * Math.min(1, dt * 6.5);
      if (Math.abs(targetHover - st.hoverBlend) < 0.002) {
        st.hoverBlend = targetHover;
      }

      // 3. Combined ASCII blend: scroll-driven (0.14 -> 0.86) OR hover/tap
      const scrollAscii = Math.max(
        0,
        Math.min(1, (st.scrollProgress - 0.14) / 0.72)
      );
      const effectiveAscii = Math.max(scrollAscii, st.hoverBlend);

      // Update underlying monochrome photo opacity cleanly
      if (imgRef.current) {
        // At Hero hover: keep 46% photo for living-code portrait effect
        // At About arrival: fade photo down to 10% so crisp pure ASCII portrait dominates while keeping sunglasses/face super recognizable
        const photoFade =
          scrollAscii >= st.hoverBlend
            ? 1 - scrollAscii * 0.9
            : 1 - st.hoverBlend * 0.54;
        imgRef.current.style.opacity = Math.max(0.08, photoFade).toFixed(3);
      }

      // 4. Render ASCII canvas only when visible (effectiveAscii > 0.005)
      const canvas = canvasRef.current;
      const glyphs = glyphsRef.current;
      if (canvas) {
        if (effectiveAscii <= 0.005 || glyphs.length === 0) {
          if (canvas.style.opacity !== "0") {
            canvas.style.opacity = "0";
          }
        } else {
          if (canvas.style.opacity !== "1") {
            canvas.style.opacity = "1";
          }

          const rect = canvas.getBoundingClientRect();
          const width = Math.round(rect.width);
          const height = Math.round(rect.height);

          if (width > 10 && height > 10) {
            const dpr = Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2);
            if (
              gridMetaRef.current.width !== width ||
              gridMetaRef.current.height !== height ||
              gridMetaRef.current.dpr !== dpr
            ) {
              canvas.width = Math.round(width * dpr);
              canvas.height = Math.round(height * dpr);
              gridMetaRef.current.width = width;
              gridMetaRef.current.height = height;
              gridMetaRef.current.dpr = dpr;
            }

            const ctx = canvas.getContext("2d");
            if (ctx) {
              ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
              ctx.clearRect(0, 0, width, height);

              const cellW = width / Math.max(1, gridMetaRef.current.cols);
              const fontSize = Math.max(5.5, Math.round(cellW * 1.24));
              ctx.font = `600 ${fontSize}px var(--font-geist-mono), ui-monospace, SFMono-Regular, monospace`;
              ctx.textAlign = "center";
              ctx.textBaseline = "middle";

              const boxHeight = viewportBoxRef.current?.getBoundingClientRect().height ?? height;
              const interactR = isMobile ? 64 : 92;
              const interactRSq = interactR * interactR;
              const timeSec = now * 0.001;

              for (let i = 0; i < glyphs.length; i++) {
                const g = glyphs[i];
                const gx = g.nx * width;
                const gy = g.ny * height;

                // Skip drawing glyphs completely below the visible clipping viewport
                if (gy > boxHeight + 12) continue;

                // Progressive reveal across the portrait silhouette
                const revealThresh = g.ny * 0.32 + g.seed * 0.28;
                const localReveal = Math.max(
                  0,
                  Math.min(1, (effectiveAscii - revealThresh * 0.55) / 0.52)
                );
                if (localReveal <= 0.01) continue;

                // Organic shoulder/chest sparse dissolve near bottom of About crop
                let cropSparseAlpha = 1;
                if (scrollAscii > 0.2) {
                  const visRatio = gy / Math.max(1, boxHeight);
                  if (visRatio > 0.68) {
                    const bottomFrac = (visRatio - 0.68) / 0.32;
                    // Sparsify lower characters organically so there is zero straight cutoff
                    if (g.seed < bottomFrac * 0.58 * scrollAscii) continue;
                    cropSparseAlpha = Math.max(0.12, 1 - bottomFrac * 0.72 * scrollAscii);
                  }
                  // Very subtle side-edge feather on shoulders (below face, visRatio > 0.5)
                  const sideDist = Math.min(g.nx, 1 - g.nx);
                  if (visRatio > 0.52 && sideDist < 0.14) {
                    const sideFrac = (0.14 - sideDist) / 0.14;
                    if (g.seed < sideFrac * 0.42 * scrollAscii) continue;
                    cropSparseAlpha *= Math.max(0.3, 1 - sideFrac * 0.5 * scrollAscii);
                  }
                }

                let chIdx = g.charIdx;
                let targetOx = 0;
                let targetOy = 0;
                let forceBlue = g.isCobalt;
                let localAlphaScale = 1;

                // Stage A & B: About-to-Capabilities outer-silhouette ASCII glyph dissolution
                const aboutExit = reducedMotion ? 0 : (aboutExitRef?.current ?? 0);
                if (aboutExit > 0.03 && scrollAscii > 0.85) {
                  // Outer silhouette detaches first; face (near 0.5, 0.25) stays clear longer
                  const distFromFace = Math.hypot((g.nx - 0.5) * 1.15, (g.ny - 0.24) * 1.45);
                  const detachStart = Math.max(0.02, 0.55 - distFromFace * 0.75 + g.seed * 0.14);
                  const detachProgress = Math.max(
                    0,
                    Math.min(1, (aboutExit - detachStart) / 0.48)
                  );
                  if (detachProgress > 0) {
                    const easedDetach = detachProgress * detachProgress;
                    // Drift outward along curved rightward-downward particle streams
                    targetOx += (42 + g.seed * 110) * easedDetach;
                    targetOy += (30 + Math.sin(g.seed * 6.28) * 38 + easedDetach * 65) * easedDetach;
                    localAlphaScale *= Math.max(0, 1 - easedDetach * 0.95);
                    if (detachProgress > 0.15 && g.seed < 0.65) {
                      forceBlue = true;
                    }
                  }
                }

                // Local cursor interaction radius (glyph scatter & gentle flicker)
                if (!reducedMotion && st.localInside && !isMobile) {
                  const dx = gx - st.localX;
                  const dy = gy - st.localY;
                  const distSq = dx * dx + dy * dy;
                  if (distSq < interactRSq && distSq > 0.01) {
                    const dist = Math.sqrt(distSq);
                    const strength = 1 - dist / interactR;
                    targetOx = (dx / dist) * strength * strength * 11;
                    targetOy = (dy / dist) * strength * strength * 11;
                    const tickIdx = Math.floor(timeSec * 9 + g.seed * 17);
                    if ((tickIdx + i) % 3 === 0) {
                      chIdx = (chIdx + (tickIdx % 3) + 1) % (ASCII_RAMP.length - 1);
                    }
                    if (strength > 0.35 && strength < 0.8 && g.seed < 0.4) {
                      forceBlue = true;
                    }
                    // On Hero hover, let photo peek slightly under cursor lens
                    if (scrollAscii < 0.4) {
                      localAlphaScale = 1 - strength * 0.45;
                    }
                  }
                }

                const spring = reducedMotion ? 1 : Math.min(1, dt * 11);
                g.offsetX += (targetOx - g.offsetX) * spring;
                g.offsetY += (targetOy - g.offsetY) * spring;

                const finalAlpha =
                  g.alpha * localReveal * cropSparseAlpha * localAlphaScale;
                if (finalAlpha <= 0.02) continue;

                if (forceBlue) {
                  ctx.fillStyle = `rgba(26, 70, 245, ${(finalAlpha * 0.94).toFixed(3)})`;
                } else {
                  const ink = Math.round(14 + g.lum * 116);
                  const op = Math.min(1, finalAlpha * (1.02 - g.lum * 0.28));
                  ctx.fillStyle = `rgba(${ink}, ${ink + 1}, ${ink + 4}, ${op.toFixed(3)})`;
                }

                ctx.fillText(
                  ASCII_RAMP[chIdx],
                  gx + g.offsetX,
                  gy + g.offsetY
                );
              }
            }
          }
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [cursorRef, isMobile, reducedMotion]);

  const handlePointerEnter = () => {
    if (isMobile) return;
    animStateRef.current.hoverTarget = 1;
    animStateRef.current.localInside = true;
    cursorRef.current.portraitHovered = true;
    cursorRef.current.portraitEnterNonce += 1;
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = viewportBoxRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    animStateRef.current.localX = e.clientX - rect.left;
    animStateRef.current.localY = e.clientY - rect.top;
    animStateRef.current.localInside = true;
  };

  const handlePointerLeave = () => {
    if (isMobile) return;
    animStateRef.current.hoverTarget = 0;
    animStateRef.current.localInside = false;
    cursorRef.current.portraitHovered = false;
  };

  const handleClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const heroEl = document.getElementById("top");
    if (heroEl) {
      const rect = heroEl.getBoundingClientRect();
      cursorRef.current.burstX = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
      cursorRef.current.burstY = -(((e.clientY - rect.top) / Math.max(1, rect.height)) * 2 - 1);
    }
    cursorRef.current.portraitClickNonce += 1;

    if (isMobile) {
      animStateRef.current.mobileTapAscii = !animStateRef.current.mobileTapAscii;
      cursorRef.current.portraitHovered = animStateRef.current.mobileTapAscii;
    }
  };

  return (
    <div
      ref={viewportBoxRef}
      onPointerEnter={handlePointerEnter}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      onClick={handleClick}
      role="img"
      aria-label={hero.portraitAlt}
      className="shared-portrait-viewport pointer-events-auto absolute top-0 left-0 z-20 cursor-crosshair select-none will-change-transform"
    >
      {/* Shared clipping viewport & synchronized bottom alpha fade mask */}
      <div
        ref={maskLayerRef}
        className="relative h-full w-full overflow-hidden"
      >
        <div
          ref={parallaxRef}
          className="relative w-full will-change-transform"
          style={{ aspectRatio: "1298 / 1212" }}
        >
          {/* Original transparent monochrome portrait — top-centered, natural aspect ratio preserved */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            ref={imgRef}
            src={hero.portraitSrc}
            alt={hero.portraitAlt}
            width={1298}
            height={1212}
            draggable={false}
            decoding="async"
            fetchPriority="high"
            className="block h-full w-full select-none object-contain object-top"
          />

          {/* Synchronized ASCII canvas overlay locked 1:1 to the photograph */}
          <canvas
            ref={canvasRef}
            aria-hidden="true"
            style={{ opacity: 0 }}
            className="pointer-events-none absolute inset-0 h-full w-full"
          />
        </div>
      </div>
    </div>
  );
}
