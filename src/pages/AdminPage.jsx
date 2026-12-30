import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Building2,
  Truck,
  Inbox,
  Plus,
  Pencil,
  Trash2,
  LogOut,
  Upload,
  ArrowLeft,
  Lock,
  Eye,
  EyeOff,
  X,
  Search,
  Phone,
  Mail,
  MapPin,
  CheckCircle2,
  Sparkles,
  Settings,
  Save,
  FileText,
  Download
} from 'lucide-react';
import { api, getAdminToken, setAdminToken } from '../api';
import { formatSLPhone, isValidSLPhone, normalizeSLToWhatsApp } from '../utils/slPhone';

const EMPTY_PROJECT = {
  title: '',
  category: 'Commercial',
  status: 'Completed',
  year: '2026',
  location: '',
  area: '',
  value: '',
  duration: '',
  structuralSystem: '',
  image: '/assets/images/project-1.jpg',
  gallery: [],
  summary: ''
};

const EMPTY_MACHINE = {
  name: '',
  brand: '',
  category: 'Earthmoving',
  availability: 'Available Today',
  condition: 'Certified Fleet Unit',
  operatorIncluded: 'Operator Included',
  image: '/assets/images/machine-excavator.jpg',
  rentDailyLKR: 0,
  rentMonthlyLKR: 0,
  buyPriceLKR: 0,
  weight: '',
  power: '',
  capacity: ''
};

function normalizeOperatorStatus(raw) {
  const val = String(raw || '').toLowerCase();
  if (val.includes('not')) return 'Operator Not Included';
  if (val.includes('included')) return 'Operator Included';
  if (val.includes('optional')) return 'Operator Optional';
  return 'Operator Included';
}

const DEFAULT_SITE_DETAILS = {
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

const INPUT_CLASS =
  'w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 placeholder:text-slate-400 text-sm focus:bg-white focus:border-sky-500 focus:ring-2 focus:ring-sky-500/15 outline-none transition';

export default function AdminPage() {
  const [token, setToken] = useState(getAdminToken());
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [authError, setAuthError] = useState('');
  const [authChecking, setAuthChecking] = useState(false);

  const [tab, setTab] = useState('projects'); // 'projects' | 'machinery' | 'inquiries' | 'settings'
  const [search, setSearch] = useState('');
  const [projects, setProjects] = useState([]);
  const [machinery, setMachinery] = useState([]);
  const [inquiries, setInquiries] = useState([]);
  const [siteForm, setSiteForm] = useState(DEFAULT_SITE_DETAILS);
  const [savingSettings, setSavingSettings] = useState(false);
  const [toast, setToast] = useState('');

  // Project Modal State
  const [projModalOpen, setProjModalOpen] = useState(false);
  const [editingProjId, setEditingProjId] = useState(null);
  const [projForm, setProjForm] = useState(EMPTY_PROJECT);
  const [galleryUrlInput, setGalleryUrlInput] = useState('');

  // Machinery Modal State
  const [machModalOpen, setMachModalOpen] = useState(false);
  const [editingMachId, setEditingMachId] = useState(null);
  const [machForm, setMachForm] = useState(EMPTY_MACHINE);
  const [uploading, setUploading] = useState(false);

  function showToast(msg) {
    setToast(msg);
    setTimeout(() => setToast((p) => (p === msg ? '' : p)), 3000);
  }

  function notifyPublicTabs() {
    if (typeof BroadcastChannel !== 'undefined') {
      const bc = new BroadcastChannel('ekvin_live_sync');
      bc.postMessage({ updated: Date.now() });
      bc.close();
    }
  }

  const loadAll = useCallback(async () => {
    try {
      const [p, m, inq, settings] = await Promise.all([
        api.getProjects(),
        api.getMachinery(),
        api.getInquiries(),
        api.getSettings().catch(() => null)
      ]);
      setProjects(p);
      setMachinery(m);
      setInquiries(inq);
      if (settings) {
        setSiteForm((prev) => ({ ...prev, ...settings }));
      }
    } catch (err) {
      if (err.message.toLowerCase().includes('unauthorized')) {
        setAdminToken('');
        setToken('');
      } else {
        showToast(err.message);
      }
    }
  }, []);

  useEffect(() => {
    if (!token) return;
    loadAll();

    let es;
    try {
      es = new EventSource('/api/events');
      es.onmessage = (e) => {
        try {
          const msg = JSON.parse(e.data);
          if (msg.type === 'projects' || msg.type === 'machinery' || msg.type === 'inquiries' || msg.type === 'settings') {
            loadAll();
          }
        } catch {}
      };
    } catch {}

    return () => es?.close();
  }, [token, loadAll]);

  async function handlePasswordLogin(e) {
    e.preventDefault();
    if (!password) return;
    setAuthChecking(true);
    setAuthError('');
    try {
      const res = await api.loginWithPassword(password);
      setAdminToken(res.token);
      setToken(res.token);
      setPassword('');
    } catch (err) {
      setAuthError(err.message || 'Incorrect Admin Password');
    } finally {
      setAuthChecking(false);
    }
  }

  function handleLogout() {
    setAdminToken('');
    setToken('');
    setPassword('');
  }

  async function handleImageUpload(file, onSuccess) {
    if (!file) return;
    setUploading(true);
    try {
      const { url } = await api.uploadImage(file);
      onSuccess(url);
      showToast('Image uploaded successfully!');
    } catch (err) {
      showToast(`Upload failed: ${err.message}`);
    } finally {
      setUploading(false);
    }
  }

  async function handleMultiGalleryUpload(files) {
    if (!files || files.length === 0) return;
    setUploading(true);
    try {
      const uploadedUrls = [];
      for (const file of Array.from(files)) {
        const { url } = await api.uploadImage(file);
        uploadedUrls.push(url);
      }
      setProjForm((f) => ({ ...f, gallery: [...(f.gallery || []), ...uploadedUrls] }));
      showToast(`Uploaded ${uploadedUrls.length} gallery image(s)!`);
    } catch (err) {
      showToast(`Upload failed: ${err.message}`);
    } finally {
      setUploading(false);
    }
  }

  async function saveProject(e) {
    e.preventDefault();
    try {
      if (editingProjId) {
        await api.updateProject(editingProjId, projForm);
        showToast('Project updated & synced live!');
      } else {
        await api.createProject(projForm);
        showToast('New project published live!');
      }
      setProjModalOpen(false);
      setEditingProjId(null);
      setProjForm(EMPTY_PROJECT);
      notifyPublicTabs();
      loadAll();
    } catch (err) {
      showToast(err.message);
    }
  }

  async function removeProject(id) {
    if (!window.confirm('Delete this project from MongoDB?')) return;
    await api.deleteProject(id);
    showToast('Project deleted & synced live');
    notifyPublicTabs();
    loadAll();
  }

  async function saveMachine(e) {
    e.preventDefault();
    const payload = {
      name: machForm.name,
      brand: machForm.brand,
      category: machForm.category,
      modes: ['rent', 'buy'],
      availability: machForm.availability,
      condition: machForm.condition,
      image: machForm.image,
      rentDailyLKR: Number(machForm.rentDailyLKR) || 0,
      rentMonthlyLKR: Number(machForm.rentMonthlyLKR) || 0,
      buyPriceLKR: Number(machForm.buyPriceLKR) || 0,
      specs: [
        { label: 'Engine Power', value: machForm.power || '150 HP', pct: 80 },
        { label: 'Op. Weight', value: machForm.weight || '20 Ton', pct: 78 },
        { label: 'Capacity', value: machForm.capacity || 'Standard', pct: 84 }
      ],
      details: {
        weight: machForm.weight,
        power: machForm.power,
        capacity: machForm.capacity,
        fuel: 'Diesel',
        operatorIncluded: machForm.operatorIncluded || 'Operator Included'
      }
    };

    try {
      if (editingMachId) {
        await api.updateMachinery(editingMachId, payload);
        showToast('Machinery updated & synced live!');
      } else {
        await api.createMachinery(payload);
        showToast('New machinery published live!');
      }
      setMachModalOpen(false);
      setEditingMachId(null);
      setMachForm(EMPTY_MACHINE);
      notifyPublicTabs();
      loadAll();
    } catch (err) {
      showToast(err.message);
    }
  }

  async function removeMachine(id) {
    if (!window.confirm('Delete this machinery unit from MongoDB?')) return;
    await api.deleteMachinery(id);
    showToast('Machinery deleted & synced live');
    notifyPublicTabs();
    loadAll();
  }

  async function handlePdfUpload(file) {
    if (!file) return;
    setUploading(true);
    try {
      const { url, fileName } = await api.uploadPdf(file);
      const nextForm = {
        ...siteForm,
        companyProfileUrl: url,
        companyProfileName: fileName || 'Ekvin-Company-Profile.pdf'
      };
      setSiteForm(nextForm);
      await api.updateSettings(nextForm);
      notifyPublicTabs();
      showToast('Company Profile PDF uploaded & published live!');
    } catch (err) {
      showToast(`PDF upload failed: ${err.message}`);
    } finally {
      setUploading(false);
    }
  }

  async function handlePdfRemove() {
    if (!window.confirm('Remove Company Profile PDF from the website?')) return;
    setUploading(true);
    try {
      const nextForm = { ...siteForm, companyProfileUrl: '', companyProfileName: '' };
      setSiteForm(nextForm);
      await api.updateSettings(nextForm);
      notifyPublicTabs();
      showToast('Company Profile PDF removed.');
    } catch (err) {
      showToast(err.message);
    } finally {
      setUploading(false);
    }
  }

  async function saveSiteDetails(e) {
    e.preventDefault();
    if (
      !isValidSLPhone(siteForm.whatsappNumber) ||
      !isValidSLPhone(siteForm.whatsappDisplay) ||
      !isValidSLPhone(siteForm.hotline)
    ) {
      showToast('Please enter valid Sri Lankan phone numbers (e.g. 077 890 4422 or +94 77 890 4422).');
      return;
    }
    setSavingSettings(true);
    try {
      const payload = {
        ...siteForm,
        whatsappNumber: normalizeSLToWhatsApp(siteForm.whatsappNumber)
      };
      const updated = await api.updateSettings(payload);
      setSiteForm((prev) => ({ ...prev, ...updated }));
      showToast('Site details updated & synced live!');
      notifyPublicTabs();
    } catch (err) {
      showToast(err.message);
    } finally {
      setSavingSettings(false);
    }
  }

  const q = search.trim().toLowerCase();
  const filteredProjects = useMemo(
    () =>
      !q
        ? projects
        : projects.filter((p) =>
            `${p.title} ${p.location} ${p.category} ${p.status} ${p.year}`.toLowerCase().includes(q)
          ),
    [projects, q]
  );

  const filteredMachinery = useMemo(
    () =>
      !q
        ? machinery
        : machinery.filter((m) =>
            `${m.name} ${m.brand} ${m.category} ${m.condition} ${m.availability}`.toLowerCase().includes(q)
          ),
    [machinery, q]
  );

  const filteredInquiries = useMemo(
    () =>
      !q
        ? inquiries
        : inquiries.filter((i) =>
            `${i.name} ${i.email} ${i.phone} ${i.type} ${i.message} ${i.status}`.toLowerCase().includes(q)
          ),
    [inquiries, q]
  );

  const ongoingCount = projects.filter((p) => p.status === 'Ongoing').length;
  const newInquiryCount = inquiries.filter((i) => i.status === 'New').length;

  // ========================================================================
  // ADMIN PASSWORD LOGIN SCREEN (LIGHT ARCHITECTURAL THEME)
  // ========================================================================
  if (!token) {
    return (
      <div
        className="min-h-screen bg-[#f4f7fb] text-slate-900 flex items-center justify-center p-6 relative overflow-hidden"
        style={{
          backgroundImage:
            'radial-gradient(circle at 20% 15%, rgba(14,165,233,0.12), transparent 45%), radial-gradient(circle at 82% 85%, rgba(245,158,11,0.1), transparent 45%), linear-gradient(rgba(15,23,42,0.035) 1px, transparent 1px), linear-gradient(90deg, rgba(15,23,42,0.035) 1px, transparent 1px)',
          backgroundSize: '100% 100%, 100% 100%, 48px 48px, 48px 48px'
        }}
      >
        <motion.div
          initial={{ opacity: 0, y: 20, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.35 }}
          className="relative w-full max-w-sm p-8 rounded-3xl bg-white/95 backdrop-blur-xl border border-slate-200/90 shadow-[0_24px_70px_rgba(4,28,68,0.12)]"
        >
          <div className="absolute top-0 inset-x-8 h-[3px] rounded-b-full bg-gradient-to-r from-blue-600 via-sky-400 to-amber-400" />

          <div className="flex justify-center mb-5">
            <motion.img
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              whileHover={{ scale: 1.05 }}
              src="/assets/logo/ekvin-logo.png"
              alt="Ekvin Construction"
              className="h-16 sm:h-20 w-auto object-contain"
            />
          </div>

          <div className="text-center mb-6">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-sky-50 border border-sky-200 font-mono text-[10px] font-bold tracking-widest text-sky-700 mb-2">
              <Lock className="w-3 h-3" /> RESTRICTED COMMAND ACCESS
            </span>
            <h1 className="text-2xl font-extrabold text-[#041c44]">Admin Login</h1>
            <p className="text-xs text-slate-500 mt-1">Enter your administrator password to continue</p>
          </div>

          <motion.form
            onSubmit={handlePasswordLogin}
            animate={authError ? { x: [-8, 8, -6, 6, 0] } : { x: 0 }}
            transition={{ duration: 0.35 }}
            className="space-y-4 mb-6"
          >
            <div>
              <label className="block font-mono text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoFocus
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setAuthError('');
                  }}
                  placeholder="Enter admin password"
                  className="w-full pl-10 pr-11 py-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 placeholder:text-slate-400 text-sm focus:bg-white focus:border-sky-500 focus:ring-2 focus:ring-sky-500/15 outline-none transition"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700 transition"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {authError && (
              <div className="text-center text-xs font-semibold text-rose-600 bg-rose-50 border border-rose-200 py-2 px-3 rounded-xl">
                {authError}
              </div>
            )}

            <button
              type="submit"
              disabled={authChecking || !password}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-[#041c44] via-blue-700 to-sky-600 hover:brightness-110 disabled:opacity-60 text-white font-bold text-sm shadow-lg shadow-sky-900/15 transition"
            >
              {authChecking ? 'Verifying...' : 'Sign In to Command Desk'}
            </button>
          </motion.form>

          <div className="pt-4 border-t border-slate-200 flex items-center justify-between text-xs text-slate-500">
            <Link to="/" className="hover:text-sky-600 font-semibold inline-flex items-center gap-1 transition">
              <ArrowLeft className="w-3.5 h-3.5" /> Back to Website
            </Link>
            <span className="font-mono text-[10px] text-slate-400">Encrypted JWT</span>
          </div>
        </motion.div>
      </div>
    );
  }

  // ========================================================================
  // AUTHENTICATED ADMIN DASHBOARD (LIGHT ARCHITECTURAL THEME)
  // ========================================================================
  return (
    <div className="min-h-screen bg-[#f4f7fb] text-slate-900 pb-20">
      {/* Live Toast */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: -14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -14 }}
            className="fixed top-6 right-6 z-[70] inline-flex items-center gap-2 px-4 py-3 rounded-2xl bg-[#041c44] text-white border border-sky-400/40 text-sm font-medium shadow-2xl"
          >
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{toast}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Top Navigation Bar */}
      <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-xl border-b border-slate-200/90 shadow-[0_4px_20px_rgba(4,28,68,0.04)]">
        <div className="mx-auto w-[min(1360px,94vw)] h-20 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <Link to="/" className="inline-flex items-center shrink-0">
              <motion.img
                whileHover={{ scale: 1.05 }}
                src="/assets/logo/ekvin-logo.png"
                alt="Ekvin Construction"
                className="h-12 sm:h-14 w-auto object-contain"
              />
            </Link>
            <div className="hidden md:flex items-center gap-2 pl-4 border-l border-slate-200">
              <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                LIVE SYNC · MONGODB
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-slate-100 hover:bg-sky-50 border border-slate-200 hover:border-sky-300 text-slate-700 hover:text-[#041c44] text-xs font-semibold transition"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> View Live Site
            </Link>
            <button
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 text-xs font-semibold transition"
            >
              <LogOut className="w-3.5 h-3.5" /> Logout
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto w-[min(1360px,94vw)] pt-8">
        {/* Executive Title Row */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-7">
          <div>
            <div className="inline-flex items-center gap-2 font-mono text-[11px] font-bold tracking-[0.18em] uppercase text-sky-700 mb-1.5">
              <Sparkles className="w-3.5 h-3.5 text-amber-500" />
              EKVIN COMMAND DESK
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#041c44]">
              Projects, Fleet &amp; Inquiries Manager
            </h1>
          </div>

          {/* Quick Live Search */}
          <div className="relative w-full md:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={`Search ${tab}...`}
              className="w-full pl-10 pr-4 py-2.5 rounded-full bg-white border border-slate-200 text-sm text-slate-800 placeholder:text-slate-400 shadow-sm focus:border-sky-500 focus:ring-2 focus:ring-sky-500/15 outline-none transition"
            />
          </div>
        </div>

        {/* KPI Row */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-8">
          <div className="relative overflow-hidden p-5 rounded-2xl bg-white border border-slate-200/90 shadow-sm">
            <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-blue-600 to-sky-400" />
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="font-mono text-[11px] font-bold tracking-wider uppercase text-sky-700 mb-1">
                  LIVE PROJECTS
                </div>
                <div className="font-display text-4xl font-extrabold text-[#041c44]">{projects.length}</div>
                <div className="text-xs text-slate-500 mt-1">
                  {ongoingCount} Ongoing · {projects.length - ongoingCount} Completed
                </div>
              </div>
              <div className="w-11 h-11 rounded-2xl bg-sky-50 border border-sky-100 text-sky-600 flex items-center justify-center shrink-0">
                <Building2 className="w-5 h-5" />
              </div>
            </div>
          </div>

          <div className="relative overflow-hidden p-5 rounded-2xl bg-white border border-slate-200/90 shadow-sm">
            <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-amber-500 to-yellow-400" />
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="font-mono text-[11px] font-bold tracking-wider uppercase text-amber-700 mb-1">
                  RENT &amp; BUY FLEET
                </div>
                <div className="font-display text-4xl font-extrabold text-[#041c44]">{machinery.length}</div>
                <div className="text-xs text-slate-500 mt-1">WhatsApp quote enabled</div>
              </div>
              <div className="w-11 h-11 rounded-2xl bg-amber-50 border border-amber-100 text-amber-600 flex items-center justify-center shrink-0">
                <Truck className="w-5 h-5" />
              </div>
            </div>
          </div>

          <div className="relative overflow-hidden p-5 rounded-2xl bg-white border border-slate-200/90 shadow-sm">
            <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-emerald-500 to-teal-400" />
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="font-mono text-[11px] font-bold tracking-wider uppercase text-emerald-700 mb-1">
                  CLIENT INQUIRIES
                </div>
                <div className="font-display text-4xl font-extrabold text-[#041c44]">{inquiries.length}</div>
                <div className="text-xs text-slate-500 mt-1">
                  <span className={newInquiryCount > 0 ? 'text-emerald-700 font-semibold' : ''}>
                    {newInquiryCount} New
                  </span>{' '}
                  awaiting response
                </div>
              </div>
              <div className="w-11 h-11 rounded-2xl bg-emerald-50 border border-emerald-100 text-emerald-600 flex items-center justify-center shrink-0">
                <Inbox className="w-5 h-5" />
              </div>
            </div>
          </div>
        </div>

        {/* Navigation Tabs + Add Button */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-7">
          <div className="inline-flex p-1.5 rounded-2xl bg-white border border-slate-200 shadow-sm gap-1">
            {[
              { id: 'projects', label: 'Projects', icon: <Building2 className="w-4 h-4" /> },
              { id: 'machinery', label: 'Machinery (Rent & Buy)', icon: <Truck className="w-4 h-4" /> },
              { id: 'inquiries', label: `Inquiries (${inquiries.length})`, icon: <Inbox className="w-4 h-4" /> },
              { id: 'settings', label: 'Site Details', icon: <Settings className="w-4 h-4" /> }
            ].map((t) => (
              <button
                key={t.id}
                onClick={() => {
                  setTab(t.id);
                  setSearch('');
                }}
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition ${
                  tab === t.id
                    ? 'bg-gradient-to-r from-[#041c44] via-blue-700 to-sky-600 text-white shadow-md shadow-sky-900/15'
                    : 'text-slate-600 hover:text-[#041c44] hover:bg-slate-50'
                }`}
              >
                {t.icon} {t.label}
              </button>
            ))}
          </div>

          {tab === 'projects' && (
            <button
              onClick={() => {
                setEditingProjId(null);
                setProjForm(EMPTY_PROJECT);
                setProjModalOpen(true);
              }}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-gradient-to-r from-[#d99b18] via-[#eab308] to-[#f59e0b] hover:brightness-105 text-slate-950 font-bold text-sm shadow-md shadow-amber-500/20 transition"
            >
              <Plus className="w-4 h-4" /> Add New Project
            </button>
          )}

          {tab === 'machinery' && (
            <button
              onClick={() => {
                setEditingMachId(null);
                setMachForm(EMPTY_MACHINE);
                setMachModalOpen(true);
              }}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-gradient-to-r from-[#d99b18] via-[#eab308] to-[#f59e0b] hover:brightness-105 text-slate-950 font-bold text-sm shadow-md shadow-amber-500/20 transition"
            >
              <Plus className="w-4 h-4" /> Add New Machinery
            </button>
          )}
        </div>

        {/* TAB 1: PROJECTS LIST */}
        {tab === 'projects' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredProjects.map((p) => (
              <div
                key={p._id}
                className="group rounded-2xl overflow-hidden bg-white border border-slate-200/90 hover:border-sky-300 shadow-sm hover:shadow-lg transition-all flex flex-col"
              >
                <div className="relative h-44 overflow-hidden bg-slate-100">
                  <img
                    src={p.image}
                    alt={p.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-[#041c44]/85 backdrop-blur text-white font-mono text-[10px] font-bold uppercase tracking-wider">
                    {p.category}
                  </span>
                  <span
                    className={`absolute top-3 right-3 px-2.5 py-1 rounded-full font-mono text-[10px] font-bold backdrop-blur ${
                      p.status === 'Ongoing'
                        ? 'bg-amber-400 text-slate-950'
                        : 'bg-emerald-600/90 text-white'
                    }`}
                  >
                    {p.status} · {p.year}
                  </span>
                </div>
                <div className="p-5 flex-1 flex flex-col">
                  <h3 className="font-bold text-lg text-[#041c44] mb-1 leading-snug">{p.title}</h3>
                  <p className="inline-flex items-center gap-1.5 text-xs text-slate-500 mb-4">
                    <MapPin className="w-3.5 h-3.5 text-sky-600 shrink-0" />
                    <span className="truncate">
                      {p.location} {p.area ? `· ${p.area}` : ''}
                    </span>
                  </p>
                  <div className="mt-auto pt-3 border-t border-slate-100 flex gap-2">
                    <button
                      onClick={() => {
                        setEditingProjId(p._id);
                        setProjForm({
                          title: p.title,
                          category: p.category,
                          status: p.status,
                          year: p.year,
                          location: p.location,
                          area: p.area,
                          value: p.value,
                          duration: p.duration,
                          structuralSystem: p.structuralSystem,
                          image: p.image,
                          gallery: p.gallery || [],
                          summary: p.summary
                        });
                        setGalleryUrlInput('');
                        setProjModalOpen(true);
                      }}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 rounded-xl bg-slate-100 hover:bg-sky-50 border border-slate-200 hover:border-sky-300 text-slate-700 hover:text-[#041c44] text-xs font-semibold transition"
                    >
                      <Pencil className="w-3.5 h-3.5" /> Edit
                    </button>
                    <button
                      onClick={() => removeProject(p._id)}
                      className="inline-flex items-center justify-center px-3 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-600 text-xs transition"
                      title="Delete project"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* TAB 2: MACHINERY LIST */}
        {tab === 'machinery' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredMachinery.map((m) => {
              const opStatus = normalizeOperatorStatus(m.details?.operatorIncluded);
              return (
                <div
                  key={m._id}
                  className="group rounded-2xl overflow-hidden bg-white border border-slate-200/90 hover:border-amber-300 shadow-sm hover:shadow-lg transition-all flex flex-col"
                >
                  <div className="relative h-44 overflow-hidden bg-slate-100">
                    <img
                      src={m.image}
                      alt={m.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <span className="absolute top-3 left-3 px-2.5 py-1 rounded-md bg-amber-400 text-slate-950 font-mono text-[10px] font-bold uppercase tracking-wider">
                      {m.category}
                    </span>
                    <span className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-emerald-600/90 text-white font-mono text-[10px] font-bold backdrop-blur">
                      {m.availability || 'Available'}
                    </span>
                  </div>
                  <div className="p-5 flex-1 flex flex-col">
                    <div className="font-mono text-[11px] font-semibold text-slate-500 mb-0.5">{m.brand}</div>
                    <h3 className="font-bold text-lg text-[#041c44] mb-3 leading-snug">{m.name}</h3>
                    <div className="grid grid-cols-2 gap-2.5 text-xs bg-slate-50 p-3 rounded-xl border border-slate-200/80 mb-4">
                      <div>
                        <span className="font-mono text-[10px] uppercase text-slate-400 block mb-0.5">Operator</span>
                        <strong
                          className={
                            opStatus === 'Operator Not Included'
                              ? 'text-rose-600'
                              : opStatus === 'Operator Included'
                                ? 'text-emerald-700'
                                : 'text-sky-700'
                          }
                        >
                          {opStatus}
                        </strong>
                      </div>
                      <div>
                        <span className="font-mono text-[10px] uppercase text-slate-400 block mb-0.5">Condition</span>
                        <strong className="text-amber-700 truncate block">{m.condition || 'Fleet Ready'}</strong>
                      </div>
                    </div>
                    <div className="mt-auto pt-3 border-t border-slate-100 flex gap-2">
                      <button
                        onClick={() => {
                          setEditingMachId(m._id);
                          setMachForm({
                            name: m.name,
                            brand: m.brand,
                            category: m.category,
                            availability: m.availability,
                            condition: m.condition,
                            operatorIncluded: opStatus,
                            image: m.image,
                            rentDailyLKR: m.rentDailyLKR || 0,
                            rentMonthlyLKR: m.rentMonthlyLKR || 0,
                            buyPriceLKR: m.buyPriceLKR || 0,
                            weight: m.details?.weight || '',
                            power: m.details?.power || '',
                            capacity: m.details?.capacity || ''
                          });
                          setMachModalOpen(true);
                        }}
                        className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 rounded-xl bg-slate-100 hover:bg-sky-50 border border-slate-200 hover:border-sky-300 text-slate-700 hover:text-[#041c44] text-xs font-semibold transition"
                      >
                        <Pencil className="w-3.5 h-3.5" /> Edit
                      </button>
                      <button
                        onClick={() => removeMachine(m._id)}
                        className="inline-flex items-center justify-center px-3 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-600 text-xs transition"
                        title="Delete machinery"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* TAB 3: CLIENT INQUIRIES */}
        {tab === 'inquiries' && (
          <div className="space-y-4">
            {filteredInquiries.length === 0 ? (
              <div className="p-14 text-center rounded-2xl bg-white border border-slate-200 text-slate-500 shadow-sm">
                No client inquiries yet. Inquiries submitted from the website will appear here in real time.
              </div>
            ) : (
              filteredInquiries.map((inq) => (
                <div
                  key={inq._id}
                  className="p-5 rounded-2xl bg-white border border-slate-200/90 shadow-sm flex flex-col md:flex-row justify-between gap-4"
                >
                  <div className="space-y-2 flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-sky-50 border border-sky-200 text-sky-700">
                        {inq.type}
                      </span>
                      <span className="font-mono text-[11px] text-slate-400">
                        {new Date(inq.createdAt).toLocaleString()}
                      </span>
                    </div>
                    <h4 className="font-bold text-lg text-[#041c44]">{inq.name}</h4>
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600">
                      <a href={`tel:${inq.phone}`} className="inline-flex items-center gap-1 hover:text-sky-600">
                        <Phone className="w-3.5 h-3.5 text-amber-600" /> {inq.phone}
                      </a>
                      <a href={`mailto:${inq.email}`} className="inline-flex items-center gap-1 hover:text-sky-600">
                        <Mail className="w-3.5 h-3.5 text-sky-600" /> {inq.email}
                      </a>
                    </div>
                    <pre className="whitespace-pre-wrap font-sans text-sm text-slate-700 bg-slate-50 p-3.5 rounded-xl border border-slate-200/80 mt-2">
                      {inq.message}
                    </pre>
                  </div>
                  <div className="flex md:flex-col items-end justify-between gap-2 shrink-0">
                    <select
                      value={inq.status}
                      onChange={async (e) => {
                        await api.updateInquiryStatus(inq._id, e.target.value);
                        showToast('Status updated');
                        loadAll();
                      }}
                      className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 focus:border-sky-500 text-xs font-semibold text-[#041c44] outline-none"
                    >
                      <option value="New">New</option>
                      <option value="In Progress">In Progress</option>
                      <option value="Quoted">Quoted</option>
                      <option value="Closed">Closed</option>
                    </select>
                    <button
                      onClick={async () => {
                        if (!window.confirm('Delete inquiry?')) return;
                        await api.deleteInquiry(inq._id);
                        loadAll();
                      }}
                      className="px-3.5 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-600 text-xs font-semibold transition"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* TAB 4: SITE DETAILS EDITOR */}
        {tab === 'settings' && (
          <form onSubmit={saveSiteDetails} className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Contact & WhatsApp Card */}
              <div className="p-6 rounded-2xl bg-white border border-slate-200/90 shadow-sm space-y-4">
                <div className="pb-3 border-b border-slate-100">
                  <div className="font-mono text-[10px] font-bold uppercase tracking-widest text-sky-700">
                    CONTACT &amp; WHATSAPP DESK
                  </div>
                  <h3 className="text-lg font-extrabold text-[#041c44]">Phone, Email &amp; Address</h3>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block font-mono text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                      WhatsApp Number (SL Format)
                    </label>
                    <div className="relative">
                      <input
                        required
                        type="tel"
                        inputMode="tel"
                        placeholder="94778904422 or 0778904422"
                        value={siteForm.whatsappNumber || ''}
                        onChange={(e) =>
                          setSiteForm({
                            ...siteForm,
                            whatsappNumber: formatSLPhone(e.target.value, { digitsOnly: true })
                          })
                        }
                        className={`${INPUT_CLASS} pr-9 ${
                          isValidSLPhone(siteForm.whatsappNumber) ? 'border-emerald-500 focus:border-emerald-500' : ''
                        }`}
                      />
                      {isValidSLPhone(siteForm.whatsappNumber) && (
                        <CheckCircle2 className="w-4 h-4 text-emerald-500 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                      )}
                    </div>
                  </div>
                  <div>
                    <label className="block font-mono text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                      WhatsApp Display Label
                    </label>
                    <div className="relative">
                      <input
                        required
                        type="tel"
                        inputMode="tel"
                        placeholder="+94 77 890 4422"
                        value={siteForm.whatsappDisplay || ''}
                        onChange={(e) =>
                          setSiteForm({
                            ...siteForm,
                            whatsappDisplay: formatSLPhone(e.target.value),
                            whatsappNumber: isValidSLPhone(e.target.value)
                              ? normalizeSLToWhatsApp(e.target.value)
                              : siteForm.whatsappNumber
                          })
                        }
                        className={`${INPUT_CLASS} pr-9 ${
                          isValidSLPhone(siteForm.whatsappDisplay) ? 'border-emerald-500 focus:border-emerald-500' : ''
                        }`}
                      />
                      {isValidSLPhone(siteForm.whatsappDisplay) && (
                        <CheckCircle2 className="w-4 h-4 text-emerald-500 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                      )}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block font-mono text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                      General Hotline (SL Format)
                    </label>
                    <div className="relative">
                      <input
                        required
                        type="tel"
                        inputMode="tel"
                        placeholder="+94 11 245 8890"
                        value={siteForm.hotline || ''}
                        onChange={(e) => setSiteForm({ ...siteForm, hotline: formatSLPhone(e.target.value) })}
                        className={`${INPUT_CLASS} pr-9 ${
                          isValidSLPhone(siteForm.hotline) ? 'border-emerald-500 focus:border-emerald-500' : ''
                        }`}
                      />
                      {isValidSLPhone(siteForm.hotline) && (
                        <CheckCircle2 className="w-4 h-4 text-emerald-500 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                      )}
                    </div>
                  </div>
                  <div>
                    <label className="block font-mono text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                      Official Email Address
                    </label>
                    <input
                      required
                      type="email"
                      placeholder="ekvinconstruction@gmail.com"
                      value={siteForm.email || ''}
                      onChange={(e) => setSiteForm({ ...siteForm, email: e.target.value })}
                      className={INPUT_CLASS}
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-mono text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                    Head Office &amp; Yard Address
                  </label>
                  <input
                    required
                    placeholder="No. 280, Monaragala Road, Badalkumbura"
                    value={siteForm.address || ''}
                    onChange={(e) => setSiteForm({ ...siteForm, address: e.target.value })}
                    className={INPUT_CLASS}
                  />
                </div>
              </div>

              {/* Brand Credentials & Social Links Card */}
              <div className="p-6 rounded-2xl bg-white border border-slate-200/90 shadow-sm space-y-4">
                <div className="pb-3 border-b border-slate-100">
                  <div className="font-mono text-[10px] font-bold uppercase tracking-widest text-amber-600">
                    CREDENTIALS &amp; FLEET NOTE
                  </div>
                  <h3 className="text-lg font-extrabold text-[#041c44]">Badges, Transport &amp; Socials</h3>
                </div>

                <div>
                  <label className="block font-mono text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                    Hero Top Badge
                  </label>
                  <input
                    placeholder="CIDA CS2 · ISO 9001:2015 · SRI LANKA"
                    value={siteForm.cidaBadge || ''}
                    onChange={(e) => setSiteForm({ ...siteForm, cidaBadge: e.target.value })}
                    className={INPUT_CLASS}
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block font-mono text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                      Footer CIDA Reg Line
                    </label>
                    <input
                      placeholder="CIDA Reg No: CS2-8840 · ISO 9001:2015"
                      value={siteForm.cidaReg || ''}
                      onChange={(e) => setSiteForm({ ...siteForm, cidaReg: e.target.value })}
                      className={INPUT_CLASS}
                    />
                  </div>
                  <div>
                    <label className="block font-mono text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                      HQ Established Line
                    </label>
                    <input
                      placeholder="Badalkumbura, Sri Lanka · Est. 2015"
                      value={siteForm.hqShort || ''}
                      onChange={(e) => setSiteForm({ ...siteForm, hqShort: e.target.value })}
                      className={INPUT_CLASS}
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-mono text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                    Machinery Transport Note
                  </label>
                  <input
                    placeholder="Low-Bed Transport Arranged from Badalkumbura"
                    value={siteForm.transportNote || ''}
                    onChange={(e) => setSiteForm({ ...siteForm, transportNote: e.target.value })}
                    className={INPUT_CLASS}
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-mono text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                      Facebook URL
                    </label>
                    <input
                      placeholder="https://facebook.com/..."
                      value={siteForm.facebookUrl || ''}
                      onChange={(e) => setSiteForm({ ...siteForm, facebookUrl: e.target.value })}
                      className={INPUT_CLASS}
                    />
                  </div>
                  <div>
                    <label className="block font-mono text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                      TikTok URL
                    </label>
                    <input
                      placeholder="https://tiktok.com/@..."
                      value={siteForm.tiktokUrl || ''}
                      onChange={(e) => setSiteForm({ ...siteForm, tiktokUrl: e.target.value })}
                      className={INPUT_CLASS}
                    />
                  </div>
                </div>
                <p className="text-[11px] text-slate-400">
                  Footer displays Facebook, WhatsApp (linked to WhatsApp Number above), and TikTok.
                </p>
              </div>
            </div>

            {/* Company Profile PDF Upload Card */}
            <div className="p-6 rounded-2xl bg-white border border-slate-200/90 shadow-sm space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100">
                <div>
                  <div className="font-mono text-[10px] font-bold uppercase tracking-widest text-sky-700">
                    CORPORATE &amp; TENDER PROFILE
                  </div>
                  <h3 className="text-lg font-extrabold text-[#041c44]">Company Profile PDF Download</h3>
                </div>
                {siteForm.companyProfileUrl ? (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 font-mono text-[11px] font-bold text-emerald-700">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Active on Website
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 border border-slate-200 font-mono text-[11px] font-semibold text-slate-500">
                    Hidden (No PDF uploaded)
                  </span>
                )}
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-2xl bg-slate-50 border border-dashed border-slate-300">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-11 h-11 rounded-xl bg-sky-100 text-sky-700 flex items-center justify-center shrink-0">
                    <FileText className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-bold text-[#041c44] truncate">
                      {siteForm.companyProfileUrl
                        ? siteForm.companyProfileName || 'Ekvin-Construction-Company-Profile.pdf'
                        : 'No Company Profile PDF uploaded'}
                    </div>
                    <div className="text-xs text-slate-500">
                      {siteForm.companyProfileUrl
                        ? 'Live on website — clients can download directly'
                        : 'Upload a PDF file (Max 20MB) to show the download button on the site'}
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <label className="cursor-pointer inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#041c44] to-sky-600 hover:brightness-110 text-white text-xs font-bold shadow-sm transition">
                    <Upload className="w-4 h-4" />
                    <span>
                      {uploading
                        ? 'Uploading...'
                        : siteForm.companyProfileUrl
                          ? 'Replace PDF'
                          : 'Upload PDF'}
                    </span>
                    <input
                      type="file"
                      accept="application/pdf,.pdf"
                      className="hidden"
                      onChange={(e) => {
                        handlePdfUpload(e.target.files?.[0]);
                        e.target.value = '';
                      }}
                    />
                  </label>

                  {siteForm.companyProfileUrl && (
                    <>
                      <a
                        href={siteForm.companyProfileUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-white hover:bg-slate-100 border border-slate-200 text-[#041c44] text-xs font-bold transition"
                      >
                        <Download className="w-3.5 h-3.5" /> Preview
                      </a>
                      <button
                        type="button"
                        disabled={uploading}
                        onClick={handlePdfRemove}
                        className="inline-flex items-center gap-1 px-3 py-2.5 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-600 text-xs font-bold transition"
                      >
                        <Trash2 className="w-3.5 h-3.5" /> Remove
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={savingSettings}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-gradient-to-r from-[#041c44] via-blue-700 to-sky-600 hover:brightness-110 disabled:opacity-60 text-white font-bold text-sm shadow-lg shadow-sky-900/15 transition"
              >
                <Save className="w-4 h-4" />
                <span>{savingSettings ? 'Saving Details...' : 'Save Site Details Live'}</span>
              </button>
            </div>
          </form>
        )}
      </main>

      {/* ====================================================================
          ADD / EDIT PROJECT MODAL (LIGHT ARCHITECTURAL THEME)
          ==================================================================== */}
      {projModalOpen && (
        <div
          onClick={() => setProjModalOpen(false)}
          className="fixed inset-0 z-50 bg-slate-900/55 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl max-h-[90vh] overflow-y-auto no-scrollbar rounded-3xl bg-white border border-slate-200 p-6 shadow-2xl"
          >
            <div className="flex justify-between items-center pb-4 mb-5 border-b border-slate-200">
              <div>
                <div className="font-mono text-[10px] font-bold uppercase tracking-widest text-sky-600">
                  PORTFOLIO MANAGER
                </div>
                <h3 className="text-xl font-extrabold text-[#041c44]">
                  {editingProjId ? 'Edit Project' : 'Add New Project'}
                </h3>
              </div>
              <button
                onClick={() => setProjModalOpen(false)}
                className="p-2 rounded-xl bg-slate-100 hover:bg-rose-50 text-slate-600 hover:text-rose-600 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={saveProject} className="space-y-4 text-sm">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <input
                  required
                  placeholder="Project Title"
                  value={projForm.title}
                  onChange={(e) => setProjForm({ ...projForm, title: e.target.value })}
                  className={INPUT_CLASS}
                />
                <select
                  value={projForm.category}
                  onChange={(e) => setProjForm({ ...projForm, category: e.target.value })}
                  className={INPUT_CLASS}
                >
                  {['Commercial', 'Residential', 'Infrastructure', 'Industrial', 'Hospitality'].map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </select>
                <select
                  value={projForm.status}
                  onChange={(e) => setProjForm({ ...projForm, status: e.target.value })}
                  className={INPUT_CLASS}
                >
                  {['Completed', 'Ongoing', 'Upcoming'].map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
                <input
                  placeholder="Year (e.g. 2026)"
                  value={projForm.year}
                  onChange={(e) => setProjForm({ ...projForm, year: e.target.value })}
                  className={INPUT_CLASS}
                />
                <input
                  required
                  placeholder="Location (e.g. Colombo 03)"
                  value={projForm.location}
                  onChange={(e) => setProjForm({ ...projForm, location: e.target.value })}
                  className={INPUT_CLASS}
                />
                <input
                  placeholder="Scope / Area (e.g. 4.6 km Road / 15,000 sq.ft)"
                  value={projForm.area}
                  onChange={(e) => setProjForm({ ...projForm, area: e.target.value })}
                  className={INPUT_CLASS}
                />
                <input
                  placeholder="Duration (e.g. 18 Months)"
                  value={projForm.duration}
                  onChange={(e) => setProjForm({ ...projForm, duration: e.target.value })}
                  className={INPUT_CLASS}
                />
                <input
                  placeholder="Structural System"
                  value={projForm.structuralSystem}
                  onChange={(e) => setProjForm({ ...projForm, structuralSystem: e.target.value })}
                  className={INPUT_CLASS}
                />
              </div>

              <div className="flex gap-2">
                <input
                  required
                  placeholder="Main Cover Image URL or Upload →"
                  value={projForm.image}
                  onChange={(e) => setProjForm({ ...projForm, image: e.target.value })}
                  className={`flex-1 ${INPUT_CLASS}`}
                />
                <label className="cursor-pointer inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-sky-50 hover:bg-sky-100 border border-sky-200 text-sky-700 text-xs font-bold shrink-0 transition">
                  <Upload className="w-4 h-4" /> {uploading ? '...' : 'Cover'}
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => handleImageUpload(e.target.files?.[0], (url) => setProjForm((f) => ({ ...f, image: url })))}
                  />
                </label>
              </div>

              {/* Multi-Image Project Gallery */}
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-[11px] uppercase text-sky-700 font-bold">
                    Extra Gallery Photos ({(projForm.gallery || []).length})
                  </span>
                  <label className="cursor-pointer inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-50 hover:bg-amber-100 border border-amber-300 text-amber-800 text-xs font-bold transition">
                    <Upload className="w-3.5 h-3.5" /> {uploading ? 'Uploading...' : '+ Upload Multiple Photos'}
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      className="hidden"
                      onChange={(e) => handleMultiGalleryUpload(e.target.files)}
                    />
                  </label>
                </div>

                <div className="flex gap-2">
                  <input
                    placeholder="Or paste extra photo URL & click Add..."
                    value={galleryUrlInput}
                    onChange={(e) => setGalleryUrlInput(e.target.value)}
                    className="flex-1 px-3 py-2 rounded-lg bg-white border border-slate-200 text-xs text-slate-800 outline-none focus:border-sky-500"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const trimmed = galleryUrlInput.trim();
                      if (!trimmed) return;
                      setProjForm((f) => ({ ...f, gallery: [...(f.gallery || []), trimmed] }));
                      setGalleryUrlInput('');
                    }}
                    className="px-3.5 py-2 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold transition"
                  >
                    + Add URL
                  </button>
                </div>

                {(projForm.gallery || []).length > 0 && (
                  <div className="grid grid-cols-4 gap-2 pt-1">
                    {projForm.gallery.map((imgUrl, idx) => (
                      <div key={idx} className="relative group aspect-[4/3] rounded-lg overflow-hidden border border-slate-200">
                        <img src={imgUrl} alt={`Gallery ${idx + 1}`} className="w-full h-full object-cover" />
                        <button
                          type="button"
                          onClick={() =>
                            setProjForm((f) => ({
                              ...f,
                              gallery: f.gallery.filter((_, i) => i !== idx)
                            }))
                          }
                          className="absolute top-1 right-1 w-5 h-5 rounded-full bg-rose-600 text-white text-[10px] font-bold flex items-center justify-center shadow"
                          title="Remove photo"
                        >
                          ✕
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <textarea
                required
                rows={3}
                placeholder="Project Summary..."
                value={projForm.summary}
                onChange={(e) => setProjForm({ ...projForm, summary: e.target.value })}
                className={INPUT_CLASS}
              />
              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-gradient-to-r from-[#041c44] via-blue-700 to-sky-600 hover:brightness-110 text-white font-bold shadow-md transition"
              >
                {editingProjId ? 'Save Changes to MongoDB' : 'Publish Project to MongoDB'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ====================================================================
          ADD / EDIT MACHINERY MODAL (LIGHT ARCHITECTURAL THEME)
          ==================================================================== */}
      {machModalOpen && (
        <div
          onClick={() => setMachModalOpen(false)}
          className="fixed inset-0 z-50 bg-slate-900/55 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl max-h-[90vh] overflow-y-auto no-scrollbar rounded-3xl bg-white border border-slate-200 p-6 shadow-2xl"
          >
            <div className="flex justify-between items-center pb-4 mb-5 border-b border-slate-200">
              <div>
                <div className="font-mono text-[10px] font-bold uppercase tracking-widest text-amber-600">
                  RENT &amp; BUY FLEET MANAGER
                </div>
                <h3 className="text-xl font-extrabold text-[#041c44]">
                  {editingMachId ? 'Edit Machinery Unit' : 'Add New Machinery Unit'}
                </h3>
              </div>
              <button
                onClick={() => setMachModalOpen(false)}
                className="p-2 rounded-xl bg-slate-100 hover:bg-rose-50 text-slate-600 hover:text-rose-600 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={saveMachine} className="space-y-4 text-sm">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <input
                  required
                  placeholder="Machine Name (e.g. CAT 320 GC)"
                  value={machForm.name}
                  onChange={(e) => setMachForm({ ...machForm, name: e.target.value })}
                  className={INPUT_CLASS}
                />
                <input
                  required
                  placeholder="Brand & Year (e.g. Caterpillar · 2025)"
                  value={machForm.brand}
                  onChange={(e) => setMachForm({ ...machForm, brand: e.target.value })}
                  className={INPUT_CLASS}
                />
                <input
                  placeholder="Category (e.g. Earthmoving)"
                  value={machForm.category}
                  onChange={(e) => setMachForm({ ...machForm, category: e.target.value })}
                  className={INPUT_CLASS}
                />
                <input
                  placeholder="Availability (e.g. Available Today)"
                  value={machForm.availability}
                  onChange={(e) => setMachForm({ ...machForm, availability: e.target.value })}
                  className={INPUT_CLASS}
                />
                <input
                  placeholder="Condition (e.g. Brand New / Fleet Ready)"
                  value={machForm.condition}
                  onChange={(e) => setMachForm({ ...machForm, condition: e.target.value })}
                  className={`sm:col-span-2 ${INPUT_CLASS}`}
                />
              </div>

              {/* Operator Included / Not Included Selector */}
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
                <label className="block font-mono text-[11px] font-bold uppercase tracking-wider text-slate-600 mb-2.5">
                  Operator Status
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {['Operator Included', 'Operator Not Included', 'Operator Optional'].map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setMachForm({ ...machForm, operatorIncluded: opt })}
                      className={`py-2.5 px-3 rounded-xl text-xs font-bold border transition ${
                        machForm.operatorIncluded === opt
                          ? opt === 'Operator Not Included'
                            ? 'bg-rose-50 border-rose-400 text-rose-700 shadow-sm'
                            : 'bg-gradient-to-r from-[#041c44] to-sky-600 border-sky-600 text-white shadow-sm'
                          : 'bg-white border-slate-200 text-slate-600 hover:border-sky-400'
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex gap-2">
                <input
                  required
                  placeholder="Image URL or Upload →"
                  value={machForm.image}
                  onChange={(e) => setMachForm({ ...machForm, image: e.target.value })}
                  className={`flex-1 ${INPUT_CLASS}`}
                />
                <label className="cursor-pointer inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-300 text-amber-800 text-xs font-bold shrink-0 transition">
                  <Upload className="w-4 h-4" /> {uploading ? '...' : 'Upload'}
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => handleImageUpload(e.target.files?.[0], (url) => setMachForm((f) => ({ ...f, image: url })))}
                  />
                </label>
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-gradient-to-r from-[#d99b18] via-[#eab308] to-[#f59e0b] hover:brightness-105 text-slate-950 font-bold shadow-md transition"
              >
                {editingMachId ? 'Save Changes to MongoDB' : 'Publish Machinery to MongoDB'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
