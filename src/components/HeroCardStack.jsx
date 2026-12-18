import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Building2, Route, Truck, HardHat, Wrench, MapPin } from 'lucide-react';

const ORBIT_NODES = [
  {
    id: 'highways',
    label: 'Highways & Roads',
    sub: 'Expressways & Civil',
    target: 'projects',
    angle: 0,
    color: 'text-amber-400',
    border: 'border-amber-400/50',
    bg: 'bg-amber-500/15',
    icon: Route
  },
  {
    id: 'buildings',
    label: 'High-Rise Towers',
    sub: 'Commercial & Villas',
    target: 'projects',
    angle: 60,
    color: 'text-sky-400',
    border: 'border-sky-400/50',
    bg: 'bg-sky-500/15',
    icon: Building2
  },
  {
    id: 'excavators',
    label: 'CAT Excavators',
    sub: 'Rent & Buy Fleet',
    target: 'machinery',
    angle: 120,
    color: 'text-yellow-400',
    border: 'border-yellow-400/50',
    bg: 'bg-yellow-500/15',
    icon: Truck
  },
  {
    id: 'cranes',
    label: '90T Mobile Cranes',
    sub: 'Heavy Lifting',
    target: 'machinery',
    angle: 180,
    color: 'text-cyan-400',
    border: 'border-cyan-400/50',
    bg: 'bg-cyan-500/15',
    icon: HardHat
  },
  {
    id: 'jcb',
    label: 'JCB & Compactors',
    sub: '24/7 Rapid Hire',
    target: 'machinery',
    angle: 240,
    color: 'text-emerald-400',
    border: 'border-emerald-400/50',
    bg: 'bg-emerald-500/15',
    icon: Wrench
  },
  {
    id: 'hq',
    label: 'Badalkumbura HQ',
    sub: 'Main Plant Yard',
    target: 'footprint',
    angle: 300,
    color: 'text-amber-300',
    border: 'border-amber-300/50',
    bg: 'bg-amber-400/15',
    icon: MapPin
  }
];

export default function HeroCardStack() {
  const [hovered, setHovered] = useState(null);

  function jumpTo(targetId) {
    document.getElementById(targetId)?.scrollIntoView({ behavior: 'smooth' });
  }

  return (
    <div className="orbit-pause relative w-full max-w-[460px] aspect-square mx-auto lg:ml-auto lg:mr-0 flex items-center justify-center select-none">
      {/* Ambient Deep Radial Spotlight */}
      <div className="pointer-events-none absolute inset-6 rounded-full bg-[radial-gradient(circle,rgba(14,165,233,0.22)_0%,rgba(245,158,11,0.08)_45%,transparent_72%)] blur-2xl" />

      {/* Static Outer Engineering Degree Ring */}
      <div className="pointer-events-none absolute inset-4 rounded-full border border-sky-400/15" />

      {/* Counter-Rotating Inner Dashed CAD Ring */}
      <div className="orbit-ring-ccw pointer-events-none absolute inset-[21%] rounded-full border border-dashed border-amber-400/35">
        <span className="absolute -top-1.5 left-1/2 -translate-x-1/2 w-2.5 h-2.5 rounded-full bg-amber-400 shadow-[0_0_12px_#facc15]" />
        <span className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 w-2 h-2 rounded-full bg-sky-400 shadow-[0_0_10px_#38bdf8]" />
      </div>

      {/* Main Rotating Orbit Ring with 6 Interactive Division Badges */}
      <div className="orbit-ring-cw absolute inset-[10%] rounded-full border border-sky-400/30 shadow-[inset_0_0_40px_rgba(14,165,233,0.12)]">
        {ORBIT_NODES.map((node) => {
          const Icon = node.icon;
          const rad = (node.angle * Math.PI) / 180;
          const leftPct = 50 + 50 * Math.cos(rad);
          const topPct = 50 + 50 * Math.sin(rad);
          const isHovered = hovered?.id === node.id;

          return (
            <div
              key={node.id}
              style={{ left: `${leftPct}%`, top: `${topPct}%` }}
              className="absolute -translate-x-1/2 -translate-y-1/2 z-20"
            >
              {/* Counter-rotating wrapper keeps badge always upright */}
              <div className="orbit-item-upright">
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.96 }}
                  onMouseEnter={() => setHovered(node)}
                  onMouseLeave={() => setHovered(null)}
                  onClick={() => jumpTo(node.target)}
                  className={`flex items-center gap-2 px-3 py-2 rounded-2xl bg-[#070d1b]/92 backdrop-blur-xl border shadow-[0_12px_30px_rgba(0,0,0,0.6)] transition-all whitespace-nowrap ${
                    isHovered ? `${node.border} shadow-[0_0_24px_rgba(56,189,248,0.45)]` : 'border-white/15 hover:border-sky-400/60'
                  }`}
                >
                  <span className={`w-7 h-7 rounded-lg flex items-center justify-center ${node.bg} ${node.color}`}>
                    <Icon className="w-3.5 h-3.5" />
                  </span>
                  <span className="text-left">
                    <span className="block text-[11px] font-bold text-white leading-tight">{node.label}</span>
                    <span className="block font-mono text-[9px] text-slate-400 leading-tight">{node.sub}</span>
                  </span>
                </motion.button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Central Glowing Core Emblem */}
      <motion.div
        initial={{ opacity: 0, scale: 0.85 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.7 }}
        className="relative z-10 w-36 h-36 sm:w-44 sm:h-44 rounded-full bg-[#060c1a]/90 backdrop-blur-xl border border-sky-400/40 shadow-[0_0_50px_rgba(14,165,233,0.28)] flex flex-col items-center justify-center p-4 text-center"
      >
        <div className="pointer-events-none absolute inset-2 rounded-full border border-amber-400/25" />
        <img
          src="/assets/logo/ekvin-logo-light.png"
          alt="Ekvin Construction"
          className="no-blueprint w-24 sm:w-28 h-auto object-contain mb-1.5 [filter:drop-shadow(0_0_12px_rgba(56,189,248,0.5))]"
        />
        <span className="font-mono text-[9px] font-bold tracking-widest uppercase text-amber-400">
          {hovered ? hovered.label : 'CIDA CS2 · FLEET'}
        </span>
      </motion.div>
    </div>
  );
}
