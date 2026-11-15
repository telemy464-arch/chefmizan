"use client";

import React from "react";
import Link from "next/link";

interface LocationPin {
  id: string;
  name: string;
  coords: string;
  x: number; // percentage (0 to 100 across 360° longitude)
  y: number; // percentage (scaled vertically across banner)
  dotColor: string;
  pulseColor: string;
}

const GLOBAL_PINS: LocationPin[] = [
  // Americas & Pacific
  { id: "bering", name: "BERING STRAIT", coords: "65°N • USA-RU", x: 3.3, y: 18, dotColor: "bg-rose-500", pulseColor: "bg-rose-400" },
  { id: "alaska", name: "ALASKA ARCTIC", coords: "71°N • POLAR", x: 7.5, y: 14, dotColor: "bg-cyan-400", pulseColor: "bg-cyan-300" },
  { id: "dc", name: "WASHINGTON D.C.", coords: "38°N • USA", x: 28.6, y: 38, dotColor: "bg-blue-400", pulseColor: "bg-blue-300" },
  { id: "panama", name: "PANAMA CANAL", coords: "9°N • CHOKEPOINT", x: 28.0, y: 65, dotColor: "bg-amber-400", pulseColor: "bg-amber-300" },
  { id: "amazon", name: "AMAZON BASIN", coords: "3°S • BRAZIL", x: 32.7, y: 76, dotColor: "bg-emerald-400", pulseColor: "bg-emerald-300" },

  // Atlantic & Europe
  { id: "gibraltar", name: "GIBRALTAR STRAIT", coords: "36°N • GATEWAY", x: 48.6, y: 42, dotColor: "bg-rose-500", pulseColor: "bg-rose-400" },
  { id: "london", name: "LONDON / GMT 0°", coords: "51°N • UK", x: 50.0, y: 26, dotColor: "bg-blue-400", pulseColor: "bg-blue-300" },
  { id: "suwalki", name: "SUWALKI GAP", coords: "54°N • NATO BORDER", x: 56.4, y: 24, dotColor: "bg-rose-600", pulseColor: "bg-rose-500" },

  // Middle East & Africa
  { id: "suez", name: "SUEZ CANAL", coords: "30°N • EGYPT", x: 58.8, y: 46, dotColor: "bg-amber-400", pulseColor: "bg-amber-300" },
  { id: "moscow", name: "MOSCOW", coords: "55°N • RUSSIA", x: 60.3, y: 22, dotColor: "bg-rose-500", pulseColor: "bg-rose-400" },
  { id: "babalmandeb", name: "BAB-EL-MANDEB", coords: "12°N • RED SEA", x: 61.9, y: 64, dotColor: "bg-rose-500", pulseColor: "bg-rose-400" },
  { id: "hormuz", name: "STRAIT OF HORMUZ", coords: "26°N • ENERGY ROUTE", x: 65.5, y: 50, dotColor: "bg-amber-500", pulseColor: "bg-amber-400" },
  { id: "capetown", name: "CAPE OF GOOD HOPE", coords: "34°S • SA", x: 55.1, y: 86, dotColor: "bg-emerald-500", pulseColor: "bg-emerald-400" },

  // South & Central Asia
  { id: "kashmir", name: "KASHMIR LOC", coords: "34°N • DEMARCATION", x: 70.5, y: 42, dotColor: "bg-rose-500", pulseColor: "bg-rose-400" },
  { id: "dhaka", name: "DHAKA & BENGAL", coords: "23°N • BANGLADESH", x: 75.0, y: 52, dotColor: "bg-emerald-400", pulseColor: "bg-emerald-300" },

  // East & Southeast Asia
  { id: "malacca", name: "STRAIT OF MALACCA", coords: "2°N • TRADE ARTERY", x: 78.3, y: 72, dotColor: "bg-amber-400", pulseColor: "bg-amber-300" },
  { id: "spratly", name: "SPRATLY ISLANDS", coords: "10°N • S. CHINA SEA", x: 81.9, y: 66, dotColor: "bg-rose-500", pulseColor: "bg-rose-400" },
  { id: "taiwan", name: "TAIWAN STRAIT", coords: "24°N • FLASHPOINT", x: 83.3, y: 51, dotColor: "bg-rose-500", pulseColor: "bg-rose-400" },
  { id: "dmz", name: "KOREAN DMZ 38°N", coords: "38°N • BORDER ANOMALY", x: 85.3, y: 38, dotColor: "bg-rose-600", pulseColor: "bg-rose-500" },
  { id: "tokyo", name: "TOKYO", coords: "35°N • JAPAN", x: 88.9, y: 41, dotColor: "bg-cyan-400", pulseColor: "bg-cyan-300" },

  // Oceania
  { id: "sydney", name: "SYDNEY", coords: "33°S • AUSTRALIA", x: 91.9, y: 86, dotColor: "bg-emerald-400", pulseColor: "bg-emerald-300" },
  { id: "mariana", name: "MARIANA TRENCH", coords: "11°N • DEEPEST PT", x: 93.5, y: 64, dotColor: "bg-blue-400", pulseColor: "bg-blue-300" },
];

export default function GoogleEarthBanner() {
  const renderWorldStrip = (keyPrefix: string) => (
    <div
      key={keyPrefix}
      className="w-[2000px] h-full relative flex-shrink-0"
      style={{
        backgroundImage: "url('/earth-satellite.jpg')",
        backgroundSize: "100% 100%",
        backgroundPosition: "center",
      }}
    >
      {/* Tactical Coordinate Grid Overlay (Equator, Tropics, Meridians) */}
      <div className="absolute inset-0 pointer-events-none opacity-25">
        {/* Equator */}
        <div className="absolute top-[50%] left-0 right-0 h-px bg-cyan-400 border-b border-dashed border-cyan-400" />
        {/* Tropic of Cancer 23.5°N */}
        <div className="absolute top-[37%] left-0 right-0 h-px bg-yellow-400/50" />
        {/* Tropic of Capricorn 23.5°S */}
        <div className="absolute top-[63%] left-0 right-0 h-px bg-yellow-400/50" />
        {/* Arctic Circle 66.5°N */}
        <div className="absolute top-[13%] left-0 right-0 h-px bg-cyan-200/40" />

        {/* Meridians every 30 degrees (12 sectors across 100%) */}
        {[0, 8.33, 16.66, 25, 33.33, 41.66, 50, 58.33, 66.66, 75, 83.33, 91.66].map((pct, idx) => (
          <div
            key={idx}
            className="absolute top-0 bottom-0 w-px bg-cyan-400/30"
            style={{ left: `${pct}%` }}
          />
        ))}
      </div>

      {/* Geopolitical & Strategic Hotspot Pins across the Globe */}
      {GLOBAL_PINS.map((pin) => (
        <div
          key={`${keyPrefix}-${pin.id}`}
          className="absolute transform -translate-x-1/2 -translate-y-1/2 flex flex-col items-center group pointer-events-none"
          style={{ left: `${pin.x}%`, top: `${pin.y}%` }}
        >
          {/* Pulsing Radar Ring & Core Pin */}
          <span className="relative flex h-3 w-3">
            <span
              className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${pin.pulseColor}`}
            />
            <span
              className={`relative inline-flex rounded-full h-3 w-3 border border-white shadow-[0_0_10px_rgba(255,255,255,0.9)] ${pin.dotColor}`}
            />
          </span>

          {/* Vertical Stem */}
          <div className="w-px h-1.5 bg-white/70" />

          {/* Google Earth Pro Tactical Name Callout Card */}
          <div className="px-1.5 py-0.5 rounded bg-slate-950/90 border border-cyan-500/40 backdrop-blur-md shadow-2xl flex items-center gap-1 whitespace-nowrap">
            <span className="text-[9px] font-bold text-white font-mono tracking-tight drop-shadow">
              {pin.name}
            </span>
            <span className="text-[7.5px] px-1 py-0.2 rounded bg-cyan-950/80 font-mono text-cyan-300 border border-cyan-800/60">
              {pin.coords}
            </span>
          </div>
        </div>
      ))}
    </div>
  );

  return (
    <div className="border-t border-slate-800/80 bg-[#030712] relative overflow-hidden min-h-[170px] sm:min-h-[190px] flex items-center">
      {/* 
        Infinitely scrolling 4000px dual-world track (2000px World 1 + 2000px World 2).
        Loops translateX(0) to translateX(-50%) seamlessly with 0 seams.
      */}
      <div className="absolute inset-0 flex w-[4000px] h-full animate-earth-pan pointer-events-none select-none opacity-85 contrast-125 saturate-125">
        {renderWorldStrip("world-1")}
        {renderWorldStrip("world-2")}
      </div>

      {/* Google Earth Pro Radar Sweep Animation */}
      <div className="absolute inset-y-0 w-32 bg-gradient-to-r from-transparent via-cyan-400/10 to-transparent pointer-events-none animate-radar-sweep blur-sm" />

      {/* Atmospheric Vignette & Horizon Glow for Deep Contrast */}
      <div className="absolute inset-0 pointer-events-none bg-gradient-to-r from-[#030712]/90 via-[#030712]/40 to-[#030712]/90" />
      <div className="absolute inset-x-0 top-0 h-4 bg-gradient-to-b from-[#030712] to-transparent pointer-events-none" />
      <div className="absolute inset-x-0 bottom-0 h-4 bg-gradient-to-t from-[#030712] to-transparent pointer-events-none" />

      {/* Google Earth Pro Tactical HUD Overlay (Top-Right) */}
      <div className="absolute top-2.5 right-4 z-30 hidden md:flex items-center gap-3 bg-slate-950/85 border border-cyan-500/40 rounded-xl px-3 py-1.5 backdrop-blur-md text-[10px] font-mono text-cyan-300 shadow-2xl pointer-events-none">
        <div className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span className="font-bold text-white tracking-wider">GOOGLE EARTH PRO</span>
          <span className="text-slate-400 font-normal">| SATELLITE 3D</span>
        </div>
        <span className="text-slate-600">•</span>
        <span className="text-slate-300">EYE ALT: 850 KM</span>
        <span className="text-slate-600">•</span>
        <span className="text-cyan-400 flex items-center gap-1">
          <span className="text-emerald-400">●</span> ORBIT SCAN: LIVE
        </span>
      </div>

      {/* Compact HUD for Mobile */}
      <div className="md:hidden absolute top-2 right-2 z-30 bg-slate-950/85 border border-cyan-500/40 rounded-lg px-2 py-0.5 text-[9px] font-mono text-cyan-300 flex items-center gap-1 shadow-lg pointer-events-none">
        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
        <span className="font-bold text-white">EARTH PRO</span>
        <span className="text-slate-400">LIVE</span>
      </div>

      {/* Front-and-Center Newspaper Masthead Branding */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-20 w-full py-4 sm:py-6">
        <div className="inline-block bg-[#040814]/85 backdrop-blur-md p-3.5 sm:p-5 rounded-2xl border border-slate-700/60 shadow-2xl">
          <Link href="/" className="group inline-flex items-baseline gap-2">
            <span className="text-2xl sm:text-4xl font-black tracking-tight text-white font-serif drop-shadow-md">
              CHEF MIZAN <span className="text-rose-500">.</span>
            </span>
            <span className="text-[10px] sm:text-xs uppercase tracking-widest text-slate-300 font-mono font-bold bg-slate-950/90 px-2 py-0.5 rounded border border-slate-800">
              THE BORDERS UNFOLDED
            </span>
          </Link>
          <p className="text-[11px] sm:text-xs text-slate-300 mt-1 sm:mt-1.5 font-medium drop-shadow-sm">
            Investigative Geopolitics • Border Anomalies • Sovereign History • Global Reports
          </p>
        </div>
      </div>
    </div>
  );
}
