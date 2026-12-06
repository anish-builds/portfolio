"use client";

import { useCallback, useEffect, useRef, useState, type RefObject } from "react";
import { siteConfig } from "@/config/site";
import type { CursorState } from "@/lib/CursorTracker";
import { PARALLAX_INTENSITY } from "@/lib/HeroParallax";
import {
  PortraitAsciiEffect,
  type PortraitPointerLocal,
} from "./PortraitAsciiEffect";

interface PortraitInteractionProps {
  cursorRef: RefObject<CursorState>;
  reducedMotion: boolean;
  isMobile: boolean;
}

export function PortraitInteraction({
  cursorRef,
  reducedMotion,
  isMobile,
}: PortraitInteractionProps) {
  const { hero } = siteConfig;
  const wrapperRef = useRef<HTMLDivElement>(null);
  const parallaxRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const localPointerRef = useRef<PortraitPointerLocal>({
    x: 0,
    y: 0,
    inside: false,
  });

  const [asciiActive, setAsciiActive] = useState(false);

  // Subtle portrait parallax via RAF without React re-renders
  useEffect(() => {
    if (reducedMotion || isMobile) return;

    let rafId = 0;
    let curX = 0;
    let curY = 0;

    const tick = () => {
      const c = cursorRef.current;
      const targetX = c.smoothX * PARALLAX_INTENSITY.portraitPx.x;
      const targetY = -c.smoothY * PARALLAX_INTENSITY.portraitPx.y;

      curX += (targetX - curX) * 0.08;
      curY += (targetY - curY) * 0.08;

      if (parallaxRef.current) {
        parallaxRef.current.style.transform = `translate3d(${curX.toFixed(2)}px, ${curY.toFixed(2)}px, 0)`;
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [cursorRef, isMobile, reducedMotion]);

  // Smoothly blend the underlying photo opacity as ASCII reveals/restores
  // keeping enough photographic luminance (~0.42) so the face stays recognizable
  const handleAsciiProgress = useCallback((progress: number) => {
    const img = imgRef.current;
    if (!img) return;
    const opacity = 1 - progress * 0.56;
    img.style.opacity = opacity.toFixed(3);
  }, []);

  const handlePointerEnter = () => {
    if (isMobile) return;
    localPointerRef.current.inside = true;
    cursorRef.current.portraitHovered = true;
    cursorRef.current.portraitEnterNonce += 1;
    setAsciiActive(true);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = wrapperRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    localPointerRef.current.x = e.clientX - rect.left;
    localPointerRef.current.y = e.clientY - rect.top;
    localPointerRef.current.inside = true;
  };

  const handlePointerLeave = () => {
    if (isMobile) return;
    localPointerRef.current.inside = false;
    cursorRef.current.portraitHovered = false;
    setAsciiActive(false);
  };

  const handleClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const heroEl = wrapperRef.current?.closest("section");
    if (heroEl) {
      const rect = heroEl.getBoundingClientRect();
      cursorRef.current.burstX = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      cursorRef.current.burstY = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
    }
    cursorRef.current.portraitClickNonce += 1;

    // Mobile: tap-to-toggle ASCII transformation
    if (isMobile) {
      setAsciiActive((prev) => {
        const next = !prev;
        cursorRef.current.portraitHovered = next;
        return next;
      });
    }
  };

  return (
    <div className="order-3 pointer-events-none relative z-20 mx-auto mt-auto flex h-[43svh] max-h-[460px] w-full max-w-[92vw] items-end justify-center sm:h-[47svh] md:h-[50svh] md:max-h-[540px] lg:absolute lg:bottom-[-0.5%] lg:left-[56.2%] lg:mx-0 lg:mt-0 lg:h-[76svh] lg:max-h-none lg:w-auto lg:max-w-none lg:-translate-x-1/2 xl:left-[55.6%] xl:h-[83.8svh]">
      <div className="hero-portrait relative h-full w-auto max-w-full lg:max-w-none will-change-transform">
        <div
          ref={parallaxRef}
          className="relative h-full w-auto max-w-full lg:max-w-none will-change-transform"
        >
          <div
            ref={wrapperRef}
            onPointerEnter={handlePointerEnter}
            onPointerMove={handlePointerMove}
            onPointerLeave={handlePointerLeave}
            onClick={handleClick}
            role="img"
            aria-label={hero.portraitAlt}
            className="pointer-events-auto relative h-full w-auto max-w-full lg:max-w-none cursor-crosshair select-none"
          >
            {/* Original transparent monochrome photograph */}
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
              className="block h-full w-auto max-w-full lg:max-w-none select-none object-contain object-bottom transition-[filter] duration-300"
            />

            {/* Silhouette-masked living ASCII portrait canvas */}
            <PortraitAsciiEffect
              src={hero.portraitSrc}
              active={asciiActive}
              localPointerRef={localPointerRef}
              reducedMotion={reducedMotion}
              isMobile={isMobile}
              onProgressChange={handleAsciiProgress}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
