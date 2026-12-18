import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';

const ORBIT_NODES = [
  {
    id: 'highways',
    label: 'Highways & Roads',
    sub: 'Expressways & Civil',
    target: 'projects',
    angle: -90,
    thumb: '/assets/images/project-3.jpg',
    accent: '#f59e0b'
  },
  {
    id: 'excavators',
    label: 'CAT Excavators',
    sub: 'Rent & Buy Fleet',
    target: 'machinery',
    angle: -30,
    thumb: '/assets/images/machine-excavator.jpg',
    accent: '#facc15'
  },
  {
    id: 'cranes',
    label: '90T Mobile Cranes',
    sub: 'Heavy Lifting',
    target: 'machinery',
    angle: 30,
    thumb: '/assets/images/machine-crane.jpg',
    accent: '#38bdf8'
  },
  {
    id: 'jcb',
    label: 'JCB & Compactors',
    sub: '24/7 Rapid Hire',
    target: 'machinery',
    angle: 90,
    thumb: '/assets/images/machine-backhoe.jpg',
    accent: '#34d399'
  },
  {
    id: 'hq',
    label: 'Badalkumbura HQ',
    sub: 'Main Plant Yard',
    target: 'footprint',
    angle: 150,
    thumb: '/assets/images/sri-lanka-3d.jpg',
    accent: '#fbbf24'
  },
  {
    id: 'buildings',
    label: 'High-Rise Towers',
    sub: 'Commercial & Villas',
    target: 'projects',
    angle: 210,
    thumb: '/assets/images/project-2.jpg',
    accent: '#0ea5e9'
  }
];

export default function HeroCardStack() {
  const [hovered, setHovered] = useState(null);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });

  function jumpTo(targetId) {
    document.getElementById(targetId)?.scrollIntoView({ behavior: 'smooth' });
  }

  function handleMove(e) {
    const rect = e.currentTarget.getBoundingClientRect();
    const rx = ((e.clientY - rect.top) / rect.height - 0.5) * -10;
    const ry = ((e.clientX - rect.left) / rect.width - 0.5) * 10;
    setTilt({ rx, ry });
  }

  return (
    <div
      onMouseMove={handleMove}
      onMouseLeave={() => setTilt({ rx: 0, ry: 0 })}
      className="orbit-pause relative w-full max-w-[490px] aspect-square mx-auto lg:ml-auto lg:mr-0 flex items-center justify-center select-none"
      style={{ perspective: '1100px' }}
    >
      <motion.div
        animate={{ rotateX: tilt.rx, rotateY: tilt.ry }}
        transition={{ type: 'spring', stiffness: 160, damping: 20 }}
        className="relative w-full h-full flex items-center justify-center"
        style={{ transformStyle: 'preserve-3d' }}
      >
        {/* Multi-layer Ambient Holographic Glow */}
        <div className="pointer-events-none absolute inset-4 rounded-full bg-[radial-gradient(circle,rgba(14,165,233,0.26)_0%,rgba(245,158,11,0.12)_42%,transparent_72%)] blur-3xl" />

        {/* Sweeping Conic Radar Scanner Light */}
        <div
          className="orbit-ring-cw pointer-events-none absolute inset-[10%] rounded-full opacity-55"
          style={{
            background:
              'conic-gradient(from 0deg, transparent 0deg, rgba(14,165,233,0.18) 38deg, rgba(250,204,21,0.14) 55deg, transparent 82deg)'
          }}
        />

        {/* Architectural SVG Compass Degree Ticks */}
        <svg
          viewBox="0 0 400 400"
          className="pointer-events-none absolute inset-2 w-[calc(100%-16px)] h-[calc(100%-16px)] opacity-45"
        >
          <circle cx="200" cy="200" r="190" fill="none" stroke="rgba(56,189,248,0.22)" strokeWidth="1" />
          <circle cx="200" cy="200" r="158" fill="none" stroke="rgba(56,189,248,0.32)" strokeWidth="1" />
          {Array.from({ length: 36 }).map((_, i) => {
            const deg = i * 10;
            const major = i % 3 === 0;
            return (
              <line
                key={i}
                x1="200"
                y1={major ? '10' : '15'}
                x2="200"
                y2="22"
                stroke={major ? 'rgba(250,204,21,0.55)' : 'rgba(148,163,184,0.28)'}
                strokeWidth={major ? '1.5' : '1'}
                transform={`rotate(${deg} 200 200)`}
              />
            );
          })}
        </svg>

        {/* Counter-Rotating Inner Dashed CAD Orbit with Energy Satellites */}
        <div className="orbit-ring-ccw pointer-events-none absolute inset-[23%] rounded-full border border-dashed border-amber-400/40">
          <span className="absolute -top-1.5 left-1/2 -translate-x-1/2 w-2.5 h-2.5 rounded-full bg-amber-400 shadow-[0_0_14px_#facc15]" />
          <span className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 w-2 h-2 rounded-full bg-sky-400 shadow-[0_0_12px_#38bdf8]" />
          <span className="absolute top-1/2 -right-1 -translate-y-1/2 w-1.5 h-1.5 rounded-full bg-emerald-400 shadow-[0_0_10px_#34d399]" />
        </div>

        {/* Main Rotating Orbit Ring with 6 Frosted Glass + Real Photo Thumbnail Pills */}
        <div className="orbit-ring-cw absolute inset-[11%] rounded-full">
          {ORBIT_NODES.map((node) => {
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
                <div className="orbit-item-upright">
                  <motion.button
                    type="button"
                    whileHover={{ scale: 1.09, y: -2 }}
                    whileTap={{ scale: 0.96 }}
                    onMouseEnter={() => setHovered(node)}
                    onMouseLeave={() => setHovered(null)}
                    onClick={() => jumpTo(node.target)}
                    style={{
                      borderColor: isHovered ? node.accent : 'rgba(255,255,255,0.16)',
                      boxShadow: isHovered
                        ? `0 12px 32px rgba(0,0,0,0.65), 0 0 24px ${node.accent}44`
                        : '0 10px 28px rgba(0,0,0,0.55)'
                    }}
                    className="group flex items-center gap-2.5 pl-1.5 pr-3.5 py-1.5 rounded-full bg-[#070e1e]/88 backdrop-blur-xl border transition-all whitespace-nowrap"
                  >
                    {/* Real Miniature Circular Photo Thumbnail */}
                    <span
                      style={{ borderColor: node.accent }}
                      className="relative w-9 h-9 rounded-full overflow-hidden border-2 shrink-0"
                    >
                      <img
                        src={node.thumb}
                        alt={node.label}
                        className="no-blueprint w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                      />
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

        {/* Holographic Glass Center Core (Morphs on Hover to Preview Division!) */}
        <div className="relative z-10 w-40 h-40 sm:w-48 sm:h-48 rounded-full p-[2px] shadow-[0_0_60px_rgba(14,165,233,0.32)]">
          {/* Rotating Conic Metallic Rim */}
          <div
            className="orbit-ring-ccw absolute inset-0 rounded-full"
            style={{
              background:
                'conic-gradient(from 0deg, #38bdf8, transparent 90deg, #facc15 180deg, transparent 270deg, #38bdf8)'
            }}
          />

          <div className="relative w-full h-full rounded-full bg-[#050a16]/95 backdrop-blur-2xl overflow-hidden flex flex-col items-center justify-center p-4 text-center">
            <AnimatePresence mode="wait">
              {hovered ? (
                <motion.div
                  key={hovered.id}
                  initial={{ opacity: 0, scale: 1.08 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.94 }}
                  transition={{ duration: 0.22 }}
                  className="absolute inset-0 flex flex-col items-center justify-end p-4"
                >
                  <img
                    src={hovered.thumb}
                    alt={hovered.label}
                    className="no-blueprint absolute inset-0 w-full h-full object-cover brightness-75"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#050810] via-[#050810]/45 to-transparent" />
                  <span className="relative z-10 font-mono text-[9px] font-bold tracking-widest uppercase text-amber-400">
                    {hovered.sub}
                  </span>
                  <span className="relative z-10 font-display text-xs font-extrabold text-white leading-tight mt-0.5 flex items-center gap-1">
                    {hovered.label} <ArrowUpRight className="w-3 h-3 text-sky-400" />
                  </span>
                </motion.div>
              ) : (
                <motion.div
                  key="core-logo"
                  initial={{ opacity: 0, scale: 0.94 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.94 }}
                  transition={{ duration: 0.22 }}
                  className="flex flex-col items-center justify-center"
                >
                  <img
                    src="/assets/logo/ekvin-logo-light.png"
                    alt="Ekvin Construction"
                    className="no-blueprint w-28 sm:w-32 h-auto object-contain mb-2 [filter:drop-shadow(0_0_14px_rgba(56,189,248,0.55))]"
                  />
                  <span className="px-2.5 py-0.5 rounded-full bg-amber-500/15 border border-amber-400/35 font-mono text-[9px] font-bold tracking-widest uppercase text-amber-300">
                    CIDA CS2 · FLEET
                  </span>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
