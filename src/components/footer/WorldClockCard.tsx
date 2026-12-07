"use client";

import { useState } from "react";
import { motion } from "motion/react";

export interface WorldClockCity {
  id: string;
  city: string;
  code: string;
  timeZone: string;
  dotColor: string;
  isHomeBase?: boolean;
  tiltDeg: number;
}

export interface LiveClockReading {
  hours: number;
  minutes: number;
  seconds: number;
  timeText: string;
  secondsText: string;
  utcOffset: string;
  statusText: string;
}

/**
 * Computes live local time, dynamic DST-aware UTC offset, and day/night status
 * for any IANA timezone using Intl.DateTimeFormat.
 */
export function readWorldClock(now: Date, timeZone: string): LiveClockReading {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone,
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  }).formatToParts(now);

  const hStr = parts.find((p) => p.type === "hour")?.value ?? "00";
  const mStr = parts.find((p) => p.type === "minute")?.value ?? "00";
  const sStr = parts.find((p) => p.type === "second")?.value ?? "00";

  const hours = Number(hStr);
  const minutes = Number(mStr);
  const seconds = Number(sStr);

  // Dynamic DST-aware offset (e.g. "UTC+5:45", "UTC+0", "UTC+1", "UTC-5", "UTC-4", "UTC+9")
  let utcOffset = "UTC";
  try {
    const offsetParts = new Intl.DateTimeFormat("en-US", {
      timeZone,
      timeZoneName: "shortOffset",
    }).formatToParts(now);
    const raw = offsetParts.find((p) => p.type === "timeZoneName")?.value ?? "GMT";
    utcOffset = raw.replace("GMT", "UTC");
    if (utcOffset === "UTC") utcOffset = "UTC+0";
  } catch {
    utcOffset = "UTC";
  }

  const statusText =
    hours >= 6 && hours < 18 ? "DAYLIGHT" : hours >= 18 && hours < 22 ? "EVENING" : "NIGHT";

  return {
    hours,
    minutes,
    seconds,
    timeText: `${hStr}:${mStr}`,
    secondsText: sStr,
    utcOffset,
    statusText,
  };
}

interface WorldClockCardProps {
  city: WorldClockCity;
  reading: LiveClockReading | null;
  reducedMotion: boolean;
}

export function WorldClockCard({
  city,
  reading,
  reducedMotion,
}: WorldClockCardProps) {
  const [hovered, setHovered] = useState(false);

  const hourAngle = reading
    ? ((reading.hours % 12) + reading.minutes / 60) * 30
    : 0;
  const minuteAngle = reading ? reading.minutes * 6 + (hovered ? 12 : 0) : 0;
  const secondAngle = reading ? reading.seconds * 6 : 0;

  return (
    <motion.div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      whileHover={
        reducedMotion
          ? undefined
          : {
              y: city.isHomeBase ? -7 : -5,
              rotate: 0,
              scale: city.isHomeBase ? 1.03 : 1.015,
            }
      }
      transition={{ type: "spring", stiffness: 360, damping: 24 }}
      style={{
        rotate: reducedMotion ? 0 : city.tiltDeg,
      }}
      className="footer-clock-card relative flex flex-col"
    >
      {/* Floating HOME BASE pill above Kathmandu card */}
      {city.isHomeBase && (
        <span className="pointer-events-none absolute -top-3.5 left-1/2 z-10 -translate-x-1/2 whitespace-nowrap rounded-full border-[1.5px] border-[#0c1228] bg-[#0c1228] px-3 py-0.5 font-mono-tech text-[9.5px] font-semibold uppercase tracking-[0.1em] text-[#d9f99d] shadow-sm">
          HOME BASE
        </span>
      )}

      <div
        className={`relative flex h-full flex-col justify-between rounded-[18px] border-[1.8px] border-[#0c1228]/90 px-3.5 py-3.5 transition-shadow duration-200 sm:px-4 sm:py-4 ${
          city.isHomeBase
            ? "bg-[#d9f99d] text-[#0c1122] shadow-[0_6px_0_rgba(10,16,40,0.34)] hover:shadow-[0_11px_0_rgba(10,16,40,0.38)]"
            : "bg-[#f8faff] text-[#0c1122] shadow-[0_5px_0_rgba(10,16,40,0.26)] hover:shadow-[0_10px_0_rgba(10,16,40,0.32)]"
        }`}
      >
        {/* Top Row: City dot + Name + Country Code */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 min-w-0">
            <span
              className="h-2 w-2 shrink-0 rounded-full"
              style={{ backgroundColor: city.dotColor }}
              aria-hidden="true"
            />
            <span className="truncate text-[12px] font-semibold tracking-[-0.015em] text-[#0d1120] sm:text-[13px]">
              {city.city}
            </span>
          </div>
          <span className="font-mono-tech text-[10px] font-semibold uppercase tracking-[0.06em] text-[#0d1120]/55">
            {city.code}
          </span>
        </div>

        {/* Center Row: Live Digital Time */}
        <div className="my-2.5 flex items-baseline gap-1 sm:my-3">
          <span className="font-sans text-[24px] font-bold leading-none tracking-[-0.04em] text-[#0a0d18] tabular-nums sm:text-[28px] xl:text-[31px]">
            {reading ? reading.timeText : "--:--"}
          </span>
          <span className="font-mono-tech text-[11px] font-medium text-[#0a0d18]/50 tabular-nums">
            :{reading ? reading.secondsText : "--"}
          </span>
        </div>

        {/* Bottom Row: Mini Analog Clock + Dynamic UTC Offset & Status */}
        <div className="flex items-center justify-between gap-2 pt-0.5">
          {/* Working Live Mini Analog Clock */}
          <svg
            viewBox="0 0 28 28"
            className="h-6 w-6 shrink-0"
            aria-hidden="true"
          >
            <circle
              cx="14"
              cy="14"
              r="12"
              fill={city.isHomeBase ? "rgba(255,255,255,0.55)" : "rgba(12,18,40,0.04)"}
              stroke="rgba(12,18,40,0.22)"
              strokeWidth="1.2"
            />
            {/* Hour hand */}
            <line
              x1="14"
              y1="14"
              x2="14"
              y2="7.8"
              stroke="#0c1122"
              strokeWidth="1.6"
              strokeLinecap="round"
              transform={`rotate(${hourAngle} 14 14)`}
            />
            {/* Minute hand */}
            <line
              x1="14"
              y1="14"
              x2="14"
              y2="5.4"
              stroke="#0c1122"
              strokeWidth="1.2"
              strokeLinecap="round"
              transform={`rotate(${minuteAngle} 14 14)`}
              style={{ transition: "transform 0.28s ease-out" }}
            />
            {/* Second hand */}
            <line
              x1="14"
              y1="14"
              x2="14"
              y2="4.6"
              stroke="#174bff"
              strokeWidth="0.9"
              strokeLinecap="round"
              transform={`rotate(${secondAngle} 14 14)`}
            />
            <circle cx="14" cy="14" r="1.4" fill="#174bff" />
          </svg>

          <div className="flex flex-col items-end leading-tight">
            <span className="font-mono-tech text-[10px] font-semibold tracking-[0.02em] text-[#0d1120]/80">
              {reading ? reading.utcOffset : "UTC"}
            </span>
            <span className="mt-0.5 font-mono-tech text-[8.5px] uppercase tracking-[0.08em] text-[#0d1120]/50">
              {reading ? reading.statusText : "LIVE"}
            </span>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
