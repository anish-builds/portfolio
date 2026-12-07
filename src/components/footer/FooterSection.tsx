"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState, type RefObject } from "react";
import { siteConfig } from "@/config/site";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { FooterIntroduction } from "./FooterIntroduction";
import { WorldClockGrid } from "./WorldClockGrid";
import { SocialLinks } from "./SocialLinks";
import { BackToTop } from "./BackToTop";
import { InteractiveName } from "./InteractiveName";
import { EmailSpeechBubble } from "@/components/ui/EmailSpeechBubble";
import { setupFooterAnimations } from "./FooterAnimations";

const FooterSculpture = dynamic(
  () => import("./FooterSculpture").then((m) => m.FooterSculpture),
  { ssr: false }
);

interface FooterSectionProps {
  workExitRef?: RefObject<number>;
}

/**
 * Final Signature Footer / Let's Connect section.
 * Full-bleed electric cobalt-blue (#174BFF) experience with:
 * - Editorial introduction + live DST-aware 4-city world clocks
 * - Magnetic white pill social links + smooth Back to top
 * - Interactive 3D chrome & cobalt ring sculpture + ambient particles
 * - Full-width letter-interactive "ANISH DAHAL" signature display
 * - Clean dynamic copyright & tagline footer bar
 */
export function FooterSection({ workExitRef }: FooterSectionProps) {
  const footerRef = useRef<HTMLElement>(null);
  const pointerRef = useRef({ x: 0, y: 0, active: false });
  const transitionProgressRef = useRef(0);

  const [isVisible, setIsVisible] = useState(false);

  const reducedMotion = useReducedMotion();
  const isMobile = useMediaQuery("(max-width: 767px)");
  const currentYear = new Date().getFullYear();

  useEffect(() => {
    const el = footerRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) setIsVisible(entry.isIntersecting);
      },
      { threshold: 0.02 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const el = footerRef.current;
    if (!el) return;
    const ctx = setupFooterAnimations(
      el,
      transitionProgressRef,
      workExitRef,
      reducedMotion
    );
    return () => ctx.revert();
  }, [workExitRef, reducedMotion]);

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
    pointerRef.current.x = Math.max(-1, Math.min(1, nx));
    pointerRef.current.y = Math.max(-1, Math.min(1, ny));
    pointerRef.current.active = true;
  };

  const handlePointerLeave = () => {
    pointerRef.current.active = false;
  };

  return (
    <footer
      id="contact"
      ref={footerRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="relative flex min-h-[100svh] w-full scroll-mt-0 flex-col justify-between overflow-x-clip bg-[#174BFF] text-white selection:bg-white selection:text-[#174BFF]"
    >
      {/* Subtle electric cobalt atmospheric depth gradients */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0"
        style={{
          background:
            "radial-gradient(62% 52% at 58% 58%, rgba(86, 134, 255, 0.28) 0%, rgba(23, 75, 255, 0) 70%), radial-gradient(46% 42% at 14% 18%, rgba(12, 49, 198, 0.35) 0%, rgba(23, 75, 255, 0) 72%)",
        }}
      />

      {/* Seamless top transition veil dissolving from Selected Work's warm-white (#ececeb) */}
      <div
        data-footer-bridge
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 z-[2] h-28 bg-gradient-to-b from-[#ececeb] via-[#ececeb]/40 to-transparent transition-opacity duration-300"
      />

      {/* Floating 3D Chrome & Cobalt Ring Sculpture + Orbital Lines + Ambient Particles */}
      <FooterSculpture
        pointerRef={pointerRef}
        transitionProgressRef={transitionProgressRef}
        isVisible={isVisible}
        isMobile={isMobile}
        reducedMotion={reducedMotion}
      />

      {/* Main Content Container */}
      <div className="relative z-10 mx-auto flex w-full max-w-[1640px] flex-1 flex-col justify-between px-[4.2%] pb-6 pt-14 md:pb-8 md:pt-16 lg:pt-20">
        {/* TOP ROW: Editorial Intro (Left) + Live 4-City World Clock Grid (Right) */}
        <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-6">
          <div className="lg:col-span-5 xl:col-span-5">
            <FooterIntroduction />
          </div>

          <div className="lg:col-span-7 lg:flex lg:justify-end lg:pt-4 xl:col-span-7">
            <WorldClockGrid reducedMotion={reducedMotion} />
          </div>
        </div>

        {/* MIDDLE ROW: Footer Email Speech Bubble + Social Pills (Left) & Back to Top Pill (Right) */}
        <div className="mt-8 flex flex-col items-start justify-between gap-6 md:mt-10 lg:mt-10 lg:flex-row lg:items-end">
          <div className="flex w-full flex-col items-start gap-6 sm:w-auto">
            <EmailSpeechBubble variant="footer" reducedMotion={reducedMotion} />
            <SocialLinks reducedMotion={reducedMotion} />
          </div>
          <BackToTop reducedMotion={reducedMotion} />
        </div>

        {/* Visual breathing room for the floating 3D chrome ring sculpture above ANISH DAHAL */}
        <div
          aria-hidden="true"
          className="h-16 sm:h-20 md:h-24 lg:h-24"
        />

        {/* BOTTOM SIGNATURE BLOCK: Full-width Interactive "ANISH DAHAL" + Metadata Bar */}
        <div className="mt-auto w-full">
          <InteractiveName reducedMotion={reducedMotion} />

          {/* Bottom Divider + Tagline & Dynamic Copyright */}
          <div className="mt-5 md:mt-6">
            <div
              data-footer-divider
              className="h-px w-full bg-white/25"
            />
            <div className="mt-4 flex flex-col items-start justify-between gap-2 text-[11px] font-medium uppercase tracking-[0.22em] text-white/80 sm:flex-row sm:items-center md:text-xs">
              <span data-footer-meta className="font-mono-tech">
                {siteConfig.footer.tagline}
              </span>
              <span data-footer-meta className="font-mono-tech tabular-nums">
                © {currentYear}
              </span>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
