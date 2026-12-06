import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { RefObject } from "react";

gsap.registerPlugin(ScrollTrigger);

/**
 * Sets up the scroll-scrubbed About -> Capabilities transition (reversible on scroll up)
 * and the coordinated Capabilities editorial typography & category entrance.
 */
export function setupCapabilitiesAnimations(
  sectionEl: HTMLElement,
  transitionProgressRef: RefObject<number>,
  aboutExitRef: RefObject<number> | undefined,
  reducedMotion: boolean
): gsap.Context {
  return gsap.context(() => {
    if (reducedMotion) {
      transitionProgressRef.current = 1;
      return;
    }

    const aboutEl = document.getElementById("about");

    // 1. Scroll-scrubbed transition from About -> Capabilities (reversible!)
    if (aboutEl) {
      ScrollTrigger.create({
        trigger: aboutEl,
        start: "top top",
        end: "bottom top",
        scrub: 0.8,
        onUpdate: (self) => {
          transitionProgressRef.current = self.progress;
          if (aboutExitRef) {
            aboutExitRef.current = self.progress;
          }
        },
      });

      // Stage A: About principles subtly recede as particles flow into Capabilities
      gsap.fromTo(
        "#about .about-principles",
        { opacity: 1, y: 0 },
        {
          opacity: 0.25,
          y: -14,
          ease: "none",
          immediateRender: false,
          scrollTrigger: {
            trigger: aboutEl,
            start: "top top",
            end: "bottom top",
            scrub: 0.8,
          },
        }
      );
    } else {
      transitionProgressRef.current = 1;
    }

    // 2. Editorial entrance choreography for Capabilities content
    const tl = gsap.timeline({
      defaults: { ease: "power3.out" },
      scrollTrigger: {
        trigger: sectionEl,
        start: "top 78%",
        once: true,
      },
    });

    tl.from([".cap-marker", ".cap-top-right"], {
      opacity: 0,
      y: 12,
      duration: 0.5,
      stagger: 0.08,
    })
      .from(
        ".cap-marker-line",
        { scaleX: 0, duration: 0.55, ease: "power2.out" },
        "-=0.35"
      )
      .from(
        ".cap-headline-line",
        {
          yPercent: 108,
          duration: 0.72,
          stagger: 0.14,
          ease: "power4.out",
        },
        "-=0.3"
      )
      .from(
        ".cap-copy",
        { opacity: 0, y: 18, duration: 0.55 },
        "-=0.4"
      )
      .from(
        ".cap-cta",
        { opacity: 0, y: 14, duration: 0.5 },
        "-=0.35"
      )
      .fromTo(
        ".cap-category-col",
        { opacity: 0, y: 16 },
        {
          opacity: 1,
          y: 0,
          duration: 0.5,
          stagger: 0.08,
          clearProps: "opacity,transform",
        },
        "-=0.35"
      );
  }, sectionEl);
}
