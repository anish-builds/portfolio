"use client";

import { AnimatePresence, motion } from "motion/react";
import type { TechTileSpec } from "./capabilitiesData";

interface TechnologyInfoProps {
  hoveredTech: TechTileSpec | null;
  selectedTech: TechTileSpec | null;
  onClose: () => void;
}

/**
 * Compact editorial technical information card for hovered or clicked 3D technology tiles.
 */
export function TechnologyInfo({
  hoveredTech,
  selectedTech,
  onClose,
}: TechnologyInfoProps) {
  const active = selectedTech ?? hoveredTech;
  const isPinned = Boolean(selectedTech);

  return (
    <AnimatePresence mode="wait">
      {active && (
        <motion.div
          key={active.id}
          initial={{ opacity: 0, y: 10, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 6, scale: 0.97 }}
          transition={{ duration: 0.2, ease: "easeOut" }}
          className="pointer-events-auto absolute right-4 bottom-4 z-40 w-[calc(100%-2rem)] max-w-[300px] rounded-xl border border-black/14 bg-white/88 px-4 py-3.5 shadow-[0_10px_28px_rgba(14,14,18,0.08)] backdrop-blur-md sm:right-6 lg:right-[4.3%] lg:bottom-[21%]"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span
                className="inline-block h-2 w-2 rounded-[2px] bg-[#1a46f5]"
                aria-hidden="true"
              />
              <span className="font-mono-tech text-[10px] font-medium uppercase tracking-[0.08em] text-[#63656c]">
                {active.categoryLabel}
              </span>
            </div>

            {isPinned && (
              <button
                type="button"
                onClick={onClose}
                aria-label="Close technology details"
                className="inline-flex h-5 w-5 cursor-pointer items-center justify-center rounded-full text-xs text-black/50 transition-colors hover:bg-black/8 hover:text-black"
              >
                ×
              </button>
            )}
          </div>

          <h3 className="mt-1.5 text-[15px] font-semibold tracking-[-0.02em] text-[#0e0e11]">
            {active.name}
          </h3>
          <p className="mt-1 text-[12.5px] leading-[1.5] text-[#4c4e55]">
            {active.description}
          </p>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
