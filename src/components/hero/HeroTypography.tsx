"use client";

import { motion } from "motion/react";
import { siteConfig } from "@/config/site";
import { ArrowUpRightIcon, LocationPinIcon } from "./Icons";

export function HeroTypography() {
  const { hero, location } = siteConfig;

  return (
    <div className="hero-typography order-2 relative z-30 flex w-full flex-col items-start px-4 pt-5 sm:px-[4.5%] sm:pt-7 lg:w-auto lg:px-0 lg:pt-0 lg:absolute lg:left-[3.9%] lg:top-[29.8%] lg:max-w-[44vw] xl:max-w-[48vw]">
      {/* Introductory greeting with dot & fine hairline */}
      <div className="hero-greeting flex flex-wrap items-center gap-2 sm:gap-2.5 mb-2 sm:mb-2.5 lg:mb-3">
        <p className="text-[clamp(0.875rem,3.6vw,1.1rem)] lg:text-[clamp(0.95rem,1.22vw,1.25rem)] font-medium tracking-[-0.015em] text-[#161618]">
          {hero.greeting}
        </p>
        <span className="inline-block h-[3px] w-[3px] rounded-full bg-black/55" />
        <span className="inline-block h-px w-8 sm:w-12 lg:w-16 bg-black/18" />
        {/* Compact inline location badge for mobile & portrait tablet (< lg) */}
        <span className="lg:hidden inline-flex items-center gap-1 rounded-full border border-black/10 bg-white/45 px-2.5 py-0.5 font-mono-tech text-[10px] text-[#45474d]">
          <LocationPinIcon className="h-2.5 w-2.5 text-[#111114]" />
          {location.city}
        </span>
      </div>

      {/* Main two-line editorial display headline with overflow-hidden clip wrappers */}
      <h1 className="flex flex-col font-bold tracking-[-0.042em] leading-[1.03] text-[clamp(2rem,8.4vw,3.6rem)] lg:text-[clamp(2.9rem,4.7vw,5.45rem)] xl:text-[clamp(3.6rem,5.22vw,5.45rem)]">
        <span className="block overflow-hidden pb-[0.06em]">
          <span className="hero-headline-1 block text-[#0c0c0e]">
            {hero.headlineLine1}
          </span>
        </span>
        <span className="block overflow-hidden pb-[0.08em]">
          <span className="hero-headline-2 block text-[#8e9094] lg:whitespace-nowrap">
            {hero.headlineLine2}
            <span
              className="inline-block h-[0.20em] w-[0.20em] rounded-full bg-[#1a46f5] ml-[0.07em] align-baseline"
              aria-hidden="true"
            />
          </span>
        </span>
      </h1>

      {/* Supporting technical roles line */}
      <p className="hero-roles font-mono-tech mt-3 sm:mt-4 lg:mt-[2.5vh] text-[11px] sm:text-[12.5px] lg:text-[clamp(0.72rem,0.9vw,0.96rem)] tracking-[-0.015em] text-[#1c1c20] flex flex-wrap items-center gap-y-1">
        {hero.roles.map((role, index) => (
          <span key={role} className="inline-flex items-center">
            <span>{role}</span>
            {index < hero.roles.length - 1 && (
              <span className="mx-1.5 sm:mx-2 lg:mx-2.5 text-black/35">/</span>
            )}
          </span>
        ))}
      </p>

      {/* Functional Call-to-Action Buttons */}
      <div className="hero-ctas mt-4 sm:mt-6 lg:mt-[3.4vh] flex flex-wrap items-center gap-2.5 sm:gap-3.5 lg:gap-4">
        <motion.a
          href={hero.primaryCta.href}
          whileHover={{ y: -2 }}
          whileTap={{ scale: 0.98 }}
          transition={{ type: "spring", stiffness: 420, damping: 26 }}
          className="hero-cta-item group inline-flex h-[42px] sm:h-[46px] lg:h-[48px] items-center gap-2.5 sm:gap-3 rounded-full bg-[#0d0d0f] px-5 sm:px-6 lg:px-7 text-[13px] sm:text-[13.5px] lg:text-[14px] font-medium text-white transition-colors hover:bg-[#1a1a1f]"
        >
          <span>{hero.primaryCta.label}</span>
          <ArrowUpRightIcon className="h-[14px] w-[14px] sm:h-[15px] sm:w-[15px] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </motion.a>

        <motion.a
          href={siteConfig.contactDestination}
          whileHover={{ y: -2 }}
          whileTap={{ scale: 0.98 }}
          transition={{ type: "spring", stiffness: 420, damping: 26 }}
          className="hero-cta-item group inline-flex h-[42px] sm:h-[46px] lg:h-[48px] items-center gap-2 sm:gap-2.5 rounded-full bg-black/[0.065] px-5 sm:px-6 text-[13px] sm:text-[13.5px] lg:text-[14px] font-medium text-[#111114] transition-colors hover:bg-black/[0.11]"
        >
          <span>{hero.secondaryCta.label}</span>
          <span className="inline-flex h-[16px] w-[16px] items-center justify-center rounded-full bg-[#111114] text-white transition-transform duration-200 group-hover:translate-x-0.5">
            <svg
              viewBox="0 0 12 12"
              fill="none"
              className="h-2.5 w-2.5"
              aria-hidden="true"
            >
              <path
                d="M4.5 3L7.5 6L4.5 9"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </span>
        </motion.a>
      </div>
    </div>
  );
}
