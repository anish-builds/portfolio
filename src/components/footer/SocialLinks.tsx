"use client";

import { useRef } from "react";
import { motion, useMotionValue, useSpring } from "motion/react";
import { siteConfig } from "@/config/site";
import { ArrowUpRightIcon, GitHubIcon, LinkedInIcon } from "@/components/hero/Icons";

interface MagneticSocialPillProps {
  href: string;
  label: string;
  ariaLabel: string;
  icon: "GitHub" | "LinkedIn" | "Email";
  isExternal?: boolean;
  reducedMotion: boolean;
}

function MagneticSocialPill({
  href,
  label,
  ariaLabel,
  icon,
  isExternal = true,
  reducedMotion,
}: MagneticSocialPillProps) {
  const ref = useRef<HTMLAnchorElement>(null);
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 360, damping: 24 });
  const sy = useSpring(my, { stiffness: 360, damping: 24 });

  const onMove = (e: React.PointerEvent<HTMLAnchorElement>) => {
    if (reducedMotion || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    mx.set((e.clientX - (r.left + r.width / 2)) * 0.16);
    my.set((e.clientY - (r.top + r.height / 2)) * 0.22);
  };

  const onLeave = () => {
    mx.set(0);
    my.set(0);
  };

  return (
    <motion.a
      ref={ref}
      href={href}
      target={isExternal ? "_blank" : undefined}
      rel={isExternal ? "noopener noreferrer" : undefined}
      aria-label={ariaLabel}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      style={reducedMotion ? undefined : { x: sx, y: sy }}
      whileHover={reducedMotion ? undefined : { y: -3 }}
      whileTap={reducedMotion ? undefined : { scale: 0.97 }}
      className="footer-social-pill group inline-flex h-[44px] sm:h-[46px] items-center gap-2.5 rounded-full border-[1.6px] border-[#0c1228]/85 bg-white px-5 sm:px-6 text-[13.5px] sm:text-[14px] font-semibold text-[#0d1120] shadow-[0_4px_0_rgba(10,16,40,0.28)] transition-shadow duration-200 hover:shadow-[0_8px_0_rgba(10,16,40,0.34)] focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
    >
      {icon === "GitHub" && <GitHubIcon className="h-[17px] w-[17px]" />}
      {icon === "LinkedIn" && <LinkedInIcon className="h-[16px] w-[16px]" />}
      {icon === "Email" && (
        <svg
          viewBox="0 0 20 20"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.7"
          className="h-[16px] w-[16px]"
          aria-hidden="true"
        >
          <rect x="2.5" y="4.5" width="15" height="11" rx="2" />
          <path d="M3.5 5.5L10 10.5L16.5 5.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )}
      <span>{label}</span>
      <ArrowUpRightIcon className="h-[14px] w-[14px] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
    </motion.a>
  );
}

interface SocialLinksProps {
  reducedMotion: boolean;
}

export function SocialLinks({ reducedMotion }: SocialLinksProps) {
  return (
    <div className="flex flex-wrap items-center gap-3 sm:gap-3.5">
      {siteConfig.socials.map((social) => (
        <MagneticSocialPill
          key={social.name}
          href={social.href}
          label={social.name}
          ariaLabel={social.label}
          icon={social.name}
          isExternal
          reducedMotion={reducedMotion}
        />
      ))}

      {/* Only rendered if a real email is configured in src/config/site.ts */}
      {siteConfig.email && (
        <MagneticSocialPill
          href={`mailto:${siteConfig.email}`}
          label="Email"
          ariaLabel={`Email ${siteConfig.name}`}
          icon="Email"
          isExternal={false}
          reducedMotion={reducedMotion}
        />
      )}
    </div>
  );
}
