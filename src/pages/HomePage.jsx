import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Menu,
  X,
  ArrowRight,
  ArrowUp,
  MapPin,
  Phone,
  Mail,
  ShieldCheck,
  Facebook,
  ChevronLeft,
  ChevronRight,
  ArrowUpRight,
  Fuel,
  Clock,
  CheckCircle2,
  Gauge,
  FileDown
} from 'lucide-react';
import { api } from '../api';
import { formatSLPhone, isValidSLPhone } from '../utils/slPhone';
import HeroCanvas from '../components/HeroCanvas';
import XRaySlider from '../components/XRaySlider';
import RadarMap from '../components/RadarMap';

const DEFAULT_SITE = {
  whatsappNumber: '94778904422',
  whatsappDisplay: '+94 77 890 4422',
  hotline: '+94 11 245 8890',
  email: 'ekvinconstruction@gmail.com',
  address: 'No. 280, Monaragala Road, Badalkumbura',
  hqShort: 'Badalkumbura, Sri Lanka · Est. 2015',
  cidaBadge: 'CIDA CS2 · ISO 9001:2015 · SRI LANKA',
  cidaReg: 'CIDA Reg No: CS2-8840 · ISO 9001:2015',
  transportNote: 'Low-Bed Transport Arranged from Badalkumbura',
  companyProfileUrl: '',
  companyProfileName: 'Ekvin-Construction-Company-Profile.pdf',
  facebookUrl: '',
  tiktokUrl: ''
};
const CATEGORIES = ['All', 'Commercial', 'Residential', 'Infrastructure', 'Industrial', 'Hospitality'];

function WhatsAppIcon({ className = 'w-4 h-4' }) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M16.004 2.667C8.64 2.667 2.667 8.64 2.667 16.004c0 2.352.616 4.648 1.787 6.672L2.56 29.44l6.944-1.821a13.28 13.28 0 0 0 6.5 1.693h.005c7.363 0 13.337-5.974 13.337-13.337 0-3.563-1.387-6.912-3.907-9.432a13.248 13.248 0 0 0-9.435-3.876zm0 24.4h-.004a11.04 11.04 0 0 1-5.635-1.544l-.404-.24-4.12 1.08 1.1-4.017-.263-.419a11.035 11.035 0 0 1-1.695-5.923c0-6.103 4.965-11.068 11.072-11.068 2.956 0 5.735 1.152 7.824 3.244a10.996 10.996 0 0 1 3.243 7.828c-.003 6.103-4.968 11.06-11.122 11.06zm6.068-8.288c-.332-.167-1.968-.971-2.273-1.082-.305-.111-.527-.167-.748.167-.222.333-.859 1.082-1.053 1.304-.194.222-.388.25-.72.083-.333-.167-1.404-.517-2.675-1.651-.989-.882-1.657-1.971-1.851-2.304-.194-.333-.02-.513.146-.678.15-.149.333-.388.499-.582.167-.194.222-.333.333-.555.111-.222.055-.416-.028-.582-.083-.167-.748-1.803-1.025-2.469-.27-.649-.544-.561-.748-.571-.194-.01-.416-.012-.638-.012s-.582.083-.887.416c-.305.333-1.164 1.138-1.164 2.774s1.192 3.218 1.358 3.44c.167.222 2.345 3.581 5.682 5.022.794.343 1.413.547 1.896.701.797.253 1.522.218 2.095.132.639-.095 1.968-.805 2.245-1.582.277-.777.277-1.442.194-1.582-.083-.139-.305-.222-.637-.388z" />
    </svg>
  );
}

function TikTokIcon({ className = 'w-4 h-4' }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z" />
    </svg>
  );
}
const NAV_ITEMS = [
  { id: 'top', label: 'Home' },
  { id: 'engineering', label: 'Engineering' },
  { id: 'projects', label: 'Projects' },
  { id: 'machinery', label: 'Rent & Buy Fleet' },
  { id: 'footprint', label: 'Footprint' },
  { id: 'contact', label: 'Contact' }
];

export default function HomePage() {
  const [projects, setProjects] = useState([]);
  const [machinery, setMachinery] = useState([]);
  const [site, setSite] = useState(DEFAULT_SITE);
  const [loading, setLoading] = useState(true);

  const waNumber = String(site.whatsappNumber || DEFAULT_SITE.whatsappNumber).replace(/[^\d]/g, '') || '94778904422';
  const hotlineHref = `tel:${String(site.hotline || DEFAULT_SITE.hotline).replace(/[^\d+]/g, '')}`;
  const whatsappCallHref = `tel:+${waNumber}`;
  const emailHref = `mailto:${site.email || DEFAULT_SITE.email}?subject=${encodeURIComponent(
    'Project / Machinery Inquiry — Ekvin Construction'
  )}`;

  const [elevation, setElevation] = useState(0);
  const [scrolled, setScrolled] = useState(false);
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [activeSection, setActiveSection] = useState('top');
  const [mobileMenu, setMobileMenu] = useState(false);
  const navLockUntilRef = useRef(0);

  const isLight = true;

  function selectNavSection(id) {
    navLockUntilRef.current = Date.now() + 750;
    setActiveSection(id);
  }

  // Filters & Modes
  const [projectFilter, setProjectFilter] = useState('All');
  const [projectYear, setProjectYear] = useState('All');
  const [projectStatus, setProjectStatus] = useState('All'); // 'All' | 'Ongoing' | 'Completed'
  const [projectPage, setProjectPage] = useState(0);
  const [machineryMode, setMachineryMode] = useState('all'); // 'all' | 'rent' | 'buy'
  const [machineryPage, setMachineryPage] = useState(0);

  // Interactive Drawers / Modals
  const [activeProject, setActiveProject] = useState(null);
  const [drawerImgIdx, setDrawerImgIdx] = useState(0);
  const [activeMachine, setActiveMachine] = useState(null);
  const [quoteMode, setQuoteMode] = useState('rent'); // 'rent' | 'buy'
  const [fuelPref, setFuelPref] = useState('Wet Rate (With Diesel)');
  const [hireBasis, setHireBasis] = useState('Monthly');
  const [buyPref, setBuyPref] = useState('Outright Purchase');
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

  // Reset gallery index whenever a different project is opened
  useEffect(() => {
    setDrawerImgIdx(0);
  }, [activeProject?._id]);

  // Live data loader from MongoDB
  const fetchLiveData = useCallback(async (silent = false) => {
    try {
      const [projData, machData, settingsData] = await Promise.all([
        api.getProjects(),
        api.getMachinery(),
        api.getSettings().catch(() => null)
      ]);
      setProjects(projData);
      setMachinery(machData);
      if (settingsData) setSite((prev) => ({ ...prev, ...settingsData }));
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
          if (msg.type === 'projects' || msg.type === 'machinery' || msg.type === 'settings') {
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

  // Ensure Light mode class is active on body
  useEffect(() => {
    document.body.classList.add('light-mode');
    return () => document.body.classList.remove('light-mode');
  }, []);

  // Scroll & Escape Key
  useEffect(() => {
    const onScroll = () => {
      const sy = window.scrollY;
      setScrolled(sy > 35);
      setShowScrollTop(sy > 360);
      const maxS = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      setElevation(Math.round(Math.min(1, Math.max(0, sy / maxS)) * 142));

      // Scroll-spy for active navbar section (paused briefly right after manual click)
      if (Date.now() < navLockUntilRef.current) return;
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
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setActiveProject(null);
        setActiveMachine(null);
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('keydown', onKey);
    };
  }, []);

  const PROJECTS_PER_PAGE = 6;

  // Dynamic available years from MongoDB projects (newest first)
  const availableYears = useMemo(() => {
    const yrs = Array.from(new Set(projects.map((p) => String(p.year || '').trim()).filter(Boolean)));
    return yrs.sort((a, b) => Number(b) - Number(a));
  }, [projects]);

  // Projects matching Category + Year (used for live Total / Ongoing / Completed KPI counts)
  const scopedProjects = useMemo(() => {
    return projects.filter((p) => {
      const matchCat = projectFilter === 'All' || p.category === projectFilter;
      const matchYear = projectYear === 'All' || String(p.year) === projectYear;
      return matchCat && matchYear;
    });
  }, [projects, projectFilter, projectYear]);

  const projectStats = useMemo(() => {
    const ongoing = scopedProjects.filter((p) => p.status === 'Ongoing').length;
    const completed = scopedProjects.filter((p) => p.status === 'Completed').length;
    return { total: scopedProjects.length, ongoing, completed };
  }, [scopedProjects]);

  // Filter + Sort: Ongoing FIRST, then Upcoming, then Completed (newest year first)
  const filteredProjects = useMemo(() => {
    const base =
      projectStatus === 'All'
        ? [...scopedProjects]
        : scopedProjects.filter((p) => p.status === projectStatus);
    const rank = { Ongoing: 0, Upcoming: 1, Completed: 2 };
    return base.sort((a, b) => {
      const ra = rank[a.status] ?? 3;
      const rb = rank[b.status] ?? 3;
      if (ra !== rb) return ra - rb;
      return Number(b.year || 0) - Number(a.year || 0);
    });
  }, [scopedProjects, projectStatus]);

  const totalProjectPages = Math.max(1, Math.ceil(filteredProjects.length / PROJECTS_PER_PAGE));
  const safeProjectPage = Math.min(projectPage, totalProjectPages - 1);
  const paginatedProjects = useMemo(() => {
    const start = safeProjectPage * PROJECTS_PER_PAGE;
    return filteredProjects.slice(start, start + PROJECTS_PER_PAGE);
  }, [filteredProjects, safeProjectPage]);

  const MACHINERY_PER_PAGE = 6;
  const filteredMachinery = useMemo(() => {
    return machinery.filter((m) => {
      const modes = Array.isArray(m.modes) && m.modes.length > 0 ? m.modes : ['rent', 'buy'];
      if (machineryMode === 'rent') return modes.includes('rent');
      if (machineryMode === 'buy') return modes.includes('buy');
      return true;
    });
  }, [machinery, machineryMode]);

  const totalMachineryPages = Math.max(1, Math.ceil(filteredMachinery.length / MACHINERY_PER_PAGE));
  const safeMachineryPage = Math.min(machineryPage, totalMachineryPages - 1);
  const paginatedMachinery = useMemo(() => {
    const start = safeMachineryPage * MACHINERY_PER_PAGE;
    return filteredMachinery.slice(start, start + MACHINERY_PER_PAGE);
  }, [filteredMachinery, safeMachineryPage]);

  function getOperatorLabel(machine) {
    const raw = String(machine?.details?.operatorIncluded || '').toLowerCase();
    if (raw.includes('not')) return 'Operator Not Included';
    if (raw.includes('included')) return 'Operator Included';
    return 'Operator Optional';
  }

  function openMachineModal(machine, mode = 'rent') {
    setActiveMachine(machine);
    setQuoteMode(mode === 'buy' ? 'buy' : 'rent');
    setFuelPref('Wet Rate (With Diesel)');
    setHireBasis('Monthly');
    setBuyPref('Outright Purchase');
  }

  function openMachineWhatsApp(machine, mode, opts = {}) {
    const message =
      mode === 'buy'
        ? `Hello Ekvin Construction!\nI would like a PURCHASE quote:\n• Machine: ${machine.name}\n• Category: ${machine.category}\n• Preference: ${opts.buyPref || 'Outright Purchase'}\n• Condition: ${machine.condition || 'Fleet Ready'}\n\nPlease share the current price and yard inspection details.`
        : `Hello Ekvin Construction!\nI would like a RENTAL dispatch / quote:\n• Machine: ${machine.name}\n• Category: ${machine.category}\n• Fuel & Rate: ${opts.fuelPref || 'Wet Rate (With Diesel)'}\n• Hire Basis: ${opts.hireBasis || 'Monthly'}\n• Operator: ${getOperatorLabel(machine)}\n\nPlease share your current pricing and availability.`;
    window.open(`https://wa.me/${waNumber}?text=${encodeURIComponent(message)}`, '_blank', 'noopener');
  }

  function openFleetWhatsApp() {
    const text = encodeURIComponent(
      'Hello Ekvin Construction!\nI would like to inquire about your Rent & Buy heavy machinery fleet prices and availability.'
    );
    window.open(`https://wa.me/${waNumber}?text=${text}`, '_blank', 'noopener');
  }

  const isContactPhoneValid = isValidSLPhone(contact.phone);

  async function handleContactSubmit(e) {
    e.preventDefault();
    const cleanName = contact.name.trim();
    const cleanPhone = contact.phone.trim();
    const cleanEmail = contact.email.trim();
    const cleanType = contact.type.trim();
    const cleanMessage = contact.message.trim();

    if (!cleanName || !cleanPhone || !cleanEmail || !cleanType || !cleanMessage) {
      showToast('Please fill in all required fields before sending via WhatsApp.');
      return;
    }

    if (!isValidSLPhone(cleanPhone)) {
      showToast('Please enter a valid Sri Lankan phone number (e.g. 077 123 4567 or +94 77 123 4567).');
      return;
    }

    setSubmitting(true);
    const text = encodeURIComponent(
      `Hello Ekvin Construction!\n\n*New Project / Machinery Inquiry*\nName: ${cleanName}\nPhone: ${cleanPhone}\nEmail: ${cleanEmail}\nCategory: ${cleanType}\n\nDetails:\n${cleanMessage}`
    );
    window.open(`https://wa.me/${waNumber}?text=${text}`, '_blank', 'noopener');

    try {
      await api.createInquiry({
        name: cleanName,
        phone: cleanPhone,
        email: cleanEmail,
        type: cleanType,
        message: cleanMessage
      });
    } catch {
      // Non-blocking: WhatsApp dispatch already opened
    } finally {
      showToast(`Thank you ${cleanName}! Opening WhatsApp with your inquiry.`);
      setContact({ name: '', phone: '', email: '', type: 'Construction Project', message: '' });
      setSubmitting(false);
    }
  }

  function openWhatsApp() {
    const text = encodeURIComponent(
      'Hello Ekvin Construction! I would like to discuss a construction project or heavy machinery rental/purchase.'
    );
    window.open(`https://wa.me/${waNumber}?text=${text}`, '_blank', 'noopener');
  }

  return (
    <div className={`min-h-screen relative overflow-x-clip transition-colors duration-300 ${isLight ? 'bg-[#f8fafc] text-slate-900' : 'bg-[#050810] text-slate-50'}`}>
      {/* Live Elevation Gauge */}
      <aside className="hidden lg:flex fixed right-4 top-1/2 -translate-y-1/2 z-40 flex-col items-center gap-2 pointer-events-none">
        <span className="font-mono text-[10px] text-sky-500 tracking-widest [writing-mode:vertical-rl]">
          +{String(elevation).padStart(3, '0')}m
        </span>
        <div className="w-[3px] h-40 rounded-full bg-slate-400/25 relative overflow-hidden">
          <div
            className="absolute bottom-0 left-0 w-full rounded-full bg-gradient-to-t from-blue-600 via-sky-400 to-amber-400 transition-all duration-150"
            style={{ height: `${(elevation / 142) * 100}%` }}
          />
        </div>
        <span className="font-mono text-[10px] text-sky-500 tracking-widest [writing-mode:vertical-rl]">LVL</span>
      </aside>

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

      {/* Floating Blue Back-to-Top Shortcut Button */}
      <AnimatePresence>
        {showScrollTop && (
          <motion.button
            type="button"
            aria-label="Back to top"
            title="Back to top"
            initial={{ opacity: 0, scale: 0.8, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, y: 18 }}
            whileHover={{ y: -3, scale: 1.07 }}
            whileTap={{ scale: 0.94 }}
            onClick={() => {
              selectNavSection('top');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="fixed bottom-6 right-6 z-50 w-12 h-12 rounded-full bg-gradient-to-br from-blue-600 via-sky-500 to-blue-700 text-white border border-sky-300/40 shadow-[0_10px_28px_rgba(14,165,233,0.45)] hover:shadow-[0_14px_34px_rgba(14,165,233,0.65)] flex items-center justify-center transition-shadow"
          >
            <ArrowUp className="w-5 h-5 stroke-[2.5]" />
          </motion.button>
        )}
      </AnimatePresence>

      {/* ====================================================================
          NAVBAR (Centered Logo + Symmetric Split Nav + Dark/Light Toggle)
          ==================================================================== */}
      <header
        className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${
          scrolled
            ? isLight
              ? 'h-[80px] bg-white/90 backdrop-blur-xl border-b border-slate-200 shadow-sm'
              : 'h-[80px] bg-[#060b16]/88 backdrop-blur-xl border-b border-sky-400/15'
            : 'h-24 sm:h-[100px] bg-gradient-to-b from-[#050810]/75 via-[#050810]/30 to-transparent'
        }`}
      >
        <div className="mx-auto w-[min(1380px,94vw)] h-full grid grid-cols-[1fr_auto_1fr] items-center gap-4">
          {/* Left 3 Nav Links (Desktop) */}
          <nav className="hidden lg:flex items-center justify-end gap-8 pr-6">
            {NAV_ITEMS.slice(0, 3).map((item) => {
              const isActive = activeSection === item.id;
              const useDarkText = isLight && scrolled;
              return (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  onClick={() => selectNavSection(item.id)}
                  className={`relative py-2 text-sm font-medium whitespace-nowrap transition-colors duration-150 ${
                    isActive
                      ? useDarkText
                        ? 'text-[#041c44] font-semibold'
                        : 'text-white font-semibold'
                      : useDarkText
                        ? 'text-slate-600 hover:text-[#041c44]'
                        : 'text-slate-300 hover:text-white'
                  }`}
                >
                  <span>{item.label}</span>
                  {isActive && (
                    <motion.span
                      layoutId="activeNavUnderline"
                      transition={{ duration: 0.16, ease: 'easeOut' }}
                      className="absolute left-0 right-0 -bottom-0.5 h-[2.5px] rounded-full bg-gradient-to-r from-sky-400 via-blue-400 to-sky-300 shadow-[0_0_12px_rgba(56,189,248,0.85)]"
                    />
                  )}
                </a>
              );
            })}
          </nav>

          {/* Mobile Left Spacer so Logo Stays Centered on Mobile */}
          <div className="lg:hidden" />

          {/* Dead-Center Frameless Brand Logo */}
          <motion.a
            href="#top"
            onClick={() => selectNavSection('top')}
            initial={{ opacity: 0, y: -10, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            whileHover={{ scale: 1.07 }}
            whileTap={{ scale: 0.97 }}
            transition={{ type: 'spring', stiffness: 280, damping: 20 }}
            className="inline-flex items-center justify-center shrink-0"
          >
            <img
              src={isLight && scrolled ? '/assets/logo/ekvin-logo.png' : '/assets/logo/ekvin-logo-light.png'}
              alt="Ekvin Construction"
              className={`no-blueprint w-auto object-contain transition-all duration-300 ${
                isLight && scrolled ? '' : 'ekvin-logo-animated'
              } ${scrolled ? 'h-12 sm:h-14' : 'h-14 sm:h-[68px]'}`}
            />
          </motion.a>

          {/* Right 3 Nav Links + Mobile Menu Button */}
          <div className="flex items-center justify-end lg:justify-start gap-4 pl-0 lg:pl-6">
            <nav className="hidden lg:flex items-center gap-8">
              {NAV_ITEMS.slice(3).map((item) => {
                const isActive = activeSection === item.id;
                const useDarkText = isLight && scrolled;
                return (
                  <a
                    key={item.id}
                    href={`#${item.id}`}
                    onClick={() => selectNavSection(item.id)}
                    className={`relative py-2 text-sm font-medium whitespace-nowrap transition-colors duration-150 ${
                      isActive
                        ? useDarkText
                          ? 'text-[#041c44] font-semibold'
                          : 'text-white font-semibold'
                        : useDarkText
                          ? 'text-slate-600 hover:text-[#041c44]'
                          : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    <span>{item.label}</span>
                    {isActive && (
                      <motion.span
                        layoutId="activeNavUnderline"
                        transition={{ duration: 0.16, ease: 'easeOut' }}
                        className="absolute left-0 right-0 -bottom-0.5 h-[2.5px] rounded-full bg-gradient-to-r from-sky-400 via-blue-400 to-sky-300 shadow-[0_0_12px_rgba(56,189,248,0.85)]"
                      />
                    )}
                  </a>
                );
              })}
            </nav>

            <button
              type="button"
              onClick={() => setMobileMenu((m) => !m)}
              aria-label="Toggle menu"
              className={`lg:hidden p-2 rounded-xl border ${
                isLight && scrolled ? 'bg-slate-100 border-slate-300 text-slate-900' : 'bg-slate-900/80 border-slate-400/20 text-white'
              }`}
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
              className={`lg:hidden backdrop-blur-xl border-b px-6 py-5 flex flex-col gap-3 text-sm font-medium ${
                isLight ? 'bg-white/95 border-slate-200 text-slate-800' : 'bg-[#050810]/95 border-sky-400/30 text-slate-200'
              }`}
            >
              {NAV_ITEMS.map((item) => {
                const isActive = activeSection === item.id;
                return (
                  <a
                    key={item.id}
                    href={`#${item.id}`}
                    onClick={() => {
                      selectNavSection(item.id);
                      setMobileMenu(false);
                    }}
                    className={`py-1.5 transition ${
                      isActive ? 'text-sky-400 font-bold border-l-2 border-sky-400 pl-3' : 'hover:text-sky-400 pl-3'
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
          HERO SECTION — CONCEPT 4 (BLUEPRINT-TO-REALITY MORPH + LIQUID BLUE METALLIC SWEEP)
          ==================================================================== */}
      <section id="top" className="relative min-h-screen flex flex-col justify-center items-center pt-28 pb-20 overflow-hidden text-white">
        {/* Base Layer: Real Construction Site Golden-Hour Backdrop (Slow Ken Burns Motion) */}
        <div className="absolute inset-0 z-0 overflow-hidden">
          <img
            src="/assets/images/hero-site.jpg"
            alt="Ekvin Construction Mega Project Site"
            className="hero-ken-burns w-full h-full object-cover object-center brightness-[0.58] contrast-[1.08] saturate-[1.06]"
          />
        </div>

        {/* Left-Half CAD Blueprint Wireframe Morph Layer (Subtle Blend) */}
        <div className="hero-blueprint-mask absolute inset-0 z-[1] overflow-hidden pointer-events-none">
          <img
            src="/assets/images/hero-site.jpg"
            alt=""
            aria-hidden="true"
            className="hero-ken-burns w-full h-full object-cover object-center opacity-55"
            style={{
              filter: 'grayscale(100%) contrast(1.25) brightness(0.72) sepia(100%) hue-rotate(176deg) saturate(3.2)'
            }}
          />
          <div className="hero-blueprint-grid absolute inset-0 opacity-80" />
        </div>

        {/* Deep Navy-Blue & Obsidian Cinematic Contrast Grading */}
        <div
          className="absolute inset-0 z-[2] pointer-events-none"
          style={{
            background:
              'radial-gradient(ellipse 68% 54% at 50% 48%, rgba(4,16,38,0.62) 0%, rgba(4,14,32,0.28) 65%, transparent 100%), linear-gradient(90deg, rgba(4,18,44,0.72) 0%, rgba(5,12,28,0.42) 48%, rgba(5,10,20,0.52) 100%), linear-gradient(180deg, rgba(4,10,22,0.84) 0%, rgba(4,12,28,0.34) 46%, rgba(5,8,16,0.95) 100%)'
          }}
        />
        <HeroCanvas blueprintMode={false} />

        {/* Centered Monumental Brand Identity (Pattern 3: Focus Pull + Liquid Blue Metallic Sweep) */}
        <div className="relative z-10 mx-auto w-[min(1200px,92vw)] flex flex-col items-center text-center">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-sky-500/12 border border-sky-400/35 backdrop-blur-md font-mono text-[11px] font-semibold tracking-[0.2em] text-sky-300 mb-7 shadow-[0_0_24px_rgba(56,189,248,0.15)]"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-sky-400 shadow-[0_0_10px_#38bdf8]" />
            {site.cidaBadge}
          </motion.div>

          {/* Monumental EKVIN CONSTRUCTION Title */}
          <div className="ekvin-focus-pull flex flex-col items-center">
            <h1 className="ekvin-blue-metallic-sweep text-[3.8rem] sm:text-[6.2rem] lg:text-[8.2rem] xl:text-[9.2rem] font-black leading-[0.94] tracking-[0.14em] uppercase select-none pl-[0.14em]">
              EKVIN
            </h1>

            <div className="mt-3 sm:mt-4 flex items-center justify-center gap-3 sm:gap-5 w-full">
              <span className="h-[1px] w-10 sm:w-20 bg-gradient-to-r from-transparent to-sky-400/80" />
              <span className="font-display text-sm sm:text-xl lg:text-2xl font-bold tracking-[0.42em] uppercase bg-gradient-to-r from-sky-200 via-sky-400 to-blue-300 bg-clip-text text-transparent pl-[0.42em]">
                CONSTRUCTION
              </span>
              <span className="h-[1px] w-10 sm:w-20 bg-gradient-to-l from-transparent to-sky-400/80" />
            </div>
          </div>

          <motion.p
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.25 }}
            className="mt-7 text-slate-300 text-sm sm:text-base lg:text-lg max-w-2xl leading-relaxed"
          >
            Precision architectural engineering, turnkey landmark builds, and Sri Lanka&apos;s next-generation heavy machinery fleet for{' '}
            <strong className="text-white font-semibold">instant rental or outright purchase</strong>.
          </motion.p>

          {/* Refined Centered CTA Pills */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.4 }}
            className="mt-9 flex flex-wrap items-center justify-center gap-3.5"
          >
            <motion.a
              href="#machinery"
              onClick={() => selectNavSection('machinery')}
              whileHover={{ scale: 1.03, y: -2 }}
              whileTap={{ scale: 0.97 }}
              className="group relative inline-flex items-center gap-3 pl-6 pr-2.5 py-2.5 rounded-full bg-gradient-to-r from-[#d99b18] via-[#eab308] to-[#f59e0b] text-slate-950 font-bold text-sm overflow-hidden shadow-[0_12px_32px_rgba(234,179,8,0.28)]"
            >
              <span className="pointer-events-none absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 bg-gradient-to-r from-transparent via-white/40 to-transparent" />
              <span className="relative z-10">Rent or Buy Machinery</span>
              <span className="relative z-10 w-8 h-8 rounded-full bg-slate-950 text-amber-300 flex items-center justify-center group-hover:translate-x-0.5 transition-transform">
                <ArrowRight className="w-4 h-4" />
              </span>
            </motion.a>

            <motion.a
              href="#projects"
              onClick={() => selectNavSection('projects')}
              whileHover={{ scale: 1.03, y: -2 }}
              whileTap={{ scale: 0.97 }}
              className="group inline-flex items-center gap-2.5 px-6 py-3.5 rounded-full bg-sky-500/10 hover:bg-sky-500/20 border border-sky-400/35 hover:border-sky-300 text-white font-semibold text-sm backdrop-blur-xl shadow-[inset_0_1px_0_rgba(255,255,255,0.2)] transition-all"
            >
              <span>Explore Projects</span>
              <ArrowRight className="w-4 h-4 text-sky-400 group-hover:translate-x-1 transition-transform" />
            </motion.a>

            {site.companyProfileUrl && (
              <motion.a
                href={site.companyProfileUrl}
                download={site.companyProfileName || 'Ekvin-Construction-Company-Profile.pdf'}
                target="_blank"
                rel="noopener noreferrer"
                whileHover={{ scale: 1.03, y: -2 }}
                whileTap={{ scale: 0.97 }}
                className="group inline-flex items-center gap-2 px-5 py-3.5 rounded-full bg-white/[0.06] hover:bg-white/[0.14] border border-white/20 hover:border-amber-300/70 text-slate-100 font-semibold text-sm backdrop-blur-xl transition-all"
              >
                <FileDown className="w-4 h-4 text-amber-400 shrink-0" />
                <span>Company Profile (PDF)</span>
              </motion.a>
            )}
          </motion.div>
        </div>

        {/* Bottom Architectural Corner Telemetry (Concept 4) */}
        <div className="absolute bottom-6 inset-x-0 z-10 pointer-events-none">
          <div className="mx-auto w-[min(1380px,94vw)] flex items-end justify-between gap-4">
            <div className="font-mono text-[10px] sm:text-[11px] tracking-[0.2em] uppercase text-slate-400/90 space-y-1">
              <div className="text-sky-400 font-semibold">BADALKUMBURA HQ · EST. 2015</div>
              <div>06.87° N · 81.25° E · SRI LANKA</div>
            </div>

            <a
              href="#engineering"
              onClick={() => selectNavSection('engineering')}
              className="pointer-events-auto inline-flex flex-col items-center gap-2 group"
            >
              <span className="font-mono text-[10px] tracking-[0.25em] uppercase text-slate-400 group-hover:text-sky-300 transition">
                Scroll
              </span>
              <span className="relative w-[2px] h-10 rounded-full bg-white/15 overflow-hidden">
                <span className="scroll-beam-drop absolute top-0 left-0 w-full h-5 rounded-full bg-gradient-to-b from-transparent via-sky-400 to-blue-300 shadow-[0_0_10px_#38bdf8]" />
              </span>
            </a>
          </div>
        </div>
      </section>

      {/* Crossed Kinetic Construction Tape Ribbon (Brushed Industrial Gold & Obsidian) */}
      <div className="relative py-14 overflow-hidden select-none" aria-hidden="true">
        {/* Back Crossed Tape (Deep Obsidian + Subtle Gold Edge, Scrolling Reverse) */}
        <div
          style={{
            backgroundColor: '#070c18',
            borderColor: 'rgba(217, 119, 6, 0.5)'
          }}
          className="relative z-10 w-[112vw] -ml-[6vw] rotate-[2.2deg] border-y py-3 shadow-2xl"
        >
          <div
            style={{ fontFamily: "'Bebas Neue', sans-serif" }}
            className="flex gap-10 whitespace-nowrap animate-marquee-reverse text-lg sm:text-xl tracking-[0.24em] uppercase text-amber-400/90"
          >
            {Array.from({ length: 12 }).map((_, idx) => (
              <span key={idx} className="inline-flex items-center gap-7">
                <span className="text-sky-400">◆</span>
                <span>EKVIN CONSTRUCTION</span>
                <span className="text-sky-400">◆</span>
                <span className="text-slate-300">HEAVY MACHINERY RENT &amp; SALES</span>
              </span>
            ))}
          </div>
        </div>

        {/* Front Industrial Brushed-Gold Construction Tape with Hazard Micro-Borders */}
        <div
          style={{
            background: 'linear-gradient(180deg, #d99b18 0%, #c8860b 52%, #a96d08 100%)',
            color: '#090d16'
          }}
          className="relative z-20 w-[112vw] -ml-[6vw] -mt-10 -rotate-[2.2deg] shadow-[0_18px_45px_rgba(0,0,0,0.65)]"
        >
          {/* Top Hazard Micro-Stripe */}
          <div
            className="h-[5px] w-full opacity-85"
            style={{
              backgroundImage:
                'repeating-linear-gradient(-45deg, #090d16 0px, #090d16 8px, transparent 8px, transparent 16px)'
            }}
          />

          <div
            style={{ fontFamily: "'Bebas Neue', sans-serif" }}
            className="py-2.5 flex gap-10 whitespace-nowrap animate-marquee text-2xl sm:text-[1.75rem] leading-none tracking-[0.26em] uppercase text-[#090d16]"
          >
            {Array.from({ length: 14 }).map((_, idx) => (
              <span key={idx} className="inline-flex items-center gap-8">
                <span className="w-2 h-2 rotate-45 bg-[#090d16]" />
                <span>EKVIN CONSTRUCTION</span>
              </span>
            ))}
          </div>

          {/* Bottom Hazard Micro-Stripe */}
          <div
            className="h-[5px] w-full opacity-85"
            style={{
              backgroundImage:
                'repeating-linear-gradient(-45deg, #090d16 0px, #090d16 8px, transparent 8px, transparent 16px)'
            }}
          />
        </div>
      </div>

      {/* X-Ray Blueprint vs Reality Slider */}
      <XRaySlider />

      {/* ====================================================================
          SIGNATURE PROJECTS PORTFOLIO (CLEAN ARCHITECTURAL TOOLBAR + EDITORIAL CARDS)
          ==================================================================== */}
      <section id="projects" className="py-24">
        <div className="mx-auto w-[min(1360px,92vw)]">
          {/* Clean Editorial Header */}
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
            <div>
              <div className="inline-flex items-center gap-2 font-mono text-[11px] font-bold tracking-[0.18em] uppercase text-amber-400 mb-3">
                <span className="w-6 h-[2px] bg-amber-400" />
                CONTRACT PORTFOLIO
              </div>
              <h2 className="text-3xl sm:text-5xl font-extrabold leading-tight">
                Featured{' '}
                <span className="bg-gradient-to-r from-white via-sky-300 to-sky-500 bg-clip-text text-transparent">
                  Landmark Projects.
                </span>
              </h2>
            </div>

            {/* Single-Row Inline Status Switcher */}
            <div className="flex flex-nowrap items-center gap-4 sm:gap-6 shrink-0 border-b border-slate-400/20 pb-2">
              {[
                { id: 'All', label: 'All Projects', count: projectStats.total, dot: null },
                { id: 'Ongoing', label: 'Ongoing', count: projectStats.ongoing, dot: 'bg-amber-400 animate-pulse' },
                { id: 'Completed', label: 'Completed', count: projectStats.completed, dot: 'bg-emerald-400' }
              ].map((st) => {
                const active = projectStatus === st.id;
                return (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => {
                      setProjectStatus(st.id);
                      setProjectPage(0);
                    }}
                    className={`relative pb-2.5 inline-flex items-center gap-1.5 whitespace-nowrap text-xs sm:text-sm font-semibold transition-colors ${
                      active ? 'text-white' : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {st.dot && <span className={`w-2 h-2 rounded-full ${st.dot}`} />}
                    <span>{st.label}</span>
                    <span className="font-mono text-xs text-sky-400">({st.count})</span>
                    {active && (
                      <motion.span
                        layoutId="projStatusUnderline"
                        transition={{ duration: 0.16 }}
                        className="absolute left-0 right-0 -bottom-[9px] h-[2.5px] rounded-full bg-gradient-to-r from-amber-400 to-sky-400"
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Single Unified Filter Bar (Categories + Compact Year Selector) */}
          <div className="flex flex-wrap items-center justify-between gap-4 mb-10">
            <div className="flex flex-wrap gap-2">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => {
                    setProjectFilter(cat);
                    setProjectPage(0);
                  }}
                  className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all ${
                    projectFilter === cat
                      ? 'bg-gradient-to-r from-blue-600 to-sky-400 text-white shadow-md'
                      : 'bg-white/5 border border-slate-400/20 text-slate-300 hover:border-sky-400'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="inline-flex items-center gap-1.5">
              <span className="font-mono text-[11px] text-slate-400 mr-1">YEAR:</span>
              {['All', ...availableYears].map((yr) => (
                <button
                  key={yr}
                  type="button"
                  onClick={() => {
                    setProjectYear(yr);
                    setProjectPage(0);
                  }}
                  className={`px-3 py-1 rounded-lg font-mono text-xs font-bold transition-all ${
                    projectYear === yr
                      ? 'bg-gradient-to-r from-amber-500 to-yellow-400 text-slate-950'
                      : 'bg-white/5 border border-slate-400/20 text-slate-300 hover:border-amber-400'
                  }`}
                >
                  {yr}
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
          ) : paginatedProjects.length === 0 ? (
            <div className="theme-card p-12 rounded-3xl bg-[#0b1120] border border-slate-400/15 text-center text-slate-400">
              No projects found for this filter. Try selecting <strong>All</strong> years or categories.
            </div>
          ) : (
            <>
              <AnimatePresence mode="wait">
                <motion.div
                  key={`${projectFilter}-${projectYear}-${projectStatus}-${safeProjectPage}`}
                  initial={{ opacity: 0, x: 24 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -24 }}
                  transition={{ duration: 0.25 }}
                  className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7"
                >
                  {paginatedProjects.map((p) => {
                    const isOngoing = p.status === 'Ongoing';
                    const scopeChips = [
                      ...(p.structuralSystem ? [p.structuralSystem] : []),
                      ...(p.timeline || []).slice(0, 1).map((t) => t.phase)
                    ].slice(0, 2);

                    return (
                      <motion.article
                        key={p._id}
                        whileHover={{ y: -5 }}
                        onClick={() => setActiveProject(p)}
                        className="theme-card group cursor-pointer rounded-3xl overflow-hidden bg-[#0b1120] border border-slate-400/15 hover:border-sky-400/70 transition-all shadow-xl flex flex-col"
                      >
                        <div className="relative aspect-[16/10] overflow-hidden">
                          <img
                            src={p.image}
                            alt={p.title}
                            loading="lazy"
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-[#050810]/85 via-transparent to-transparent" />
                          <span className="photo-badge absolute top-3.5 left-3.5 px-3 py-1 rounded-full bg-[#050810]/85 backdrop-blur border border-white/20 font-mono text-[10px] font-bold uppercase tracking-wider text-slate-100">
                            {p.category}
                          </span>
                          <span
                            className={`photo-badge absolute top-3.5 right-3.5 inline-flex items-center gap-1.5 px-3 py-1 rounded-full font-mono text-[10px] font-bold border backdrop-blur ${
                              isOngoing
                                ? 'bg-amber-500/90 border-amber-300 text-slate-950'
                                : 'bg-[#050810]/85 border-emerald-400/60 text-emerald-300'
                            }`}
                          >
                            {isOngoing && <span className="w-1.5 h-1.5 rounded-full bg-amber-300 animate-pulse" />}
                            {p.status} · {p.year}
                          </span>
                        </div>

                        <div className="p-5 flex flex-col flex-1">
                          <div className="inline-flex items-center gap-1.5 text-xs text-amber-400 font-semibold mb-1.5">
                            <MapPin className="w-3.5 h-3.5 shrink-0" />
                            <span>{p.location}</span>
                          </div>
                          <h3 className="text-xl font-bold mb-2 group-hover:text-sky-400 transition leading-snug">
                            {p.title}
                          </h3>
                          <p className="text-xs text-slate-400 leading-relaxed line-clamp-2 mb-4">{p.summary}</p>

                          {scopeChips.length > 0 && (
                            <div className="flex flex-wrap gap-1.5 mb-4">
                              {scopeChips.map((chip, idx) => (
                                <span
                                  key={idx}
                                  className="px-2.5 py-1 rounded-md bg-white/[0.04] border border-slate-400/15 font-mono text-[10px] text-slate-300 truncate max-w-full"
                                >
                                  {chip}
                                </span>
                              ))}
                            </div>
                          )}

                          <div className="mt-auto flex justify-between items-center pt-3.5 border-t border-slate-400/15 text-xs">
                            <span className="font-mono text-slate-400">{p.year}</span>
                            <span className="inline-flex items-center gap-1 font-bold text-sky-400 group-hover:translate-x-0.5 transition-transform">
                              Inspect Project <ArrowUpRight className="w-3.5 h-3.5" />
                            </span>
                          </div>
                        </div>
                      </motion.article>
                    );
                  })}
                </motion.div>
              </AnimatePresence>

              {/* Pagination Arrows Bar */}
              <div className="mt-10 flex items-center justify-between gap-4">
                <div className="font-mono text-xs text-slate-400">
                  Showing{' '}
                  <strong className="text-white">
                    {safeProjectPage * PROJECTS_PER_PAGE + 1}–
                    {Math.min((safeProjectPage + 1) * PROJECTS_PER_PAGE, filteredProjects.length)}
                  </strong>{' '}
                  of <strong className="text-white">{filteredProjects.length}</strong> projects
                </div>

                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    disabled={safeProjectPage === 0}
                    onClick={() => setProjectPage((p) => Math.max(0, p - 1))}
                    aria-label="Previous projects"
                    className="w-10 h-10 rounded-full bg-white/[0.06] border border-slate-400/25 hover:border-sky-400 disabled:opacity-35 disabled:pointer-events-none flex items-center justify-center transition"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>

                  <span className="font-mono text-xs px-3.5 py-1.5 rounded-full bg-white/[0.05] border border-slate-400/20">
                    {safeProjectPage + 1} / {totalProjectPages}
                  </span>

                  <button
                    type="button"
                    disabled={safeProjectPage >= totalProjectPages - 1}
                    onClick={() => setProjectPage((p) => Math.min(totalProjectPages - 1, p + 1))}
                    aria-label="Next projects"
                    className="w-10 h-10 rounded-full bg-white/[0.06] border border-slate-400/25 hover:border-amber-400 disabled:opacity-35 disabled:pointer-events-none flex items-center justify-center transition"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </section>

      {/* ====================================================================
          HEAVY MACHINERY HUB — RENT & BUY (DYNAMIC FROM MONGODB)
          ==================================================================== */}
      <section id="machinery" className="theme-section-alt py-24 bg-[#0b1120] border-y border-slate-400/15 relative">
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

          {/* Mode Switcher & WhatsApp Pricing Desk */}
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
                  onClick={() => {
                    setMachineryMode(t.id);
                    setMachineryPage(0);
                  }}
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

            <button
              type="button"
              onClick={openFleetWhatsApp}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#25D366]/15 border border-[#25D366]/45 text-emerald-300 hover:bg-[#25D366]/25 font-mono text-xs font-semibold transition"
            >
              <WhatsAppIcon className="w-4 h-4 text-[#25D366] shrink-0" />
              <span>Ask Fleet Prices on WhatsApp</span>
            </button>
          </div>

          {paginatedMachinery.length === 0 ? (
            <div className="theme-card p-12 rounded-3xl bg-[#0b1120] border border-slate-400/15 text-center text-slate-400">
              No machinery found for this filter.
            </div>
          ) : (
            <>
              <AnimatePresence mode="wait">
                <motion.div
                  key={`${machineryMode}-${safeMachineryPage}`}
                  initial={{ opacity: 0, x: 24 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -24 }}
                  transition={{ duration: 0.25 }}
                  className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7"
                >
                  {paginatedMachinery.map((m) => {
                    const modes = Array.isArray(m.modes) && m.modes.length > 0 ? m.modes : ['rent', 'buy'];
                    const showRent = modes.includes('rent') && (machineryMode === 'all' || machineryMode === 'rent');
                    const showBuy = modes.includes('buy') && (machineryMode === 'all' || machineryMode === 'buy');
                    const defaultModalMode = showRent && !showBuy ? 'rent' : showBuy && !showRent ? 'buy' : machineryMode === 'buy' ? 'buy' : 'rent';
                    const operatorText = getOperatorLabel(m);

                    return (
                      <motion.article
                        key={m._id}
                        whileHover={{ y: -6 }}
                        onClick={() => openMachineModal(m, defaultModalMode)}
                        className="theme-card group cursor-pointer flex flex-col rounded-2xl overflow-hidden bg-[#0d1526]/85 border border-slate-400/15 hover:border-amber-400/55 transition-all shadow-xl"
                      >
                        <div className="relative aspect-[16/10] bg-[#02050c] overflow-hidden">
                          <img
                            src={m.image}
                            alt={m.name}
                            loading="lazy"
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-[#050810]/85 via-transparent to-transparent" />
                          <div className="absolute top-3 left-3 right-3 flex justify-between items-center gap-2">
                            <span className="px-2.5 py-1 rounded-md bg-amber-500 text-slate-950 font-mono text-[10px] font-bold uppercase tracking-wider shadow-md">
                              {m.category} · FLEET READY
                            </span>
                            <span className="photo-badge px-2.5 py-1 rounded-full bg-emerald-500/20 backdrop-blur border border-emerald-400/50 font-mono text-[10px] font-bold text-emerald-300">
                              {m.availability || 'Available'}
                            </span>
                          </div>
                        </div>

                        <div className="p-5 flex flex-col flex-1">
                          <div className="font-mono text-[11px] uppercase tracking-wider text-slate-400 mb-1">
                            {m.brand}
                          </div>
                          <h3 className="text-xl font-bold mb-4 group-hover:text-amber-400 transition-colors">
                            {m.name}
                          </h3>

                          {/* Clean Detail Boxes (Operator & Rate Terms) */}
                          <div className="grid grid-cols-2 gap-3 mb-4">
                            <div className="p-3 rounded-xl bg-[#050810]/70 border border-slate-400/15">
                              <div className="font-mono text-[10px] uppercase tracking-wider text-slate-500 mb-1">
                                OPERATOR
                              </div>
                              <div className="text-xs font-bold text-amber-400 leading-snug">
                                {operatorText}
                              </div>
                            </div>
                            <div className="p-3 rounded-xl bg-[#050810]/70 border border-slate-400/15">
                              <div className="font-mono text-[10px] uppercase tracking-wider text-slate-500 mb-1">
                                RATE TERMS
                              </div>
                              <div className="text-xs font-bold text-amber-400 leading-snug">
                                Contact for Pricing
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center gap-2 text-[11px] text-slate-400 mb-5 mt-auto">
                            <Gauge className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                            <span className="truncate">{site.transportNote}</span>
                          </div>

                          <div className="flex items-center justify-between gap-3 pt-1">
                            <span className="font-mono text-[10px] uppercase tracking-wider text-slate-500">
                              Instant Quote
                            </span>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                openMachineModal(m, defaultModalMode);
                              }}
                              className="keep-light-text inline-flex items-center justify-center gap-2 py-2 px-4 rounded-xl bg-[#25D366] hover:bg-[#20bd5a] text-white font-bold text-xs shadow-md shadow-[#25D366]/20 transition"
                            >
                              <WhatsAppIcon className="w-4 h-4 shrink-0" />
                              <span>
                                {showRent && showBuy ? 'Rent / Buy' : showBuy ? 'Buy' : 'Rent'}
                              </span>
                            </button>
                          </div>
                        </div>
                      </motion.article>
                    );
                  })}
                </motion.div>
              </AnimatePresence>

              {/* Pagination Arrows Bar (Non-Wrapping: Stops at First & Last Page) */}
              <div className="mt-10 flex items-center justify-between gap-4">
                <div className="font-mono text-xs text-slate-400">
                  Showing{' '}
                  <strong className="text-white">
                    {safeMachineryPage * MACHINERY_PER_PAGE + 1}–
                    {Math.min((safeMachineryPage + 1) * MACHINERY_PER_PAGE, filteredMachinery.length)}
                  </strong>{' '}
                  of <strong className="text-white">{filteredMachinery.length}</strong> machines
                </div>

                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    disabled={safeMachineryPage === 0}
                    onClick={() => setMachineryPage((p) => Math.max(0, p - 1))}
                    aria-label="Previous machinery"
                    className="w-10 h-10 rounded-full bg-white/[0.06] border border-slate-400/25 hover:border-sky-400 disabled:opacity-35 disabled:pointer-events-none flex items-center justify-center transition"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>

                  <span className="font-mono text-xs px-3.5 py-1.5 rounded-full bg-white/[0.05] border border-slate-400/20">
                    {safeMachineryPage + 1} / {totalMachineryPages}
                  </span>

                  <button
                    type="button"
                    disabled={safeMachineryPage >= totalMachineryPages - 1}
                    onClick={() => setMachineryPage((p) => Math.min(totalMachineryPages - 1, p + 1))}
                    aria-label="Next machinery"
                    className="w-10 h-10 rounded-full bg-white/[0.06] border border-slate-400/25 hover:border-amber-400 disabled:opacity-35 disabled:pointer-events-none flex items-center justify-center transition"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </section>

      {/* Real Interactive Sri Lanka Map */}
      <RadarMap isLight={isLight} />

      {/* ====================================================================
          CONTACT & DIRECT DISPATCH (SAVES TO MONGODB)
          ==================================================================== */}
      <section id="contact" className="py-24">
        <div className="mx-auto w-[min(1360px,92vw)] grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="theme-card lg:col-span-5 p-8 rounded-3xl bg-[#0d1526]/85 border border-slate-400/15 flex flex-col justify-between">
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
                    <strong className="block text-white">Head Office &amp; Main Plant Yard</strong>
                    <span className="text-slate-400">{site.address}</span>
                  </div>
                </div>
                <div className="flex gap-3.5 p-4 rounded-xl bg-white/[0.03] border border-slate-400/15 hover:border-amber-400/40 transition">
                  <Phone className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
                  <div className="min-w-0">
                    <strong className="block text-white">24/7 Machinery &amp; Project Hotline</strong>
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-slate-400 mt-0.5">
                      <a
                        href={hotlineHref}
                        title={`Call ${site.hotline}`}
                        className="hover:text-sky-600 underline-offset-2 hover:underline font-medium transition"
                      >
                        {site.hotline}
                      </a>
                      <span className="opacity-50">·</span>
                      <a
                        href={whatsappCallHref}
                        title={`Call ${site.whatsappDisplay}`}
                        className="hover:text-sky-600 underline-offset-2 hover:underline font-medium transition"
                      >
                        {site.whatsappDisplay}
                      </a>
                    </div>
                  </div>
                </div>
                <a
                  href={emailHref}
                  title={`Send email to ${site.email}`}
                  className="flex items-center justify-between gap-3 p-4 rounded-xl bg-white/[0.03] border border-slate-400/15 hover:border-emerald-400/50 transition group"
                >
                  <div className="flex gap-3.5 min-w-0">
                    <Mail className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                    <div className="min-w-0">
                      <strong className="block text-white">Tenders &amp; Fleet Sales</strong>
                      <span className="text-slate-400 group-hover:text-sky-600 underline-offset-2 group-hover:underline block truncate transition">
                        {site.email}
                      </span>
                    </div>
                  </div>
                  <ArrowUpRight className="w-4 h-4 text-emerald-500 shrink-0 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                </a>
                {site.companyProfileUrl && (
                  <a
                    href={site.companyProfileUrl}
                    download={site.companyProfileName || 'Ekvin-Construction-Company-Profile.pdf'}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between gap-3 p-4 rounded-xl bg-sky-500/10 border border-sky-400/30 hover:border-sky-400 transition group"
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <FileDown className="w-5 h-5 text-sky-400 shrink-0" />
                      <div className="min-w-0">
                        <strong className="block text-white">Official Company Profile (PDF)</strong>
                        <span className="text-xs text-slate-400 block truncate">
                          Download credentials, CIDA CS2 &amp; fleet overview
                        </span>
                      </div>
                    </div>
                    <ArrowUpRight className="w-4 h-4 text-sky-400 shrink-0 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                  </a>
                )}
              </div>
            </div>
          </div>

          <div className="theme-card lg:col-span-7 p-8 rounded-3xl bg-[#0d1526]/85 border border-slate-400/15">
            <h3 className="text-2xl font-bold mb-6">Send Project or Machinery Inquiry</h3>
            <form onSubmit={handleContactSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-mono text-[11px] uppercase text-slate-400 mb-1.5">
                    Full Name <span className="text-rose-500">*</span>
                  </label>
                  <input
                    required
                    value={contact.name}
                    onChange={(e) => setContact({ ...contact, name: e.target.value })}
                    placeholder="e.g. Kasun Perera"
                    className="theme-input w-full px-4 py-3 rounded-xl bg-[#050810]/80 border border-slate-400/20 text-white text-sm focus:border-sky-400 outline-none"
                  />
                </div>
                <div>
                  <label className="block font-mono text-[11px] uppercase text-slate-400 mb-1.5">
                    Phone / WhatsApp (SL Format) <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <input
                      required
                      type="tel"
                      inputMode="tel"
                      value={contact.phone}
                      onChange={(e) => setContact({ ...contact, phone: formatSLPhone(e.target.value) })}
                      placeholder="077 123 4567 or +94 77 123 4567"
                      className={`theme-input w-full px-4 py-3 pr-10 rounded-xl bg-[#050810]/80 border text-white text-sm outline-none transition ${
                        isContactPhoneValid
                          ? 'border-emerald-500 focus:border-emerald-500'
                          : contact.phone.length > 0
                            ? 'border-amber-400/70 focus:border-amber-400'
                            : 'border-slate-400/20 focus:border-sky-400'
                      }`}
                    />
                    {isContactPhoneValid && (
                      <CheckCircle2
                        aria-label="Valid Sri Lankan phone number"
                        className="w-4 h-4 text-emerald-500 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                      />
                    )}
                  </div>
                  {contact.phone.length > 0 && !isContactPhoneValid && (
                    <p className="text-[11px] text-amber-600 mt-1">
                      Enter a valid Sri Lankan number (e.g. 077 123 4567 or +94 77 123 4567)
                    </p>
                  )}
                </div>
                <div>
                  <label className="block font-mono text-[11px] uppercase text-slate-400 mb-1.5">
                    Email Address <span className="text-rose-500">*</span>
                  </label>
                  <input
                    required
                    type="email"
                    value={contact.email}
                    onChange={(e) => setContact({ ...contact, email: e.target.value })}
                    placeholder="you@company.lk"
                    className="theme-input w-full px-4 py-3 rounded-xl bg-[#050810]/80 border border-slate-400/20 text-white text-sm focus:border-sky-400 outline-none"
                  />
                </div>
                <div>
                  <label className="block font-mono text-[11px] uppercase text-slate-400 mb-1.5">
                    Inquiry Category <span className="text-rose-500">*</span>
                  </label>
                  <select
                    required
                    value={contact.type}
                    onChange={(e) => setContact({ ...contact, type: e.target.value })}
                    className="theme-input w-full px-4 py-3 rounded-xl bg-[#050810]/80 border border-slate-400/20 text-white text-sm focus:border-sky-400 outline-none"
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
                  Project Scope or Machinery Requirements <span className="text-rose-500">*</span>
                </label>
                <textarea
                  required
                  rows={4}
                  value={contact.message}
                  onChange={(e) => setContact({ ...contact, message: e.target.value })}
                  placeholder="Tell us about your site location, timeline, or equipment needed..."
                  className="theme-input w-full px-4 py-3 rounded-xl bg-[#050810]/80 border border-slate-400/20 text-white text-sm focus:border-sky-400 outline-none"
                />
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full inline-flex items-center justify-center gap-2.5 py-3.5 px-6 rounded-xl bg-[#25D366] hover:bg-[#20bd5a] text-slate-950 font-bold text-sm shadow-[0_10px_28px_rgba(37,211,102,0.28)] hover:shadow-[0_12px_32px_rgba(37,211,102,0.4)] active:scale-[0.99] transition disabled:opacity-60"
                >
                  <WhatsAppIcon className="w-5 h-5 shrink-0" />
                  <span>{submitting ? 'Opening WhatsApp...' : 'Send via WhatsApp'}</span>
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
                {site.cidaReg}<br />
                {site.hqShort}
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
                <li><a href="#top" onClick={() => selectNavSection('top')} className="hover:text-white transition">Home Overview</a></li>
                <li><a href="#engineering" onClick={() => selectNavSection('engineering')} className="hover:text-white transition">X-Ray BIM Engineering</a></li>
                <li><a href="#machinery" onClick={() => selectNavSection('machinery')} className="hover:text-white transition">Machinery Fleet (Rent &amp; Sale)</a></li>
                <li><a href="#projects" onClick={() => selectNavSection('projects')} className="hover:text-white transition">Landmark Projects</a></li>
                <li><a href="#footprint" onClick={() => selectNavSection('footprint')} className="hover:text-white transition">Islandwide Footprint</a></li>
                <li><a href="#contact" onClick={() => selectNavSection('contact')} className="hover:text-white transition">Contact &amp; Tender Desk</a></li>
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
                  href={site.facebookUrl || '#contact'}
                  target={site.facebookUrl ? '_blank' : undefined}
                  rel={site.facebookUrl ? 'noopener noreferrer' : undefined}
                  aria-label="Facebook"
                  className="w-10 h-10 rounded-xl bg-white/[0.04] border border-slate-400/20 flex items-center justify-center text-slate-300 hover:border-sky-400 hover:text-sky-400 transition"
                >
                  <Facebook className="w-4 h-4" />
                </a>
                <button
                  type="button"
                  onClick={openWhatsApp}
                  aria-label="WhatsApp"
                  className="w-10 h-10 rounded-xl bg-white/[0.04] border border-slate-400/20 flex items-center justify-center text-slate-300 hover:border-[#25D366] hover:text-[#25D366] transition"
                >
                  <WhatsAppIcon className="w-4 h-4" />
                </button>
                <a
                  href={site.tiktokUrl || '#contact'}
                  target={site.tiktokUrl ? '_blank' : undefined}
                  rel={site.tiktokUrl ? 'noopener noreferrer' : undefined}
                  aria-label="TikTok"
                  className="w-10 h-10 rounded-xl bg-white/[0.04] border border-slate-400/20 flex items-center justify-center text-slate-300 hover:border-white hover:text-white transition"
                >
                  <TikTokIcon className="w-4 h-4" />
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
                  href={hotlineHref}
                  className="flex items-center gap-3 p-3 rounded-xl bg-white/[0.03] border border-slate-400/15 hover:border-amber-400/50 transition"
                >
                  <div className="w-9 h-9 rounded-full bg-white/5 border border-slate-400/20 flex items-center justify-center shrink-0 text-slate-200">
                    <Phone className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="font-mono text-[9px] uppercase tracking-wider text-slate-500">GENERAL HOTLINE</div>
                    <div className="font-mono text-xs font-bold text-amber-400">{site.hotline}</div>
                  </div>
                </a>

                <button
                  type="button"
                  onClick={openWhatsApp}
                  className="w-full text-left flex items-center gap-3 p-3 rounded-xl bg-white/[0.03] border border-slate-400/15 hover:border-emerald-400/50 transition"
                >
                  <div className="w-9 h-9 rounded-full bg-emerald-500/20 border border-emerald-400/40 flex items-center justify-center shrink-0 text-[#25D366]">
                    <WhatsAppIcon className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="font-mono text-[9px] uppercase tracking-wider text-slate-500">WHATSAPP DISPATCH DESK</div>
                    <div className="font-mono text-xs font-bold text-emerald-400">{site.whatsappDisplay}</div>
                  </div>
                </button>

                <a
                  href={emailHref}
                  className="flex items-center gap-3 p-3 rounded-xl bg-white/[0.03] border border-slate-400/15 hover:border-sky-400/50 transition"
                >
                  <div className="w-9 h-9 rounded-full bg-white/5 border border-slate-400/20 flex items-center justify-center shrink-0 text-slate-200">
                    <Mail className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="font-mono text-[9px] uppercase tracking-wider text-slate-500">TENDER &amp; CORPORATE EMAIL</div>
                    <div className="font-mono text-xs text-slate-200 truncate">{site.email}</div>
                  </div>
                </a>

                <div className="flex items-center gap-3 p-3 rounded-xl bg-white/[0.03] border border-slate-400/15">
                  <div className="w-9 h-9 rounded-full bg-white/5 border border-slate-400/20 flex items-center justify-center shrink-0 text-slate-200">
                    <MapPin className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="font-mono text-[9px] uppercase tracking-wider text-slate-500">HEAD OFFICE &amp; PLANT YARD</div>
                    <div className="text-xs text-slate-300 leading-snug">{site.address}</div>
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
            <span>© 2026 Ekvin Construction. All Rights Reserved.</span>
            <a
              href="https://krm-group.vercel.app/"
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex items-center gap-2.5 text-xs text-slate-400 hover:text-slate-200 transition-colors"
            >
              <img
                src="/assets/logo/krm-logo.png"
                alt="KRM Technologies"
                className="no-blueprint h-[18px] w-auto object-contain group-hover:scale-105 transition-transform"
              />
              <span>
                Engineered by <span className="text-sky-400 font-semibold group-hover:underline">KRM Technologies</span> · A{' '}
                <strong className="text-white font-semibold">KRM Group</strong> Company
              </span>
            </a>
          </div>
        </div>
      </footer>

      {/* ====================================================================
          MODALS & DRAWERS
          ==================================================================== */}
      {/* 1. Modern Project Case Study Drawer (Theme-Aware + Multi-Photo Carousel + No Scrollbar) */}
      <AnimatePresence>
        {activeProject && (() => {
          const galleryImages = Array.from(
            new Set([activeProject.image, ...(activeProject.gallery || [])].filter(Boolean))
          );
          const safeImgIdx = Math.min(drawerImgIdx, Math.max(0, galleryImages.length - 1));
          const hasMultiple = galleryImages.length > 1;
          const isOngoing = activeProject.status === 'Ongoing';

          return (
            <>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setActiveProject(null)}
                className="fixed inset-0 z-[70] bg-black/70 backdrop-blur-md"
              />
              <motion.aside
                initial={{ x: '100%' }}
                animate={{ x: 0 }}
                exit={{ x: '100%' }}
                transition={{ type: 'spring', damping: 28, stiffness: 260 }}
                className={`fixed top-0 right-0 bottom-0 z-[80] w-[min(580px,96vw)] border-l flex flex-col shadow-2xl ${
                  isLight
                    ? 'bg-white text-slate-900 border-slate-200'
                    : 'bg-[#070d1b] text-white border-sky-400/35'
                }`}
              >
                {/* Header */}
                <div
                  className={`px-6 py-5 border-b flex items-start justify-between gap-4 ${
                    isLight ? 'border-slate-200' : 'border-slate-400/15'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="inline-flex items-center gap-2 font-mono text-[11px] font-bold tracking-wider uppercase mb-1">
                      <span className={isLight ? 'text-sky-700' : 'text-sky-400'}>{activeProject.category}</span>
                      <span className="text-slate-400">·</span>
                      <span className={isOngoing ? (isLight ? 'text-amber-700' : 'text-amber-400') : (isLight ? 'text-emerald-700' : 'text-emerald-400')}>
                        {activeProject.status} ({activeProject.year})
                      </span>
                    </div>
                    <h3 className={`text-xl sm:text-2xl font-extrabold leading-snug ${isLight ? 'text-[#041c44]' : 'text-white'}`}>
                      {activeProject.title}
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveProject(null)}
                    aria-label="Close project details"
                    className={`shrink-0 p-2 rounded-xl border transition ${
                      isLight
                        ? 'bg-slate-100 border-slate-200 text-slate-700 hover:bg-rose-50 hover:text-rose-600 hover:border-rose-200'
                        : 'bg-white/5 border-white/15 text-slate-200 hover:bg-rose-500/20 hover:border-rose-400/40'
                    }`}
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                {/* Scrollable Body (Hidden Scrollbar) */}
                <div className="no-scrollbar p-6 overflow-y-auto flex-1 space-y-5">
                  {/* Multi-Image Carousel */}
                  <div className="space-y-3">
                    <div
                      className={`relative aspect-[16/10] rounded-2xl overflow-hidden border group ${
                        isLight ? 'border-slate-200 bg-slate-100' : 'border-white/15 bg-[#04070e]'
                      }`}
                    >
                      <AnimatePresence mode="wait">
                        <motion.img
                          key={galleryImages[safeImgIdx]}
                          src={galleryImages[safeImgIdx]}
                          alt={`${activeProject.title} photo ${safeImgIdx + 1}`}
                          initial={{ opacity: 0, scale: 1.04 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0 }}
                          transition={{ duration: 0.3 }}
                          className="w-full h-full object-cover"
                        />
                      </AnimatePresence>

                      {hasMultiple && (
                        <>
                          <button
                            type="button"
                            onClick={() =>
                              setDrawerImgIdx((i) => (i - 1 + galleryImages.length) % galleryImages.length)
                            }
                            aria-label="Previous image"
                            className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-[#050810]/75 backdrop-blur border border-white/25 text-white flex items-center justify-center hover:bg-[#050810] transition shadow-lg"
                          >
                            <ChevronLeft className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDrawerImgIdx((i) => (i + 1) % galleryImages.length)}
                            aria-label="Next image"
                            className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-[#050810]/75 backdrop-blur border border-white/25 text-white flex items-center justify-center hover:bg-[#050810] transition shadow-lg"
                          >
                            <ChevronRight className="w-4 h-4" />
                          </button>
                          <span className="absolute bottom-3 right-3 px-2.5 py-1 rounded-full bg-[#050810]/80 backdrop-blur border border-white/20 font-mono text-[10px] font-bold text-white">
                            {safeImgIdx + 1} / {galleryImages.length}
                          </span>
                        </>
                      )}
                    </div>

                    {/* Clickable Thumbnail Strip */}
                    {hasMultiple && (
                      <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
                        {galleryImages.map((imgUrl, idx) => (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => setDrawerImgIdx(idx)}
                            className={`relative shrink-0 w-20 aspect-[16/10] rounded-xl overflow-hidden border-2 transition-all ${
                              idx === safeImgIdx
                                ? 'border-amber-400 scale-[1.03] shadow-md'
                                : isLight
                                  ? 'border-slate-200 opacity-70 hover:opacity-100'
                                  : 'border-white/10 opacity-60 hover:opacity-100'
                            }`}
                          >
                            <img src={imgUrl} alt={`Thumbnail ${idx + 1}`} className="w-full h-full object-cover" />
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Description */}
                  <p className={`text-sm leading-relaxed ${isLight ? 'text-slate-600' : 'text-slate-300'}`}>
                    {activeProject.summary}
                  </p>

                  {/* Modern Key Specs Grid */}
                  <div className="grid grid-cols-2 gap-3 text-sm">
                    <div
                      className={`p-4 rounded-2xl border ${
                        isLight ? 'bg-slate-50 border-slate-200' : 'bg-white/[0.04] border-white/10'
                      }`}
                    >
                      <span className={`font-mono text-[10px] uppercase tracking-wider block mb-1 ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>
                        Location
                      </span>
                      <strong className={isLight ? 'text-slate-900' : 'text-white'}>{activeProject.location}</strong>
                    </div>

                    <div
                      className={`p-4 rounded-2xl border ${
                        isLight ? 'bg-slate-50 border-slate-200' : 'bg-white/[0.04] border-white/10'
                      }`}
                    >
                      <span className={`font-mono text-[10px] uppercase tracking-wider block mb-1 ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>
                        Year
                      </span>
                      <strong className={isLight ? 'text-amber-700' : 'text-amber-400'}>{activeProject.year}</strong>
                    </div>

                    <div
                      className={`p-4 rounded-2xl border ${
                        isLight ? 'bg-slate-50 border-slate-200' : 'bg-white/[0.04] border-white/10'
                      }`}
                    >
                      <span className={`font-mono text-[10px] uppercase tracking-wider block mb-1 ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>
                        Status
                      </span>
                      <strong className={isOngoing ? (isLight ? 'text-amber-700' : 'text-amber-400') : (isLight ? 'text-emerald-700' : 'text-emerald-400')}>
                        {activeProject.status}
                      </strong>
                    </div>

                    <div
                      className={`p-4 rounded-2xl border ${
                        isLight ? 'bg-slate-50 border-slate-200' : 'bg-white/[0.04] border-white/10'
                      }`}
                    >
                      <span className={`font-mono text-[10px] uppercase tracking-wider block mb-1 ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>
                        Scale / Scope
                      </span>
                      <strong className={isLight ? 'text-sky-700' : 'text-sky-400'}>
                        {activeProject.area || activeProject.duration || activeProject.category}
                      </strong>
                    </div>
                  </div>

                  {/* Structural System Highlight */}
                  {activeProject.structuralSystem && (
                    <div
                      className={`p-4 rounded-2xl border ${
                        isLight
                          ? 'bg-sky-50 border-sky-200'
                          : 'bg-sky-500/10 border-sky-400/30'
                      }`}
                    >
                      <div className={`font-mono text-[10px] font-bold tracking-wider uppercase mb-1 ${isLight ? 'text-sky-700' : 'text-sky-400'}`}>
                        STRUCTURAL SYSTEM
                      </div>
                      <div className={`font-semibold text-sm ${isLight ? 'text-slate-900' : 'text-white'}`}>
                        {activeProject.structuralSystem}
                      </div>
                    </div>
                  )}
                </div>

                {/* Sticky Footer CTA */}
                <div className={`p-5 border-t ${isLight ? 'border-slate-200 bg-slate-50/80' : 'border-slate-400/15 bg-[#050810]/70'}`}>
                  <button
                    type="button"
                    onClick={() => {
                      setContact((c) => ({
                        ...c,
                        type: 'Construction Project',
                        message: `Hi Ekvin team, I'm interested in a project similar to "${activeProject.title}" (${activeProject.category}).`
                      }));
                      setActiveProject(null);
                      document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
                    }}
                    className="group relative w-full py-3.5 px-6 rounded-full bg-gradient-to-r from-[#d99b18] via-[#eab308] to-[#f59e0b] text-slate-950 font-bold text-sm overflow-hidden shadow-[0_10px_28px_rgba(234,179,8,0.3)] flex items-center justify-center gap-2"
                  >
                    <span className="pointer-events-none absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 bg-gradient-to-r from-transparent via-white/40 to-transparent" />
                    <span className="relative z-10">Request Similar Build &amp; BOQ</span>
                    <ArrowRight className="relative z-10 w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </button>
                </div>
              </motion.aside>
            </>
          );
        })()}
      </AnimatePresence>

      {/* 2. Machinery Quick-Quote & WhatsApp Dispatch Modal */}
      <AnimatePresence>
        {activeMachine && (
          <div
            onClick={() => setActiveMachine(null)}
            className="fixed inset-0 z-[80] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 12 }}
              transition={{ duration: 0.2 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-2xl max-h-[92vh] overflow-y-auto no-scrollbar rounded-3xl bg-[#090d16] border border-slate-400/20 text-white shadow-2xl"
            >
              {/* Top Hero Image Header */}
              <div className="relative h-56 sm:h-64 w-full bg-[#04070e] overflow-hidden">
                <img
                  src={activeMachine.image}
                  alt={activeMachine.name}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#090d16] via-[#090d16]/45 to-transparent" />

                <button
                  type="button"
                  onClick={() => setActiveMachine(null)}
                  aria-label="Close modal"
                  className="absolute top-4 right-4 w-9 h-9 rounded-full bg-black/60 hover:bg-black/80 border border-white/20 text-white flex items-center justify-center transition"
                >
                  <X className="w-4 h-4" />
                </button>

                <div className="absolute bottom-4 left-6 right-6 flex flex-wrap items-end justify-between gap-3">
                  <div>
                    <span className="inline-block px-2.5 py-1 rounded-md bg-amber-500 text-slate-950 font-mono text-[10px] font-bold uppercase tracking-wider mb-2">
                      {activeMachine.category} · FLEET READY
                    </span>
                    <h3 className="text-2xl sm:text-3xl font-extrabold text-white leading-tight">
                      {activeMachine.name}
                    </h3>
                  </div>
                  <span className="px-3.5 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/50 text-emerald-300 font-semibold text-xs">
                    {activeMachine.availability || 'Available'}
                  </span>
                </div>
              </div>

              {/* Modal Body */}
              <div className="p-6 space-y-5">
                {/* Rent / Buy Switcher inside modal */}
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="inline-flex p-1 rounded-xl bg-white/[0.04] border border-slate-400/15 gap-1">
                    {[
                      { id: 'rent', label: 'Rent Fleet' },
                      { id: 'buy', label: 'Buy Equipment' }
                    ].map((tab) => (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setQuoteMode(tab.id)}
                        className={`px-4 py-1.5 rounded-lg text-xs font-bold transition ${
                          quoteMode === tab.id
                            ? 'bg-amber-500 text-slate-950'
                            : 'text-slate-400 hover:text-white'
                        }`}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>
                  <span className="font-mono text-xs text-slate-400">{activeMachine.brand}</span>
                </div>

                {/* 2 Info Boxes */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="p-4 rounded-2xl bg-[#0d121f] border border-slate-400/15">
                    <div className="font-mono text-[10px] uppercase tracking-wider text-slate-500 mb-1.5">
                      {quoteMode === 'rent' ? 'OPERATOR' : 'CONDITION'}
                    </div>
                    <div className="text-sm font-bold text-amber-400">
                      {quoteMode === 'rent'
                        ? getOperatorLabel(activeMachine)
                        : activeMachine.condition || 'Fleet Inspected Unit'}
                    </div>
                  </div>
                  <div className="p-4 rounded-2xl bg-[#0d121f] border border-slate-400/15">
                    <div className="font-mono text-[10px] uppercase tracking-wider text-slate-500 mb-1.5">
                      RATE TERMS
                    </div>
                    <div className="text-sm font-bold text-amber-400">
                      Contact for Pricing
                    </div>
                  </div>
                </div>

                {/* Preference Selector Panel */}
                {quoteMode === 'rent' ? (
                  <div className="p-5 rounded-2xl bg-[#0d121f] border border-slate-400/15 space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-5">
                      <div>
                        <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-slate-400 mb-2.5">
                          <Fuel className="w-3.5 h-3.5 text-amber-400" />
                          <span>FUEL &amp; RATE PREFERENCE</span>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {['Wet Rate (With Diesel)', 'Dry Rate (No Diesel)'].map((opt) => (
                            <button
                              key={opt}
                              type="button"
                              onClick={() => setFuelPref(opt)}
                              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition ${
                                fuelPref === opt
                                  ? 'bg-amber-500 text-slate-950 shadow-md'
                                  : 'bg-[#141b2d] border border-slate-400/15 text-slate-300 hover:border-amber-400/50'
                              }`}
                            >
                              {opt}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div>
                        <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-slate-400 mb-2.5">
                          <Clock className="w-3.5 h-3.5 text-amber-400" />
                          <span>HIRE BASIS</span>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {['Daily', 'Weekly', 'Monthly'].map((basis) => (
                            <button
                              key={basis}
                              type="button"
                              onClick={() => setHireBasis(basis)}
                              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition ${
                                hireBasis === basis
                                  ? 'bg-amber-500 text-slate-950 shadow-md'
                                  : 'bg-[#141b2d] border border-slate-400/15 text-slate-300 hover:border-amber-400/50'
                              }`}
                            >
                              {basis}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="pt-3 border-t border-slate-400/10 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-slate-400">
                      <span className="inline-flex items-center gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                        <span>{getOperatorLabel(activeMachine)}</span>
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Gauge className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                        <span>{site.transportNote}</span>
                      </span>
                    </div>
                  </div>
                ) : (
                  <div className="p-5 rounded-2xl bg-[#0d121f] border border-slate-400/15 space-y-4">
                    <div>
                      <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-slate-400 mb-2.5">
                        <ShieldCheck className="w-3.5 h-3.5 text-amber-400" />
                        <span>PURCHASE PREFERENCE</span>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {['Outright Purchase', 'Yard Inspection First'].map((opt) => (
                          <button
                            key={opt}
                            type="button"
                            onClick={() => setBuyPref(opt)}
                            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition ${
                              buyPref === opt
                                ? 'bg-amber-500 text-slate-950 shadow-md'
                                : 'bg-[#141b2d] border border-slate-400/15 text-slate-300 hover:border-amber-400/50'
                            }`}
                          >
                            {opt}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="pt-3 border-t border-slate-400/10 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-slate-400">
                      <span className="inline-flex items-center gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                        <span>{activeMachine.condition || 'Showroom Inspected Unit'}</span>
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Gauge className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                        <span>Low-Bed Delivery Arranged from Badalkumbura</span>
                      </span>
                    </div>
                  </div>
                )}

                {/* Bottom Action Bar */}
                <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-white/10">
                  <a
                    href={`tel:+${waNumber}`}
                    className="group inline-flex items-center gap-2 pl-2 pr-3.5 py-1.5 rounded-full bg-white/[0.04] hover:bg-white/[0.08] border border-white/12 hover:border-amber-400/50 text-xs font-semibold text-slate-200 hover:text-white transition"
                  >
                    <span className="w-6 h-6 rounded-full bg-amber-400/15 text-amber-400 flex items-center justify-center shrink-0">
                      <Phone className="w-3 h-3" />
                    </span>
                    <span>{site.whatsappDisplay}</span>
                  </a>

                  <button
                    type="button"
                    onClick={() =>
                      openMachineWhatsApp(activeMachine, quoteMode, {
                        fuelPref,
                        hireBasis,
                        buyPref
                      })
                    }
                    className="group inline-flex items-center gap-2 pl-2.5 pr-4 py-1.5 rounded-full bg-[#25D366] hover:bg-[#20bd5a] text-slate-950 font-bold text-xs shadow-[0_6px_20px_rgba(37,211,102,0.28)] hover:shadow-[0_8px_24px_rgba(37,211,102,0.42)] active:scale-[0.98] transition"
                  >
                    <span className="w-6 h-6 rounded-full bg-slate-950/15 flex items-center justify-center shrink-0">
                      <WhatsAppIcon className="w-3.5 h-3.5 text-slate-950" />
                    </span>
                    <span>WhatsApp Quote</span>
                    <ArrowUpRight className="w-3.5 h-3.5 opacity-75 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* End Modals */}
    </div>
  );
}
