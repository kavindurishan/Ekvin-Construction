import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { MapPin, ZoomIn, ZoomOut, Star } from 'lucide-react';

const REGIONS = [
  {
    id: 'badalkumbura',
    name: 'Badalkumbura — Main Yard & HQ',
    short: 'Badalkumbura (HQ)',
    badge: 'MAIN PLANT YARD & HQ',
    coords: '6.8939° N, 81.2519° E',
    x: 63.5,
    y: 65,
    labelPos: 'top',
    isHQ: true,
    activeProjects: 18,
    fleetUnits: 46,
    highlight:
      'Central Operations Headquarters, 24/7 Heavy Machinery Plant Yard, maintenance workshop, and primary rapid-dispatch hub for Uva & Southern zones.'
  },
  {
    id: 'badulla',
    name: 'Badulla District Operations',
    short: 'Badulla',
    badge: 'ACTIVE PROJECT ZONE',
    coords: '6.9934° N, 81.0550° E',
    x: 53.5,
    y: 57.5,
    labelPos: 'left',
    isHQ: false,
    activeProjects: 11,
    fleetUnits: 16,
    highlight:
      'Hill-country road paving, retaining walls, slope stabilization, commercial complexes, and institutional civil engineering works.'
  },
  {
    id: 'monaragala',
    name: 'Monaragala Town & District Hub',
    short: 'Monaragala',
    badge: 'ACTIVE PROJECT ZONE',
    coords: '6.8728° N, 81.3507° E',
    x: 71.5,
    y: 68,
    labelPos: 'bottom-right',
    isHQ: false,
    activeProjects: 14,
    fleetUnits: 22,
    highlight:
      'District administrative buildings, highway carpeting, drainage infrastructure, and rapid heavy equipment rental deployment.'
  },
  {
    id: 'siyambalanduwa',
    name: 'Siyambalanduwa Eastern Corridor',
    short: 'Siyambalanduwa',
    badge: 'ACTIVE PROJECT ZONE',
    coords: '6.9061° N, 81.5514° E',
    x: 78,
    y: 60.5,
    labelPos: 'top',
    isHQ: false,
    activeProjects: 7,
    fleetUnits: 12,
    highlight:
      'Bulk earthmoving, irrigation canal structures, rural road metalling & tarring, and agricultural logistics infrastructure.'
  },
  {
    id: 'wellawaya',
    name: 'Wellawaya Highway & Civil Zone',
    short: 'Wellawaya',
    badge: 'ACTIVE PROJECT ZONE',
    coords: '6.7369° N, 81.1028° E',
    x: 56,
    y: 72,
    labelPos: 'left',
    isHQ: false,
    activeProjects: 9,
    fleetUnits: 14,
    highlight:
      'Major arterial road rehabilitation, bridge & culvert construction, commercial developments, and excavator/roller fleet hire.'
  },
  {
    id: 'kataragama',
    name: 'Kataragama & Southern Belt',
    short: 'Kataragama',
    badge: 'ACTIVE PROJECT ZONE',
    coords: '6.4135° N, 81.3346° E',
    x: 67.5,
    y: 79.5,
    labelPos: 'bottom',
    isHQ: false,
    activeProjects: 8,
    fleetUnits: 11,
    highlight:
      'Hospitality & pilgrims rest facilities, sacred-city concrete paving, tourism villas, and rapid crane & loader support.'
  }
];

const HQ = REGIONS[0];

export default function RadarMap() {
  const [activeId, setActiveId] = useState('badalkumbura');
  const [zoomed, setZoomed] = useState(false);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });

  const current = REGIONS.find((r) => r.id === activeId) || HQ;

  function handleMouseMove(e) {
    const rect = e.currentTarget.getBoundingClientRect();
    const rx = ((e.clientY - rect.top) / rect.height - 0.5) * -9;
    const ry = ((e.clientX - rect.left) / rect.width - 0.5) * 9;
    setTilt({ rx, ry });
  }

  return (
    <section id="footprint" className="theme-section-alt py-24 bg-[#0b1120]/60 border-y border-slate-400/15">
      <div className="mx-auto w-[min(1360px,92vw)]">
        <div className="flex flex-wrap items-end justify-between gap-6 mb-12">
          <div>
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-sky-500/10 border border-sky-400/30 font-mono text-[11px] font-semibold tracking-widest text-sky-400 mb-4">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
              UVA &amp; SOUTHERN OPERATIONS NETWORK
            </div>
            <h2 className="text-3xl sm:text-5xl font-extrabold">
              Active Sites &amp;{' '}
              <span className="bg-gradient-to-r from-white via-sky-300 to-sky-500 bg-clip-text text-transparent">
                Main Plant Yard.
              </span>
            </h2>
          </div>
          <p className="text-slate-400 max-w-md">
            Headquartered at our <strong className="text-amber-400">Badalkumbura Main Yard</strong>, delivering civil projects and rapid machinery dispatch across Badulla, Monaragala, Siyambalanduwa, Wellawaya &amp; Kataragama.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Photorealistic 3D Sri Lanka Diorama Stage */}
          <div
            onMouseMove={handleMouseMove}
            onMouseLeave={() => setTilt({ rx: 0, ry: 0 })}
            className="lg:col-span-6 relative rounded-3xl overflow-hidden border border-sky-400/30 bg-[#071324] shadow-[0_30px_80px_rgba(0,0,0,0.65)]"
            style={{ perspective: '1100px' }}
          >
            {/* Zoom Toggle Button */}
            <button
              type="button"
              onClick={() => setZoomed((z) => !z)}
              style={{ backgroundColor: 'rgba(5, 8, 16, 0.88)', color: '#7dd3fc' }}
              className="absolute top-4 right-4 z-30 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl backdrop-blur border border-sky-400/50 text-xs font-mono hover:brightness-125 transition shadow-lg"
            >
              {zoomed ? (
                <>
                  <ZoomOut className="w-3.5 h-3.5" /> Full Island
                </>
              ) : (
                <>
                  <ZoomIn className="w-3.5 h-3.5" /> Zoom Uva Zone
                </>
              )}
            </button>

            {/* Legend Badge */}
            <div
              style={{ backgroundColor: 'rgba(5, 8, 16, 0.85)', color: '#fcd34d' }}
              className="absolute top-4 left-4 z-30 px-3 py-1.5 rounded-xl backdrop-blur border border-amber-400/45 font-mono text-[10px] flex items-center gap-2"
            >
              <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
              3D RELIEF · SRI LANKA
            </div>

            {/* Interactive 3D Tilting & Zooming Map Wrapper */}
            <motion.div
              animate={{
                rotateX: zoomed ? 0 : tilt.rx,
                rotateY: zoomed ? 0 : tilt.ry,
                scale: zoomed ? 1.85 : 1,
                x: zoomed ? '-16%' : '0%',
                y: zoomed ? '-18%' : '0%'
              }}
              transition={{ type: 'spring', stiffness: 140, damping: 20 }}
              className="relative w-full aspect-[3/4] max-h-[620px] mx-auto select-none"
            >
              <img
                src="/assets/images/sri-lanka-3d.jpg"
                alt="3D Photorealistic Relief Map of Sri Lanka"
                className="no-blueprint w-full h-full object-cover"
              />

              {/* Glowing Dispatch Arcs from Badalkumbura Main Yard */}
              <svg
                viewBox="0 0 100 100"
                preserveAspectRatio="none"
                className="pointer-events-none absolute inset-0 w-full h-full z-10"
              >
                {REGIONS.filter((r) => !r.isHQ).map((r) => {
                  const isSelected = activeId === r.id || activeId === 'badalkumbura';
                  const midX = (HQ.x + r.x) / 2;
                  const midY = Math.min(HQ.y, r.y) - 3.5;
                  return (
                    <path
                      key={r.id}
                      d={`M ${HQ.x} ${HQ.y} Q ${midX} ${midY} ${r.x} ${r.y}`}
                      fill="none"
                      stroke={isSelected ? '#facc15' : '#38bdf8'}
                      strokeWidth={isSelected ? '0.45' : '0.3'}
                      strokeDasharray="1.2 1.2"
                      opacity={isSelected ? 0.95 : 0.6}
                    />
                  );
                })}
              </svg>

              {/* Interactive 3D Floating Location Pins */}
              {REGIONS.map((r) => {
                const isActive = r.id === activeId;
                const labelOffset =
                  r.labelPos === 'left'
                    ? 'right-full mr-2.5 top-1/2 -translate-y-1/2'
                    : r.labelPos === 'bottom-right'
                      ? 'top-full mt-2 left-0'
                      : r.labelPos === 'bottom'
                        ? 'top-full mt-2.5 left-1/2 -translate-x-1/2'
                        : 'bottom-full mb-2.5 left-1/2 -translate-x-1/2';

                const tagStyle = r.isHQ
                  ? { background: 'linear-gradient(90deg, #f59e0b, #facc15)', color: '#050810', border: '1px solid #fef08a' }
                  : isActive
                    ? { backgroundColor: '#38bdf8', color: '#050810', border: '1px solid #bae6fd' }
                    : { backgroundColor: 'rgba(5, 8, 16, 0.92)', color: '#f8fafc', border: '1px solid rgba(56, 189, 248, 0.55)' };

                return (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => setActiveId(r.id)}
                    style={{ left: `${r.x}%`, top: `${r.y}%` }}
                    className={`absolute -translate-x-1/2 -translate-y-1/2 group ${
                      isActive ? 'z-30' : 'z-20'
                    }`}
                  >
                    {/* Pulsing Radar Ring */}
                    <span
                      className={`radar-ping absolute -inset-2 rounded-full ${
                        r.isHQ ? 'bg-amber-400/50' : 'bg-sky-400/45'
                      }`}
                    />

                    {/* Pin Core */}
                    <span
                      className={`relative flex items-center justify-center rounded-full border-2 border-[#050810] transition-transform duration-200 ${
                        r.isHQ
                          ? 'w-5 h-5 bg-gradient-to-br from-yellow-300 to-amber-500 shadow-[0_0_20px_#facc15]'
                          : isActive
                            ? 'w-4 h-4 bg-amber-400 scale-125 shadow-[0_0_16px_#facc15]'
                            : 'w-3.5 h-3.5 bg-sky-400 group-hover:scale-125 shadow-[0_0_12px_#38bdf8]'
                      }`}
                    >
                      {r.isHQ && <Star className="w-2.5 h-2.5 text-slate-950 fill-slate-950" />}
                    </span>

                    {/* Floating Tag (always high-contrast in both Dark & Light mode) */}
                    <span
                      style={tagStyle}
                      className={`pointer-events-none absolute ${labelOffset} whitespace-nowrap px-2.5 py-0.5 rounded-md font-mono text-[10px] font-bold tracking-wide shadow-xl transition-transform ${
                        isActive ? 'scale-105' : ''
                      }`}
                    >
                      {r.isHQ ? '★ Badalkumbura HQ' : r.short}
                    </span>
                  </button>
                );
              })}
            </motion.div>
          </div>

          {/* Region Details Card */}
          <motion.div
            key={current.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="theme-card lg:col-span-6 p-7 sm:p-8 rounded-3xl bg-[#0d1526]/85 border border-sky-400/35 flex flex-col justify-between"
          >
            <div>
              <div className="flex flex-wrap gap-2 mb-6">
                {REGIONS.map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => setActiveId(r.id)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all ${
                      r.id === activeId
                        ? r.isHQ
                          ? 'bg-gradient-to-r from-amber-500 to-yellow-400 text-slate-950 shadow-lg font-bold'
                          : 'bg-gradient-to-r from-blue-600 to-sky-400 text-white shadow-lg'
                        : 'bg-white/5 border border-slate-400/20 text-slate-300 hover:border-sky-400'
                    }`}
                  >
                    {r.short}
                  </button>
                ))}
              </div>

              <div className="inline-flex items-center gap-1.5 font-mono text-[10px] font-bold tracking-wider px-2.5 py-1 rounded-full bg-amber-500/15 border border-amber-400/40 text-amber-400 mb-3">
                <MapPin className="w-3 h-3" /> {current.badge}
              </div>

              <div className="font-mono text-xs text-sky-400 mb-1">{current.coords}</div>
              <h3 className="text-2xl sm:text-3xl font-extrabold mb-3">{current.name}</h3>
              <p className="text-slate-400 text-sm leading-relaxed mb-7">{current.highlight}</p>

              {current.isHQ && (
                <div className="grid grid-cols-2 gap-4 mb-7">
                  <div className="p-4 rounded-xl bg-white/[0.04] border border-slate-400/15">
                    <div className="font-display text-3xl font-extrabold text-sky-400">{current.activeProjects}</div>
                    <div className="text-xs text-slate-400 mt-1">Projects Delivered</div>
                  </div>
                  <div className="p-4 rounded-xl bg-white/[0.04] border border-slate-400/15">
                    <div className="font-display text-3xl font-extrabold text-amber-400">{current.fleetUnits}</div>
                    <div className="text-xs text-slate-400 mt-1">Ready Machinery Units</div>
                  </div>
                </div>
              )}
            </div>

            <a
              href="#contact"
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl bg-gradient-to-r from-blue-600 to-sky-400 text-white font-semibold text-sm hover:brightness-110 transition"
            >
              Schedule Dispatch from Badalkumbura Yard
            </a>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
