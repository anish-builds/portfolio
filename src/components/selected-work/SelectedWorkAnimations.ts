import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { RefObject } from "react";

gsap.registerPlugin(ScrollTrigger);

/**
 * Sets up the scroll-scrubbed Capabilities -> Selected Work transition (reversible!)
 * plus the editorial entrance choreography for Section 04.
 */
export function setupSelectedWorkAnimations(
  sectionEl: HTMLElement,
  workTransitionRef: RefObject<number>,
  capabilitiesExitRef: RefObject<number> | undefined,
  reducedMotion: boolean
): gsap.Context {
  return gsap.context(() => {
    if (reducedMotion) {
      workTransitionRef.current = 1;
      if (capabilitiesExitRef) capabilitiesExitRef.current = 0;
      return;
    }

    const capabilitiesEl = document.getElementById("capabilities");

    if (capabilitiesEl) {
      ScrollTrigger.create({
        trigger: capabilitiesEl,
        start: "top top",
        end: "bottom top",
        scrub: 0.8,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          workTransitionRef.current = self.progress;
          if (capabilitiesExitRef) {
            capabilitiesExitRef.current = self.progress;
          }
        },
      });
    } else {
      workTransitionRef.current = 1;
    }

    // Editorial reveal for Selected Work typography & controls
    const tl = gsap.timeline({
      defaults: { ease: "power3.out" },
      scrollTrigger: {
        trigger: sectionEl,
        start: "top 76%",
        once: true,
      },
    });

    tl.from([".work-marker", ".work-top-right"], {
      opacity: 0,
      y: 12,
      duration: 0.5,
      stagger: 0.08,
    })
      .from(
        ".work-marker-line",
        { scaleX: 0, duration: 0.55, ease: "power2.out" },
        "-=0.35"
      )
      .from(
        ".work-headline-line",
        {
          yPercent: 108,
          duration: 0.72,
          stagger: 0.12,
          ease: "power4.out",
        },
        "-=0.3"
      )
      .from(".work-copy", { opacity: 0, y: 16, duration: 0.52 }, "-=0.38")
      .from(
        [".work-drag-hint", ".work-controls", ".work-bottom-left"],
        { opacity: 0, y: 12, duration: 0.48, stagger: 0.08 },
        "-=0.3"
      );
  }, sectionEl);
}
