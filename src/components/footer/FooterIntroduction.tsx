"use client";

import { siteConfig } from "@/config/site";

export function FooterIntroduction() {
  const { footer } = siteConfig;

  return (
    <div className="flex flex-col items-start">
      {/* Section Marker */}
      <div className="footer-marker mb-6 flex items-center gap-3.5 sm:mb-7">
        <span className="font-mono-tech text-[10.5px] sm:text-[11.5px] font-medium uppercase tracking-[0.08em] text-white/90">
          {footer.marker}
        </span>
        <span
          className="footer-marker-line inline-block h-px w-14 sm:w-[78px] origin-left bg-white/30"
          aria-hidden="true"
        />
      </div>

      {/* Main Two-Line Headline */}
      <h2 className="flex flex-col font-bold tracking-[-0.04em] leading-[1.04] text-[clamp(2.25rem,8vw,3.4rem)] lg:text-[clamp(2.9rem,4.3vw,4.55rem)]">
        <span className="block overflow-hidden pb-[0.05em]">
          <span className="footer-headline-line block text-white">
            {footer.headlineLine1}
          </span>
        </span>
        <span className="block overflow-hidden pb-[0.07em]">
          <span className="footer-headline-line block text-[#9eb8ff] lg:whitespace-nowrap">
            {footer.headlineLine2}
          </span>
        </span>
      </h2>

      {/* Supporting Monospace Copy */}
      <p className="footer-copy font-mono-tech mt-4 sm:mt-5 max-w-[430px] text-[13px] sm:text-[14px] leading-[1.68] tracking-[-0.01em] text-white/85">
        {footer.supportingCopy}
      </p>
    </div>
  );
}
