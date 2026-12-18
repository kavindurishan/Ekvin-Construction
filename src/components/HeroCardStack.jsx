import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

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

export default function HeroCardStack() {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % SLIDES.length);
    }, 1800);
    return () => clearInterval(timer);
  }, [paused]);

  const visibleCards = [0, 1, 2, 3]
    .map((offset) => ({
      slide: SLIDES[(index + offset) % SLIDES.length],
      offset
    }))
    .reverse(); // Render back-most card first so front card sits on top

  const nextCard = () => setIndex((prev) => (prev + 1) % SLIDES.length);

  return (
    <div
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className="relative w-full max-w-[460px] mx-auto lg:ml-auto lg:mr-4 select-none"
    >
      {/* Soft Ambient Spotlight */}
      <div className="pointer-events-none absolute -inset-6 rounded-3xl bg-gradient-to-tr from-sky-500/20 via-amber-400/15 to-transparent blur-3xl" />

      {/* 3D Card Pack Deck */}
      <div className="relative h-[320px] sm:h-[360px] w-full">
        <AnimatePresence initial={false}>
          {visibleCards.map(({ slide, offset }) => {
            const isFront = offset === 0;
            return (
              <motion.div
                key={slide.src}
                initial={{ opacity: 0, scale: 0.84, y: 42, x: 26, rotate: 7 }}
                animate={{
                  opacity: isFront ? 1 : offset === 1 ? 0.82 : offset === 2 ? 0.58 : 0.32,
                  scale: 1 - offset * 0.055,
                  y: offset * 14,
                  x: offset * 14,
                  rotate: offset * 3.2
                }}
                exit={{
                  opacity: 0,
                  x: -110,
                  y: -18,
                  rotate: -12,
                  scale: 0.9
                }}
                transition={{ type: 'spring', stiffness: 300, damping: 24 }}
                onClick={nextCard}
                style={{ zIndex: 40 - offset * 10 }}
                className={`absolute inset-0 rounded-3xl overflow-hidden border bg-[#070c18] shadow-[0_25px_65px_rgba(0,0,0,0.65)] cursor-pointer ${
                  isFront ? 'border-white/25' : 'border-white/10'
                }`}
              >
                <img
                  src={slide.src}
                  alt={slide.title}
                  className="no-blueprint w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#050810]/90 via-[#050810]/15 to-transparent" />

                {/* Clean Caption on Front Card */}
                {isFront && (
                  <div className="absolute bottom-4 left-5 right-5 z-10">
                    <span className="inline-block font-mono text-[10px] font-bold tracking-widest uppercase text-amber-400 mb-0.5">
                      {slide.tag}
                    </span>
                    <div className="font-display text-base sm:text-lg font-bold text-white leading-tight truncate">
                      {slide.title}
                    </div>
                  </div>
                )}
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </div>
  );
}
