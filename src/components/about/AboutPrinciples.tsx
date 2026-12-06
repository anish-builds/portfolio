"use client";

const PRINCIPLES = [
  {
    code: "01 / BUILD",
    description: "Turn ideas into working software",
  },
  {
    code: "02 / EXPLORE",
    description: "Understand systems, code and security",
  },
  {
    code: "03 / LEARN",
    description: "Experiment, improve, repeat",
  },
] as const;

export function AboutPrinciples() {
  return (
    <div className="about-principles relative z-30 mt-10 w-full px-4 sm:px-[4.5%] lg:mt-0 lg:px-0 lg:absolute lg:right-[6%] lg:bottom-[5.2%] lg:left-[15.5%]">
      <div className="grid grid-cols-1 border-t border-black/10 pt-5 md:grid-cols-3 md:border-t-0 md:pt-0">
        {PRINCIPLES.map((item, idx) => (
          <div
            key={item.code}
            className={`about-principle-col group relative py-4 md:py-1.5 ${
              idx > 0
                ? "border-t border-black/10 md:border-t-0 md:border-l md:border-black/18 md:pl-8 lg:pl-10"
                : "md:pr-6"
            }`}
          >
            <div className="relative inline-block">
              <h3 className="font-mono-tech text-[12px] sm:text-[13px] font-bold uppercase tracking-[0.04em] text-[#111114] transition-transform duration-300 ease-out group-hover:-translate-y-0.5">
                {item.code}
              </h3>
              {/* Subtle cobalt-blue underline reveal on hover */}
              <span
                className="mt-1 block h-[1.5px] w-full origin-left scale-x-0 bg-[#1a46f5] transition-transform duration-300 ease-out group-hover:scale-x-100"
                aria-hidden="true"
              />
            </div>
            <p className="mt-1.5 text-[12.5px] sm:text-[13px] leading-[1.45] text-[#5e6066] transition-all duration-300 ease-out group-hover:translate-x-1 group-hover:text-[#1c1c20]">
              {item.description}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
