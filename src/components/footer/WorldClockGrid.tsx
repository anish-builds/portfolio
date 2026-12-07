"use client";

import { useEffect, useState } from "react";
import {
  readWorldClock,
  WorldClockCard,
  type LiveClockReading,
  type WorldClockCity,
} from "./WorldClockCard";

const WORLD_CITIES: WorldClockCity[] = [
  {
    id: "kathmandu",
    city: "Kathmandu",
    code: "NP",
    timeZone: "Asia/Kathmandu",
    dotColor: "#174bff",
    isHomeBase: true,
    tiltDeg: -1.4,
  },
  {
    id: "london",
    city: "London",
    code: "UK",
    timeZone: "Europe/London",
    dotColor: "#2563eb",
    tiltDeg: 0.9,
  },
  {
    id: "new-york",
    city: "New York",
    code: "US",
    timeZone: "America/New_York",
    dotColor: "#7c3aed",
    tiltDeg: -0.8,
  },
  {
    id: "tokyo",
    city: "Tokyo",
    code: "JP",
    timeZone: "Asia/Tokyo",
    dotColor: "#db2777",
    tiltDeg: 1.2,
  },
];

interface WorldClockGridProps {
  reducedMotion: boolean;
}

/**
 * Single shared 1-second interval driving all 4 live Intl.DateTimeFormat world clocks.
 */
export function WorldClockGrid({ reducedMotion }: WorldClockGridProps) {
  const [readings, setReadings] = useState<Record<string, LiveClockReading> | null>(
    null
  );

  useEffect(() => {
    const updateAll = () => {
      const now = new Date();
      const next: Record<string, LiveClockReading> = {};
      for (const c of WORLD_CITIES) {
        next[c.id] = readWorldClock(now, c.timeZone);
      }
      setReadings(next);
    };

    updateAll();
    const intervalId = window.setInterval(updateAll, 1000);
    return () => window.clearInterval(intervalId);
  }, []);

  return (
    <div
      aria-label="Live world clocks"
      className="grid grid-cols-2 gap-3.5 pt-2 sm:gap-4 lg:grid-cols-4 lg:gap-3.5 xl:gap-4"
    >
      {WORLD_CITIES.map((city) => (
        <WorldClockCard
          key={city.id}
          city={city}
          reading={readings ? readings[city.id] : null}
          reducedMotion={reducedMotion}
        />
      ))}
    </div>
  );
}
