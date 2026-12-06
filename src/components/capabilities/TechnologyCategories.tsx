"use client";

import {
  CAPABILITY_CATEGORIES,
  type CapabilityCategoryId,
} from "./capabilitiesData";

interface TechnologyCategoriesProps {
  activeCategory: CapabilityCategoryId | null;
  onCategoryHover: (id: CapabilityCategoryId | null) => void;
  onCategoryToggle: (id: CapabilityCategoryId) => void;
}

/**
 * Four horizontal editorial technology categories in normal responsive flow
 * so content is never clipped on desktop, laptop, tablet, or mobile screens.
 */
export function TechnologyCategories({
  activeCategory,
  onCategoryHover,
  onCategoryToggle,
}: TechnologyCategoriesProps) {
  return (
    <div
      id="capabilities-categories"
      className="cap-categories relative z-30 mt-auto w-full px-4 pt-8 pb-10 sm:px-[4.5%] sm:pb-12 lg:px-[4.3%] lg:pt-6 lg:pb-12"
    >
      <div className="grid grid-cols-1 gap-y-6 border-t border-black/10 pt-6 sm:grid-cols-2 sm:gap-x-8 lg:grid-cols-4 lg:gap-x-0 lg:border-t-0 lg:pt-0">
        {CAPABILITY_CATEGORIES.map((cat, idx) => {
          const isActive = activeCategory === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              onMouseEnter={() => onCategoryHover(cat.id)}
              onMouseLeave={() => onCategoryHover(null)}
              onClick={() => onCategoryToggle(cat.id)}
              className={`cap-category-col group relative flex cursor-pointer flex-col items-start text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1a46f5]/60 focus-visible:rounded-sm ${
                idx > 0
                  ? "lg:border-l lg:border-black/16 lg:pl-7 xl:pl-9"
                  : "lg:pr-6"
              } ${idx < 3 ? "lg:pr-6" : ""} ${
                activeCategory && !isActive ? "opacity-50 hover:opacity-100" : ""
              }`}
            >
              <span
                className={`font-mono-tech text-[11.5px] sm:text-[12.5px] font-bold uppercase tracking-[0.045em] transition-transform duration-300 ease-out group-hover:-translate-y-0.5 ${
                  isActive ? "text-[#1a46f5]" : "text-[#111114]"
                }`}
              >
                {cat.code}
              </span>

              <p className="mt-2 text-[12.5px] sm:text-[13px] leading-[1.55] text-[#55575e] transition-colors duration-200 group-hover:text-[#1c1c20]">
                {cat.items.join(" · ")}
              </p>

              {/* Cobalt-blue underline that expands on hover or active selection */}
              <span
                className={`mt-3 block h-[1.8px] origin-left bg-[#1a46f5] transition-all duration-300 ease-out ${
                  isActive ? "w-14" : "w-6 group-hover:w-12"
                }`}
                aria-hidden="true"
              />
            </button>
          );
        })}
      </div>
    </div>
  );
}
