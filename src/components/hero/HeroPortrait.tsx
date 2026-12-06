"use client";

import type { RefObject } from "react";
import type { CursorState } from "@/lib/CursorTracker";
import { PortraitInteraction } from "./PortraitInteraction";

interface HeroPortraitProps {
  cursorRef: RefObject<CursorState>;
  reducedMotion: boolean;
  isMobile: boolean;
}

export function HeroPortrait({
  cursorRef,
  reducedMotion,
  isMobile,
}: HeroPortraitProps) {
  return (
    <PortraitInteraction
      cursorRef={cursorRef}
      reducedMotion={reducedMotion}
      isMobile={isMobile}
    />
  );
}
