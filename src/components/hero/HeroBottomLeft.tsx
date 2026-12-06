"use client";

import { motion } from "motion/react";
import { siteConfig } from "@/config/site";
import { ArrowDownIcon, GitHubIcon, LinkedInIcon } from "./Icons";

export function HeroBottomLeft() {
  const { hero, socials } = siteConfig;

  const handleScrollToNext = () => {
    const target = document.querySelector("#about");
    if (target) {
      target.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <>
      {/* Lower-Left Editorial Index — aligned with the 14.1% architectural grid line on Desktop (lg+) */}
      <div className="hero-index hidden lg:block absolute left-[13.9%] bottom-[16.4%] z-30">
        <div className="flex items-center">
          <span className="text-[15px] xl:text-[16px] font-semibold tracking-[-0.02em] text-[#111114]">
            {hero.index.current}
          </span>
          <span className="mx-1.5 text-[14px] xl:text-[15px] font-normal text-[#8e9094]">
            /
          </span>
          <span className="text-[14px] xl:text-[15px] font-normal text-[#8e9094]">
            {hero.index.total}
          </span>
          <span className="ml-3.5 inline-block h-px w-[74px] xl:w-[92px] bg-black/18" />
        </div>
        <p className="mt-1.5 text-[15px] xl:text-[16px] font-medium tracking-[-0.015em] text-[#111114]">
          {hero.index.tagline}
        </p>
      </div>

      {/* Bottom-Left Interactive Scroll Indicator */}
      <div className="hero-scroll order-4 relative z-30 flex w-full items-center justify-between px-4 pb-4 pt-2 sm:px-[4.5%] sm:pb-5 lg:w-auto lg:px-0 lg:pb-0 lg:pt-0 lg:absolute lg:left-[3.9%] lg:bottom-[4.2%]">
        <motion.button
          type="button"
          onClick={handleScrollToNext}
          whileHover={{ y: 1.5 }}
          whileTap={{ scale: 0.96 }}
          className="group inline-flex items-center gap-2.5 sm:gap-3 focus:outline-none cursor-pointer"
          aria-label="Scroll to explore"
        >
          <span className="inline-flex h-[32px] w-[32px] sm:h-[36px] sm:w-[36px] items-center justify-center rounded-full border border-black/30 bg-white/60 text-[#111114] backdrop-blur-[4px] transition-colors group-hover:border-[#1a46f5] group-hover:bg-[#1a46f5] group-hover:text-white">
            <ArrowDownIcon className="animate-scroll-nudge h-[14px] w-[14px] sm:h-[15px] sm:w-[15px]" />
          </span>
          <span className="text-[12px] sm:text-[13px] font-medium tracking-[-0.01em] text-[#141416] transition-colors group-hover:text-[#1a46f5]">
            {hero.scrollLabel}
          </span>
        </motion.button>

        {/* Mobile & Portrait Tablet compact social links (< lg) */}
        <div className="flex lg:hidden items-center gap-4">
          {socials.map((social) => (
            <a
              key={social.name}
              href={social.href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={social.label}
              className="text-[#111114] transition-colors hover:text-[#1a46f5]"
            >
              {social.name === "GitHub" ? (
                <GitHubIcon className="h-5 w-5" />
              ) : (
                <LinkedInIcon className="h-5 w-5" />
              )}
            </a>
          ))}
        </div>
      </div>
    </>
  );
}
