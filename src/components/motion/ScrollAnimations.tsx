"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useReducedMotion } from "@/hooks/useReducedMotion";

gsap.registerPlugin(ScrollTrigger);

export function ScrollAnimations() {
  const barRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Subtle cobalt-blue page scroll progress indicator along the right edge
      if (barRef.current) {
        gsap.fromTo(
          barRef.current,
          { scaleY: 0 },
          {
            scaleY: 1,
            ease: "none",
            scrollTrigger: {
              trigger: document.documentElement,
              start: "top top",
              end: "bottom bottom",
              scrub: 0.25,
            },
          }
        );
      }

      if (reducedMotion) return;

      // Helper for horizontal editorial divider line draw
      gsap.utils.toArray<HTMLElement>("[data-scroll-divider]").forEach((line) => {
        gsap.from(line, {
          scaleX: 0,
          transformOrigin: "left center",
          duration: 0.8,
          ease: "power3.out",
          scrollTrigger: {
            trigger: line,
            start: "top 88%",
            once: true,
          },
        });
      });

      // Clipped heading line reveals
      gsap.utils.toArray<HTMLElement>("[data-scroll-clip]").forEach((el) => {
        gsap.from(el, {
          yPercent: 108,
          duration: 0.72,
          ease: "power4.out",
          scrollTrigger: {
            trigger: el,
            start: "top 88%",
            once: true,
          },
        });
      });

      // Gentle upward fade for editorial copy & technical labels
      gsap.utils.toArray<HTMLElement>("[data-scroll-fade]").forEach((el) => {
        gsap.from(el, {
          opacity: 0,
          y: 22,
          duration: 0.65,
          ease: "power3.out",
          scrollTrigger: {
            trigger: el,
            start: "top 88%",
            once: true,
          },
        });
      });

      // Staggered groups (skills categories, playground items, future project cards, footer)
      gsap.utils.toArray<HTMLElement>("[data-scroll-stagger-group]").forEach((group) => {
        const items = group.querySelectorAll("[data-scroll-stagger-item]");
        if (items.length === 0) return;
        gsap.from(items, {
          opacity: 0,
          y: 20,
          duration: 0.58,
          stagger: 0.08,
          ease: "power3.out",
          scrollTrigger: {
            trigger: group,
            start: "top 86%",
            once: true,
          },
        });
      });

      // Cobalt accent dots pop-in cleanly
      gsap.utils.toArray<HTMLElement>("[data-scroll-dot]").forEach((dot) => {
        gsap.from(dot, {
          scale: 0,
          opacity: 0,
          duration: 0.45,
          ease: "back.out(2)",
          scrollTrigger: {
            trigger: dot,
            start: "top 88%",
            once: true,
          },
        });
      });

      // Contact links subtle scale entrance
      gsap.utils.toArray<HTMLElement>("[data-scroll-scale]").forEach((el) => {
        gsap.from(el, {
          opacity: 0,
          scale: 0.94,
          y: 12,
          duration: 0.55,
          ease: "power3.out",
          scrollTrigger: {
            trigger: el,
            start: "top 90%",
            once: true,
          },
        });
      });
    });

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <div
      className="pointer-events-none fixed top-0 right-0 z-50 h-full w-[2.5px] bg-black/[0.04]"
      aria-hidden="true"
    >
      <div
        ref={barRef}
        className="h-full w-full origin-top bg-[#1a46f5]/80"
        style={{ transform: "scaleY(0)" }}
      />
    </div>
  );
}
