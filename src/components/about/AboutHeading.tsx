"use client";

export function AboutHeading() {
  return (
    <div className="flex flex-col items-start">
      {/* Top-Left Section Marker */}
      <div className="about-marker flex items-center gap-3.5 mb-8 sm:mb-10 lg:mb-[9.5vh]">
        <span className="font-mono-tech text-[10.5px] sm:text-[11.5px] font-medium uppercase tracking-[0.06em] text-[#2a2b30]">
          02 / THE PERSON BEHIND THE CODE
        </span>
        <span
          className="about-marker-line inline-block h-px w-14 sm:w-[76px] origin-left bg-black/18"
          aria-hidden="true"
        />
      </div>

      {/* Extra-Large Editorial Two-Line Headline */}
      <h2 className="flex flex-col font-bold tracking-[-0.042em] leading-[1.04] text-[clamp(2.25rem,8.2vw,3.5rem)] lg:text-[clamp(2.85rem,4.65vw,5.1rem)] xl:text-[clamp(3.4rem,4.9vw,5.25rem)]">
        <span className="block overflow-hidden pb-[0.06em]">
          <span className="about-headline-line block text-[#0c0c0e]">
            That&apos;s me.
          </span>
        </span>
        <span className="block overflow-hidden pb-[0.08em]">
          <span className="about-headline-line block text-[#8e9094] lg:whitespace-nowrap">
            Here&apos;s how I think
            <span
              className="ml-[0.07em] inline-block h-[0.2em] w-[0.2em] rounded-full bg-[#1a46f5] align-baseline"
              aria-hidden="true"
            />
          </span>
        </span>
      </h2>
    </div>
  );
}
