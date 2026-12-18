import React, { useState } from 'react';
import { motion } from 'framer-motion';

const PROJECT_TYPES = [
  { id: 'villa', name: 'Luxury Villa / Residence', sub: 'Architectural concrete & bespoke finishes', rate: 28500 },
  { id: 'commercial', name: 'Commercial Tower / Office', sub: 'Curtain wall, elevators & smart BMS', rate: 34000 },
  { id: 'warehouse', name: 'Industrial / PEB Warehouse', sub: 'Clear-span steel & superflat floors', rate: 19500 },
  { id: 'resort', name: 'Boutique Hotel / Resort', sub: 'Hospitality suites, pool & landscaping', rate: 38500 }
];

const TIERS = [
  { id: 'standard', name: 'Standard', sub: 'Durable & efficient', mult: 0.88 },
  { id: 'executive', name: 'Executive', sub: 'Modern premium spec', mult: 1.0 },
  { id: 'luxury', name: 'Ultra-Luxury', sub: 'Imported & smart-home', mult: 1.28 }
];

export default function CostEstimator({ formatMoney, onLockEstimate }) {
  const [selectedType, setSelectedType] = useState(PROJECT_TYPES[0]);
  const [area, setArea] = useState(6500);
  const [selectedTier, setSelectedTier] = useState(TIERS[1]);

  const totalLKR = selectedType.rate * area * selectedTier.mult;
  const monthsMin = Math.max(6, Math.round(area / 550));
  const monthsMax = monthsMin + 3;

  const breakdown = [
    { label: 'Substructure & Structural Frame (42%)', pct: 42, color: 'bg-sky-400', val: totalLKR * 0.42 },
    { label: 'Architectural Finishes & Facade (33%)', pct: 33, color: 'bg-amber-400', val: totalLKR * 0.33 },
    { label: 'MEP, HVAC & Smart Automation (17%)', pct: 17, color: 'bg-emerald-400', val: totalLKR * 0.17 },
    { label: 'Design, BIM & Site Engineering (8%)', pct: 8, color: 'bg-violet-400', val: totalLKR * 0.08 }
  ];

  return (
    <section id="estimator" className="py-24">
      <div className="mx-auto w-[min(1360px,92vw)]">
        <div className="flex flex-wrap items-end justify-between gap-6 mb-12">
          <div>
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-sky-500/10 border border-sky-400/30 font-mono text-[11px] font-semibold tracking-widest text-sky-400 mb-4">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
              INSTANT PROJECT BUDGET ENGINE
            </div>
            <h2 className="text-3xl sm:text-5xl font-extrabold">
              Smart Construction{' '}
              <span className="bg-gradient-to-r from-white via-sky-300 to-sky-500 bg-clip-text text-transparent">
                Cost Estimator.
              </span>
            </h2>
          </div>
          <p className="text-slate-400 max-w-md">
            Configure your project scope, built-up floor area, and architectural tier for a real-time turnkey estimate and timeline.
          </p>
        </div>

        <div className="bp-card grid grid-cols-1 lg:grid-cols-12 gap-8 p-6 sm:p-10 rounded-3xl bg-[#0d1526]/85 border border-slate-400/15 shadow-2xl">
          {/* Controls */}
          <div className="lg:col-span-7 space-y-7">
            <div>
              <div className="text-sm font-semibold mb-3">1. Select Project Type</div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {PROJECT_TYPES.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setSelectedType(t)}
                    className={`p-4 rounded-xl border text-left transition-all ${
                      selectedType.id === t.id
                        ? 'bg-sky-500/15 border-sky-400 shadow-[0_0_20px_rgba(14,165,233,0.2)]'
                        : 'bg-white/[0.03] border-slate-400/15 hover:border-sky-400/40'
                    }`}
                  >
                    <strong className="block text-sm text-white">{t.name}</strong>
                    <small className="text-xs text-slate-400">{t.sub}</small>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="flex justify-between items-center text-sm font-semibold mb-3">
                <span>2. Total Built-Up Area</span>
                <span className="font-mono text-sky-400 text-base">{area.toLocaleString()} sq.ft</span>
              </div>
              <input
                type="range"
                min={1500}
                max={50000}
                step={500}
                value={area}
                onChange={(e) => setArea(Number(e.target.value))}
                className="ekvin-range"
              />
              <div className="flex justify-between font-mono text-[11px] text-slate-500 mt-2">
                <span>1,500 sq.ft</span>
                <span>25,000 sq.ft</span>
                <span>50,000 sq.ft</span>
              </div>
            </div>

            <div>
              <div className="text-sm font-semibold mb-3">3. Architectural Finish &amp; MEP Tier</div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {TIERS.map((tier) => (
                  <button
                    key={tier.id}
                    type="button"
                    onClick={() => setSelectedTier(tier)}
                    className={`p-3.5 rounded-xl border text-left transition-all ${
                      selectedTier.id === tier.id
                        ? 'bg-sky-500/15 border-sky-400 shadow-[0_0_20px_rgba(14,165,233,0.2)]'
                        : 'bg-white/[0.03] border-slate-400/15 hover:border-sky-400/40'
                    }`}
                  >
                    <strong className="block text-sm text-white">{tier.name}</strong>
                    <small className="text-xs text-slate-400">{tier.sub}</small>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Live Output */}
          <div className="lg:col-span-5 flex flex-col justify-between p-7 rounded-2xl bg-gradient-to-br from-[#071226] to-[#040812] border border-sky-400/40">
            <div>
              <div className="font-mono text-[11px] tracking-widest text-sky-400">ESTIMATED TURNKEY INVESTMENT</div>
              <motion.div
                key={totalLKR}
                initial={{ opacity: 0.5, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                className="font-display text-4xl sm:text-5xl font-extrabold text-white my-2"
              >
                {formatMoney(totalLKR, true)}
              </motion.div>
              <div className="font-mono text-xs text-amber-400 mb-6">
                Est. Delivery: {monthsMin} – {monthsMax} Months · Includes In-House Machinery
              </div>

              <div className="space-y-4 mb-7">
                {breakdown.map((b) => (
                  <div key={b.label}>
                    <div className="flex justify-between text-xs text-slate-300 mb-1.5">
                      <span>{b.label}</span>
                      <strong className="font-mono text-white">{formatMoney(b.val, true)}</strong>
                    </div>
                    <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        whileInView={{ width: `${b.pct}%` }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.8 }}
                        className={`h-full rounded-full ${b.color}`}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={() =>
                onLockEstimate(
                  `Locked Estimate Request:\n• Project Type: ${selectedType.name}\n• Built-Up Area: ${area.toLocaleString()} sq.ft\n• Finish Tier: ${selectedTier.name}\n• Estimated Budget: ${formatMoney(totalLKR, true)}`
                )
              }
              className="w-full py-3.5 px-5 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-400 text-slate-950 font-bold text-sm hover:brightness-110 transition-all shadow-[0_10px_28px_rgba(245,158,11,0.3)]"
            >
              Lock Estimate &amp; Request BOQ Consultation
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
