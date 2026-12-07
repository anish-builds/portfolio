"use client";

/**
 * Large, centered geometric AD monogram for the minimal preloader.
 * Each letter ('A' and 'D') is wrapped in its own overflow-hidden clip mask
 * so GSAP can animate them individually with crisp editorial precision.
 */
export function ADMonogram() {
  return (
    <div
      className="flex items-baseline justify-center select-none"
      aria-hidden="true"
    >
      <div className="flex items-baseline font-sans text-[clamp(4.25rem,14vw,7.5rem)] font-bold leading-none tracking-[-0.06em] text-[#0d0d0f]">
        <span className="inline-block overflow-hidden py-[0.06em]">
          <span className="loader-letter-a inline-block will-change-transform">
            A
          </span>
        </span>
        <span className="inline-block overflow-hidden py-[0.06em]">
          <span className="loader-letter-d inline-block will-change-transform">
            D
          </span>
        </span>
        <span className="loader-accent-dot ml-[0.08em] inline-block h-[0.14em] w-[0.14em] rounded-full bg-[#1a46f5]" />
      </div>
    </div>
  );
}
