"use client";

import React from "react";
import Link from "next/link";

interface LocationPin {
  id: string;
  name: string;
  x: number; // percentage (0 to 100 across 360° longitude)
  y: number; // percentage (scaled vertically across banner)
  dotColor: string;
  pulseColor: string;
  isCombatAlert?: boolean;
}

const GLOBAL_PINS: LocationPin[] = [
  // Active Flashpoints (Gaza, Israel, Iran, Russia-Ukraine)
  { id: "gaza-levant", name: "Gaza-Levant Combat Zone", x: 59.2, y: 46, dotColor: "bg-rose-500", pulseColor: "bg-rose-600", isCombatAlert: true },
  { id: "iran-tehran", name: "Iran Strategic Corridor", x: 64.2, y: 44, dotColor: "bg-red-500", pulseColor: "bg-red-600", isCombatAlert: true },
  { id: "ukraine-russia", name: "Russia-Ukraine War Front", x: 60.1, y: 28, dotColor: "bg-rose-600", pulseColor: "bg-rose-500", isCombatAlert: true },
  { id: "crimea-blacksea", name: "Black Sea Military Zone", x: 59.6, y: 32, dotColor: "bg-red-500", pulseColor: "bg-red-600", isCombatAlert: true },

  // Americas & Pacific
  { id: "bering", name: "Bering Strait", x: 3.3, y: 22, dotColor: "bg-rose-500", pulseColor: "bg-rose-400" },
  { id: "alaska", name: "Alaska Arctic", x: 7.5, y: 18, dotColor: "bg-cyan-400", pulseColor: "bg-cyan-300" },
  { id: "dc", name: "Washington D.C.", x: 28.6, y: 40, dotColor: "bg-blue-400", pulseColor: "bg-blue-300" },
  { id: "panama", name: "Panama Canal", x: 28.0, y: 62, dotColor: "bg-amber-400", pulseColor: "bg-amber-300" },
  { id: "amazon", name: "Amazon Basin", x: 32.7, y: 72, dotColor: "bg-emerald-400", pulseColor: "bg-emerald-300" },

  // Europe & NATO Eastern Flank
  { id: "gibraltar", name: "Gibraltar Strait", x: 48.6, y: 44, dotColor: "bg-rose-500", pulseColor: "bg-rose-400" },
  { id: "london", name: "London / GMT 0°", x: 50.0, y: 30, dotColor: "bg-blue-400", pulseColor: "bg-blue-300" },
  { id: "suwalki", name: "Suwalki Gap", x: 56.4, y: 26, dotColor: "bg-rose-600", pulseColor: "bg-rose-500", isCombatAlert: true },

  // Middle East & Africa Strategic Gateways
  { id: "suez", name: "Suez Canal", x: 58.8, y: 48, dotColor: "bg-amber-400", pulseColor: "bg-amber-300" },
  { id: "babalmandeb", name: "Bab-el-Mandeb", x: 61.9, y: 62, dotColor: "bg-rose-500", pulseColor: "bg-rose-400" },
  { id: "hormuz", name: "Strait of Hormuz", x: 65.5, y: 50, dotColor: "bg-amber-500", pulseColor: "bg-amber-400" },
  { id: "capetown", name: "Cape of Good Hope", x: 55.1, y: 84, dotColor: "bg-emerald-500", pulseColor: "bg-emerald-400" },

  // South & Central Asia
  { id: "kashmir", name: "Kashmir LOC", x: 70.5, y: 42, dotColor: "bg-rose-500", pulseColor: "bg-rose-400" },
  { id: "dhaka", name: "Dhaka & Bengal", x: 75.0, y: 52, dotColor: "bg-emerald-400", pulseColor: "bg-emerald-300" },

  // East & Southeast Asia
  { id: "malacca", name: "Strait of Malacca", x: 78.3, y: 68, dotColor: "bg-amber-400", pulseColor: "bg-amber-300" },
  { id: "spratly", name: "Spratly Islands", x: 81.9, y: 62, dotColor: "bg-rose-500", pulseColor: "bg-rose-400" },
  { id: "taiwan", name: "Taiwan Strait", x: 83.3, y: 50, dotColor: "bg-rose-500", pulseColor: "bg-rose-400" },
  { id: "dmz", name: "Korean DMZ 38°N", x: 85.3, y: 38, dotColor: "bg-rose-600", pulseColor: "bg-rose-500" },
  { id: "tokyo", name: "Tokyo", x: 88.9, y: 42, dotColor: "bg-cyan-400", pulseColor: "bg-cyan-300" },

  // Oceania & Pacific
  { id: "sydney", name: "Sydney", x: 91.9, y: 84, dotColor: "bg-emerald-400", pulseColor: "bg-emerald-300" },
  { id: "mariana", name: "Mariana Trench", x: 93.5, y: 60, dotColor: "bg-blue-400", pulseColor: "bg-blue-300" },
];

export default function GoogleEarthBanner() {
  const renderWorldStrip = (keyPrefix: string) => (
    <div
      key={keyPrefix}
      className="w-[2200px] h-full relative flex-shrink-0"
      style={{
        backgroundImage: "url('/earth-satellite.jpg')",
        backgroundSize: "2200px auto",
        backgroundPosition: "center 42%",
        backgroundRepeat: "no-repeat",
      }}
    >
      {/* Subtle Coordinate Graticule Grid */}
      <div className="absolute inset-0 pointer-events-none opacity-20">
        <div className="absolute top-[50%] left-0 right-0 h-px bg-cyan-400 border-b border-dashed border-cyan-400" />
        <div className="absolute top-[37%] left-0 right-0 h-px bg-yellow-400/40" />
        <div className="absolute top-[63%] left-0 right-0 h-px bg-yellow-400/40" />
        {[0, 8.33, 16.66, 25, 33.33, 41.66, 50, 58.33, 66.66, 75, 83.33, 91.66].map((pct, idx) => (
          <div
            key={idx}
            className="absolute top-0 bottom-0 w-px bg-cyan-400/20"
            style={{ left: `${pct}%` }}
          />
        ))}
      </div>

      {/* =========================================================================
          MARITIME FLEET: Cargo Ships & Naval Vessels Cruising Strategic Oceans
          ========================================================================= */}
      
      {/* Ship 1: Persian Gulf / Strait of Hormuz Naval Tanker */}
      <div 
        className="absolute animate-vessel-steam flex items-center pointer-events-none" 
        style={{ left: "64.8%", top: "51%" }}
        title="Naval Tanker - Strait of Hormuz"
      >
        <div className="w-5 h-[1.5px] bg-gradient-to-l from-emerald-300/60 via-emerald-400/20 to-transparent -mr-0.5 rounded-full" />
        <div className="relative">
          <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 fill-emerald-300 drop-shadow-[0_0_6px_#34d399] rotate-45">
            <path d="M2 13c1.5 2 4 3 8 3s6.5-1 8-3l4-2-4-2c-1.5-2-4-3-8-3s-6.5 1-8 3L2 13z"/>
          </svg>
          <span className="w-1 h-1 rounded-full bg-white absolute top-1 left-1.5 animate-pulse" />
        </div>
      </div>

      {/* Ship 2: Red Sea / Bab-el-Mandeb Chokepoint */}
      <div 
        className="absolute animate-vessel-steam flex items-center pointer-events-none" 
        style={{ left: "61.2%", top: "63%", animationDelay: "-8s" }}
        title="Cargo Vessel - Bab-el-Mandeb"
      >
        <div className="w-6 h-[1.5px] bg-gradient-to-l from-cyan-300/60 via-cyan-400/20 to-transparent -mr-0.5 rounded-full" />
        <div className="relative">
          <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 fill-cyan-300 drop-shadow-[0_0_6px_#38bdf8] -rotate-45">
            <path d="M2 13c1.5 2 4 3 8 3s6.5-1 8-3l4-2-4-2c-1.5-2-4-3-8-3s-6.5 1-8 3L2 13z"/>
          </svg>
          <span className="w-1 h-1 rounded-full bg-white absolute top-1 left-1.5 animate-pulse" />
        </div>
      </div>

      {/* Ship 3: Strait of Malacca Trade Highway */}
      <div 
        className="absolute animate-vessel-steam flex items-center pointer-events-none" 
        style={{ left: "77.8%", top: "69%", animationDelay: "-14s" }}
        title="Container Carrier - Strait of Malacca"
      >
        <div className="w-6 h-[1.5px] bg-gradient-to-l from-emerald-300/60 via-emerald-400/20 to-transparent -mr-0.5 rounded-full" />
        <div className="relative">
          <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 fill-emerald-300 drop-shadow-[0_0_6px_#34d399] rotate-12">
            <path d="M2 13c1.5 2 4 3 8 3s6.5-1 8-3l4-2-4-2c-1.5-2-4-3-8-3s-6.5 1-8 3L2 13z"/>
          </svg>
          <span className="w-1 h-1 rounded-full bg-white absolute top-1 left-1.5 animate-pulse" />
        </div>
      </div>

      {/* Ship 4: North Atlantic Maritime Route */}
      <div 
        className="absolute animate-vessel-steam flex items-center pointer-events-none" 
        style={{ left: "41.5%", top: "37%", animationDelay: "-20s" }}
        title="Maritime Vessel - Atlantic Highway"
      >
        <div className="w-7 h-[1.5px] bg-gradient-to-l from-cyan-300/60 via-cyan-400/20 to-transparent -mr-0.5 rounded-full" />
        <div className="relative">
          <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 fill-cyan-300 drop-shadow-[0_0_6px_#38bdf8] rotate-75">
            <path d="M2 13c1.5 2 4 3 8 3s6.5-1 8-3l4-2-4-2c-1.5-2-4-3-8-3s-6.5 1-8 3L2 13z"/>
          </svg>
          <span className="w-1 h-1 rounded-full bg-white absolute top-1 left-1.5 animate-pulse" />
        </div>
      </div>

      {/* =========================================================================
          AIR COMBAT & PRECISION STRIKE: F-35 & B-2 SPIRIT BOMBER
          Gaza / Israel / Iran & Russia-Ukraine Active Tension Visuals
          ========================================================================= */}

      {/* B-2 SPIRIT STEALTH BOMBER: High-Altitude Silent Cruise over Eastern Europe / Russia */}
      <div 
        className="absolute animate-b2-bomber flex items-center pointer-events-none z-20"
        style={{ left: "54%", top: "25%" }}
        title="B-2 Spirit Stealth Bomber Patrol"
      >
        <div className="w-12 h-[1px] bg-gradient-to-l from-cyan-300/60 via-cyan-400/20 to-transparent -mr-1" />
        <div className="relative">
          {/* B-2 Iconic Flying Wing SVG */}
          <svg viewBox="0 0 40 20" className="w-7 h-4 fill-slate-900 stroke-cyan-400/80 drop-shadow-[0_0_8px_#22d3ee]">
            <path d="M20 1L2 14l5 2 4-2 4 2 5-2 5 2 4-2 5 2L20 1z" strokeWidth="0.8"/>
          </svg>
          {/* Radar Cloak Beacon */}
          <span className="w-1.5 h-1.5 rounded-full bg-cyan-300 animate-ping absolute top-1.5 left-3" />
        </div>
      </div>

      {/* F-35 LIGHTNING II: Tactical Strike Run over Middle East (Gaza / Israel / Iran) */}
      <div 
        className="absolute animate-f35-strike flex items-center pointer-events-none z-20"
        style={{ left: "55%", top: "42%" }}
        title="F-35 Lightning II Strike Run"
      >
        {/* Supersonic Jet Contrail */}
        <div className="w-14 h-[1.5px] bg-gradient-to-l from-amber-400 via-rose-500/50 to-transparent -mr-1" />
        
        <div className="relative">
          {/* F-35 Fighter Jet SVG */}
          <svg viewBox="0 0 24 24" className="w-5 h-5 fill-slate-900 stroke-amber-400 drop-shadow-[0_0_10px_#f59e0b] rotate-90">
            <path d="M12 1l-2.5 8.5H3.5l-1 2.5 6 1.5.5 8 3 1.5 3-1.5.5-8 6-1.5-1-2.5h-6L12 1z" strokeWidth="0.8"/>
          </svg>
          <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-ping absolute -top-0.5 right-1" />

          {/* Missile Launch Streak firing towards target zone */}
          <div className="absolute top-2 left-3 w-16 h-[2px] bg-gradient-to-r from-amber-300 via-rose-500 to-transparent animate-missile-streak pointer-events-none shadow-[0_0_8px_#f43f5e]" />
        </div>
      </div>

      {/* Middle East Strike Impact & Flash Explosion Effect (Gaza / Levant / Iran) */}
      <div 
        className="absolute pointer-events-none z-10"
        style={{ left: "59.8%", top: "46.5%" }}
      >
        {/* Kinetic Strike Flash */}
        <span className="absolute -top-3 -left-3 w-6 h-6 rounded-full bg-rose-500/40 animate-strike-explosion blur-sm" />
        <span className="absolute -top-1.5 -left-1.5 w-3 h-3 rounded-full bg-amber-400/80 animate-strike-explosion" />
      </div>

      {/* Russia - Ukraine Front Active Conflict Pulsing Combat Rings */}
      <div 
        className="absolute pointer-events-none z-10"
        style={{ left: "60.1%", top: "28%" }}
      >
        <span className="absolute -top-3 -left-3 w-6 h-6 rounded-full bg-rose-600/30 animate-ping" />
        <span className="absolute -top-2 -left-2 w-4 h-4 rounded-full border border-rose-500/80 animate-pulse" />
      </div>

      {/* =========================================================================
          GLOBAL RADAR NODES: Pulsing Geopolitical Hotspots across the Globe
          ========================================================================= */}
      {GLOBAL_PINS.map((pin) => (
        <div
          key={`${keyPrefix}-${pin.id}`}
          className="absolute transform -translate-x-1/2 -translate-y-1/2 pointer-events-none group"
          style={{ left: `${pin.x}%`, top: `${pin.y}%` }}
          title={pin.name}
        >
          {/* Pulsing Radar Ring & Core Pin */}
          <span className="relative flex h-3.5 w-3.5 items-center justify-center">
            <span
              className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-80 ${pin.pulseColor}`}
            />
            <span
              className={`relative inline-flex rounded-full h-2.5 w-2.5 border border-white shadow-[0_0_8px_rgba(255,255,255,0.9)] ${pin.dotColor}`}
            />
          </span>
        </div>
      ))}
    </div>
  );

  return (
    <div className="border-t border-slate-800/80 bg-[#030712] relative overflow-hidden min-h-[160px] sm:min-h-[180px] flex items-center">
      {/* 
        Infinitely scrolling 4400px dual-world track (2200px World 1 + 2200px World 2).
        Loops translateX(0) to translateX(-50%) seamlessly with 0 seams.
      */}
      <div className="absolute inset-0 flex w-[4400px] h-full animate-earth-pan pointer-events-none select-none opacity-90 contrast-125 saturate-125">
        {renderWorldStrip("world-1")}
        {renderWorldStrip("world-2")}
      </div>

      {/* Google Earth Pro Radar Sweep Animation */}
      <div className="absolute inset-y-0 w-32 bg-gradient-to-r from-transparent via-cyan-400/15 to-transparent pointer-events-none animate-radar-sweep blur-sm" />

      {/* Atmospheric Vignette & Horizon Glow for Contrast */}
      <div className="absolute inset-0 pointer-events-none bg-gradient-to-r from-[#030712]/80 via-[#030712]/20 to-[#030712]/80" />
      <div className="absolute inset-x-0 top-0 h-4 bg-gradient-to-b from-[#030712] to-transparent pointer-events-none" />
      <div className="absolute inset-x-0 bottom-0 h-4 bg-gradient-to-t from-[#030712] to-transparent pointer-events-none" />

      {/* Transparent Front-and-Center Branding (No Black Box Container) */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-20 w-full py-4 sm:py-6">
        <div className="inline-block bg-transparent p-0">
          <Link href="/" className="group inline-flex items-baseline gap-2">
            <span className="text-3xl sm:text-5xl font-black tracking-tight text-white font-serif drop-shadow-[0_4px_16px_rgba(0,0,0,0.95)]">
              CHEF MIZAN <span className="text-rose-500">.</span>
            </span>
            <span className="text-[10px] sm:text-xs uppercase tracking-widest text-slate-200 font-mono font-bold bg-slate-950/60 px-2 py-0.5 rounded border border-slate-700/60 backdrop-blur-sm drop-shadow-md">
              THE BORDERS UNFOLDED
            </span>
          </Link>
          <p className="text-xs sm:text-sm text-slate-200 mt-1 sm:mt-1.5 font-medium drop-shadow-[0_2px_8px_rgba(0,0,0,0.95)]">
            Investigative Geopolitics • Border Anomalies • Sovereign History • Global Reports
          </p>
        </div>
      </div>
    </div>
  );
}
