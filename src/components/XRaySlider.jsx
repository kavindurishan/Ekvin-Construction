import React, { useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Layers, Wrench, ShieldCheck } from 'lucide-react';

export default function XRaySlider() {
  const containerRef = useRef(null);
  const [split, setSplit] = useState(50);
  const draggingRef = useRef(false);

  function updateSplit(clientX) {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const pct = Math.max(6, Math.min(94, ((clientX - rect.left) / rect.width) * 100));
    setSplit(pct);
  }

  return (
    <section id="engineering" className="relative py-24">
      <div className="mx-auto w-[min(1360px,92vw)] grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        {/* Draggable Split X-Ray Viewer */}
        <motion.div
          ref={containerRef}
          initial={{ opacity: 0, y: 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.7 }}
          onMouseDown={(e) => {
            draggingRef.current = true;
            updateSplit(e.clientX);
          }}
          onMouseMove={(e) => draggingRef.current && updateSplit(e.clientX)}
          onMouseUp={() => (draggingRef.current = false)}
          onMouseLeave={() => (draggingRef.current = false)}
          onTouchStart={(e) => {
            draggingRef.current = true;
            updateSplit(e.touches[0].clientX);
          }}
          onTouchMove={(e) => draggingRef.current && updateSplit(e.touches[0].clientX)}
          onTouchEnd={() => (draggingRef.current = false)}
          className="lg:col-span-7 relative aspect-[16/10] rounded-3xl overflow-hidden border border-sky-400/40 shadow-[0_30px_70px_rgba(0,0,0,0.65)] select-none cursor-ew-resize"
        >
          {/* As-Built Reality Layer */}
          <img
            src="/assets/images/about.jpg"
            alt="Completed Glass High-Rise by Ekvin Construction"
            className="no-blueprint absolute inset-0 w-full h-full object-cover"
          />

          {/* Blueprint CAD Layer */}
          <div
            className="absolute inset-0 bg-[#021833]"
            style={{ clipPath: `inset(0 ${100 - split}% 0 0)` }}
          >
            <img
              src="/assets/images/about.jpg"
              alt="Structural Blueprint"
              className="no-blueprint w-full h-full object-cover opacity-85"
              style={{ filter: 'grayscale(100%) contrast(1.4) brightness(0.72) sepia(100%) hue-rotate(175deg) saturate(4)' }}
            />
            <div
              className="absolute inset-0 pointer-events-none"
              style={{
                backgroundImage:
                  'linear-gradient(rgba(56,189,248,0.22) 1px, transparent 1px), linear-gradient(90deg, rgba(56,189,248,0.22) 1px, transparent 1px)',
                backgroundSize: '32px 32px'
              }}
            />
          </div>

          <span className="photo-badge absolute top-4 left-4 z-10 px-3 py-1 rounded-lg bg-[#021833]/90 border border-sky-400 text-sky-300 font-mono text-[11px] font-bold tracking-wider">
            CAD BLUEPRINT · BIM 4D
          </span>
          <span className="photo-badge absolute top-4 right-4 z-10 px-3 py-1 rounded-lg bg-[#050810]/85 border border-amber-400/60 text-amber-300 font-mono text-[11px] font-bold tracking-wider">
            AS-BUILT REALITY
          </span>

          {/* Callout Pins */}
          {[
            { top: '32%', left: '48%', title: 'Composite Steel Core', desc: 'Grade-500 seismic-resilient core engineered for 180 km/h coastal wind loads.', color: 'text-sky-400' },
            { top: '58%', left: '32%', title: 'Low-E Unitized Curtain Wall', desc: '34% thermal heat reduction with double-glazed acoustic shielding.', color: 'text-amber-400' },
            { top: '76%', left: '66%', title: 'Deep Diaphragm Foundation', desc: '32-meter rotary bored piles verified with sonic integrity testing.', color: 'text-emerald-400' }
          ].map((pin, idx) => (
            <div
              key={idx}
              style={{ top: pin.top, left: pin.left }}
              className="group absolute z-10 w-7 h-7 -translate-x-1/2 -translate-y-1/2 rounded-full bg-sky-400/25 border-2 border-sky-400 flex items-center justify-center cursor-pointer"
            >
              <span className="w-2 h-2 rounded-full bg-amber-400" />
              <div className="pointer-events-none opacity-0 group-hover:opacity-100 translate-y-2 group-hover:translate-y-0 transition-all duration-200 absolute bottom-9 left-1/2 -translate-x-1/2 w-52 p-3 rounded-xl bg-[#050b18]/95 border border-sky-400/70 text-xs text-slate-200 shadow-2xl">
                <strong className={`block mb-1 ${pin.color}`}>{pin.title}</strong>
                {pin.desc}
              </div>
            </div>
          ))}

          {/* Divider Line + Handle */}
          <div
            className="pointer-events-none absolute top-0 bottom-0 w-0.5 bg-sky-400 shadow-[0_0_18px_#0ea5e9] z-20"
            style={{ left: `${split}%` }}
          >
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-slate-950 border-2 border-sky-400 text-white flex items-center justify-center shadow-[0_0_24px_rgba(14,165,233,0.75)] font-bold">
              ⇄
            </div>
          </div>
        </motion.div>

        {/* Engineering Narrative */}
        <motion.div
          initial={{ opacity: 0, x: 24 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.7 }}
          className="lg:col-span-5"
        >
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-sky-500/10 border border-sky-400/30 font-mono text-[11px] font-semibold tracking-widest text-sky-400 mb-5">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-400 shadow-[0_0_8px_#facc15]" />
            FROM CAD BLUEPRINT TO SKYLINE
          </div>
          <h2 className="text-3xl sm:text-5xl font-extrabold leading-tight mb-4">
            Drag to inspect our{' '}
            <span className="bg-gradient-to-r from-white via-sky-300 to-sky-500 bg-clip-text text-transparent">
              structural precision.
            </span>
          </h2>
          <p className="text-slate-400 mb-8">
            Every Ekvin structure starts as a collision-free 4D BIM digital twin—backed by our own fleet of heavy earthmoving, piling, and crane machinery so timelines never slip.
          </p>

          <div className="space-y-4">
            {[
              {
                icon: <Layers className="w-5 h-5 text-sky-400" />,
                bg: 'bg-sky-500/10 border-sky-500/30',
                title: 'Full-Stack Design & Turnkey Build',
                desc: 'Architectural design, structural steel & RC execution, MEP systems, and luxury handover under one roof.'
              },
              {
                icon: <Wrench className="w-5 h-5 text-amber-400" />,
                bg: 'bg-amber-500/10 border-amber-500/30',
                title: 'In-House Heavy Machinery Power',
                desc: 'Zero third-party delays. We own, maintain, rent, and sell certified CAT, Liebherr, Komatsu, Volvo, JCB & BOMAG fleets.'
              },
              {
                icon: <ShieldCheck className="w-5 h-5 text-emerald-400" />,
                bg: 'bg-emerald-500/10 border-emerald-500/30',
                title: 'CIDA CS2 & ISO 9001 Assurance',
                desc: 'Real-time concrete testing, drone progress audits, and transparent milestone reporting for every client.'
              }
            ].map((item, i) => (
              <motion.div
                key={i}
                whileHover={{ x: 6 }}
                className="theme-card flex gap-4 p-4 rounded-2xl bg-[#0d1526]/80 border border-slate-400/15 hover:border-sky-400/50 transition-colors"
              >
                <div className={`w-11 h-11 shrink-0 rounded-xl border flex items-center justify-center ${item.bg}`}>
                  {item.icon}
                </div>
                <div>
                  <h4 className="font-bold text-base mb-1">{item.title}</h4>
                  <p className="text-sm text-slate-400">{item.desc}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
