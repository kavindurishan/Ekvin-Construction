import React, { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, ArrowUpRight, Building2, Truck } from 'lucide-react';

export default function HeroCardStack({ projects = [], machinery = [], onSelectProject, onJumpMachinery }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });

  // Interleave real MongoDB Projects & Heavy Machinery into one showcase deck
  const deck = useMemo(() => {
    const items = [];
    const maxLen = Math.max(projects.length, machinery.length, 0);
    for (let i = 0; i < Math.min(maxLen, 4); i++) {
      if (projects[i]) {
        items.push({
          key: `proj-${projects[i]._id}`,
          kind: 'project',
          badge: `${projects[i].category} Project`,
          title: projects[i].title,
          meta: `${projects[i].location} · ${projects[i].value || projects[i].area}`,
          image: projects[i].image,
          raw: projects[i]
        });
      }
      if (machinery[i]) {
        items.push({
          key: `mach-${machinery[i]._id}`,
          kind: 'machinery',
          badge: 'Rent & Buy Fleet',
          title: machinery[i].name,
          meta: `${machinery[i].brand} · ${machinery[i].availability}`,
          image: machinery[i].image,
          raw: machinery[i]
        });
      }
    }
    return items;
  }, [projects, machinery]);

  useEffect(() => {
    if (deck.length <= 1 || paused) return;
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % deck.length);
    }, 3800);
    return () => clearInterval(timer);
  }, [deck.length, paused]);

  if (deck.length === 0) return null;

  const safeIdx = index % deck.length;
  const visible = [0, 1, 2]
    .map((offset) => ({
      item: deck[(safeIdx + offset) % deck.length],
      offset
    }))
    .reverse(); // Render back cards first, front card last

  function handleMove(e) {
    const rect = e.currentTarget.getBoundingClientRect();
    const rx = ((e.clientY - rect.top) / rect.height - 0.5) * -10;
    const ry = ((e.clientX - rect.left) / rect.width - 0.5) * 10;
    setTilt({ rx, ry });
  }

  const nextCard = () => setIndex((prev) => (prev + 1) % deck.length);
  const prevCard = () => setIndex((prev) => (prev - 1 + deck.length) % deck.length);

  return (
    <div
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => {
        setPaused(false);
        setTilt({ rx: 0, ry: 0 });
      }}
      onMouseMove={handleMove}
      className="relative w-full max-w-[440px] mx-auto lg:ml-auto lg:mr-0 select-none"
      style={{ perspective: '1200px' }}
    >
      {/* Ambient Spotlight Aura behind Stack */}
      <div className="pointer-events-none absolute -inset-6 rounded-full bg-gradient-to-tr from-sky-500/20 via-amber-400/15 to-transparent blur-3xl" />

      {/* 3D Stacked Cards Container */}
      <div className="relative h-[430px] sm:h-[460px] w-full">
        <AnimatePresence initial={false}>
          {visible.map(({ item, offset }) => {
            const isFront = offset === 0;
            const isMachine = item.kind === 'machinery';

            return (
              <motion.div
                key={item.key}
                initial={{ opacity: 0, scale: 0.88, y: 40, rotateZ: 6 }}
                animate={{
                  opacity: isFront ? 1 : offset === 1 ? 0.72 : 0.42,
                  scale: isFront ? 1 : offset === 1 ? 0.94 : 0.88,
                  y: offset * 18,
                  x: offset * 12,
                  rotateZ: offset * 2.8,
                  rotateX: isFront ? tilt.rx : 0,
                  rotateY: isFront ? tilt.ry : 0
                }}
                exit={{ opacity: 0, x: -70, rotateZ: -8, scale: 0.9 }}
                transition={{ type: 'spring', stiffness: 220, damping: 24 }}
                onClick={() => {
                  if (!isFront) {
                    nextCard();
                  } else if (isMachine) {
                    onJumpMachinery?.();
                  } else {
                    onSelectProject?.(item.raw);
                  }
                }}
                style={{ zIndex: 30 - offset * 10 }}
                className={`absolute inset-0 rounded-3xl overflow-hidden border shadow-[0_28px_70px_rgba(0,0,0,0.65)] cursor-pointer bg-[#090f1d] ${
                  isFront
                    ? isMachine
                      ? 'border-amber-400/55'
                      : 'border-sky-400/55'
                    : 'border-slate-400/20'
                }`}
              >
                {/* Full-Bleed Photo */}
                <img
                  src={item.image}
                  alt={item.title}
                  className="no-blueprint w-full h-full object-cover"
                />

                {/* Cinematic Bottom Gradient */}
                <div className="absolute inset-0 bg-gradient-to-t from-[#050810] via-[#050810]/35 to-transparent" />

                {/* Top Badge */}
                <div className="absolute top-4 left-4 right-4 flex items-center justify-between">
                  <span
                    className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full backdrop-blur-md font-mono text-[10px] font-bold uppercase tracking-wider border ${
                      isMachine
                        ? 'bg-amber-500/20 border-amber-400/60 text-amber-300'
                        : 'bg-sky-500/20 border-sky-400/60 text-sky-300'
                    }`}
                  >
                    {isMachine ? <Truck className="w-3 h-3" /> : <Building2 className="w-3 h-3" />}
                    {item.badge}
                  </span>

                  <span className="px-2.5 py-1 rounded-full bg-[#050810]/75 backdrop-blur border border-white/15 font-mono text-[10px] text-slate-300">
                    {String(safeIdx + 1).padStart(2, '0')} / {String(deck.length).padStart(2, '0')}
                  </span>
                </div>

                {/* Bottom Glass Info Plate */}
                <div className="absolute bottom-4 inset-x-4 p-4 rounded-2xl bg-[#050810]/82 backdrop-blur-md border border-white/15">
                  <div className="flex items-end justify-between gap-3">
                    <div className="min-w-0">
                      <div className="font-mono text-[10px] text-sky-400 truncate mb-1">{item.meta}</div>
                      <h3 className="font-display text-lg font-extrabold text-white leading-snug truncate">
                        {item.title}
                      </h3>
                    </div>
                    <span
                      className={`shrink-0 w-9 h-9 rounded-xl flex items-center justify-center ${
                        isMachine
                          ? 'bg-gradient-to-br from-amber-500 to-yellow-400 text-slate-950'
                          : 'bg-gradient-to-br from-blue-600 to-sky-400 text-white'
                      }`}
                    >
                      <ArrowUpRight className="w-4 h-4" />
                    </span>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>

      {/* Controls Bar below Stack */}
      <div className="mt-10 flex items-center justify-between px-1">
        <div className="flex items-center gap-1.5">
          {deck.map((d, i) => (
            <button
              key={d.key}
              type="button"
              onClick={() => setIndex(i)}
              aria-label={`Show slide ${i + 1}`}
              className={`h-1.5 rounded-full transition-all duration-300 ${
                i === safeIdx ? 'w-7 bg-gradient-to-r from-amber-400 to-sky-400' : 'w-2 bg-white/25 hover:bg-white/50'
              }`}
            />
          ))}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={prevCard}
            aria-label="Previous showcase item"
            className="w-9 h-9 rounded-xl bg-white/10 border border-white/20 hover:border-sky-400 flex items-center justify-center text-white transition"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={nextCard}
            aria-label="Next showcase item"
            className="w-9 h-9 rounded-xl bg-white/10 border border-white/20 hover:border-amber-400 flex items-center justify-center text-white transition"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
