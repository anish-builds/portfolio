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
      // 7. Handwritten annotation fades in
      .from(
        ".about-handwriting",
        {
          opacity: 0,
          y: 10,
          duration: 0.5,
        },
        "-=0.45"
      )
      // 8. Hand-drawn curved arrow draws itself via stroke-dashoffset
      .fromTo(
        ".about-handwriting-arrow",
        { strokeDashoffset: 120 },
        {
          strokeDashoffset: 0,
          duration: 0.65,
          ease: "power2.inOut",
        },
        "-=0.3"
      )
      .fromTo(
        ".about-handwriting-arrowhead",
        { strokeDashoffset: 45 },
        {
          strokeDashoffset: 0,
          duration: 0.3,
          ease: "power2.out",
        },
        "-=0.12"
      )
      // 9. Speech bubble enters with a crisp spring pop
      .from(
        ".about-speech-bubble",
        {
          opacity: 0,
          scale: 0.82,
          y: 14,
          duration: 0.6,
          ease: "back.out(1.75)",
        },
        "-=0.35"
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
