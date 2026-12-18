import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight } from 'lucide-react';

const SLIDES = [
  {
    src: '/assets/images/project-3.jpg',
    tag: 'HIGHWAYS & ROADS',
    title: 'Multi-Tier Expressway & Civil Viaducts'
  },
  {
    src: '/assets/images/machine-backhoe.jpg',
    tag: 'JCB FLEET',
    title: 'JCB 3CX Eco Backhoe Loaders'
  },
  {
    src: '/assets/images/project-2.jpg',
    tag: 'COMMERCIAL BUILDINGS',
    title: 'Landmark Glass & Steel High-Rises'
  },
  {
    src: '/assets/images/machine-excavator.jpg',
    tag: 'CONSTRUCTION VEHICLES',
    title: 'CAT 320 GC Hydraulic Excavators'
  },
  {
    src: '/assets/images/machine-roller.jpg',
    tag: 'ROAD COMPACTION',
    title: 'BOMAG Vibratory Road Compactors'
  },
  {
    src: '/assets/images/machine-crane.jpg',
    tag: 'HEAVY LIFTING',
    title: 'Liebherr 90T All-Terrain Mobile Cranes'
  },
  {
    src: '/assets/images/machine-dozer.jpg',
    tag: 'EARTHMOVING',
    title: 'Komatsu Crawler Dozers & Loaders'
  },
  {
    src: '/assets/images/project-5.jpg',
    tag: 'MODERN ARCHITECTURE',
    title: 'Luxury Residential & Mixed Developments'
  }
];

const INTERVAL_MS = 3400;

export default function HeroCardStack() {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % SLIDES.length);
    }, INTERVAL_MS);
    return () => clearInterval(timer);
  }, [paused]);

  const current = SLIDES[index];
  const next = () => setIndex((prev) => (prev + 1) % SLIDES.length);
  const prev = () => setIndex((prev) => (prev - 1 + SLIDES.length) % SLIDES.length);

  return (
    <div
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className="relative w-full max-w-[520px] mx-auto lg:ml-auto lg:mr-0 select-none group"
    >
      {/* Subtle Ambient Glow */}
      <div className="pointer-events-none absolute -inset-4 rounded-3xl bg-gradient-to-tr from-sky-500/20 via-amber-400/15 to-transparent blur-2xl" />

      {/* Clean Auto-Playing Slideshow Frame */}
      <div className="relative aspect-[16/11] w-full rounded-3xl overflow-hidden border border-white/15 bg-[#050810] shadow-[0_28px_70px_rgba(0,0,0,0.65)]">
        <AnimatePresence mode="wait">
          <motion.div
            key={current.src}
            initial={{ opacity: 0, scale: 1.08 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            className="absolute inset-0"
          >
            <img
              src={current.src}
              alt={current.title}
              className="no-blueprint w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#050810]/90 via-[#050810]/15 to-transparent" />
          </motion.div>
        </AnimatePresence>

        {/* Subtle Hover Prev / Next Controls */}
        <button
          type="button"
          onClick={prev}
          aria-label="Previous photo"
          className="opacity-0 group-hover:opacity-100 transition-opacity absolute left-3 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-[#050810]/70 backdrop-blur border border-white/20 flex items-center justify-center text-white hover:border-sky-400"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={next}
          aria-label="Next photo"
          className="opacity-0 group-hover:opacity-100 transition-opacity absolute right-3 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-[#050810]/70 backdrop-blur border border-white/20 flex items-center justify-center text-white hover:border-amber-400"
        >
          <ChevronRight className="w-4 h-4" />
        </button>

        {/* Bottom Caption Overlay */}
        <div className="absolute bottom-4 left-4 right-4 z-20 flex items-end justify-between gap-3">
          <AnimatePresence mode="wait">
            <motion.div
              key={current.title}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.35 }}
              className="min-w-0"
            >
              <span className="inline-block font-mono text-[10px] font-bold tracking-widest uppercase text-amber-400 mb-0.5">
                {current.tag}
              </span>
              <div className="font-display text-base sm:text-lg font-bold text-white leading-tight truncate">
                {current.title}
              </div>
            </motion.div>
          </AnimatePresence>

          <span className="shrink-0 font-mono text-[11px] text-slate-300 bg-[#050810]/70 backdrop-blur px-2.5 py-1 rounded-full border border-white/15">
            {String(index + 1).padStart(2, '0')} / {String(SLIDES.length).padStart(2, '0')}
          </span>
        </div>

        {/* Smooth Auto-Progress Bar */}
        <div className="absolute bottom-0 inset-x-0 h-[3px] bg-white/15 z-20">
          {!paused && (
            <motion.div
              key={index}
              initial={{ width: '0%' }}
              animate={{ width: '100%' }}
              transition={{ duration: INTERVAL_MS / 1000, ease: 'linear' }}
              className="h-full bg-gradient-to-r from-amber-400 via-yellow-300 to-sky-400"
            />
          )}
        </div>
      </div>

      {/* Minimal Dot Indicators */}
      <div className="mt-3.5 flex items-center justify-center gap-1.5">
        {SLIDES.map((s, i) => (
          <button
            key={s.src}
            type="button"
            onClick={() => setIndex(i)}
            aria-label={`Slide ${i + 1}`}
            className={`h-1.5 rounded-full transition-all duration-300 ${
              i === index ? 'w-7 bg-gradient-to-r from-amber-400 to-sky-400' : 'w-1.5 bg-white/30 hover:bg-white/60'
            }`}
          />
        ))}
      </div>
    </div>
  );
}
