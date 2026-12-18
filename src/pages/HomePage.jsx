import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search,
  ShoppingBag,
  Grid,
  Menu,
  X,
  ArrowRight,
  MapPin,
  Phone,
  Mail,
  Trash2,
  ShieldCheck,
  MessageCircle,
  Facebook,
  Linkedin,
  Instagram
} from 'lucide-react';
import { api } from '../api';
import HeroCanvas from '../components/HeroCanvas';
import XRaySlider from '../components/XRaySlider';
import CostEstimator from '../components/CostEstimator';
import RadarMap from '../components/RadarMap';

const EXCHANGE_USD = 300;
const CATEGORIES = ['All', 'Commercial', 'Residential', 'Infrastructure', 'Industrial', 'Hospitality'];
const NAV_ITEMS = [
  { id: 'top', label: 'Home' },
  { id: 'engineering', label: 'Engineering' },
  { id: 'projects', label: 'Projects' },
  { id: 'machinery', label: 'Rent & Buy Fleet' },
  { id: 'estimator', label: 'Cost Estimator' },
  { id: 'footprint', label: 'Footprint' },
  { id: 'contact', label: 'Contact' }
];

export default function HomePage() {
  const [projects, setProjects] = useState([]);
  const [machinery, setMachinery] = useState([]);
  const [loading, setLoading] = useState(true);

  const [blueprintMode, setBlueprintMode] = useState(false);
  const [coords, setCoords] = useState({ x: 0, y: 0 });
  const [elevation, setElevation] = useState(0);
  const [scrolled, setScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState('top');
  const [mobileMenu, setMobileMenu] = useState(false);

  // Filters & Modes
  const [projectFilter, setProjectFilter] = useState('All');
  const [machineryMode, setMachineryMode] = useState('all'); // 'all' | 'rent' | 'buy'
  const [currency, setCurrency] = useState('LKR');

  // Interactive Drawers / Modals
  const [activeProject, setActiveProject] = useState(null);
  const [compareIds, setCompareIds] = useState([]);
  const [compareOpen, setCompareOpen] = useState(false);
  const [cart, setCart] = useState([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [cmdOpen, setCmdOpen] = useState(false);
  const [cmdQuery, setCmdQuery] = useState('');
  const [toast, setToast] = useState('');

  // Contact Form State
  const [contact, setContact] = useState({
    name: '',
    phone: '',
    email: '',
    type: 'Construction Project',
    message: ''
  });
  const [submitting, setSubmitting] = useState(false);

  function showToast(msg) {
    setToast(msg);
    setTimeout(() => setToast((prev) => (prev === msg ? '' : prev)), 3200);
  }

  function formatMoney(lkr, compact = false) {
    const isUSD = currency === 'USD';
    const val = isUSD ? lkr / EXCHANGE_USD : lkr;
    const prefix = isUSD ? '$' : 'LKR ';
    if (compact) {
      if (val >= 1_000_000_000) return `${prefix}${(val / 1_000_000_000).toFixed(2)}B`;
      if (val >= 1_000_000) return `${prefix}${(val / 1_000_000).toFixed(1)}M`;
      if (val >= 1_000) return `${prefix}${Math.round(val / 1_000)}K`;
    }
    return `${prefix}${Math.round(val).toLocaleString('en-US')}`;
  }

  // Live data loader from MongoDB
  const fetchLiveData = useCallback(async (silent = false) => {
    try {
      const [projData, machData] = await Promise.all([api.getProjects(), api.getMachinery()]);
      setProjects(projData);
      setMachinery(machData);
      setActiveProject((curr) => (curr ? projData.find((p) => p._id === curr._id) || null : null));
    } catch (err) {
      if (!silent) console.error('API load error:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  // Initial load + Real-Time SSE + Cross-Tab BroadcastChannel + Window Focus auto-sync
  useEffect(() => {
    fetchLiveData(false);

    // 1. Real-time Server-Sent Events from Express/MongoDB
    let es;
    try {
      es = new EventSource('/api/events');
      es.onmessage = (e) => {
        try {
          const msg = JSON.parse(e.data);
          if (msg.type === 'projects' || msg.type === 'machinery') {
            fetchLiveData(true);
          }
        } catch {}
      };
    } catch {}

    // 2. Same-browser instant BroadcastChannel
    let bc;
    if (typeof BroadcastChannel !== 'undefined') {
      bc = new BroadcastChannel('ekvin_live_sync');
      bc.onmessage = () => fetchLiveData(true);
    }

    // 3. Re-sync when tab regains focus
    const onVisible = () => {
      if (document.visibilityState === 'visible') fetchLiveData(true);
    };
    const onFocus = () => fetchLiveData(true);
    document.addEventListener('visibilitychange', onVisible);
    window.addEventListener('focus', onFocus);

    return () => {
      es?.close();
      bc?.close();
      document.removeEventListener('visibilitychange', onVisible);
      window.removeEventListener('focus', onFocus);
    };
  }, [fetchLiveData]);

  // Blueprint class sync
  useEffect(() => {
    document.body.classList.toggle('blueprint-mode', blueprintMode);
    return () => document.body.classList.remove('blueprint-mode');
  }, [blueprintMode]);

  // Scroll, Mouse Coords & Keyboard Shortcuts
  useEffect(() => {
    const onScroll = () => {
      const sy = window.scrollY;
      setScrolled(sy > 35);
      const maxS = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      setElevation(Math.round(Math.min(1, Math.max(0, sy / maxS)) * 142));

      // Scroll-spy for active navbar section
      const offset = sy + 160;
      let current = 'top';
      for (const item of NAV_ITEMS) {
        const el = document.getElementById(item.id);
        if (el && el.offsetTop <= offset) {
          current = item.id;
        }
      }
      setActiveSection(current);
    };
    const onMouse = (e) => setCoords({ x: Math.round(e.clientX * 12), y: Math.round((e.clientY + window.scrollY) * 12) });
    const onKey = (e) => {
      const inInput = ['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName);
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCmdOpen((o) => !o);
      } else if (e.key === 'Escape') {
        setActiveProject(null);
        setCompareOpen(false);
        setCartOpen(false);
        setCmdOpen(false);
      } else if (!inInput && e.key.toLowerCase() === 'b') {
        setBlueprintMode((prev) => {
          showToast(!prev ? 'CAD Blueprint X-Ray Mode Activated' : 'Returned to Obsidian Architectural View');
          return !prev;
        });
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('mousemove', onMouse, { passive: true });
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('mousemove', onMouse);
      window.removeEventListener('keydown', onKey);
    };
  }, []);

  const filteredProjects = useMemo(
    () => (projectFilter === 'All' ? projects : projects.filter((p) => p.category === projectFilter)),
    [projects, projectFilter]
  );

  function toggleCompare(id) {
    setCompareIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= 3) {
        showToast('You can compare up to 3 machines side-by-side');
        return prev;
      }
      return [...prev, id];
    });
  }

  function addToCart(machine, mode) {
    setCart((prev) => {
      const idx = prev.findIndex((i) => i.id === machine._id && i.mode === mode);
      if (idx > -1) {
        const copy = [...prev];
        if (mode === 'rent') copy[idx] = { ...copy[idx], days: copy[idx].days + 7 };
        return copy;
      }
      return [...prev, { id: machine._id, machine, mode, days: 7, withOperator: true }];
    });
    showToast(`Added ${machine.name} (${mode.toUpperCase()}) to Fleet Quote`);
  }

  const cartTotalLKR = useMemo(
    () =>
      cart.reduce((sum, item) => {
        if (item.mode === 'buy') return sum + (item.machine.buyPriceLKR || 0);
        return sum + (item.machine.rentDailyLKR || 0) * item.days + (item.withOperator ? 8500 * item.days : 0);
      }, 0),
    [cart]
  );

  async function handleContactSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.createInquiry(contact);
      showToast(`Thank you ${contact.name}! Inquiry saved to Ekvin Engineering Desk.`);
      setContact({ name: '', phone: '', email: '', type: 'Construction Project', message: '' });
    } catch (err) {
      showToast(`Could not submit: ${err.message}`);
    } finally {
      setSubmitting(false);
    }
  }

  function openWhatsApp() {
    const text = encodeURIComponent(
      `Hello Ekvin Construction!\nName: ${contact.name || 'Client'}\nInquiry: ${contact.type}\n\n${
        contact.message || 'I would like to discuss a construction project / machinery rental.'
      }`
    );
    window.open(`https://wa.me/94778904422?text=${text}`, '_blank', 'noopener');
  }

  const cmdItems = useMemo(() => {
    const base = [
      { label: 'Toggle CAD Blueprint X-Ray Mode', tag: 'ACTION', run: () => { setCmdOpen(false); setBlueprintMode((b) => !b); } },
      { label: 'Jump to Cost Estimator', tag: 'TOOL', run: () => { setCmdOpen(false); document.getElementById('estimator')?.scrollIntoView({ behavior: 'smooth' }); } },
      ...projects.map((p) => ({
        label: `${p.title} (${p.location})`,
        tag: 'PROJECT',
        run: () => { setCmdOpen(false); setActiveProject(p); }
      })),
      ...machinery.map((m) => ({
        label: `${m.name} — Rent / Buy`,
        tag: 'MACHINE',
        run: () => { setCmdOpen(false); document.getElementById('machinery')?.scrollIntoView({ behavior: 'smooth' }); }
      }))
    ];
    const q = cmdQuery.trim().toLowerCase();
    return q ? base.filter((i) => i.label.toLowerCase().includes(q) || i.tag.toLowerCase().includes(q)) : base;
  }, [projects, machinery, cmdQuery]);

  return (
    <div className="min-h-screen relative overflow-x-clip">
      {/* Live Elevation Gauge */}
      <aside className="hidden lg:flex fixed right-4 top-1/2 -translate-y-1/2 z-40 flex-col items-center gap-2 pointer-events-none">
        <span className="font-mono text-[10px] text-sky-400 tracking-widest [writing-mode:vertical-rl]">
          +{String(elevation).padStart(3, '0')}m
        </span>
        <div className="w-[3px] h-40 rounded-full bg-slate-400/20 relative overflow-hidden">
          <div
            className="absolute bottom-0 left-0 w-full rounded-full bg-gradient-to-t from-blue-600 via-sky-400 to-amber-400 transition-all duration-150"
            style={{ height: `${(elevation / 142) * 100}%` }}
          />
        </div>
        <span className="font-mono text-[10px] text-sky-400 tracking-widest [writing-mode:vertical-rl]">LVL</span>
      </aside>

      {/* Blueprint Coords HUD */}
      <AnimatePresence>
        {blueprintMode && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            className="fixed bottom-5 left-5 z-50 px-3.5 py-2 rounded-lg bg-[#021329]/95 border border-sky-400/70 font-mono text-xs text-sky-300 flex items-center gap-3 shadow-2xl"
          >
            <span className="w-2 h-2 rounded-full bg-sky-400 animate-pulse" />
            <span>CAD X-RAY ACTIVE</span>
            <span>X: {String(coords.x).padStart(4, '0')}mm · Y: {String(coords.y).padStart(5, '0')}mm</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Top-Right Toast */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            className="fixed top-24 right-6 z-[90] px-4 py-3 rounded-xl bg-[#090f1d]/95 border border-emerald-400/80 text-white text-sm shadow-2xl"
          >
            {toast}
          </motion.div>
        )}
      </AnimatePresence>

      {/* ====================================================================
          NAVBAR (Frameless Transparent Ekvin Logo)
          ==================================================================== */}
      <header
        className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${
          scrolled ? 'h-[82px] bg-[#090f1d]/88 backdrop-blur-xl border-b border-slate-400/15' : 'h-24 sm:h-[104px] bg-transparent'
        }`}
      >
        <div className="mx-auto w-[min(1360px,92vw)] h-full flex items-center justify-between gap-4">
          <motion.a
            href="#top"
            onClick={() => setActiveSection('top')}
            initial={{ opacity: 0, x: -18, scale: 0.92 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            whileHover={{ scale: 1.07, rotate: -0.8 }}
            whileTap={{ scale: 0.97 }}
            transition={{ type: 'spring', stiffness: 280, damping: 20 }}
            className="inline-flex items-center shrink-0"
          >
            <img
              src="/assets/logo/ekvin-logo-light.png"
              alt="Ekvin Construction"
              className={`no-blueprint ekvin-logo-animated w-auto object-contain transition-all duration-300 ${
                scrolled ? 'h-14 sm:h-16' : 'h-16 sm:h-[76px]'
              }`}
            />
          </motion.a>

          <nav className="hidden lg:flex items-center gap-1.5 p-1.5 rounded-2xl bg-slate-900/55 border border-slate-400/15 backdrop-blur-md">
            {NAV_ITEMS.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  onClick={() => setActiveSection(item.id)}
                  className={`relative px-3.5 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-colors ${
                    isActive ? 'text-white' : 'text-slate-300 hover:text-white'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="activeNavPill"
                      transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                      className="absolute inset-0 rounded-xl bg-sky-500/20 border border-sky-400/50 shadow-[0_0_18px_rgba(14,165,233,0.28)]"
                    />
                  )}
                  <span className="relative z-10">{item.label}</span>
                  {isActive && (
                    <motion.span
                      layoutId="activeNavUnderline"
                      transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                      className="absolute bottom-0.5 left-3 right-3 h-[2px] rounded-full bg-gradient-to-r from-sky-400 to-amber-400"
                    />
                  )}
                </a>
              );
            })}
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setBlueprintMode((b) => {
                  showToast(!b ? 'CAD Blueprint X-Ray Mode Activated' : 'Returned to Obsidian Architectural View');
                  return !b;
                });
              }}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border font-mono text-xs transition ${
                blueprintMode
                  ? 'bg-sky-500/20 border-sky-400 text-sky-300 shadow-[0_0_16px_rgba(14,165,233,0.3)]'
                  : 'bg-slate-900/75 border-slate-400/20 text-slate-300 hover:border-sky-400'
              }`}
              title="Toggle CAD Blueprint Mode (B)"
            >
              <Grid className="w-3.5 h-3.5" />
              <span className="hidden xl:inline">Blueprint</span>
              <span className="hidden xl:inline px-1.5 py-0.5 rounded bg-white/10 text-[10px]">B</span>
            </button>

            <button
              type="button"
              onClick={() => setCmdOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-900/75 border border-slate-400/20 text-slate-300 hover:border-sky-400 font-mono text-xs transition"
              title="Command Palette (Ctrl+K)"
            >
              <Search className="w-3.5 h-3.5" />
              <span className="hidden xl:inline px-1.5 py-0.5 rounded bg-white/10 text-[10px]">Ctrl K</span>
            </button>

            <button
              type="button"
              onClick={() => setCartOpen(true)}
              className="relative inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-900/75 border border-slate-400/20 text-slate-200 hover:border-amber-400 font-mono text-xs transition"
            >
              <ShoppingBag className="w-3.5 h-3.5 text-amber-400" />
              <span className="hidden sm:inline">Quote</span>
              {cart.length > 0 && (
                <span className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-amber-400 text-slate-950 font-extrabold text-[10px] flex items-center justify-center">
                  {cart.length}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setMobileMenu((m) => !m)}
              className="lg:hidden p-2 rounded-xl bg-slate-900/80 border border-slate-400/20"
            >
              {mobileMenu ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        <AnimatePresence>
          {mobileMenu && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="lg:hidden bg-[#050810]/95 backdrop-blur-xl border-b border-sky-400/30 px-6 py-5 flex flex-col gap-3.5 text-sm font-medium"
            >
              {NAV_ITEMS.map((item) => {
                const isActive = activeSection === item.id;
                return (
                  <a
                    key={item.id}
                    href={`#${item.id}`}
                    onClick={() => {
                      setActiveSection(item.id);
                      setMobileMenu(false);
                    }}
                    className={`px-3.5 py-2 rounded-xl transition ${
                      isActive
                        ? 'bg-sky-500/20 border border-sky-400/50 text-sky-300 font-semibold'
                        : 'text-slate-200 hover:text-sky-400'
                    }`}
                  >
                    {item.label}
                  </a>
                );
              })}
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* ====================================================================
          HERO SECTION
          ==================================================================== */}
      <section id="top" className="relative min-h-screen flex items-center pt-28 pb-16 overflow-hidden">
        <div className="absolute inset-0 z-0">
          <img
            src="/assets/images/hero.jpg"
            alt="Ekvin Construction Colombo Skyscraper"
            className="w-full h-full object-cover brightness-[0.55] contrast-[1.08] scale-105"
          />
        </div>
        <div
          className="absolute inset-0 z-[1]"
          style={{
            background:
              'radial-gradient(circle at 75% 28%, rgba(14,165,233,0.22), transparent 52%), linear-gradient(180deg, rgba(5,8,16,0.82) 0%, rgba(5,8,16,0.45) 45%, rgba(5,8,16,0.98) 100%), linear-gradient(90deg, rgba(5,8,16,0.92) 0%, rgba(5,8,16,0.48) 55%, rgba(5,8,16,0.25) 100%)'
          }}
        />
        <HeroCanvas blueprintMode={blueprintMode} />

        <div className="relative z-10 mx-auto w-[min(1360px,92vw)] grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75 }}
            className="lg:col-span-7 min-w-0"
          >
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-sky-500/10 border border-sky-400/30 font-mono text-[11px] font-semibold tracking-widest text-sky-400 mb-6">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-400 shadow-[0_0_8px_#facc15]" />
              CIDA CS2 · ISO 9001:2015 · SRI LANKA
            </div>

            <h1 className="text-4xl sm:text-5xl xl:text-[3.5rem] font-extrabold leading-[1.06] mb-6">
              <span className="block">ENGINEERING</span>
              <span className="block bg-gradient-to-r from-white via-sky-300 to-sky-500 bg-clip-text text-transparent">
                TOMORROW&apos;S
              </span>
              <span className="block">LANDMARKS.</span>
            </h1>

            <p className="text-slate-300 text-base sm:text-lg max-w-xl mb-8">
              Ekvin Construction unites precision architectural engineering, turnkey mega-projects, and a next-generation heavy machinery fleet available for{' '}
              <strong className="text-white">instant rental or outright purchase</strong>.
            </p>

            <div className="flex flex-wrap gap-3.5">
              <a
                href="#machinery"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-400 text-slate-950 font-bold text-sm hover:-translate-y-0.5 transition shadow-[0_10px_28px_rgba(245,158,11,0.35)]"
              >
                <span>Rent or Buy Machinery</span>
                <ArrowRight className="w-4 h-4" />
              </a>
              <a
                href="#projects"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-gradient-to-r from-blue-600 to-sky-400 text-white font-semibold text-sm hover:-translate-y-0.5 transition shadow-[0_10px_28px_rgba(14,165,233,0.35)]"
              >
                Explore Landmark Projects
              </a>
              <a
                href="#estimator"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-white/5 border border-slate-400/20 text-white font-semibold text-sm hover:border-sky-400 transition backdrop-blur"
              >
                Live Cost Estimator
              </a>
            </div>
          </motion.div>

          {/* Live Telemetry Card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.75, delay: 0.15 }}
            className="bp-card lg:col-span-5 p-6 sm:p-7 rounded-3xl bg-[#090f1d]/80 backdrop-blur-xl border border-sky-400/30 shadow-[0_24px_60px_rgba(0,0,0,0.6)] relative overflow-hidden"
          >
            <div className="absolute top-0 inset-x-0 h-[2px] bg-gradient-to-r from-transparent via-sky-400 to-amber-400" />
            <div className="flex items-center justify-between font-mono text-xs text-sky-400 mb-5">
              <span>EKVIN OPS TELEMETRY</span>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 text-[11px]">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                LIVE MONGODB
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3.5 mb-5">
              {[
                { num: `${Math.max(148, projects.length)}+`, lbl: 'Landmark Projects' },
                { num: `${Math.max(119, machinery.length)}`, lbl: 'Heavy Fleet Units' },
                { num: '99.8%', lbl: 'Zero-Incident Safety' },
                { num: '24/7', lbl: 'Rapid Fleet Support' }
              ].map((s) => (
                <div key={s.lbl} className="p-4 rounded-xl bg-white/[0.04] border border-slate-400/15">
                  <div className="font-display text-2xl sm:text-3xl font-extrabold text-white">{s.num}</div>
                  <div className="text-xs text-slate-400 mt-1">{s.lbl}</div>
                </div>
              ))}
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-slate-400/15 font-mono text-[11px] text-slate-400">
              <span>
                Press <strong className="text-sky-400">[B]</strong> for CAD X-Ray Mode
              </span>
              <span className="text-amber-400">COLOMBO HQ</span>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Marquee Strip */}
      <div className="border-y border-slate-400/15 bg-[#0b1120]/90 py-4 overflow-hidden">
        <div className="flex gap-12 whitespace-nowrap animate-marquee font-display text-sm font-bold tracking-widest text-slate-400 uppercase">
          {[
            'HIGH-RISE COMMERCIAL TOWERS',
            'HEAVY MACHINERY RENTAL & SALES',
            'EXPRESSWAY & CIVIL INFRASTRUCTURE',
            'LUXURY TROPICAL VILLAS',
            'INDUSTRIAL PEB LOGISTICS HUBS',
            'BIM & STRUCTURAL ENGINEERING',
            'HIGH-RISE COMMERCIAL TOWERS',
            'HEAVY MACHINERY RENTAL & SALES',
            'EXPRESSWAY & CIVIL INFRASTRUCTURE',
            'LUXURY TROPICAL VILLAS'
          ].map((item, idx) => (
            <span key={idx} className="inline-flex items-center gap-3">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
              {item}
            </span>
          ))}
        </div>
      </div>

      {/* X-Ray Blueprint vs Reality Slider */}
      <XRaySlider />

      {/* ====================================================================
          SIGNATURE PROJECTS PORTFOLIO (DYNAMIC FROM MONGODB)
          ==================================================================== */}
      <section id="projects" className="py-24">
        <div className="mx-auto w-[min(1360px,92vw)]">
          <div className="flex flex-wrap items-end justify-between gap-6 mb-12">
            <div>
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-sky-500/10 border border-sky-400/30 font-mono text-[11px] font-semibold tracking-widest text-sky-400 mb-4">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                SIGNATURE PORTFOLIO
              </div>
              <h2 className="text-3xl sm:text-5xl font-extrabold">
                Landmarks engineered{' '}
                <span className="bg-gradient-to-r from-white via-sky-300 to-sky-500 bg-clip-text text-transparent">
                  to endure.
                </span>
              </h2>
            </div>

            <div className="flex flex-wrap gap-2">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setProjectFilter(cat)}
                  className={`px-4 py-2 rounded-full text-xs font-semibold transition-all ${
                    projectFilter === cat
                      ? 'bg-gradient-to-r from-blue-600 to-sky-400 text-white shadow-lg'
                      : 'bg-white/5 border border-slate-400/15 text-slate-300 hover:border-sky-400'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
              {[1, 2, 3].map((n) => (
                <div key={n} className="h-96 rounded-2xl bg-slate-900/70 animate-pulse border border-slate-400/10" />
              ))}
            </div>
          ) : (
            <motion.div layout className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
              <AnimatePresence>
                {filteredProjects.map((p) => (
                  <motion.article
                    layout
                    key={p._id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    whileHover={{ y: -6 }}
                    onClick={() => setActiveProject(p)}
                    className="bp-card group cursor-pointer rounded-2xl overflow-hidden bg-[#0b1120] border border-slate-400/15 hover:border-sky-400/70 transition-all shadow-xl"
                  >
                    <div className="relative aspect-[16/11] overflow-hidden">
                      <img
                        src={p.image}
                        alt={p.title}
                        loading="lazy"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#050810] via-transparent to-transparent" />
                      <span className="absolute top-3.5 left-3.5 px-3 py-1 rounded-full bg-[#050810]/80 backdrop-blur border border-sky-400/40 font-mono text-[10px] uppercase text-sky-300">
                        {p.category}
                      </span>
                      <span
                        className={`absolute top-3.5 right-3.5 px-2.5 py-1 rounded-full font-mono text-[10px] font-bold border ${
                          p.status === 'Ongoing'
                            ? 'bg-amber-500/20 border-amber-400/50 text-amber-300'
                            : 'bg-emerald-500/20 border-emerald-400/50 text-emerald-300'
                        }`}
                      >
                        {p.status} · {p.year}
                      </span>
                    </div>
                    <div className="p-5">
                      <div className="font-mono text-[11px] text-sky-400 mb-1">{p.location}</div>
                      <h3 className="text-xl font-bold mb-2 group-hover:text-sky-300 transition">{p.title}</h3>
                      <p className="text-sm text-slate-400 line-clamp-2">{p.summary}</p>
                      <div className="flex justify-between items-center pt-4 mt-4 border-t border-slate-400/15 font-mono text-xs text-slate-400">
                        <span>{p.area}</span>
                        <span className="text-amber-400 font-bold">{p.value}</span>
                      </div>
                    </div>
                  </motion.article>
                ))}
              </AnimatePresence>
            </motion.div>
          )}
        </div>
      </section>

      {/* ====================================================================
          HEAVY MACHINERY HUB — RENT & BUY (DYNAMIC FROM MONGODB)
          ==================================================================== */}
      <section id="machinery" className="py-24 bg-[#0b1120] border-y border-slate-400/15 relative">
        <div className="mx-auto w-[min(1360px,92vw)]">
          <div className="flex flex-wrap items-end justify-between gap-6 mb-10">
            <div>
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-500/10 border border-amber-400/40 font-mono text-[11px] font-semibold tracking-widest text-amber-400 mb-4">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                HEAVY EQUIPMENT DIVISION
              </div>
              <h2 className="text-3xl sm:text-5xl font-extrabold">
                Heavy Machinery{' '}
                <span className="bg-gradient-to-r from-yellow-200 to-amber-500 bg-clip-text text-transparent">
                  Rent &amp; Sales.
                </span>
              </h2>
            </div>
            <p className="text-slate-400 max-w-md">
              Deploy certified excavators, mobile cranes, dozers, loaders, backhoes, and compactors within 24 hours—or purchase showroom-inspected units with warranty.
            </p>
          </div>

          {/* Mode Switcher & Currency */}
          <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-2xl bg-[#050810]/70 border border-slate-400/15 mb-10">
            <div className="inline-flex p-1 rounded-xl bg-white/5 border border-slate-400/15 gap-1">
              {[
                { id: 'all', label: 'All (Rent & Buy)' },
                { id: 'rent', label: 'Rent Fleet' },
                { id: 'buy', label: 'Buy Equipment' }
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setMachineryMode(t.id)}
                  className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${
                    machineryMode === t.id
                      ? t.id === 'buy'
                        ? 'bg-gradient-to-r from-amber-500 to-yellow-400 text-slate-950'
                        : 'bg-gradient-to-r from-blue-600 to-sky-400 text-white'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2 font-mono text-xs text-slate-400">
              <span>PRICING:</span>
              {['LKR', 'USD'].map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setCurrency(c)}
                  className={`px-3 py-1.5 rounded-lg border transition ${
                    currency === c
                      ? 'bg-amber-400/15 border-amber-400 text-amber-300'
                      : 'border-slate-400/20 text-slate-400 hover:text-white'
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {machinery.map((m) => {
              const isCompared = compareIds.includes(m._id);
              const showRent = machineryMode === 'all' || machineryMode === 'rent';
              const showBuy = machineryMode === 'all' || machineryMode === 'buy';

              return (
                <motion.article
                  key={m._id}
                  whileHover={{ y: -6 }}
                  className="bp-card flex flex-col rounded-2xl overflow-hidden bg-[#0d1526]/85 border border-slate-400/15 hover:border-amber-400/55 transition-all shadow-xl"
                >
                  <div className="relative aspect-[16/10] bg-[#02050c] overflow-hidden">
                    <img src={m.image} alt={m.name} loading="lazy" className="w-full h-full object-cover hover:scale-105 transition-transform duration-500" />
                    <div className="absolute top-3 inset-x-3 flex justify-between items-center gap-2">
                      <span className="px-2.5 py-1 rounded-full bg-emerald-500/20 backdrop-blur border border-emerald-400/50 font-mono text-[10px] font-bold text-emerald-300">
                        {m.availability}
                      </span>
                      <button
                        type="button"
                        onClick={() => toggleCompare(m._id)}
                        className={`px-2.5 py-1 rounded-lg font-mono text-[10px] border transition ${
                          isCompared
                            ? 'bg-sky-400 border-sky-400 text-slate-950 font-bold'
                            : 'bg-[#050810]/80 border-slate-400/25 text-slate-300 hover:border-sky-400'
                        }`}
                      >
                        {isCompared ? '✓ Comparing' : '+ Compare'}
                      </button>
                    </div>
                  </div>

                  <div className="p-5 flex flex-col flex-1">
                    <div className="font-mono text-[11px] uppercase tracking-wider text-amber-400 mb-1">
                      {m.brand} · {m.category}
                    </div>
                    <h3 className="text-xl font-bold mb-4">{m.name}</h3>

                    <div className="space-y-2 mb-5">
                      {(m.specs || []).map((s, idx) => (
                        <div key={idx} className="grid grid-cols-[90px_1fr_auto] items-center gap-2 font-mono text-[11px] text-slate-400">
                          <span>{s.label}</span>
                          <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
                            <div
                              className="h-full rounded-full bg-gradient-to-r from-sky-400 to-amber-400"
                              style={{ width: `${s.pct || 75}%` }}
                            />
                          </div>
                          <strong className="text-white">{s.value}</strong>
                        </div>
                      ))}
                    </div>

                    <div
                      className={`grid ${showRent && showBuy ? 'grid-cols-2' : 'grid-cols-1'} gap-3 p-3.5 rounded-xl bg-[#050810]/70 border border-slate-400/15 mt-auto mb-4`}
                    >
                      {showRent && (
                        <div>
                          <div className="font-mono text-[10px] uppercase text-slate-500">Rent / Day</div>
                          <div className="font-display font-extrabold text-base text-white">{formatMoney(m.rentDailyLKR)}</div>
                          <div className="text-[11px] text-slate-500">{formatMoney(m.rentMonthlyLKR, true)} / mo</div>
                        </div>
                      )}
                      {showBuy && (
                        <div>
                          <div className="font-mono text-[10px] uppercase text-slate-500">Outright Sale</div>
                          <div className="font-display font-extrabold text-base text-amber-400">{formatMoney(m.buyPriceLKR, true)}</div>
                          <div className="text-[11px] text-slate-500 truncate">{m.condition}</div>
                        </div>
                      )}
                    </div>

                    <div className={`grid ${showRent && showBuy ? 'grid-cols-2' : 'grid-cols-1'} gap-2.5`}>
                      {showRent && (
                        <button
                          type="button"
                          onClick={() => addToCart(m, 'rent')}
                          className="py-2.5 px-3 rounded-xl bg-gradient-to-r from-blue-600 to-sky-400 text-white font-semibold text-xs hover:brightness-110 transition"
                        >
                          + Rent Unit
                        </button>
                      )}
                      {showBuy && (
                        <button
                          type="button"
                          onClick={() => addToCart(m, 'buy')}
                          className="py-2.5 px-3 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-400 text-slate-950 font-bold text-xs hover:brightness-110 transition"
                        >
                          + Buy Quote
                        </button>
                      )}
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Floating Comparison Dock */}
      <AnimatePresence>
        {compareIds.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 80 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 80 }}
            className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40 px-5 py-3 rounded-2xl bg-[#090f1d]/95 backdrop-blur-xl border border-sky-400 flex flex-wrap items-center gap-3 shadow-2xl"
          >
            <span className="font-mono text-xs text-sky-400">COMPARE ({compareIds.length}/3):</span>
            <button
              type="button"
              onClick={() => setCompareOpen(true)}
              className="px-4 py-1.5 rounded-lg bg-gradient-to-r from-blue-600 to-sky-400 text-white text-xs font-bold"
            >
              Compare Specs
            </button>
            <button
              type="button"
              onClick={() => setCompareIds([])}
              className="px-3 py-1.5 rounded-lg bg-white/5 border border-slate-400/20 text-xs text-slate-300"
            >
              Clear
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Cost Estimator */}
      <CostEstimator
        formatMoney={formatMoney}
        onLockEstimate={(msg) => {
          setContact((c) => ({ ...c, type: 'BOQ & Site Visit', message: msg }));
          document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
          showToast('Estimate locked & loaded into inquiry form!');
        }}
      />

      {/* Sri Lanka Radar Map */}
      <RadarMap />

      {/* ====================================================================
          CONTACT & DIRECT DISPATCH (SAVES TO MONGODB)
          ==================================================================== */}
      <section id="contact" className="py-24">
        <div className="mx-auto w-[min(1360px,92vw)] grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="bp-card lg:col-span-5 p-8 rounded-3xl bg-[#0d1526]/85 border border-slate-400/15 flex flex-col justify-between">
            <div>
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-sky-500/10 border border-sky-400/30 font-mono text-[11px] font-semibold tracking-widest text-sky-400 mb-4">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                DIRECT ENGINEERING DESK
              </div>
              <h2 className="text-3xl sm:text-4xl font-extrabold mb-4">
                Ready to break ground{' '}
                <span className="bg-gradient-to-r from-white via-sky-300 to-sky-500 bg-clip-text text-transparent">
                  with Ekvin?
                </span>
              </h2>
              <p className="text-slate-400 mb-8 text-sm">
                Every inquiry is saved directly to our Engineering Command Database for rapid 2-hour response.
              </p>

              <div className="space-y-4 text-sm">
                <div className="flex gap-3.5 p-4 rounded-xl bg-white/[0.03] border border-slate-400/15">
                  <MapPin className="w-5 h-5 text-sky-400 shrink-0" />
                  <div>
                    <strong className="block text-white">Head Office &amp; Equipment Yard</strong>
                    <span className="text-slate-400">No. 420, Galle Road, Colombo 03, Sri Lanka</span>
                  </div>
                </div>
                <div className="flex gap-3.5 p-4 rounded-xl bg-white/[0.03] border border-slate-400/15">
                  <Phone className="w-5 h-5 text-amber-400 shrink-0" />
                  <div>
                    <strong className="block text-white">24/7 Machinery &amp; Project Hotline</strong>
                    <span className="text-slate-400">+94 11 245 8890 · +94 77 890 4422</span>
                  </div>
                </div>
                <div className="flex gap-3.5 p-4 rounded-xl bg-white/[0.03] border border-slate-400/15">
                  <Mail className="w-5 h-5 text-emerald-400 shrink-0" />
                  <div>
                    <strong className="block text-white">Tenders &amp; Fleet Sales</strong>
                    <span className="text-slate-400">projects@ekvinconstruction.lk</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="bp-card lg:col-span-7 p-8 rounded-3xl bg-[#0d1526]/85 border border-slate-400/15">
            <h3 className="text-2xl font-bold mb-6">Send Project or Machinery Inquiry</h3>
            <form onSubmit={handleContactSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-mono text-[11px] uppercase text-slate-400 mb-1.5">Full Name</label>
                  <input
                    required
                    value={contact.name}
                    onChange={(e) => setContact({ ...contact, name: e.target.value })}
                    placeholder="e.g. Kasun Perera"
                    className="w-full px-4 py-3 rounded-xl bg-[#050810]/80 border border-slate-400/20 text-white text-sm focus:border-sky-400 outline-none"
                  />
                </div>
                <div>
                  <label className="block font-mono text-[11px] uppercase text-slate-400 mb-1.5">Phone / WhatsApp</label>
                  <input
                    required
                    value={contact.phone}
                    onChange={(e) => setContact({ ...contact, phone: e.target.value })}
                    placeholder="+94 77 123 4567"
                    className="w-full px-4 py-3 rounded-xl bg-[#050810]/80 border border-slate-400/20 text-white text-sm focus:border-sky-400 outline-none"
                  />
                </div>
                <div>
                  <label className="block font-mono text-[11px] uppercase text-slate-400 mb-1.5">Email Address</label>
                  <input
                    required
                    type="email"
                    value={contact.email}
                    onChange={(e) => setContact({ ...contact, email: e.target.value })}
                    placeholder="you@company.lk"
                    className="w-full px-4 py-3 rounded-xl bg-[#050810]/80 border border-slate-400/20 text-white text-sm focus:border-sky-400 outline-none"
                  />
                </div>
                <div>
                  <label className="block font-mono text-[11px] uppercase text-slate-400 mb-1.5">Inquiry Category</label>
                  <select
                    value={contact.type}
                    onChange={(e) => setContact({ ...contact, type: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl bg-[#050810]/80 border border-slate-400/20 text-white text-sm focus:border-sky-400 outline-none"
                  >
                    <option value="Construction Project">Turnkey Construction Project</option>
                    <option value="Machinery Rental">Heavy Machinery Rental</option>
                    <option value="Machinery Purchase">Heavy Machinery Purchase</option>
                    <option value="BOQ & Site Visit">BOQ &amp; Site Inspection</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-mono text-[11px] uppercase text-slate-400 mb-1.5">
                  Project Scope or Machinery Requirements
                </label>
                <textarea
                  required
                  rows={4}
                  value={contact.message}
                  onChange={(e) => setContact({ ...contact, message: e.target.value })}
                  placeholder="Tell us about your site location, timeline, or equipment needed..."
                  className="w-full px-4 py-3 rounded-xl bg-[#050810]/80 border border-slate-400/20 text-white text-sm focus:border-sky-400 outline-none"
                />
              </div>

              <div className="flex flex-wrap gap-3 pt-2">
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex-1 py-3.5 px-6 rounded-xl bg-gradient-to-r from-blue-600 to-sky-400 text-white font-semibold text-sm hover:brightness-110 transition disabled:opacity-60"
                >
                  {submitting ? 'Saving Inquiry...' : 'Submit Engineering Inquiry'}
                </button>
                <button
                  type="button"
                  onClick={openWhatsApp}
                  className="py-3.5 px-6 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-400 text-slate-950 font-bold text-sm hover:brightness-110 transition"
                >
                  Send via WhatsApp
                </button>
              </div>
            </form>
          </div>
        </div>
      </section>

      {/* ====================================================================
          EXECUTIVE 5-COLUMN FOOTER (MATCHING REFERENCE ARCHITECTURE)
          ==================================================================== */}
      <footer className="relative border-t border-slate-400/15 bg-[#04070e] pt-16 pb-10 overflow-hidden">
        {/* Subtle Ambient Glow */}
        <div className="pointer-events-none absolute -top-24 left-1/4 w-96 h-96 rounded-full bg-amber-500/[0.06] blur-3xl" />
        <div className="pointer-events-none absolute bottom-0 right-1/4 w-96 h-96 rounded-full bg-sky-500/[0.06] blur-3xl" />

        <div className="relative mx-auto w-[min(1360px,92vw)]">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 pb-14">
            {/* Column 1: Brand & Credentials */}
            <div className="lg:col-span-3 space-y-4">
              <motion.a
                href="#top"
                onClick={() => setActiveSection('top')}
                whileHover={{ scale: 1.05 }}
                className="inline-block"
              >
                <img
                  src="/assets/logo/ekvin-logo-light.png"
                  alt="Ekvin Construction"
                  className="no-blueprint ekvin-logo-animated h-20 sm:h-24 w-auto object-contain"
                />
              </motion.a>

              <div className="flex items-center gap-2 font-mono text-[11px] font-semibold tracking-widest text-amber-400 uppercase">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                CIVIL INFRASTRUCTURE &amp; FLEET
              </div>

              <p className="text-sm text-slate-400 leading-relaxed">
                Premier civil engineering, landmark commercial architecture, and heavy machinery rental &amp; sales contractor across Sri Lanka.
              </p>

              <div className="inline-flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl bg-amber-500/[0.06] border border-amber-400/35 text-amber-300">
                <ShieldCheck className="w-5 h-5 shrink-0 text-amber-400" />
                <div className="font-mono text-[10px] leading-tight font-bold tracking-wider uppercase">
                  CIDA REGISTERED<br />CONTRACTOR (GRADE CS2)
                </div>
              </div>

              <div className="font-mono text-[11px] text-slate-500 leading-relaxed">
                CIDA Reg No: CS2-8840 · ISO 9001:2015<br />
                Colombo, Sri Lanka · Est. 2015
              </div>
            </div>

            {/* Column 2: Landmark Projects (Dynamic from MongoDB) */}
            <div className="lg:col-span-2">
              <h4 className="font-mono text-xs font-bold tracking-widest text-amber-400 uppercase mb-5">
                LANDMARK PROJECTS
              </h4>
              <ul className="space-y-3 text-sm text-slate-400">
                {projects.slice(0, 6).map((p) => (
                  <li key={p._id}>
                    <button
                      type="button"
                      onClick={() => setActiveProject(p)}
                      className="text-left hover:text-white transition-colors"
                    >
                      {p.title}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            {/* Column 3: Quick Navigation */}
            <div className="lg:col-span-2">
              <h4 className="font-mono text-xs font-bold tracking-widest text-amber-400 uppercase mb-5">
                QUICK NAVIGATION
              </h4>
              <ul className="space-y-3 text-sm text-slate-400">
                <li><a href="#top" onClick={() => setActiveSection('top')} className="hover:text-white transition">Home Overview</a></li>
                <li><a href="#engineering" onClick={() => setActiveSection('engineering')} className="hover:text-white transition">X-Ray BIM Engineering</a></li>
                <li><a href="#machinery" onClick={() => setActiveSection('machinery')} className="hover:text-white transition">Machinery Fleet (Rent &amp; Sale)</a></li>
                <li><a href="#projects" onClick={() => setActiveSection('projects')} className="hover:text-white transition">Landmark Projects</a></li>
                <li><a href="#estimator" onClick={() => setActiveSection('estimator')} className="hover:text-white transition">Smart Cost Estimator</a></li>
                <li><a href="#contact" onClick={() => setActiveSection('contact')} className="hover:text-white transition">Contact &amp; Tender Desk</a></li>
              </ul>
            </div>

            {/* Column 4: Connect With Us */}
            <div className="lg:col-span-2">
              <h4 className="font-mono text-xs font-bold tracking-widest text-amber-400 uppercase mb-5">
                CONNECT WITH US
              </h4>
              <p className="text-sm text-slate-400 leading-relaxed mb-5">
                Follow Ekvin Construction on official networks for live site telemetry, machinery fleet additions &amp; tender notices.
              </p>
              <div className="flex items-center gap-2.5">
                <a
                  href="#contact"
                  aria-label="Facebook"
                  className="w-10 h-10 rounded-xl bg-white/[0.04] border border-slate-400/20 flex items-center justify-center text-slate-300 hover:border-sky-400 hover:text-sky-400 transition"
                >
                  <Facebook className="w-4 h-4" />
                </a>
                <button
                  type="button"
                  onClick={openWhatsApp}
                  aria-label="WhatsApp"
                  className="w-10 h-10 rounded-xl bg-white/[0.04] border border-slate-400/20 flex items-center justify-center text-slate-300 hover:border-emerald-400 hover:text-emerald-400 transition"
                >
                  <MessageCircle className="w-4 h-4" />
                </button>
                <a
                  href="#contact"
                  aria-label="LinkedIn"
                  className="w-10 h-10 rounded-xl bg-white/[0.04] border border-slate-400/20 flex items-center justify-center text-slate-300 hover:border-sky-400 hover:text-sky-400 transition"
                >
                  <Linkedin className="w-4 h-4" />
                </a>
                <a
                  href="#contact"
                  aria-label="Instagram"
                  className="w-10 h-10 rounded-xl bg-white/[0.04] border border-slate-400/20 flex items-center justify-center text-slate-300 hover:border-amber-400 hover:text-amber-400 transition"
                >
                  <Instagram className="w-4 h-4" />
                </a>
              </div>
            </div>

            {/* Column 5: 24/7 Operations Desk Cards */}
            <div className="lg:col-span-3">
              <h4 className="font-mono text-xs font-bold tracking-widest text-amber-400 uppercase mb-4">
                24/7 OPERATIONS DESK
              </h4>
              <p className="text-xs text-slate-400 leading-relaxed mb-4">
                Assisting commercial tenders, civil site consultants &amp; heavy plant dispatch islandwide.
              </p>

              <div className="space-y-2.5">
                <a
                  href="tel:+94112458890"
                  className="flex items-center gap-3 p-3 rounded-xl bg-white/[0.03] border border-slate-400/15 hover:border-amber-400/50 transition"
                >
                  <div className="w-9 h-9 rounded-full bg-white/5 border border-slate-400/20 flex items-center justify-center shrink-0 text-slate-200">
                    <Phone className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="font-mono text-[9px] uppercase tracking-wider text-slate-500">GENERAL HOTLINE</div>
                    <div className="font-mono text-xs font-bold text-amber-400">+94 11 245 8890</div>
                  </div>
                </a>

                <button
                  type="button"
                  onClick={openWhatsApp}
                  className="w-full text-left flex items-center gap-3 p-3 rounded-xl bg-white/[0.03] border border-slate-400/15 hover:border-emerald-400/50 transition"
                >
                  <div className="w-9 h-9 rounded-full bg-emerald-500/20 border border-emerald-400/40 flex items-center justify-center shrink-0 text-emerald-400">
                    <MessageCircle className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="font-mono text-[9px] uppercase tracking-wider text-slate-500">WHATSAPP DISPATCH DESK</div>
                    <div className="font-mono text-xs font-bold text-emerald-400">+94 77 890 4422</div>
                  </div>
                </button>

                <a
                  href="mailto:projects@ekvinconstruction.lk"
                  className="flex items-center gap-3 p-3 rounded-xl bg-white/[0.03] border border-slate-400/15 hover:border-sky-400/50 transition"
                >
                  <div className="w-9 h-9 rounded-full bg-white/5 border border-slate-400/20 flex items-center justify-center shrink-0 text-slate-200">
                    <Mail className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="font-mono text-[9px] uppercase tracking-wider text-slate-500">TENDER &amp; CORPORATE EMAIL</div>
                    <div className="font-mono text-xs text-slate-200 truncate">projects@ekvinconstruction.lk</div>
                  </div>
                </a>

                <div className="flex items-center gap-3 p-3 rounded-xl bg-white/[0.03] border border-slate-400/15">
                  <div className="w-9 h-9 rounded-full bg-white/5 border border-slate-400/20 flex items-center justify-center shrink-0 text-slate-200">
                    <MapPin className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="font-mono text-[9px] uppercase tracking-wider text-slate-500">HEAD OFFICE &amp; PLANT YARD</div>
                    <div className="text-xs text-slate-300 leading-snug">No. 420, Galle Road, Colombo 03, Sri Lanka</div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Policy Strip */}
          <div className="py-5 border-t border-slate-400/15 flex flex-wrap items-center gap-x-7 gap-y-2 text-xs font-medium text-slate-300">
            <a href="#contact" className="hover:text-amber-400 transition">Terms of Contracting</a>
            <a href="#machinery" className="hover:text-amber-400 transition">Machinery Hire Policy</a>
            <a href="#engineering" className="hover:text-amber-400 transition">Quality &amp; Safety (HSE) Policy</a>
            <a href="#contact" className="hover:text-amber-400 transition">Privacy Policy</a>
            <a href="#contact" className="hover:text-amber-400 transition">Tender Guidelines</a>
          </div>

          {/* Bottom Copyright */}
          <div className="pt-5 border-t border-slate-400/10 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-500">
            <span>© 2026 Ekvin Construction (Pvt) Ltd. All Rights Reserved.</span>
            <span className="font-mono text-[11px] text-slate-400">
              Engineered for <span className="text-sky-400 font-semibold">Ekvin Construction</span> · Sri Lanka
            </span>
          </div>
        </div>
      </footer>

      {/* ====================================================================
          MODALS & DRAWERS
          ==================================================================== */}
      {/* 1. Project BIM Case Study Drawer */}
      <AnimatePresence>
        {activeProject && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setActiveProject(null)}
              className="fixed inset-0 z-[70] bg-black/75 backdrop-blur-sm"
            />
            <motion.aside
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 260 }}
              className="fixed top-0 right-0 bottom-0 z-[80] w-[min(560px,96vw)] bg-[#080e1c] border-l border-sky-400/40 flex flex-col"
            >
              <div className="p-5 border-b border-slate-400/15 flex items-center justify-between">
                <div>
                  <div className="font-mono text-[11px] text-sky-400 uppercase">
                    {activeProject.category} · {activeProject.status} ({activeProject.year})
                  </div>
                  <h3 className="text-xl font-bold">{activeProject.title}</h3>
                </div>
                <button onClick={() => setActiveProject(null)} className="p-2 rounded-lg bg-white/5 hover:bg-rose-500/20">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="p-6 overflow-y-auto flex-1 space-y-5">
                <img src={activeProject.image} alt={activeProject.title} className="w-full aspect-[16/10] object-cover rounded-2xl border border-slate-400/15" />
                <p className="text-sm text-slate-300">{activeProject.summary}</p>
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div className="p-3.5 rounded-xl bg-white/[0.04] border border-slate-400/15">
                    <span className="text-xs text-slate-400 block">Location</span>
                    <strong>{activeProject.location}</strong>
                  </div>
                  <div className="p-3.5 rounded-xl bg-white/[0.04] border border-slate-400/15">
                    <span className="text-xs text-slate-400 block">Scale</span>
                    <strong>{activeProject.area}</strong>
                  </div>
                  <div className="p-3.5 rounded-xl bg-white/[0.04] border border-slate-400/15">
                    <span className="text-xs text-slate-400 block">Value</span>
                    <strong className="text-amber-400">{activeProject.value}</strong>
                  </div>
                  <div className="p-3.5 rounded-xl bg-white/[0.04] border border-slate-400/15">
                    <span className="text-xs text-slate-400 block">Duration</span>
                    <strong className="text-sky-400">{activeProject.duration}</strong>
                  </div>
                </div>
                {activeProject.structuralSystem && (
                  <div className="p-4 rounded-xl bg-sky-500/10 border border-sky-400/30">
                    <div className="font-mono text-[10px] text-sky-400 mb-1">STRUCTURAL SYSTEM</div>
                    <div className="font-semibold text-sm">{activeProject.structuralSystem}</div>
                  </div>
                )}
                <div className="space-y-3">
                  <h4 className="font-bold text-sm">BIM Execution Milestones</h4>
                  {(activeProject.timeline || []).map((t, i) => (
                    <div key={i}>
                      <div className="flex justify-between text-xs text-slate-300 mb-1">
                        <span>{t.phase}</span>
                        <strong className="font-mono text-sky-400">{t.pct}%</strong>
                      </div>
                      <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
                        <div className="h-full bg-gradient-to-r from-blue-600 to-sky-400" style={{ width: `${t.pct}%` }} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              <div className="p-5 border-t border-slate-400/15">
                <button
                  onClick={() => {
                    setContact((c) => ({
                      ...c,
                      type: 'Construction Project',
                      message: `Hi Ekvin team, I'm interested in a project similar to "${activeProject.title}" (${activeProject.category}).`
                    }));
                    setActiveProject(null);
                    document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="w-full py-3 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-400 text-slate-950 font-bold text-sm"
                >
                  Request Similar Build &amp; BOQ
                </button>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* 2. Fleet Quote Cart Drawer */}
      <AnimatePresence>
        {cartOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setCartOpen(false)}
              className="fixed inset-0 z-[70] bg-black/75 backdrop-blur-sm"
            />
            <motion.aside
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 260 }}
              className="fixed top-0 right-0 bottom-0 z-[80] w-[min(520px,96vw)] bg-[#080e1c] border-l border-amber-400/40 flex flex-col"
            >
              <div className="p-5 border-b border-slate-400/15 flex items-center justify-between">
                <div>
                  <div className="font-mono text-[11px] text-amber-400">FLEET DISPATCH &amp; SALES</div>
                  <h3 className="text-xl font-bold">Your Machinery Quote List</h3>
                </div>
                <button onClick={() => setCartOpen(false)} className="p-2 rounded-lg bg-white/5 hover:bg-rose-500/20">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="p-5 overflow-y-auto flex-1 space-y-4">
                {cart.length === 0 ? (
                  <div className="text-center py-16 text-slate-400 text-sm">
                    No machinery selected yet. Add units for Rent or Purchase from the Fleet section.
                  </div>
                ) : (
                  cart.map((item, idx) => {
                    const sub =
                      item.mode === 'buy'
                        ? item.machine.buyPriceLKR
                        : item.machine.rentDailyLKR * item.days + (item.withOperator ? 8500 * item.days : 0);
                    return (
                      <div key={`${item.id}-${item.mode}`} className="p-4 rounded-2xl bg-white/[0.03] border border-slate-400/15">
                        <div className="flex justify-between items-start gap-2 mb-3">
                          <div>
                            <span
                              className={`font-mono text-[10px] px-2 py-0.5 rounded-full ${
                                item.mode === 'rent' ? 'bg-sky-500/20 text-sky-300' : 'bg-amber-500/20 text-amber-300'
                              }`}
                            >
                              {item.mode.toUpperCase()}
                            </span>
                            <h4 className="font-bold text-sm mt-1">{item.machine.name}</h4>
                          </div>
                          <button
                            onClick={() => setCart((c) => c.filter((_, i) => i !== idx))}
                            className="text-rose-400 hover:text-rose-300"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                        {item.mode === 'rent' && (
                          <div className="flex items-center justify-between text-xs text-slate-300 mb-3">
                            <label className="flex items-center gap-2">
                              Days:
                              <input
                                type="number"
                                min={1}
                                max={365}
                                value={item.days}
                                onChange={(e) => {
                                  const d = Math.max(1, Number(e.target.value) || 1);
                                  setCart((c) => c.map((x, i) => (i === idx ? { ...x, days: d } : x)));
                                }}
                                className="w-16 px-2 py-1 rounded bg-[#050810] border border-slate-400/20 text-white"
                              />
                            </label>
                            <label className="flex items-center gap-1.5 cursor-pointer">
                              <input
                                type="checkbox"
                                checked={item.withOperator}
                                onChange={(e) =>
                                  setCart((c) => c.map((x, i) => (i === idx ? { ...x, withOperator: e.target.checked } : x)))
                                }
                              />
                              + Operator
                            </label>
                          </div>
                        )}
                        <div className="flex justify-between pt-2.5 border-t border-slate-400/15 font-mono text-xs">
                          <span className="text-slate-500">Subtotal</span>
                          <strong className="text-white">{formatMoney(sub)}</strong>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
              {cart.length > 0 && (
                <div className="p-5 border-t border-slate-400/15 bg-[#050810]/80">
                  <div className="flex justify-between items-center mb-3">
                    <span className="font-mono text-xs text-slate-400">ESTIMATED TOTAL</span>
                    <strong className="font-display text-2xl text-amber-400">{formatMoney(cartTotalLKR)}</strong>
                  </div>
                  <button
                    onClick={() => {
                      const summary = cart
                        .map((i) =>
                          i.mode === 'rent'
                            ? `• RENT: ${i.machine.name} (${i.days} days, ${i.withOperator ? 'with operator' : 'dry lease'})`
                            : `• BUY: ${i.machine.name}`
                        )
                        .join('\n');
                      setContact((c) => ({
                        ...c,
                        type: cart.some((x) => x.mode === 'buy') ? 'Machinery Purchase' : 'Machinery Rental',
                        message: `Fleet Quote Request (${formatMoney(cartTotalLKR)}):\n${summary}`
                      }));
                      setCartOpen(false);
                      document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
                      showToast('Fleet quote loaded into inquiry form!');
                    }}
                    className="w-full py-3 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-400 text-slate-950 font-bold text-sm"
                  >
                    Dispatch Quote Request
                  </button>
                </div>
              )}
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* 3. Side-by-Side Comparison Modal */}
      <AnimatePresence>
        {compareOpen && (
          <div className="fixed inset-0 z-[80] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-4xl max-h-[88vh] bg-[#080e1c] border border-sky-400/40 rounded-3xl flex flex-col overflow-hidden"
            >
              <div className="p-5 border-b border-slate-400/15 flex justify-between items-center">
                <div>
                  <div className="font-mono text-[11px] text-sky-400">SPECIFICATION MATRIX</div>
                  <h3 className="text-xl font-bold">Side-by-Side Machinery Comparison</h3>
                </div>
                <button onClick={() => setCompareOpen(false)} className="p-2 rounded-lg bg-white/5">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="p-6 overflow-y-auto grid grid-cols-1 md:grid-cols-3 gap-4">
                {compareIds
                  .map((id) => machinery.find((m) => m._id === id))
                  .filter(Boolean)
                  .map((m) => (
                    <div key={m._id} className="p-4 rounded-2xl bg-white/[0.03] border border-slate-400/15">
                      <img src={m.image} alt={m.name} className="w-full aspect-[16/10] object-cover rounded-xl mb-3" />
                      <div className="font-mono text-[10px] text-amber-400">{m.brand}</div>
                      <h4 className="font-bold text-base mb-3">{m.name}</h4>
                      <div className="space-y-1.5 text-xs text-slate-300">
                        <div><strong>Weight:</strong> {m.details?.weight}</div>
                        <div><strong>Power:</strong> {m.details?.power}</div>
                        <div><strong>Capacity:</strong> {m.details?.capacity}</div>
                        <div className="pt-2 border-t border-slate-400/15">
                          <div className="text-sky-400 font-bold">Rent: {formatMoney(m.rentDailyLKR)} / day</div>
                          <div className="text-amber-400 font-bold">Buy: {formatMoney(m.buyPriceLKR, true)}</div>
                        </div>
                      </div>
                    </div>
                  ))}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* 4. Command Palette */}
      <AnimatePresence>
        {cmdOpen && (
          <div
            onClick={() => setCmdOpen(false)}
            className="fixed inset-0 z-[80] flex items-start justify-center pt-24 p-4 bg-black/75 backdrop-blur-sm"
          >
            <motion.div
              initial={{ opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-xl bg-[#080e1c] border border-sky-400/40 rounded-2xl overflow-hidden shadow-2xl"
            >
              <div className="flex items-center gap-3 px-4 py-3.5 border-b border-slate-400/15">
                <Search className="w-4 h-4 text-sky-400" />
                <input
                  autoFocus
                  value={cmdQuery}
                  onChange={(e) => setCmdQuery(e.target.value)}
                  placeholder="Search projects, excavators, cranes, admin..."
                  className="flex-1 bg-transparent text-white text-sm outline-none"
                />
                <span className="font-mono text-[10px] px-2 py-0.5 rounded bg-white/10">ESC</span>
              </div>
              <div className="max-h-80 overflow-y-auto p-2">
                {cmdItems.map((item, i) => (
                  <button
                    key={i}
                    onClick={item.run}
                    className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-left text-sm hover:bg-sky-500/15 transition"
                  >
                    <span>{item.label}</span>
                    <span className="font-mono text-[10px] px-2 py-0.5 rounded bg-white/10 text-sky-300">{item.tag}</span>
                  </button>
                ))}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
