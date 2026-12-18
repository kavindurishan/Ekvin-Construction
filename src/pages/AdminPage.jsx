import React, { useEffect, useState } from 'react';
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
  summary: ''
};

const EMPTY_MACHINE = {
  name: '',
  brand: '',
  category: 'Earthmoving',
  availability: 'Available Today',
  condition: 'Certified Fleet Unit',
  image: '/assets/images/machine-excavator.jpg',
  rentDailyLKR: 75000,
  rentMonthlyLKR: 1800000,
  buyPriceLKR: 45000000,
  weight: '20,000 kg',
  power: '150 HP',
  capacity: '1.2 m³'
};

export default function AdminPage() {
  const [token, setToken] = useState(getAdminToken());
  const [loginForm, setLoginForm] = useState({ username: 'admin', password: '' });
  const [loginError, setLoginError] = useState('');

  const [tab, setTab] = useState('projects'); // 'projects' | 'machinery' | 'inquiries'
  const [projects, setProjects] = useState([]);
  const [machinery, setMachinery] = useState([]);
  const [inquiries, setInquiries] = useState([]);
  const [toast, setToast] = useState('');

  // Project Modal State
  const [projModalOpen, setProjModalOpen] = useState(false);
  const [editingProjId, setEditingProjId] = useState(null);
  const [projForm, setProjForm] = useState(EMPTY_PROJECT);

  // Machinery Modal State
  const [machModalOpen, setMachModalOpen] = useState(false);
  const [editingMachId, setEditingMachId] = useState(null);
  const [machForm, setMachForm] = useState(EMPTY_MACHINE);
  const [uploading, setUploading] = useState(false);

  function showToast(msg) {
    setToast(msg);
    setTimeout(() => setToast((p) => (p === msg ? '' : p)), 3000);
  }

  async function loadAll() {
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
  }

  useEffect(() => {
    if (token) loadAll();
  }, [token]);

  async function handleLogin(e) {
    e.preventDefault();
    setLoginError('');
    try {
      const res = await api.login(loginForm.username, loginForm.password);
      setAdminToken(res.token);
      setToken(res.token);
    } catch (err) {
      setLoginError(err.message);
    }
  }

  function handleLogout() {
    setAdminToken('');
    setToken('');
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

  // Project Save / Delete
  async function saveProject(e) {
    e.preventDefault();
    try {
      if (editingProjId) {
        await api.updateProject(editingProjId, projForm);
        showToast('Project updated in MongoDB!');
      } else {
        await api.createProject(projForm);
        showToast('New project added to MongoDB!');
      }
      setProjModalOpen(false);
      setEditingProjId(null);
      setProjForm(EMPTY_PROJECT);
      loadAll();
    } catch (err) {
      showToast(err.message);
    }
  }

  async function removeProject(id) {
    if (!window.confirm('Delete this project from MongoDB?')) return;
    await api.deleteProject(id);
    showToast('Project deleted');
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
        operatorIncluded: 'Optional (+LKR 8,500/day)'
      }
    };

    try {
      if (editingMachId) {
        await api.updateMachinery(editingMachId, payload);
        showToast('Machinery updated in MongoDB!');
      } else {
        await api.createMachinery(payload);
        showToast('New machinery unit added to MongoDB!');
      }
      setMachModalOpen(false);
      setEditingMachId(null);
      setMachForm(EMPTY_MACHINE);
      loadAll();
    } catch (err) {
      showToast(err.message);
    }
  }

  async function removeMachine(id) {
    if (!window.confirm('Delete this machinery unit from MongoDB?')) return;
    await api.deleteMachinery(id);
    showToast('Machinery deleted');
    loadAll();
  }

  // ========================================================================
  // LOGIN VIEW
  // ========================================================================
  if (!token) {
    return (
      <div className="min-h-screen bg-[#050810] flex items-center justify-center p-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-md p-8 rounded-3xl bg-[#0b1120] border border-sky-400/30 shadow-2xl"
        >
          <div className="flex justify-center mb-6">
            <img
              src="/assets/logo/ekvin-logo.png"
              alt="Ekvin Construction"
              className="h-14 w-auto [filter:brightness(1.45)_contrast(1.08)_drop-shadow(0_0_12px_rgba(56,189,248,0.45))]"
            />
          </div>
          <div className="text-center mb-6">
            <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-sky-400 mb-1">
              <ShieldCheck className="w-3.5 h-3.5" /> EKVIN COMMAND ADMIN
            </span>
            <h1 className="text-2xl font-extrabold">Admin Portal Sign In</h1>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block font-mono text-[11px] text-slate-400 mb-1">USERNAME</label>
              <input
                required
                value={loginForm.username}
                onChange={(e) => setLoginForm({ ...loginForm, username: e.target.value })}
                className="w-full px-4 py-3 rounded-xl bg-[#050810] border border-slate-400/20 text-white text-sm focus:border-sky-400 outline-none"
              />
            </div>
            <div>
              <label className="block font-mono text-[11px] text-slate-400 mb-1">PASSWORD</label>
              <input
                required
                type="password"
                value={loginForm.password}
                onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
                placeholder="Enter admin password"
                className="w-full px-4 py-3 rounded-xl bg-[#050810] border border-slate-400/20 text-white text-sm focus:border-sky-400 outline-none"
              />
            </div>

            {loginError && <div className="text-xs text-rose-400 bg-rose-500/10 border border-rose-500/30 p-3 rounded-xl">{loginError}</div>}

            <button
              type="submit"
              className="w-full py-3.5 rounded-xl bg-gradient-to-r from-blue-600 to-sky-400 text-white font-bold text-sm hover:brightness-110 transition"
            >
              Access MongoDB Dashboard
            </button>
          </form>

          <div className="mt-6 pt-5 border-t border-slate-400/15 flex items-center justify-between text-xs text-slate-400">
            <Link to="/" className="hover:text-sky-400 inline-flex items-center gap-1">
              <ArrowLeft className="w-3.5 h-3.5" /> Back to Website
            </Link>
            <span className="font-mono text-[10px] text-slate-500">Default: admin / ekvin2026</span>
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
            <img
              src="/assets/logo/ekvin-logo.png"
              alt="Ekvin"
              className="h-10 w-auto [filter:brightness(1.45)_drop-shadow(0_0_10px_rgba(56,189,248,0.4))]"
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
                    <span className="text-amber-400">{p.value}</span>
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
                          summary: p.summary
                        });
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
                      <span className="text-slate-500 block">Rent/Day</span>
                      <strong className="text-white">LKR {Number(m.rentDailyLKR).toLocaleString()}</strong>
                    </div>
                    <div>
                      <span className="text-slate-500 block">Buy Price</span>
                      <strong className="text-amber-400">LKR {(m.buyPriceLKR / 1e6).toFixed(1)}M</strong>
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
                          image: m.image,
                          rentDailyLKR: m.rentDailyLKR,
                          rentMonthlyLKR: m.rentMonthlyLKR,
                          buyPriceLKR: m.buyPriceLKR,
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
                <input placeholder="Area (e.g. 45,000 sq.ft)" value={projForm.area} onChange={(e) => setProjForm({ ...projForm, area: e.target.value })} className="px-3.5 py-2.5 rounded-xl bg-[#050810] border border-slate-400/20" />
                <input placeholder="Project Value (e.g. LKR 1.8B)" value={projForm.value} onChange={(e) => setProjForm({ ...projForm, value: e.target.value })} className="px-3.5 py-2.5 rounded-xl bg-[#050810] border border-slate-400/20" />
                <input placeholder="Duration (e.g. 18 Months)" value={projForm.duration} onChange={(e) => setProjForm({ ...projForm, duration: e.target.value })} className="px-3.5 py-2.5 rounded-xl bg-[#050810] border border-slate-400/20" />
              </div>
              <input placeholder="Structural System" value={projForm.structuralSystem} onChange={(e) => setProjForm({ ...projForm, structuralSystem: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl bg-[#050810] border border-slate-400/20" />
              <div className="flex gap-2">
                <input required placeholder="Image URL or Upload →" value={projForm.image} onChange={(e) => setProjForm({ ...projForm, image: e.target.value })} className="flex-1 px-3.5 py-2.5 rounded-xl bg-[#050810] border border-slate-400/20" />
                <label className="cursor-pointer inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-sky-500/20 border border-sky-400/40 text-sky-300 text-xs font-semibold">
                  <Upload className="w-4 h-4" /> {uploading ? '...' : 'Upload'}
                  <input type="file" accept="image/*" className="hidden" onChange={(e) => handleImageUpload(e.target.files?.[0], (url) => setProjForm((f) => ({ ...f, image: url })))} />
                </label>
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
                <input type="number" placeholder="Rent Daily (LKR)" value={machForm.rentDailyLKR} onChange={(e) => setMachForm({ ...machForm, rentDailyLKR: e.target.value })} className="px-3.5 py-2.5 rounded-xl bg-[#050810] border border-slate-400/20" />
                <input type="number" placeholder="Rent Monthly (LKR)" value={machForm.rentMonthlyLKR} onChange={(e) => setMachForm({ ...machForm, rentMonthlyLKR: e.target.value })} className="px-3.5 py-2.5 rounded-xl bg-[#050810] border border-slate-400/20" />
                <input type="number" placeholder="Outright Sale Price (LKR)" value={machForm.buyPriceLKR} onChange={(e) => setMachForm({ ...machForm, buyPriceLKR: e.target.value })} className="px-3.5 py-2.5 rounded-xl bg-[#050810] border border-slate-400/20" />
                <input placeholder="Condition (e.g. Brand New)" value={machForm.condition} onChange={(e) => setMachForm({ ...machForm, condition: e.target.value })} className="px-3.5 py-2.5 rounded-xl bg-[#050810] border border-slate-400/20" />
                <input placeholder="Operating Weight (e.g. 20.5 Ton)" value={machForm.weight} onChange={(e) => setMachForm({ ...machForm, weight: e.target.value })} className="px-3.5 py-2.5 rounded-xl bg-[#050810] border border-slate-400/20" />
                <input placeholder="Engine Power (e.g. 146 HP)" value={machForm.power} onChange={(e) => setMachForm({ ...machForm, power: e.target.value })} className="px-3.5 py-2.5 rounded-xl bg-[#050810] border border-slate-400/20" />
              </div>
              <input placeholder="Bucket / Lift Capacity (e.g. 1.2 m³ Bucket)" value={machForm.capacity} onChange={(e) => setMachForm({ ...machForm, capacity: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl bg-[#050810] border border-slate-400/20" />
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
