export function BackgroundGrid() {
  return (
    <div
      className="hero-grid pointer-events-none absolute inset-0 z-0 overflow-hidden"
      aria-hidden="true"
    >
      {/* Subtle paper-studio grain */}
      <div className="hero-grain absolute inset-0" />

      {/* Architectural vertical guide lines matching reference proportions */}
      <div
        className="hero-grid-line-v absolute inset-y-0 w-px origin-top bg-[var(--grid-line)]"
        style={{ left: "14.1%" }}
      />
      <div
        className="hero-grid-line-v hidden md:block absolute inset-y-0 w-px origin-top bg-[var(--grid-line)]"
        style={{ left: "61.5%" }}
      />
      <div
        className="hero-grid-line-v hidden md:block absolute inset-y-0 w-px origin-top bg-[var(--grid-line)]"
        style={{ left: "81.2%" }}
      />

      {/* Lower-right fine architectural crosshair grid accent */}
      <div
        className="hero-grid-line-h hidden lg:block absolute h-px origin-left bg-[var(--grid-line)]"
        style={{ top: "84%", left: "77.2%", width: "14.2%" }}
      />
      <div
        className="hero-grid-line-v hidden lg:block absolute w-px origin-top bg-[var(--grid-line)]"
        style={{ top: "74.5%", left: "86.3%", height: "18.5%" }}
      />

      {/* Subtle alignment points */}
      <span
        className="hidden sm:block absolute h-[5px] w-[5px] rounded-full bg-black/45"
        style={{ left: "0.85%", top: "55.5%" }}
      />
      <span
        className="hidden lg:block absolute h-[3px] w-[3px] rounded-full bg-black/25"
        style={{ left: "81.15%", top: "83.85%" }}
      />
      <span
        className="hidden lg:block absolute h-[3px] w-[3px] rounded-full bg-black/25"
        style={{ left: "86.25%", top: "83.85%" }}
      />
      <span
        className="hidden lg:block absolute h-[3px] w-[3px] rounded-full bg-black/25"
        style={{ left: "92.8%", top: "70.4%" }}
      />
    </div>
  );
}
