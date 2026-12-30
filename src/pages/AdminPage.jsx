import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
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
  ShieldCheck,
  Delete,
  Lock,
  X
} from 'lucide-react';
import { api, getAdminToken, setAdminToken } from '../api';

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

export default function AdminPage() {
  const [token, setToken] = useState(getAdminToken());
  const [pin, setPin] = useState('');
  const [pinError, setPinError] = useState('');
  const [pinChecking, setPinChecking] = useState(false);

  const [tab, setTab] = useState('projects'); // 'projects' | 'machinery' | 'inquiries'
  const [projects, setProjects] = useState([]);
  const [machinery, setMachinery] = useState([]);
  const [inquiries, setInquiries] = useState([]);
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
      const [p, m, inq] = await Promise.all([api.getProjects(), api.getMachinery(), api.getInquiries()]);
      setProjects(p);
      setMachinery(m);
      setInquiries(inq);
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

    // Real-time SSE so new inquiries & updates appear automatically in Admin
    let es;
    try {
      es = new EventSource('/api/events');
      es.onmessage = (e) => {
        try {
          const msg = JSON.parse(e.data);
          if (msg.type === 'projects' || msg.type === 'machinery' || msg.type === 'inquiries') {
            loadAll();
          }
        } catch {}
      };
    } catch {}

    return () => es?.close();
  }, [token, loadAll]);

  const submitPin = useCallback(async (pinValue) => {
    if (pinValue.length !== 6) return;
    setPinChecking(true);
    setPinError('');
    try {
      const res = await api.loginWithPin(pinValue);
      setAdminToken(res.token);
      setToken(res.token);
      setPin('');
    } catch (err) {
      setPinError(err.message || 'Incorrect Security PIN');
      setTimeout(() => setPin(''), 420);
    } finally {
      setPinChecking(false);
    }
  }, []);

  const handleDigit = useCallback(
    (digit) => {
      if (pinChecking) return;
      setPinError('');
      setPin((prev) => {
        if (prev.length >= 6) return prev;
        const next = prev + digit;
        if (next.length === 6) {
          setTimeout(() => submitPin(next), 80);
        }
        return next;
      });
    },
    [pinChecking, submitPin]
  );

  // Keyboard support for PIN Pad
  useEffect(() => {
    if (token) return;
    const onKeyDown = (e) => {
      if (e.key >= '0' && e.key <= '9') {
        handleDigit(e.key);
      } else if (e.key === 'Backspace') {
        setPin((p) => p.slice(0, -1));
        setPinError('');
      } else if (e.key === 'Escape') {
        setPin('');
        setPinError('');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [token, handleDigit]);

  function handleLogout() {
    setAdminToken('');
    setToken('');
    setPin('');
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

  // Machinery Save / Delete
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

  // ========================================================================
  // 6-DIGIT SECURITY PIN LOCK SCREEN
  // ========================================================================
  if (!token) {
    return (
      <div className="min-h-screen bg-[#050810] flex items-center justify-center p-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-sm p-8 rounded-3xl bg-[#0b1120] border border-sky-400/30 shadow-[0_30px_80px_rgba(0,0,0,0.7)]"
        >
          <div className="flex justify-center mb-5">
            <motion.img
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              whileHover={{ scale: 1.06 }}
              src="/assets/logo/ekvin-logo-light.png"
              alt="Ekvin Construction"
              className="ekvin-logo-animated h-20 sm:h-24 w-auto object-contain"
            />
          </div>

          <div className="text-center mb-6">
            <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-sky-400 mb-1">
              <Lock className="w-3.5 h-3.5" /> RESTRICTED COMMAND ACCESS
            </span>
            <h1 className="text-2xl font-extrabold">Enter 6-Digit PIN</h1>
          </div>

          {/* 6 PIN Dots */}
          <motion.div
            animate={pinError ? { x: [-8, 8, -6, 6, 0] } : { x: 0 }}
            transition={{ duration: 0.35 }}
            className="flex justify-center gap-3 mb-5"
          >
            {[0, 1, 2, 3, 4, 5].map((idx) => {
              const filled = idx < pin.length;
              return (
                <div
                  key={idx}
                  className={`w-11 h-12 rounded-xl border flex items-center justify-center font-mono text-xl font-bold transition-all ${
                    pinError
                      ? 'border-rose-500 bg-rose-500/15 text-rose-400'
                      : filled
                        ? 'border-sky-400 bg-sky-500/20 text-white shadow-[0_0_15px_rgba(14,165,233,0.35)]'
                        : 'border-slate-400/20 bg-[#050810] text-slate-600'
                  }`}
                >
                  {filled ? '●' : ''}
                </div>
              );
            })}
          </motion.div>

          {pinError && (
            <div className="text-center text-xs text-rose-400 bg-rose-500/10 border border-rose-500/30 py-2 px-3 rounded-xl mb-4">
              {pinError}
            </div>
          )}

          {/* Interactive Numeric Keypad */}
          <div className="grid grid-cols-3 gap-2.5 mb-6">
            {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((d) => (
              <button
                key={d}
                type="button"
                disabled={pinChecking}
                onClick={() => handleDigit(d)}
                className="h-14 rounded-2xl bg-[#050810] border border-slate-400/15 hover:border-sky-400/60 hover:bg-sky-500/10 active:scale-95 font-display text-xl font-bold text-white transition-all"
              >
                {d}
              </button>
            ))}
            <button
              type="button"
              onClick={() => {
                setPin('');
                setPinError('');
              }}
              className="h-14 rounded-2xl bg-white/[0.03] border border-slate-400/15 hover:border-amber-400/50 font-mono text-xs text-slate-400 hover:text-amber-300 transition"
            >
              CLR
            </button>
            <button
              type="button"
              disabled={pinChecking}
              onClick={() => handleDigit('0')}
              className="h-14 rounded-2xl bg-[#050810] border border-slate-400/15 hover:border-sky-400/60 hover:bg-sky-500/10 active:scale-95 font-display text-xl font-bold text-white transition-all"
            >
              0
            </button>
            <button
              type="button"
              onClick={() => {
                setPin((p) => p.slice(0, -1));
                setPinError('');
              }}
              className="h-14 rounded-2xl bg-white/[0.03] border border-slate-400/15 hover:border-rose-400/50 flex items-center justify-center text-slate-400 hover:text-rose-300 transition"
              aria-label="Backspace"
            >
              <Delete className="w-5 h-5" />
            </button>
          </div>

          <div className="pt-4 border-t border-slate-400/15 flex items-center justify-between text-xs text-slate-400">
            <Link to="/" className="hover:text-sky-400 inline-flex items-center gap-1">
              <ArrowLeft className="w-3.5 h-3.5" /> Website
            </Link>
            <span className="font-mono text-[10px] text-slate-500">Type on keyboard or tap</span>
          </div>
        </motion.div>
      </div>
    );
  }

  // ========================================================================
  // AUTHENTICATED ADMIN DASHBOARD
  // ========================================================================
  return (
    <div className="min-h-screen bg-[#050810] text-slate-100 pb-20">
      {toast && (
        <div className="fixed top-6 right-6 z-50 px-4 py-3 rounded-xl bg-[#090f1d] border border-emerald-400 text-sm shadow-2xl">
          {toast}
        </div>
      )}

      {/* Top Bar */}
      <header className="sticky top-0 z-40 bg-[#090f1d]/90 backdrop-blur-xl border-b border-slate-400/15">
        <div className="mx-auto w-[min(1360px,94vw)] h-20 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <motion.img
              whileHover={{ scale: 1.06 }}
              src="/assets/logo/ekvin-logo-light.png"
              alt="Ekvin"
              className="ekvin-logo-animated h-14 sm:h-16 w-auto object-contain"
            />
            <span className="hidden sm:inline font-mono text-xs px-2.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/40 text-emerald-300">
              ● MONGODB ATLAS CONNECTED
            </span>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/5 border border-slate-400/20 text-xs font-medium hover:border-sky-400"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> View Live Site
            </Link>
            <button
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-300 text-xs font-medium hover:bg-rose-500/25"
            >
              <LogOut className="w-3.5 h-3.5" /> Logout
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto w-[min(1360px,94vw)] pt-10">
        {/* KPI Row */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-8">
          <div className="p-5 rounded-2xl bg-[#0b1120] border border-slate-400/15">
            <div className="font-mono text-xs text-sky-400 mb-1">LIVE PROJECTS IN DB</div>
            <div className="font-display text-4xl font-extrabold">{projects.length}</div>
          </div>
          <div className="p-5 rounded-2xl bg-[#0b1120] border border-slate-400/15">
            <div className="font-mono text-xs text-amber-400 mb-1">HEAVY MACHINERY FLEET</div>
            <div className="font-display text-4xl font-extrabold">{machinery.length}</div>
          </div>
          <div className="p-5 rounded-2xl bg-[#0b1120] border border-slate-400/15">
            <div className="font-mono text-xs text-emerald-400 mb-1">CLIENT INQUIRIES &amp; QUOTES</div>
            <div className="font-display text-4xl font-extrabold">{inquiries.length}</div>
          </div>
        </div>

        {/* Navigation Tabs + Add Button */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
          <div className="inline-flex p-1.5 rounded-2xl bg-[#0b1120] border border-slate-400/15 gap-1">
            {[
              { id: 'projects', label: 'Projects', icon: <Building2 className="w-4 h-4" /> },
              { id: 'machinery', label: 'Machinery (Rent & Buy)', icon: <Truck className="w-4 h-4" /> },
              { id: 'inquiries', label: `Inquiries (${inquiries.length})`, icon: <Inbox className="w-4 h-4" /> }
            ].map((t) => (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition ${
                  tab === t.id
                    ? 'bg-gradient-to-r from-blue-600 to-sky-400 text-white shadow-lg'
                    : 'text-slate-400 hover:text-white'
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
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-400 text-slate-950 font-bold text-sm"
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
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-400 text-slate-950 font-bold text-sm"
            >
              <Plus className="w-4 h-4" /> Add New Machinery
            </button>
          )}
        </div>

        {/* TAB 1: PROJECTS LIST */}
        {tab === 'projects' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {projects.map((p) => (
              <div key={p._id} className="rounded-2xl overflow-hidden bg-[#0b1120] border border-slate-400/15 flex flex-col">
                <img src={p.image} alt={p.title} className="w-full h-44 object-cover" />
                <div className="p-5 flex-1 flex flex-col">
                  <div className="flex justify-between items-center text-[11px] font-mono text-sky-400 mb-1">
                    <span>{p.category} · {p.status}</span>
                    <span className="text-amber-400">{p.year}</span>
                  </div>
                  <h3 className="font-bold text-lg mb-1">{p.title}</h3>
                  <p className="text-xs text-slate-400 mb-4">{p.location} · {p.area}</p>
                  <div className="mt-auto flex gap-2">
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
                      className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 rounded-lg bg-white/5 border border-slate-400/20 text-xs hover:border-sky-400"
                    >
                      <Pencil className="w-3.5 h-3.5" /> Edit
                    </button>
                    <button
                      onClick={() => removeProject(p._id)}
                      className="inline-flex items-center justify-center px-3 py-2 rounded-lg bg-rose-500/15 border border-rose-500/30 text-rose-300 text-xs hover:bg-rose-500/25"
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
            {machinery.map((m) => (
              <div key={m._id} className="rounded-2xl overflow-hidden bg-[#0b1120] border border-slate-400/15 flex flex-col">
                <img src={m.image} alt={m.name} className="w-full h-44 object-cover" />
                <div className="p-5 flex-1 flex flex-col">
                  <div className="font-mono text-[11px] text-amber-400 mb-1">{m.brand} · {m.availability}</div>
                  <h3 className="font-bold text-lg mb-2">{m.name}</h3>
                  <div className="grid grid-cols-2 gap-2 text-xs font-mono bg-[#050810] p-3 rounded-xl border border-slate-400/10 mb-4">
                    <div>
                      <span className="text-slate-500 block">Operator</span>
                      <strong
                        className={
                          normalizeOperatorStatus(m.details?.operatorIncluded) === 'Operator Not Included'
                            ? 'text-rose-400'
                            : 'text-emerald-400'
                        }
                      >
                        {normalizeOperatorStatus(m.details?.operatorIncluded)}
                      </strong>
                    </div>
                    <div>
                      <span className="text-slate-500 block">Condition</span>
                      <strong className="text-amber-400 truncate block">{m.condition || 'Fleet Ready'}</strong>
                    </div>
                  </div>
                  <div className="mt-auto flex gap-2">
                    <button
                      onClick={() => {
                        setEditingMachId(m._id);
                        setMachForm({
                          name: m.name,
                          brand: m.brand,
                          category: m.category,
                          availability: m.availability,
                          condition: m.condition,
                          operatorIncluded: normalizeOperatorStatus(m.details?.operatorIncluded),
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
                      className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 rounded-lg bg-white/5 border border-slate-400/20 text-xs hover:border-sky-400"
                    >
                      <Pencil className="w-3.5 h-3.5" /> Edit
                    </button>
                    <button
                      onClick={() => removeMachine(m._id)}
                      className="inline-flex items-center justify-center px-3 py-2 rounded-lg bg-rose-500/15 border border-rose-500/30 text-rose-300 text-xs hover:bg-rose-500/25"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* TAB 3: CLIENT INQUIRIES */}
        {tab === 'inquiries' && (
          <div className="space-y-4">
            {inquiries.length === 0 ? (
              <div className="p-14 text-center rounded-2xl bg-[#0b1120] border border-slate-400/15 text-slate-400">
                No client inquiries yet. Inquiries submitted from the website will appear here in real time.
              </div>
            ) : (
              inquiries.map((inq) => (
                <div key={inq._id} className="p-5 rounded-2xl bg-[#0b1120] border border-slate-400/15 flex flex-col md:flex-row justify-between gap-4">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-[11px] px-2.5 py-0.5 rounded-full bg-sky-500/20 text-sky-300">{inq.type}</span>
                      <span className="font-mono text-[11px] text-slate-500">
                        {new Date(inq.createdAt).toLocaleString()}
                      </span>
                    </div>
                    <h4 className="font-bold text-lg">{inq.name}</h4>
                    <div className="text-xs text-slate-400">
                      📞 {inq.phone} · ✉️ {inq.email}
                    </div>
                    <pre className="whitespace-pre-wrap font-sans text-sm text-slate-200 bg-[#050810] p-3.5 rounded-xl border border-slate-400/10 mt-2">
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
                      className="px-3 py-2 rounded-lg bg-[#050810] border border-sky-400/40 text-xs text-white"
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
                      className="px-3 py-1.5 rounded-lg bg-rose-500/15 text-rose-300 text-xs hover:bg-rose-500/25"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </main>

      {/* ====================================================================
          ADD / EDIT PROJECT MODAL
          ==================================================================== */}
      {projModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl bg-[#0b1120] border border-sky-400/40 p-6">
            <div className="flex justify-between items-center mb-5">
              <h3 className="text-xl font-bold">{editingProjId ? 'Edit Project' : 'Add New Project'}</h3>
              <button onClick={() => setProjModalOpen(false)} className="p-2 rounded-lg bg-white/5"><X className="w-5 h-5" /></button>
            </div>
            <form onSubmit={saveProject} className="space-y-4 text-sm">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <input required placeholder="Project Title" value={projForm.title} onChange={(e) => setProjForm({ ...projForm, title: e.target.value })} className="px-3.5 py-2.5 rounded-xl bg-[#050810] border border-slate-400/20" />
                <select value={projForm.category} onChange={(e) => setProjForm({ ...projForm, category: e.target.value })} className="px-3.5 py-2.5 rounded-xl bg-[#050810] border border-slate-400/20">
                  {['Commercial', 'Residential', 'Infrastructure', 'Industrial', 'Hospitality'].map((c) => <option key={c}>{c}</option>)}
                </select>
                <select value={projForm.status} onChange={(e) => setProjForm({ ...projForm, status: e.target.value })} className="px-3.5 py-2.5 rounded-xl bg-[#050810] border border-slate-400/20">
                  {['Completed', 'Ongoing', 'Upcoming'].map((s) => <option key={s}>{s}</option>)}
                </select>
                <input placeholder="Year (e.g. 2026)" value={projForm.year} onChange={(e) => setProjForm({ ...projForm, year: e.target.value })} className="px-3.5 py-2.5 rounded-xl bg-[#050810] border border-slate-400/20" />
                <input required placeholder="Location (e.g. Colombo 03)" value={projForm.location} onChange={(e) => setProjForm({ ...projForm, location: e.target.value })} className="px-3.5 py-2.5 rounded-xl bg-[#050810] border border-slate-400/20" />
                <input placeholder="Scope / Area (e.g. 4.6 km Road / 15,000 sq.ft)" value={projForm.area} onChange={(e) => setProjForm({ ...projForm, area: e.target.value })} className="px-3.5 py-2.5 rounded-xl bg-[#050810] border border-slate-400/20" />
                <input placeholder="Duration (e.g. 18 Months)" value={projForm.duration} onChange={(e) => setProjForm({ ...projForm, duration: e.target.value })} className="px-3.5 py-2.5 rounded-xl bg-[#050810] border border-slate-400/20" />
              </div>
              <input placeholder="Structural System" value={projForm.structuralSystem} onChange={(e) => setProjForm({ ...projForm, structuralSystem: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl bg-[#050810] border border-slate-400/20" />
              <div className="flex gap-2">
                <input required placeholder="Main Cover Image URL or Upload →" value={projForm.image} onChange={(e) => setProjForm({ ...projForm, image: e.target.value })} className="flex-1 px-3.5 py-2.5 rounded-xl bg-[#050810] border border-slate-400/20" />
                <label className="cursor-pointer inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-sky-500/20 border border-sky-400/40 text-sky-300 text-xs font-semibold">
                  <Upload className="w-4 h-4" /> {uploading ? '...' : 'Cover'}
                  <input type="file" accept="image/*" className="hidden" onChange={(e) => handleImageUpload(e.target.files?.[0], (url) => setProjForm((f) => ({ ...f, image: url })))} />
                </label>
              </div>

              {/* Multi-Image Project Gallery (3-4+ Photos) */}
              <div className="p-4 rounded-2xl bg-[#050810]/70 border border-slate-400/20 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-[11px] uppercase text-sky-400 font-semibold">
                    Extra Gallery Photos ({(projForm.gallery || []).length})
                  </span>
                  <label className="cursor-pointer inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-500/20 border border-amber-400/40 text-amber-300 text-xs font-semibold hover:bg-amber-500/30 transition">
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
                    className="flex-1 px-3 py-2 rounded-lg bg-[#0b1120] border border-slate-400/20 text-xs"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const trimmed = galleryUrlInput.trim();
                      if (!trimmed) return;
                      setProjForm((f) => ({ ...f, gallery: [...(f.gallery || []), trimmed] }));
                      setGalleryUrlInput('');
                    }}
                    className="px-3.5 py-2 rounded-lg bg-sky-500/20 border border-sky-400/40 text-sky-300 text-xs font-semibold"
                  >
                    + Add URL
                  </button>
                </div>

                {(projForm.gallery || []).length > 0 && (
                  <div className="grid grid-cols-4 gap-2 pt-1">
                    {projForm.gallery.map((imgUrl, idx) => (
                      <div key={idx} className="relative group aspect-[4/3] rounded-lg overflow-hidden border border-slate-400/25">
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
              <textarea required rows={3} placeholder="Project Summary..." value={projForm.summary} onChange={(e) => setProjForm({ ...projForm, summary: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl bg-[#050810] border border-slate-400/20" />
              <button type="submit" className="w-full py-3 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-400 text-slate-950 font-bold">
                {editingProjId ? 'Save Changes to MongoDB' : 'Publish Project to MongoDB'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ====================================================================
          ADD / EDIT MACHINERY MODAL
          ==================================================================== */}
      {machModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl bg-[#0b1120] border border-amber-400/40 p-6">
            <div className="flex justify-between items-center mb-5">
              <h3 className="text-xl font-bold">{editingMachId ? 'Edit Machinery Unit' : 'Add New Machinery Unit'}</h3>
              <button onClick={() => setMachModalOpen(false)} className="p-2 rounded-lg bg-white/5"><X className="w-5 h-5" /></button>
            </div>
            <form onSubmit={saveMachine} className="space-y-4 text-sm">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <input required placeholder="Machine Name (e.g. CAT 320 GC)" value={machForm.name} onChange={(e) => setMachForm({ ...machForm, name: e.target.value })} className="px-3.5 py-2.5 rounded-xl bg-[#050810] border border-slate-400/20" />
                <input required placeholder="Brand & Year (e.g. Caterpillar · 2025)" value={machForm.brand} onChange={(e) => setMachForm({ ...machForm, brand: e.target.value })} className="px-3.5 py-2.5 rounded-xl bg-[#050810] border border-slate-400/20" />
                <input placeholder="Category (e.g. Earthmoving)" value={machForm.category} onChange={(e) => setMachForm({ ...machForm, category: e.target.value })} className="px-3.5 py-2.5 rounded-xl bg-[#050810] border border-slate-400/20" />
                <input placeholder="Availability (e.g. Available Today)" value={machForm.availability} onChange={(e) => setMachForm({ ...machForm, availability: e.target.value })} className="px-3.5 py-2.5 rounded-xl bg-[#050810] border border-slate-400/20" />
                <input placeholder="Condition (e.g. Brand New)" value={machForm.condition} onChange={(e) => setMachForm({ ...machForm, condition: e.target.value })} className="sm:col-span-2 px-3.5 py-2.5 rounded-xl bg-[#050810] border border-slate-400/20" />
              </div>

              {/* Operator Included / Not Included Selector */}
              <div className="p-3.5 rounded-xl bg-[#050810] border border-slate-400/20">
                <label className="block font-mono text-[11px] uppercase tracking-wider text-slate-400 mb-2">
                  Operator Status
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {['Operator Included', 'Operator Not Included', 'Operator Optional'].map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setMachForm({ ...machForm, operatorIncluded: opt })}
                      className={`py-2 px-3 rounded-lg text-xs font-bold border transition ${
                        machForm.operatorIncluded === opt
                          ? opt === 'Operator Not Included'
                            ? 'bg-rose-500/20 border-rose-400 text-rose-300'
                            : 'bg-amber-500 border-amber-400 text-slate-950'
                          : 'bg-white/[0.03] border-slate-400/20 text-slate-300 hover:border-amber-400/50'
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>
              <div className="flex gap-2">
                <input required placeholder="Image URL or Upload →" value={machForm.image} onChange={(e) => setMachForm({ ...machForm, image: e.target.value })} className="flex-1 px-3.5 py-2.5 rounded-xl bg-[#050810] border border-slate-400/20" />
                <label className="cursor-pointer inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-amber-500/20 border border-amber-400/40 text-amber-300 text-xs font-semibold">
                  <Upload className="w-4 h-4" /> {uploading ? '...' : 'Upload'}
                  <input type="file" accept="image/*" className="hidden" onChange={(e) => handleImageUpload(e.target.files?.[0], (url) => setMachForm((f) => ({ ...f, image: url })))} />
                </label>
              </div>
              <button type="submit" className="w-full py-3 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-400 text-slate-950 font-bold">
                {editingMachId ? 'Save Changes to MongoDB' : 'Publish Machinery to MongoDB'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
