"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { siteConfig } from "@/config/site";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { EmailSpeechBubble } from "@/components/ui/EmailSpeechBubble";
import { ADMonogram } from "./Icons";

export function HeroNav() {
  const [activeId, setActiveId] = useState<string>("work");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const reducedMotion = useReducedMotion();

  return (
    <header className="hero-nav order-1 relative z-40 w-full px-4 pt-4 sm:px-[4.2%] sm:pt-6 lg:px-[3.9%] lg:pt-[3.8vh]">
      <div className="flex items-center justify-between gap-2">
        {/* Left: AD Monogram + Desktop Nav positioned in left-center editorial column */}
        <div className="flex items-center">
          <a
            href="#top"
            className="group inline-flex items-center text-[#0e0e10] transition-opacity hover:opacity-75 focus:outline-none"
            aria-label="Anish Dahal Home"
          >
            <ADMonogram className="h-[22px] w-auto sm:h-[26px] lg:h-[31px]" />
          </a>

          {/* Tablet & Desktop Navigation */}
          <nav
            aria-label="Primary"
            className="hidden md:flex items-center ml-[6vw] lg:ml-[8.5vw] xl:ml-[10.4vw] gap-6 lg:gap-9 xl:gap-11"
          >
            {siteConfig.navItems.map((item) => {
              const isActive = activeId === item.id;
              return (
                <a
                  key={item.id}
                  href={item.href}
                  onClick={() => setActiveId(item.id)}
                  className="group relative inline-flex items-center gap-2.5 text-[11.5px] lg:text-[12px] font-medium tracking-[0.045em] text-[#111114] transition-colors hover:text-[#1a46f5]"
                >
                  {isActive && (
                    <motion.span
                      layoutId="nav-active-dot"
                      className="inline-block h-[7.5px] w-[7.5px] lg:h-[8px] lg:w-[8px] rounded-full bg-[#1a46f5]"
                      transition={{ type: "spring", stiffness: 380, damping: 28 }}
                    />
                  )}
                  <span>{item.label}</span>
                </a>
              );
            })}
          </nav>
        </div>

        {/* Right: Email Speech Bubble + Mobile Menu Button */}
        <div className="flex items-center gap-2 sm:gap-3">
          <div className="hidden sm:block">
            <EmailSpeechBubble variant="navbar" reducedMotion={reducedMotion} />
          </div>

          {/* Mobile Nav Toggle */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            className="md:hidden inline-flex h-8 w-8 sm:h-9 sm:w-9 shrink-0 items-center justify-center rounded-full border border-black/12 bg-white/55 text-[#111114]"
            aria-label="Toggle navigation menu"
            aria-expanded={mobileMenuOpen}
          >
            <span className="flex flex-col gap-1">
              <span
                className={`block h-[1.5px] w-3.5 sm:w-4 bg-current transition-transform duration-200 ${
                  mobileMenuOpen ? "translate-y-[2.75px] rotate-45" : ""
                }`}
              />
              <span
                className={`block h-[1.5px] w-3.5 sm:w-4 bg-current transition-transform duration-200 ${
                  mobileMenuOpen ? "-translate-y-[2.75px] -rotate-45" : ""
                }`}
              />
            </span>
          </button>
        </div>
      </div>

      {/* Floating Mobile Dropdown Navigation (does not shift layout) */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.nav
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            aria-label="Mobile navigation"
            className="md:hidden absolute right-4 left-4 top-full mt-2.5 flex flex-wrap items-center justify-between gap-x-4 gap-y-2.5 rounded-2xl border border-black/12 bg-[#f3f3f2]/95 px-5 py-3.5 shadow-sm backdrop-blur-md"
          >
            <div className="flex w-full flex-wrap items-center justify-between gap-x-4 gap-y-2.5">
              {siteConfig.navItems.map((item) => (
                <a
                  key={item.id}
                  href={item.href}
                  onClick={() => {
                    setActiveId(item.id);
                    setMobileMenuOpen(false);
                  }}
                  className="inline-flex items-center gap-2 text-[12px] font-medium tracking-[0.045em] text-[#111114] transition-colors hover:text-[#1a46f5]"
                >
                  {activeId === item.id && (
                    <span className="h-1.5 w-1.5 rounded-full bg-[#1a46f5]" />
                  )}
                  {item.label}
                </a>
              ))}
            </div>
            <div className="sm:hidden mt-3 flex w-full justify-start border-t border-black/10 pt-3.5 pb-1.5">
              <EmailSpeechBubble variant="navbar" reducedMotion={reducedMotion} />
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
