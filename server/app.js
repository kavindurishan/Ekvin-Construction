import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import jwt from 'jsonwebtoken';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

import Project from './models/Project.js';
import Machinery from './models/Machinery.js';
import Inquiry from './models/Inquiry.js';
import SiteSettings from './models/SiteSettings.js';
import { SEED_PROJECTS, SEED_MACHINERY } from './seedData.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const UPLOADS_DIR = path.join(ROOT_DIR, 'public', 'uploads');
const IS_VERCEL = Boolean(process.env.VERCEL);

if (!IS_VERCEL) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

const app = express();
app.use(cors());
app.use(express.json({ limit: '10mb' }));

if (!IS_VERCEL) {
  app.use('/uploads', express.static(UPLOADS_DIR));
}

const JWT_SECRET = process.env.JWT_SECRET || 'ekvin-dev-secret-2026';
const ADMIN_PASSWORD = String(process.env.ADMIN_PASSWORD || 'RMsvR@27');

// ============================================================================
// CACHED MONGODB ATLAS CONNECTION + AUTO-SEED (SERVERLESS SAFE)
// ============================================================================
const globalCache = globalThis.__ekvinDbCache || {
  conn: null,
  promise: null,
  seeded: false
};
globalThis.__ekvinDbCache = globalCache;

export async function connectDB() {
  const mongoUri = process.env.MONGODB_URI || process.env.MONGO_URL;
  if (!mongoUri) {
    throw new Error('MONGODB_URI environment variable is missing');
  }

  if (globalCache.conn && mongoose.connection.readyState === 1) {
    return globalCache.conn;
  }

  if (!globalCache.promise) {
    globalCache.promise = mongoose
      .connect(mongoUri, {
        serverSelectionTimeoutMS: 12000,
        bufferCommands: false
      })
      .then(async (m) => {
        if (!globalCache.seeded) {
          const [projCount, machCount] = await Promise.all([
            Project.countDocuments(),
            Machinery.countDocuments()
          ]);
          if (projCount === 0) {
            await Project.insertMany(SEED_PROJECTS);
            console.log(`🌱 Seeded ${SEED_PROJECTS.length} initial projects`);
          }
          if (machCount === 0) {
            await Machinery.insertMany(SEED_MACHINERY);
            console.log(`🌱 Seeded ${SEED_MACHINERY.length} initial heavy machinery units`);
          }
          globalCache.seeded = true;
        }
        return m;
      })
      .catch((err) => {
        globalCache.promise = null;
        throw err;
      });
  }

  globalCache.conn = await globalCache.promise;
  return globalCache.conn;
}

async function ensureDb(_req, res, next) {
  try {
    await connectDB();
    next();
  } catch (err) {
    console.error('MongoDB connection error:', err.message);
    res.status(500).json({ error: `Database connection failed: ${err.message}` });
  }
}

// ============================================================================
// REAL-TIME SSE CLIENTS (LOCAL NODE SERVER)
// ============================================================================
const sseClients = new Set();

function broadcastUpdate(type) {
  if (IS_VERCEL) return;
  const payload = `data: ${JSON.stringify({ type, ts: Date.now() })}\n\n`;
  for (const res of sseClients) {
    try {
      res.write(payload);
    } catch {
      sseClients.delete(res);
    }
  }
}

// ============================================================================
// MULTER UPLOAD CONFIG (DISK LOCALLY, MEMORY -> DATA URL ON VERCEL)
// ============================================================================
const storage = IS_VERCEL
  ? multer.memoryStorage()
  : multer.diskStorage({
      destination: (_req, _file, cb) => cb(null, UPLOADS_DIR),
      filename: (_req, file, cb) => {
        const ext = path.extname(file.originalname) || '.jpg';
        const safe = `${Date.now()}-${Math.round(Math.random() * 1e6)}${ext}`;
        cb(null, safe);
      }
    });

const upload = multer({
  storage,
  limits: { fileSize: IS_VERCEL ? 4 * 1024 * 1024 : 8 * 1024 * 1024 }
});

const uploadPdf = multer({
  storage,
  limits: { fileSize: IS_VERCEL ? 4 * 1024 * 1024 : 20 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const isPdf =
      file.mimetype === 'application/pdf' ||
      path.extname(file.originalname || '').toLowerCase() === '.pdf';
    if (isPdf) cb(null, true);
    else cb(new Error('Only PDF files are allowed'));
  }
});

// Auth Middleware
function requireAdmin(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return res.status(401).json({ error: 'Unauthorized: Missing token' });
  try {
    req.admin = jwt.verify(token, JWT_SECRET);
    next();
  } catch {
    return res.status(401).json({ error: 'Unauthorized: Invalid or expired token' });
  }
}

// ============================================================================
// REAL-TIME SSE STREAM, HEALTH & PASSWORD AUTH
// ============================================================================
app.get('/api/events', (req, res) => {
  // Vercel serverless functions cannot hold long-lived SSE streams open;
  // HTTP 204 tells browser EventSource to close cleanly without reconnecting.
  if (IS_VERCEL) {
    return res.status(204).end();
  }

  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders?.();
  res.write(`data: ${JSON.stringify({ type: 'connected', ts: Date.now() })}\n\n`);

  sseClients.add(res);
  const keepAlive = setInterval(() => {
    try {
      res.write(': ping\n\n');
    } catch {
      clearInterval(keepAlive);
      sseClients.delete(res);
    }
  }, 25000);

  req.on('close', () => {
    clearInterval(keepAlive);
    sseClients.delete(res);
  });
});

app.get('/api/health', async (_req, res) => {
  try {
    await connectDB();
    res.json({
      ok: true,
      env: IS_VERCEL ? 'vercel' : 'local',
      dbState: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected'
    });
  } catch (err) {
    res.status(500).json({
      ok: false,
      env: IS_VERCEL ? 'vercel' : 'local',
      dbState: 'disconnected',
      error: err.message
    });
  }
});

app.post('/api/auth/login', (req, res) => {
  const { password } = req.body || {};
  if (String(password || '') === ADMIN_PASSWORD) {
    const token = jwt.sign({ role: 'admin' }, JWT_SECRET, { expiresIn: '24h' });
    return res.json({ token });
  }
  return res.status(401).json({ error: 'Invalid Admin Password' });
});

// ============================================================================
// SITE DETAILS / SETTINGS (PUBLIC READ, ADMIN UPDATE)
// ============================================================================
app.get('/api/settings', ensureDb, async (_req, res) => {
  try {
    let settings = await SiteSettings.findOne({ key: 'default' });
    if (!settings) {
      settings = await SiteSettings.create({ key: 'default' });
    }
    res.setHeader('Cache-Control', 'public, s-maxage=15, stale-while-revalidate=60');
    res.json(settings);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/settings', requireAdmin, ensureDb, async (req, res) => {
  try {
    const allowed = [
      'whatsappNumber',
      'whatsappDisplay',
      'hotline',
      'email',
      'address',
      'hqShort',
      'cidaBadge',
      'cidaReg',
      'transportNote',
      'companyProfileUrl',
      'companyProfileName',
      'facebookUrl',
      'tiktokUrl',
      'linkedinUrl',
      'instagramUrl'
    ];
    const update = {};
    for (const field of allowed) {
      if (req.body && req.body[field] !== undefined) {
        update[field] = String(req.body[field]).trim();
      }
    }
    if (update.whatsappNumber) {
      update.whatsappNumber = update.whatsappNumber.replace(/[^\d]/g, '');
    }
    const settings = await SiteSettings.findOneAndUpdate(
      { key: 'default' },
      { $set: update },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    );
    broadcastUpdate('settings');
    res.json(settings);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// ============================================================================
// IMAGE & PDF UPLOAD (ADMIN)
// ============================================================================
app.post('/api/upload', requireAdmin, upload.single('image'), (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'No image uploaded' });
  if (IS_VERCEL) {
    const mime = req.file.mimetype || 'image/jpeg';
    const dataUrl = `data:${mime};base64,${req.file.buffer.toString('base64')}`;
    return res.json({ url: dataUrl });
  }
  res.json({ url: `/uploads/${req.file.filename}` });
});

app.post('/api/upload-pdf', requireAdmin, uploadPdf.single('file'), (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'No PDF uploaded' });
  if (IS_VERCEL) {
    const dataUrl = `data:application/pdf;base64,${req.file.buffer.toString('base64')}`;
    return res.json({
      url: dataUrl,
      fileName: req.file.originalname || 'Ekvin-Company-Profile.pdf'
    });
  }
  res.json({
    url: `/uploads/${req.file.filename}`,
    fileName: req.file.originalname || 'Ekvin-Company-Profile.pdf'
  });
});

// ============================================================================
// PROJECTS CRUD
// ============================================================================
app.get('/api/projects', ensureDb, async (_req, res) => {
  try {
    const projects = await Project.find().sort({ createdAt: -1 }).lean();
    res.setHeader('Cache-Control', 'public, s-maxage=15, stale-while-revalidate=60');
    res.json(projects);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/projects', requireAdmin, ensureDb, async (req, res) => {
  try {
    const created = await Project.create(req.body);
    broadcastUpdate('projects');
    res.status(201).json(created);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.put('/api/projects/:id', requireAdmin, ensureDb, async (req, res) => {
  try {
    const updated = await Project.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });
    if (!updated) return res.status(404).json({ error: 'Project not found' });
    broadcastUpdate('projects');
    res.json(updated);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.delete('/api/projects/:id', requireAdmin, ensureDb, async (req, res) => {
  try {
    const deleted = await Project.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ error: 'Project not found' });
    broadcastUpdate('projects');
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ============================================================================
// MACHINERY CRUD
// ============================================================================
app.get('/api/machinery', ensureDb, async (_req, res) => {
  try {
    const items = await Machinery.find().sort({ createdAt: -1 }).lean();
    res.setHeader('Cache-Control', 'public, s-maxage=15, stale-while-revalidate=60');
    res.json(items);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/machinery', requireAdmin, ensureDb, async (req, res) => {
  try {
    const created = await Machinery.create(req.body);
    broadcastUpdate('machinery');
    res.status(201).json(created);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.put('/api/machinery/:id', requireAdmin, ensureDb, async (req, res) => {
  try {
    const updated = await Machinery.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });
    if (!updated) return res.status(404).json({ error: 'Machinery not found' });
    broadcastUpdate('machinery');
    res.json(updated);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.delete('/api/machinery/:id', requireAdmin, ensureDb, async (req, res) => {
  try {
    const deleted = await Machinery.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ error: 'Machinery not found' });
    broadcastUpdate('machinery');
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ============================================================================
// CLIENT INQUIRIES (PUBLIC CREATE, ADMIN MANAGE)
// ============================================================================
app.post('/api/inquiries', ensureDb, async (req, res) => {
  try {
    const created = await Inquiry.create(req.body);
    broadcastUpdate('inquiries');
    res.status(201).json(created);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.get('/api/inquiries', requireAdmin, ensureDb, async (_req, res) => {
  try {
    const list = await Inquiry.find().sort({ createdAt: -1 });
    res.json(list);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.patch('/api/inquiries/:id', requireAdmin, ensureDb, async (req, res) => {
  try {
    const updated = await Inquiry.findByIdAndUpdate(
      req.params.id,
      { status: req.body.status },
      { new: true, runValidators: true }
    );
    if (!updated) return res.status(404).json({ error: 'Inquiry not found' });
    res.json(updated);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.delete('/api/inquiries/:id', requireAdmin, ensureDb, async (req, res) => {
  try {
    await Inquiry.findByIdAndDelete(req.params.id);
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Serve built frontend locally when running `node server/index.js` directly
if (!IS_VERCEL) {
  const DIST_DIR = path.join(ROOT_DIR, 'dist');
  if (fs.existsSync(DIST_DIR)) {
    app.use(express.static(DIST_DIR));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(DIST_DIR, 'index.html'));
    });
  }
}

export default app;
