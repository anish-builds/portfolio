"use client";

import { motion } from "motion/react";
import { siteConfig } from "@/config/site";
import {
  ArrowUpRightIcon,
  GitHubIcon,
  LinkedInIcon,
  LocationPinIcon,
} from "./Icons";

export function HeroRightPanel() {
  const { location, hero, socials } = siteConfig;

  return (
    <>
      {/* Upper-Right Location Annotation (Desktop lg+) */}
      <div className="hero-right-info hidden lg:flex absolute right-[5.5%] xl:right-[8.2%] top-[20.4%] z-30 items-start gap-2">
        <LocationPinIcon className="mt-0.5 h-[16px] w-[16px] shrink-0 text-[#0e0e10]" />
        <div className="flex flex-col">
          <span className="text-[13px] xl:text-[13.5px] font-semibold leading-[1.2] tracking-[-0.015em] text-[#111114]">
            {location.label}
          </span>
          <span className="mt-0.5 text-[11.5px] xl:text-[12px] font-normal leading-[1.25] text-[#696b70]">
            {location.city}
          </span>
        </div>
      </div>

      {/* Middle-Right Floating "About Me" Interface Card (Desktop lg+) */}
      <motion.a
        href={hero.aboutCard.href}
        whileHover={{ y: -2 }}
        whileTap={{ scale: 0.99 }}
        transition={{ type: "spring", stiffness: 400, damping: 28 }}
        className="hero-about-card group hidden lg:flex absolute right-[3.5%] xl:right-[4.3%] top-[57.7%] z-30 w-[216px] xl:w-[262px] flex-col justify-between rounded-[14px] border border-black/11 bg-white/30 px-4 py-4 xl:px-5 xl:py-5 backdrop-blur-[5px] transition-colors hover:border-black/22 hover:bg-white/50"
      >
        <div className="flex items-center gap-2.5">
          <span className="inline-block h-[10px] w-[10px] xl:h-[11px] xl:w-[11px] rounded-[3px] bg-[#1a46f5]" />
          <span className="text-[14.5px] xl:text-[15.5px] font-semibold tracking-[-0.02em] text-[#0f0f12]">
            {hero.aboutCard.title}
          </span>
        </div>

        <div className="mt-2.5 xl:mt-3 flex items-end justify-between gap-2.5 xl:gap-3">
          <p className="text-[12px] xl:text-[13px] leading-[1.45] text-[#4a4c52]">
            {hero.aboutCard.descriptionLine1}
            <br />
            {hero.aboutCard.descriptionLine2}
          </p>
          <ArrowUpRightIcon className="h-[16px] w-[16px] xl:h-[17px] xl:w-[17px] shrink-0 text-[#111114] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#1a46f5]" />
        </div>
      </motion.a>

      {/* Lower-Right Vertical Social Icon Rail (Desktop lg+, Configured profiles ONLY) */}
      <div className="hero-social-rail hidden lg:flex absolute right-[3.5%] xl:right-[4.3%] bottom-[10.8%] z-30 items-center">
        <div className="mr-3.5 xl:mr-4 h-[78px] xl:h-[84px] w-px bg-black/35" aria-hidden="true" />
        <div className="flex flex-col items-center gap-4 xl:gap-5">
          {socials.map((social) => (
            <motion.a
              key={social.name}
              href={social.href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={social.label}
              whileHover={{ x: -2, scale: 1.06 }}
              whileTap={{ scale: 0.95 }}
              transition={{ type: "spring", stiffness: 450, damping: 24 }}
              className="text-[#111114] transition-colors hover:text-[#1a46f5]"
            >
              {social.name === "GitHub" ? (
                <GitHubIcon className="h-[20px] w-[20px] xl:h-[22px] xl:w-[22px]" />
              ) : (
                <LinkedInIcon className="h-[20px] w-[20px] xl:h-[22px] xl:w-[22px]" />
              )}
            </motion.a>
          ))}
        </div>
      </div>
    </>
  );
}
