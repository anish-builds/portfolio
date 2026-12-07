"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState, type RefObject } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import {
  createCursorState,
  updateCursorFromClient,
  type CursorState,
} from "@/lib/CursorTracker";
import { BackgroundGrid } from "./BackgroundGrid";
import { HeroNav } from "./HeroNav";
import { HeroTypography } from "./HeroTypography";
import { HeroRightPanel } from "./HeroRightPanel";
import { HeroBottomLeft } from "./HeroBottomLeft";
import {
  hasLoaderCompleted,
  LOADER_REVEAL_EVENT,
} from "@/components/loader/LoaderTransition";

gsap.registerPlugin(ScrollTrigger);

const HeroBackgroundScene = dynamic(
  () =>
    import("@/components/three/HeroSceneCanvas").then(
      (m) => m.HeroBackgroundScene
    ),
  { ssr: false }
);

const HeroBlurredEdgeScene = dynamic(
  () =>
    import("@/components/three/HeroSceneCanvas").then(
      (m) => m.HeroBlurredEdgeScene
    ),
  { ssr: false }
);

interface HeroProps {
  sharedCursorRef?: RefObject<CursorState>;
}

export function Hero({ sharedCursorRef }: HeroProps) {
  const heroRef = useRef<HTMLElement>(null);
  const localCursorRef = useRef(createCursorState());
  const cursorRef = sharedCursorRef ?? localCursorRef;
  const [isVisible, setIsVisible] = useState(true);

  const reducedMotion = useReducedMotion();
  const isMobile = useMediaQuery("(max-width: 1023px)");
  const isTablet = useMediaQuery("(min-width: 1024px) and (max-width: 1279px)");

  // Pause 3D animation loop when hero scrolls out of viewport
  useEffect(() => {
    const el = heroRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) {
          setIsVisible(entry.isIntersecting);
        }
      },
      { threshold: 0.02 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Pointer & touch tracking without causing React re-renders
  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    updateCursorFromClient(cursorRef.current, e.clientX, e.clientY, rect);
  };

  const handlePointerLeave = () => {
    cursorRef.current.moving = false;
  };

  const handleTouchStart = (e: React.TouchEvent<HTMLElement>) => {
    const touch = e.touches[0];
    if (!touch) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = ((touch.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
    const ny = -(((touch.clientY - rect.top) / Math.max(1, rect.height)) * 2 - 1);
    cursorRef.current.burstX = nx;
    cursorRef.current.burstY = ny;
    cursorRef.current.touchBurstNonce += 1;
  };

  // Choreographed GSAP entrance timeline synchronized with Loader -> Hero reveal
  useEffect(() => {
    const el = heroRef.current;
    if (!el || reducedMotion) return;

    let revealStarted = false;
    let fallbackTimer: number | null = null;
    let onLoaderReveal: (() => void) | null = null;

    const ctx = gsap.context(() => {
      const shouldWaitForLoader = !hasLoaderCompleted();
      const tl = gsap.timeline({
        defaults: { ease: "power3.out" },
        paused: shouldWaitForLoader,
        delay: shouldWaitForLoader ? 0 : 0.1,
      });

      const playHeroEntrance = () => {
        if (revealStarted) return;
        revealStarted = true;
        tl.play(0);
      };

      if (shouldWaitForLoader) {
        onLoaderReveal = () => playHeroEntrance();
        window.addEventListener(LOADER_REVEAL_EVENT, onLoaderReveal, {
          once: true,
        });
        // Generous failure-only safety fallback so Hero always reveals even if loader is bypassed
        fallbackTimer = window.setTimeout(playHeroEntrance, 9000);
      } else {
        revealStarted = true;
      }

      tl.from(".hero-grid-line-v", {
        scaleY: 0,
        duration: 0.7,
        stagger: 0.07,
        ease: "power2.inOut",
      })
        .from(
          ".hero-grid-line-h",
          { scaleX: 0, duration: 0.55, ease: "power2.inOut" },
          "-=0.45"
        )
        .from(".hero-nav", { opacity: 0, y: -14, duration: 0.55 }, "-=0.45")
        .from(".hero-greeting", { opacity: 0, y: 12, duration: 0.45 }, "-=0.35")
        .from(
          ".hero-headline-1",
          { yPercent: 108, duration: 0.72, ease: "power4.out" },
          "-=0.3"
        )
        .from(
          ".hero-headline-2",
          { yPercent: 108, duration: 0.72, ease: "power4.out" },
          "-=0.52"
        )
        .from(".hero-roles", { opacity: 0, y: 14, duration: 0.48 }, "-=0.42")
        .from(
          ".hero-cta-item",
          { opacity: 0, y: 14, duration: 0.48, stagger: 0.09 },
          "-=0.36"
        )
        .from(
          [".hero-3d-bg", ".hero-3d-fg"],
          { opacity: 0, duration: 0.95, ease: "power2.out" },
          "-=0.75"
        )
        .from(
          [
            ".hero-right-info",
            ".hero-about-card",
            ".hero-social-rail",
            ".hero-index",
            ".hero-scroll",
          ],
          { opacity: 0, y: 14, duration: 0.5, stagger: 0.06 },
          "-=0.6"
        );

      // Coordinated Hero Exit ScrollTrigger (portrait travel is owned by SharedPortraitTransition)
      // Use immediateRender: false + explicit fromTo(opacity: 1) so reverse scrolling to y=0 always restores 100% opacity
      const exitTl = gsap.timeline({
        scrollTrigger: {
          trigger: el,
          start: "top top",
          end: "bottom top",
          scrub: 0.8,
        },
      });

      exitTl
        .fromTo(
          ".hero-typography",
          { y: 0 },
          { y: -52, ease: "none", immediateRender: false },
          0
        )
        .fromTo(
          ".hero-roles",
          { opacity: 1 },
          { opacity: 0.15, ease: "none", immediateRender: false },
          0
        )
        .fromTo(
          ".hero-ctas",
          { y: 0, opacity: 1 },
          { y: -18, opacity: 0.15, ease: "none", immediateRender: false },
          0
        )
        .fromTo(
          [
            ".hero-right-info",
            ".hero-about-card",
            ".hero-social-rail",
            ".hero-index",
            ".hero-scroll",
          ],
          { y: 0, opacity: 1 },
          { y: -24, opacity: 0, ease: "none", immediateRender: false },
          0
        )
        .fromTo(
          ".hero-3d-fg",
          { opacity: 0.8 },
          { opacity: 0.12, ease: "none", immediateRender: false },
          0
        );
    }, heroRef);

    return () => {
      if (onLoaderReveal) {
        window.removeEventListener(LOADER_REVEAL_EVENT, onLoaderReveal);
      }
      if (fallbackTimer !== null) {
        window.clearTimeout(fallbackTimer);
      }
      ctx.revert();
    };
  }, [reducedMotion]);

  return (
    <section
      id="top"
      ref={heroRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      onTouchStart={handleTouchStart}
      className="hero-bg-surface relative flex min-h-[100svh] w-full flex-col justify-between overflow-hidden lg:block lg:h-[100svh] lg:min-h-[680px]"
    >
      {/* Layer 1 & 2: Background & Architectural Grid */}
      <BackgroundGrid />

      {/* Layer 3: Distant Blurred Atmospheric Edge Forms (behind orbit & UI) */}
      <HeroBlurredEdgeScene
        cursorRef={cursorRef}
        isVisible={isVisible}
        reducedMotion={reducedMotion}
        isMobile={isMobile}
      />

      {/* Layer 4, 5 & 6: Orbital Structure, 3D Sculptures & Interactive Particle Engine */}
      <HeroBackgroundScene
        cursorRef={cursorRef}
        isVisible={isVisible}
        reducedMotion={reducedMotion}
        isMobile={isMobile}
        isTablet={isTablet}
      />

      {/* Invisible Hero Portrait Layout Anchor (no duplicate portrait rendered here) */}
      <div
        id="hero-portrait-anchor"
        aria-hidden="true"
        className="order-3 pointer-events-none relative mx-auto mt-auto aspect-[1298/1212] h-[43svh] max-h-[460px] max-w-[92vw] sm:h-[47svh] md:h-[50svh] md:max-h-[540px] lg:absolute lg:bottom-[-0.5%] lg:left-[56.2%] lg:mx-0 lg:mt-0 lg:h-[76svh] lg:max-h-none lg:max-w-none lg:-translate-x-1/2 xl:left-[55.6%] xl:h-[83.8svh]"
      />

      {/* Layer 8: Foreground Navigation, Editorial Typography & Interface */}
      <HeroNav />
      <HeroTypography />
      <HeroRightPanel />
      <HeroBottomLeft />
    </section>
  );
}
