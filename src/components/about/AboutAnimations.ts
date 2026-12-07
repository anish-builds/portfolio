import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

/**
 * Sets up the independent ScrollTrigger entrance choreography for Section 02 (About Me).
 * Does not touch or alter the Hero portrait.
 */
export function setupAboutAnimations(
  root: HTMLElement,
  reducedMotion: boolean
): gsap.Context {
  return gsap.context(() => {
    if (reducedMotion) return;

    const tl = gsap.timeline({
      defaults: { ease: "power3.out" },
      scrollTrigger: {
        trigger: root,
        start: "top 78%",
        once: true,
      },
    });

    // 1. Section markers (upper-left & upper-right) fade in
    tl.from([".about-marker", ".about-top-right"], {
      opacity: 0,
      y: 12,
      duration: 0.5,
      stagger: 0.08,
    })
      // 2. Fine horizontal divider draws
      .from(
        ".about-marker-line",
        {
          scaleX: 0,
          duration: 0.55,
          ease: "power2.out",
        },
        "-=0.35"
      )
      // 3. Main heading reveals line by line
      .from(
        ".about-headline-line",
        {
          yPercent: 108,
          duration: 0.72,
          stagger: 0.14,
          ease: "power4.out",
        },
        "-=0.32"
      )
      // 4. Introduction paragraph fades upward
      .from(
        ".about-intro",
        {
          opacity: 0,
          y: 18,
          duration: 0.58,
        },
        "-=0.38"
      )
      // 5. Orbit & 3D elements enter subtly as shared portrait arrives
      .from(
        ".about-orbit-layer",
        {
          opacity: 0,
          duration: 0.85,
          ease: "power2.out",
        },
        "-=0.5"
      )
      // 7. Handwritten annotation writes itself smoothly left-to-right
      .from(
        ".about-handwriting",
        {
          opacity: 0,
          y: 8,
          duration: 0.4,
        },
        "-=0.45"
      )
      .fromTo(
        ".about-handwriting-line",
        { clipPath: "inset(0 100% 0 0)" },
        {
          clipPath: "inset(0 0% 0 0)",
          duration: 0.62,
          stagger: 0.24,
          ease: "power2.inOut",
        },
        "-=0.3"
      )
      // 8. Hand-drawn curved arrow draws itself after the handwritten annotation
      .fromTo(
        ".about-handwriting-arrow",
        { strokeDashoffset: 120 },
        {
          strokeDashoffset: 0,
          duration: 0.65,
          ease: "power2.inOut",
        },
        "-=0.14"
      )
      .fromTo(
        ".about-handwriting-arrowhead",
        { strokeDashoffset: 45 },
        {
          strokeDashoffset: 0,
          duration: 0.28,
          ease: "power2.out",
        },
        "-=0.1"
      )
      // 9. Speech bubble reveals once portrait reaches About destination
      .from(
        ".about-speech-bubble",
        {
          opacity: 0,
          scale: 0.84,
          y: 14,
          duration: 0.56,
          ease: "back.out(1.65)",
        },
        "-=0.22"
      )
      // 10. Three principle columns reveal sequentially
      .from(
        ".about-principle-col",
        {
          opacity: 0,
          y: 18,
          duration: 0.55,
          stagger: 0.1,
        },
        "-=0.32"
      );
  }, root);
}
