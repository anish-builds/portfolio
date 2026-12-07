import type { RefObject } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

/**
 * Orchestrates:
 * 1. Seamless scrubbed Selected Work -> Footer transition:
 *    - Updates `workExitRef` (0 -> 1) so the Selected Work 3D carousel gently
 *      slows and recedes as the footer enters.
 *    - Updates `footerTransitionRef` (0 -> 1) so the 3D chrome ring sculpture
 *      descends and settles smoothly into the cobalt-blue canvas.
 *    - Smoothly dissolves the warm-white top bridge into electric cobalt blue.
 * 2. Coordinated entrance choreography for the footer content:
 *    - Section label + hairline
 *    - Clipped headline lines ("Based in Nepal." / "Working everywhere.")
 *    - Supporting copy
 *    - Staggered world clock cards
 *    - Social buttons & Back to top pill
 *    - Rising oversized "ANISH DAHAL" signature typography
 *    - Bottom divider + metadata
 *
 * Reversible on scroll up and completely instant when `prefers-reduced-motion` is enabled.
 */
export function setupFooterAnimations(
  footerEl: HTMLElement,
  footerTransitionRef: RefObject<number>,
  workExitRef: RefObject<number> | undefined,
  reducedMotion: boolean
): gsap.Context {
  return gsap.context(() => {
    if (reducedMotion) {
      footerTransitionRef.current = 1;
      if (workExitRef) workExitRef.current = 0;
      const bridge = footerEl.querySelector<HTMLElement>("[data-footer-bridge]");
      if (bridge) gsap.set(bridge, { opacity: 0 });
      return;
    }

    const workSection = document.getElementById("work");
    const bridge = footerEl.querySelector<HTMLElement>("[data-footer-bridge]");

    // Stage A + B: Scrubbed transition from Selected Work into the Cobalt Footer
    if (workSection) {
      ScrollTrigger.create({
        trigger: workSection,
        start: "center top",
        end: "bottom top",
        scrub: 0.75,
        onUpdate: (self) => {
          const p = self.progress;
          if (workExitRef) {
            workExitRef.current = p;
          }
          footerTransitionRef.current = Math.min(1, p * 1.15);
          if (bridge) {
            // Smoothly dissolve the warm-white veil as cobalt takes over
            bridge.style.opacity = String(Math.max(0, 1 - p * 1.35));
          }
        },
        onLeave: () => {
          if (workExitRef) workExitRef.current = 1;
          footerTransitionRef.current = 1;
          if (bridge) bridge.style.opacity = "0";
        },
        onEnterBack: () => {
          // Reversible when scrolling back into Selected Work
        },
        onLeaveBack: () => {
          if (workExitRef) workExitRef.current = 0;
          footerTransitionRef.current = 0;
          if (bridge) bridge.style.opacity = "1";
        },
      });
    } else {
      footerTransitionRef.current = 1;
      if (bridge) gsap.set(bridge, { opacity: 0 });
    }

    // Coordinated entrance timeline when the footer comes into view
    const introMarker = footerEl.querySelector(".footer-marker");
    const markerLine = footerEl.querySelector(".footer-marker-line");
    const headlineLines = footerEl.querySelectorAll(".footer-headline-line");
    const supportingCopy = footerEl.querySelector(".footer-copy");
    const clockCards = footerEl.querySelectorAll(".footer-clock-card");
    const emailBubble = footerEl.querySelector(".footer-email-bubble");
    const socialPills = footerEl.querySelectorAll(".footer-social-pill");
    const backToTop = footerEl.querySelector(".footer-back-top");
    const signatureName = footerEl.querySelector(".footer-big-name");
    const bottomDivider = footerEl.querySelector("[data-footer-divider]");
    const bottomMeta = footerEl.querySelectorAll("[data-footer-meta]");

    const tl = gsap.timeline({
      defaults: { ease: "power3.out" },
      scrollTrigger: {
        trigger: footerEl,
        start: "top 78%",
        once: true,
      },
    });

    if (introMarker) {
      tl.from(introMarker, { opacity: 0, y: 14, duration: 0.55 }, 0);
    }

    if (markerLine) {
      tl.from(markerLine, { scaleX: 0, duration: 0.55 }, 0.06);
    }

    if (headlineLines.length > 0) {
      tl.from(
        headlineLines,
        { yPercent: 105, opacity: 0, duration: 0.72, stagger: 0.1 },
        0.08
      );
    }

    if (supportingCopy) {
      tl.from(supportingCopy, { opacity: 0, y: 16, duration: 0.58 }, 0.24);
    }

    if (clockCards.length > 0) {
      tl.from(
        clockCards,
        {
          opacity: 0,
          y: 22,
          scale: 0.96,
          duration: 0.62,
          stagger: 0.08,
        },
        0.16
      );
    }

    if (emailBubble) {
      tl.from(
        emailBubble,
        { opacity: 0, y: 18, scale: 0.96, duration: 0.56, ease: "power3.out" },
        0.28
      );
    }

    if (socialPills.length > 0) {
      tl.from(
        socialPills,
        { opacity: 0, y: 16, duration: 0.5, stagger: 0.08 },
        0.34
      );
    }

    if (backToTop) {
      tl.from(backToTop, { opacity: 0, y: 16, duration: 0.5 }, 0.4);
    }

    if (signatureName) {
      tl.from(
        signatureName,
        { y: 36, opacity: 0, duration: 0.85, ease: "power4.out" },
        0.28
      );
    }

    if (bottomDivider) {
      tl.from(
        bottomDivider,
        { scaleX: 0, transformOrigin: "left center", duration: 0.7 },
        0.48
      );
    }

    if (bottomMeta.length > 0) {
      tl.from(
        bottomMeta,
        { opacity: 0, y: 10, duration: 0.45, stagger: 0.08 },
        0.54
      );
    }
  }, footerEl);
}
