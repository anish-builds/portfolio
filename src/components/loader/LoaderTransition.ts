import gsap from "gsap";
import { siteConfig } from "@/config/site";

export const LOADER_REVEAL_EVENT = "portfolio:loader-reveal";
export const HERO_SCENE_READY_EVENT = "portfolio:hero-scene-ready";

declare global {
  interface Window {
    __portfolioLoaderDone?: boolean;
    __portfolioHeroSceneReady?: boolean;
  }
}

export function hasLoaderCompleted(): boolean {
  return typeof window !== "undefined" && Boolean(window.__portfolioLoaderDone);
}

export function markLoaderCompleted(): void {
  if (typeof window !== "undefined") {
    window.__portfolioLoaderDone = true;
    window.dispatchEvent(new CustomEvent(LOADER_REVEAL_EVENT));
  }
}

/**
 * Called by HeroBackgroundScene once WebGL has created its context and painted
 * its first frame (or immediately if the static SVG fallback is rendered).
 */
export function signalHeroSceneReady(): void {
  if (typeof window === "undefined") return;
  if (window.__portfolioHeroSceneReady) return;
  window.__portfolioHeroSceneReady = true;
  window.dispatchEvent(new CustomEvent(HERO_SCENE_READY_EVENT));
}

export function isHeroSceneReady(): boolean {
  return typeof window !== "undefined" && Boolean(window.__portfolioHeroSceneReady);
}

/**
 * Tracks genuinely measurable critical readiness milestones (never time-driven):
 * 1. React hydration & initial paint (15%)
 * 2. Critical fonts loaded — Geist Sans & Geist Mono (20%)
 * 3. Hero portrait loaded & decoded (30%)
 * 4. Essential Hero 3D scene initialized or static fallback mounted (35%)
 *
 * Below-the-fold sections (About, Capabilities, Selected Work, Footer) load
 * progressively via dynamic imports & IntersectionObserver without blocking this.
 *
 * Includes generous per-asset failure fallbacks so a broken network or stalled
 * WebGL context degrades gracefully and never locks the visitor out.
 */
export function trackCriticalReadiness(
  onProgress: (ratio: number) => void
): { done: Promise<void>; cancel: () => void } {
  let cancelled = false;
  const weights = {
    hydration: 0.15,
    fonts: 0.2,
    portrait: 0.3,
    heroScene: 0.35,
  };
  const settled = {
    hydration: false,
    fonts: false,
    portrait: false,
    heroScene: false,
  };

  const emitProgress = () => {
    if (cancelled) return;
    let sum = 0;
    if (settled.hydration) sum += weights.hydration;
    if (settled.fonts) sum += weights.fonts;
    if (settled.portrait) sum += weights.portrait;
    if (settled.heroScene) sum += weights.heroScene;
    // Never emit 1.0 until all four critical milestones have genuinely settled
    const allReady =
      settled.hydration && settled.fonts && settled.portrait && settled.heroScene;
    onProgress(allReady ? 1 : Math.min(0.95, sum));
  };

  const complete = (key: keyof typeof settled) => {
    if (settled[key]) return;
    settled[key] = true;
    emitProgress();
  };

  // 1. React hydration & DOM interactive readiness
  const hydrationTask = new Promise<void>((resolve) => {
    if (typeof window === "undefined") {
      complete("hydration");
      resolve();
      return;
    }
    const finish = () => {
      requestAnimationFrame(() => {
        complete("hydration");
        resolve();
      });
    };
    if (document.readyState === "interactive" || document.readyState === "complete") {
      finish();
    } else {
      window.addEventListener("DOMContentLoaded", finish, { once: true });
    }
  });

  // 2. Critical fonts (Geist Sans & Geist Mono)
  const fontsTask = new Promise<void>((resolve) => {
    if (typeof document === "undefined" || !document.fonts?.ready) {
      complete("fonts");
      resolve();
      return;
    }
    let doneFlag = false;
    const finish = () => {
      if (doneFlag) return;
      doneFlag = true;
      window.clearTimeout(failGuard);
      complete("fonts");
      resolve();
    };
    // Failure fallback only (never an artificial minimum delay)
    const failGuard = window.setTimeout(finish, 4500);
    document.fonts.ready.then(finish, finish);
  });

  // 3. Hero portrait image load & decode
  const portraitTask = new Promise<void>((resolve) => {
    if (typeof window === "undefined") {
      complete("portrait");
      resolve();
      return;
    }
    let doneFlag = false;
    const finish = () => {
      if (doneFlag) return;
      doneFlag = true;
      window.clearTimeout(failGuard);
      complete("portrait");
      resolve();
    };
    // Failure fallback if network stalls completely
    const failGuard = window.setTimeout(finish, 6000);

    const img = new Image();
    img.onload = () => {
      if (typeof img.decode === "function") {
        img.decode().catch(() => undefined).finally(finish);
      } else {
        finish();
      }
    };
    img.onerror = finish;
    img.src = siteConfig.hero.portraitSrc;

    if (img.complete) {
      if (img.naturalWidth > 0 && typeof img.decode === "function") {
        img.decode().catch(() => undefined).finally(finish);
      } else {
        finish();
      }
    }
  });

  // 4. Essential Hero 3D scene initialization (or static SVG fallback)
  let removeSceneListener: (() => void) | null = null;
  const heroSceneTask = new Promise<void>((resolve) => {
    if (typeof window === "undefined" || isHeroSceneReady()) {
      complete("heroScene");
      resolve();
      return;
    }
    let doneFlag = false;
    const finish = () => {
      if (doneFlag) return;
      doneFlag = true;
      window.clearTimeout(failGuard);
      removeSceneListener?.();
      removeSceneListener = null;
      complete("heroScene");
      resolve();
    };
    // Failure fallback if WebGL context stalls or is blocked
    const failGuard = window.setTimeout(finish, 6000);
    const onSceneReady = () => finish();
    window.addEventListener(HERO_SCENE_READY_EVENT, onSceneReady, { once: true });
    removeSceneListener = () =>
      window.removeEventListener(HERO_SCENE_READY_EVENT, onSceneReady);
  });

  const done = Promise.all([
    hydrationTask,
    fontsTask,
    portraitTask,
    heroSceneTask,
  ]).then(() => {
    if (!cancelled) onProgress(1);
  });

  return {
    done,
    cancel: () => {
      cancelled = true;
      removeSceneListener?.();
    },
  };
}

/**
 * Minimal GSAP entrance for the AD monogram:
 * - Each letter ('A' and 'D') reveals smoothly from a bottom clip mask with gentle individual motion
 * - Subtle cobalt-blue accent dot settles beside the monogram
 */
export function runMinimalLoaderEntrance(
  root: HTMLElement,
  reducedMotion: boolean
): gsap.Context {
  return gsap.context(() => {
    if (reducedMotion) {
      gsap.set(".loader-letter-a, .loader-letter-d, .loader-accent-dot", {
        opacity: 1,
        yPercent: 0,
        x: 0,
        scale: 1,
      });
      return;
    }

    const tl = gsap.timeline({ defaults: { ease: "power3.out" } });

    tl.fromTo(
      ".loader-letter-a",
      { yPercent: 105, opacity: 0, x: -6 },
      { yPercent: 0, opacity: 1, x: 0, duration: 0.62, ease: "power4.out" },
      0.02
    )
      .fromTo(
        ".loader-letter-d",
        { yPercent: 105, opacity: 0, x: 6 },
        { yPercent: 0, opacity: 1, x: 0, duration: 0.62, ease: "power4.out" },
        0.1
      )
      .fromTo(
        ".loader-accent-dot",
        { scale: 0, opacity: 0 },
        { scale: 1, opacity: 1, duration: 0.36, ease: "back.out(2)" },
        0.4
      );
  }, root);
}

/**
 * Minimal GSAP exit transitioning smoothly into the Hero section.
 */
export function runMinimalLoaderExit(
  root: HTMLElement,
  reducedMotion: boolean,
  onComplete: () => void
): gsap.core.Timeline {
  const tl = gsap.timeline({ onComplete });

  if (reducedMotion) {
    markLoaderCompleted();
    tl.to(root, { opacity: 0, duration: 0.24, ease: "power2.out" });
    return tl;
  }

  tl.to(
    root.querySelector(".loader-letter-a"),
    { yPercent: -108, opacity: 0, duration: 0.44, ease: "power3.in" },
    0.04
  )
    .to(
      root.querySelector(".loader-letter-d"),
      { yPercent: -108, opacity: 0, duration: 0.44, ease: "power3.in" },
      0.1
    )
    .to(
      root.querySelectorAll(".loader-accent-dot, .loader-line-wrap"),
      { opacity: 0, y: -6, duration: 0.32, ease: "power2.in" },
      0.08
    )
    .add(() => {
      markLoaderCompleted();
    }, 0.2)
    .to(
      root,
      { opacity: 0, duration: 0.46, ease: "power2.inOut" },
      0.22
    );

  return tl;
}
