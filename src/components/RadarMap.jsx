import React, { useState } from 'react';
import { motion } from 'framer-motion';

const REGIONS = [
  {
    id: 'colombo',
    name: 'Colombo HQ & Main Fleet Depot',
    coords: '6.9271° N, 79.8612° E',
    activeProjects: 14,
    fleetUnits: 42,
    highlight: 'Apex Financial Tower, Verdant Sky Residences & 24/7 Heavy Equipment Yard.',
    cx: 94,
    cy: 266
  },
  {
    id: 'katunayake',
    name: 'Katunayake Industrial Zone',
    coords: '7.1699° N, 79.8884° E',
    activeProjects: 6,
    fleetUnits: 18,
    highlight: 'Ceylon Port Logistics Hub, PEB steel fabrication yard & heavy transport staging.',
    cx: 92,
    cy: 224
  },
  {
    id: 'kandy',
    name: 'Central Highlands Corridor',
    coords: '7.2906° N, 80.6337° E',
    activeProjects: 5,
    fleetUnits: 24,
    highlight: 'Expressway multi-tier interchange viaducts & hill-country geotechnical works.',
    cx: 158,
    cy: 215
  },
  {
    id: 'galle',
    name: 'Southern Coast & Hospitality Hub',
    coords: '6.0535° N, 80.2210° E',
    activeProjects: 9,
    fleetUnits: 16,
    highlight: 'Aurelia Bentota Villa, Mirissa Horizon Oceanfront Resort & marine piling works.',
    cx: 122,
    cy: 342
  },
  {
    id: 'hambantota',
    name: 'Hambantota Port & Civil Base',
    coords: '6.1429° N, 81.1212° E',
    activeProjects: 4,
    fleetUnits: 19,
    highlight: 'Bulk earthmoving, highway compaction fleets & industrial park infrastructure.',
    cx: 194,
    cy: 330
  }
];

export default function RadarMap() {
  const [activeId, setActiveId] = useState('colombo');
  const current = REGIONS.find((r) => r.id === activeId) || REGIONS[0];

  return (
    <section id="footprint" className="theme-section-alt py-24 bg-[#0b1120]/60 border-y border-slate-400/15">
      <div className="mx-auto w-[min(1360px,92vw)]">
        <div className="flex flex-wrap items-end justify-between gap-6 mb-12">
          <div>
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-sky-500/10 border border-sky-400/30 font-mono text-[11px] font-semibold tracking-widest text-sky-400 mb-4">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
              ISLANDWIDE OPERATIONS
            </div>
            <h2 className="text-3xl sm:text-5xl font-extrabold">
              Active Sites &amp;{' '}
              <span className="bg-gradient-to-r from-white via-sky-300 to-sky-500 bg-clip-text text-transparent">
                Fleet Depots.
              </span>
            </h2>
          </div>
          <p className="text-slate-400 max-w-md">
            Select any radar node across Sri Lanka to inspect our active construction hubs and rapid heavy-machinery dispatch yards.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="bp-card lg:col-span-5 rounded-3xl border border-slate-400/15 bg-[radial-gradient(circle_at_center,rgba(14,165,233,0.14),rgba(5,8,16,0.92)_70%)] p-8 flex items-center justify-center min-h-[420px]">
            <svg className="w-full max-w-[300px] h-auto overflow-visible" viewBox="0 0 280 420" fill="none">
              <circle cx="140" cy="220" r="130" stroke="rgba(14,165,233,0.14)" strokeDasharray="4 6" />
              <circle cx="140" cy="220" r="85" stroke="rgba(14,165,233,0.2)" strokeDasharray="4 6" />
              <path
                d="M128 24 C142 20, 152 34, 154 52 C158 78, 176 96, 192 126 C210 160, 232 198, 236 244 C240 286, 224 334, 192 362 C164 386, 126 392, 102 372 C82 354, 78 318, 76 286 C74 252, 70 218, 76 184 C82 148, 92 122, 100 94 C106 70, 108 32, 128 24 Z"
                fill="rgba(14, 165, 233, 0.1)"
                stroke="rgba(56, 189, 248, 0.6)"
                strokeWidth="2"
              />
              {REGIONS.map((r) => {
                const isActive = r.id === activeId;
                return (
                  <g key={r.id} onClick={() => setActiveId(r.id)} className="cursor-pointer">
                    <circle className="radar-ping" cx={r.cx} cy={r.cy} r={isActive ? 10 : 7} fill="rgba(14,165,233,0.38)" />
                    <circle
                      cx={r.cx}
                      cy={r.cy}
                      r={isActive ? 7 : 4.5}
                      fill={isActive ? '#facc15' : '#38bdf8'}
                      stroke="#050810"
                      strokeWidth="2"
                    />
                  </g>
                );
              })}
            </svg>
          </div>

          <motion.div
            key={current.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="theme-card lg:col-span-7 p-8 rounded-3xl bg-[#0d1526]/85 border border-sky-400/35"
          >
            <div className="flex flex-wrap gap-2 mb-6">
              {REGIONS.map((r) => (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => setActiveId(r.id)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all ${
                    r.id === activeId
                      ? 'bg-gradient-to-r from-blue-600 to-sky-400 text-white shadow-lg'
                      : 'bg-white/5 border border-slate-400/20 text-slate-300 hover:border-sky-400'
                  }`}
                >
                  {r.name.split(' ')[0]}
                </button>
              ))}
            </div>

            <div className="font-mono text-xs text-sky-400 mb-1.5">{current.coords}</div>
            <h3 className="text-2xl sm:text-3xl font-extrabold mb-3">{current.name}</h3>
            <p className="text-slate-400 mb-7">{current.highlight}</p>

            <div className="grid grid-cols-2 gap-4 mb-6">
              <div className="p-4 rounded-xl bg-white/[0.04] border border-slate-400/15">
                <div className="font-display text-3xl font-extrabold text-sky-400">{current.activeProjects}</div>
                <div className="text-xs text-slate-400 mt-1">Active &amp; Completed Sites</div>
              </div>
              <div className="p-4 rounded-xl bg-white/[0.04] border border-slate-400/15">
                <div className="font-display text-3xl font-extrabold text-amber-400">{current.fleetUnits}</div>
                <div className="text-xs text-slate-400 mt-1">Ready Machinery Units</div>
              </div>
            </div>

            <a
              href="#contact"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-sky-400 text-white font-semibold text-sm hover:brightness-110 transition"
            >
              Schedule Dispatch to This Region
            </a>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
