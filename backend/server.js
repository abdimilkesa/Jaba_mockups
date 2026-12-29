import express from 'express';
import cors from 'cors';
import crypto from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import fs from 'node:fs';
import { readStore, writeStore } from './lib/store.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 5000;

app.use(cors());
app.use(express.json({ limit: '5mb' }));

// Health check
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', service: 'JABAA Creativity API', timestamp: new Date().toISOString() });
});

// Studio configuration (links, categories, views)
app.get('/api/config', async (_req, res, next) => {
  try {
    const store = await readStore();
    res.json({
      name: store.studio || 'JABAA CREATIVITY',
      email: store.email || '',
      links: store.links,
      categories: store.categories,
      views: store.views,
    });
  } catch (err) {
    next(err);
  }
});

// Update studio configuration (admin endpoint)
app.patch('/api/config', async (req, res, next) => {
  try {
    const store = await readStore();
    const { name, email, links } = req.body || {};
    if (typeof name === 'string') store.studio = name.trim() || 'JABAA CREATIVITY';
    if (typeof email === 'string') store.email = email.trim();
    if (links && typeof links === 'object') {
      store.links = { ...store.links, ...links };
    }
    await writeStore(store);
    res.json({
      name: store.studio || 'JABAA CREATIVITY',
      email: store.email || '',
      links: store.links,
      categories: store.categories,
      views: store.views,
    });
  } catch (err) {
    next(err);
  }
});

// Stats summary
app.get('/api/stats', async (_req, res, next) => {
  try {
    const store = await readStore();
    const totalDownloads = store.mockups.reduce((sum, item) => sum + (item.downloads || 0), 0);
    const freeCount = store.mockups.filter((m) => !m.premium).length;
    const premiumCount = store.mockups.filter((m) => !!m.premium).length;
    res.json({
      totalMockups: store.mockups.length,
      totalCategories: store.categories.length,
      freeCount,
      premiumCount,
      totalDownloads,
      totalMessages: store.messages.length,
    });
  } catch (err) {
    next(err);
  }
});

// List mockups with search, category, price, and sort filters
app.get('/api/mockups', async (req, res, next) => {
  try {
    const store = await readStore();
    const { q = '', cat = 'All', price = 'All', sort = 'Latest' } = req.query;
    const query = String(q).trim().toLowerCase();
    const catFilter = String(cat);
    const priceFilter = String(price);
    const sortMode = String(sort);

    let items = store.mockups.filter((item) => {
      const matchesCat = catFilter === 'All' || item.cat === catFilter;
      const matchesPrice =
        priceFilter === 'All' || (priceFilter === 'Premium') === Boolean(item.premium);
      const matchesQuery =
        !query || `${item.title} ${item.cat} ${item.description || ''}`.toLowerCase().includes(query);
      return matchesCat && matchesPrice && matchesQuery;
    });

    items = items.sort((a, b) =>
      sortMode === 'Popular' ? (b.pop || 0) - (a.pop || 0) : b.id - a.id
    );

    res.json({ items, total: items.length, allTotal: store.mockups.length });
  } catch (err) {
    next(err);
  }
});

// Get single mockup by ID
app.get('/api/mockups/:id', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) {
      return res.status(400).json({ error: 'Invalid mockup ID' });
    }
    const store = await readStore();
    const item = store.mockups.find((m) => m.id === id);
    if (!item) {
      return res.status(404).json({ error: 'Mockup not found' });
    }
    res.json(item);
  } catch (err) {
    next(err);
  }
});

// Record a mockup download
app.post('/api/mockups/:id/download', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const format = String(req.body?.format || 'PNG').toUpperCase();
    if (!Number.isInteger(id)) {
      return res.status(400).json({ error: 'Invalid mockup ID' });
    }
    const store = await readStore();
    const item = store.mockups.find((m) => m.id === id);
    if (!item) {
      return res.status(404).json({ error: 'Mockup not found' });
    }
    if (!item.formats.includes(format)) {
      return res.status(400).json({ error: `Format ${format} is not available for this mockup` });
    }
    item.downloads = (item.downloads || 0) + 1;
    await writeStore(store);
    res.json({
      id: item.id,
      format,
      downloads: item.downloads,
      filename: `jabaa-${item.id}.${format.toLowerCase()}`,
    });
  } catch (err) {
    next(err);
  }
});

// Create a new mockup (admin endpoint)
app.post('/api/mockups', async (req, res, next) => {
  try {
    const {
      title,
      cat,
      premium = 0,
      pop = 50,
      formats = ['PNG'],
      c = '#02462e',
      description = '',
      tags = '',
      status = 'Published',
      img = '',
      gallery = [],
      psd = null,
    } = req.body || {};
    if (!title || !String(title).trim()) {
      return res.status(400).json({ error: 'Title is required' });
    }
    const store = await readStore();
    if (!cat || !store.categories.includes(cat)) {
      return res.status(400).json({ error: `Category must be one of: ${store.categories.join(', ')}` });
    }
    const validFormats = Array.isArray(formats)
      ? formats.map((f) => String(f).toUpperCase()).filter((f) => f === 'PNG' || f === 'PSD')
      : ['PNG'];
    if (!validFormats.length) {
      return res.status(400).json({ error: 'At least one format (PNG or PSD) is required' });
    }
    const nextId = store.mockups.reduce((max, m) => Math.max(max, m.id), 0) + 1;
    const newItem = {
      id: nextId,
      title: String(title).trim(),
      cat,
      premium: premium ? 1 : 0,
      pop: Number(pop) || 50,
      formats: [...new Set(validFormats)],
      c: /^#[0-9a-fA-F]{3,8}$/.test(String(c)) ? String(c) : '#02462e',
      downloads: 0,
      status: status === 'Draft' ? 'Draft' : 'Published',
      date: new Date().toISOString().slice(0, 10),
      tags: String(tags || '').trim(),
      img: typeof img === 'string' ? img : '',
      gallery: Array.isArray(gallery) ? gallery.slice(0, 4) : [],
      psd: psd && typeof psd === 'object' ? psd : null,
      description: String(description).trim() || `A ${String(title).trim().toLowerCase()} mockup that shows your branding in a real-world setting.`,
    };
    store.mockups.push(newItem);
    await writeStore(store);
    res.status(201).json(newItem);
  } catch (err) {
    next(err);
  }
});

// Update an existing mockup (admin endpoint)
app.patch('/api/mockups/:id', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) {
      return res.status(400).json({ error: 'Invalid mockup ID' });
    }
    const store = await readStore();
    const item = store.mockups.find((m) => m.id === id);
    if (!item) {
      return res.status(404).json({ error: 'Mockup not found' });
    }
    const { title, cat, premium, pop, formats, c, description, tags, status, img, gallery, psd } = req.body || {};
    if (title !== undefined) {
      if (!String(title).trim()) return res.status(400).json({ error: 'Title is required' });
      item.title = String(title).trim();
    }
    if (cat !== undefined) {
      if (!store.categories.includes(cat)) {
        return res.status(400).json({ error: `Category must be one of: ${store.categories.join(', ')}` });
      }
      item.cat = cat;
    }
    if (premium !== undefined) item.premium = premium ? 1 : 0;
    if (pop !== undefined) item.pop = Number(pop) || 0;
    if (Array.isArray(formats)) {
      const valid = formats.map((f) => String(f).toUpperCase()).filter((f) => f === 'PNG' || f === 'PSD');
      if (valid.length) item.formats = [...new Set(valid)];
    }
    if (c !== undefined && /^#[0-9a-fA-F]{3,8}$/.test(String(c))) item.c = String(c);
    if (description !== undefined) item.description = String(description).trim();
    if (tags !== undefined) item.tags = String(tags).trim();
    if (status === 'Published' || status === 'Draft') item.status = status;
    if (typeof img === 'string') item.img = img;
    if (Array.isArray(gallery)) item.gallery = gallery.slice(0, 4);
    if (psd !== undefined) item.psd = psd && typeof psd === 'object' ? psd : null;
    await writeStore(store);
    res.json(item);
  } catch (err) {
    next(err);
  }
});

// Delete a mockup (admin endpoint)
app.delete('/api/mockups/:id', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const store = await readStore();
    const index = store.mockups.findIndex((m) => m.id === id);
    if (index === -1) {
      return res.status(404).json({ error: 'Mockup not found' });
    }
    const [removed] = store.mockups.splice(index, 1);
    await writeStore(store);
    res.json({ deleted: removed });
  } catch (err) {
    next(err);
  }
});

// Submit a contact message
app.post('/api/contact', async (req, res, next) => {
  try {
    const name = String(req.body?.name || '').trim();
    const email = String(req.body?.email || '').trim();
    const msg = String(req.body?.msg || '').trim();

    const errors = {};
    if (!name) errors.name = 'Enter your name';
    if (!/^\S+@\S+\.\S+$/.test(email)) errors.email = 'Enter a valid email';
    if (msg.length < 10) errors.msg = 'Write at least 10 characters';

    if (Object.keys(errors).length > 0) {
      return res.status(400).json({ error: 'Validation failed', errors });
    }

    const store = await readStore();
    const entry = {
      id: crypto.randomUUID(),
      name,
      email,
      msg,
      formattedText: `Hello JABAA, I’m ${name} (${email}). ${msg}`,
      createdAt: new Date().toISOString(),
    };
    store.messages.unshift(entry);
    await writeStore(store);
    res.status(201).json({
      message: 'Your message has been sent and saved for the JABAA team.',
      entry,
    });
  } catch (err) {
    next(err);
  }
});

// List contact inquiries (admin endpoint)
app.get('/api/contact', async (_req, res, next) => {
  try {
    const store = await readStore();
    res.json({ messages: store.messages, total: store.messages.length });
  } catch (err) {
    next(err);
  }
});

// Mark contact message read/unread (admin endpoint)
app.patch('/api/contact/:id', async (req, res, next) => {
  try {
    const store = await readStore();
    const msg = store.messages.find((m) => String(m.id) === req.params.id);
    if (!msg) return res.status(404).json({ error: 'Message not found' });
    if (typeof req.body?.read === 'boolean') msg.read = req.body.read;
    await writeStore(store);
    res.json(msg);
  } catch (err) {
    next(err);
  }
});

// Delete contact message (admin endpoint)
app.delete('/api/contact/:id', async (req, res, next) => {
  try {
    const store = await readStore();
    const idx = store.messages.findIndex((m) => String(m.id) === req.params.id);
    if (idx === -1) return res.status(404).json({ error: 'Message not found' });
    const [removed] = store.messages.splice(idx, 1);
    await writeStore(store);
    res.json({ deleted: removed });
  } catch (err) {
    next(err);
  }
});

// Add category (admin endpoint)
app.post('/api/categories', async (req, res, next) => {
  try {
    const name = String(req.body?.name || '').trim();
    if (!name) return res.status(400).json({ error: 'Category name is required' });
    const store = await readStore();
    if (store.categories.some((c) => c.toLowerCase() === name.toLowerCase())) {
      return res.status(400).json({ error: 'That category already exists' });
    }
    store.categories.push(name);
    await writeStore(store);
    res.status(201).json({ categories: store.categories });
  } catch (err) {
    next(err);
  }
});

// Rename category (admin endpoint)
app.patch('/api/categories/:name', async (req, res, next) => {
  try {
    const oldName = decodeURIComponent(req.params.name);
    const newName = String(req.body?.name || '').trim();
    if (!newName) return res.status(400).json({ error: 'Category name is required' });
    const store = await readStore();
    const idx = store.categories.findIndex((c) => c === oldName);
    if (idx === -1) return res.status(404).json({ error: 'Category not found' });
    if (store.categories.some((c, i) => i !== idx && c.toLowerCase() === newName.toLowerCase())) {
      return res.status(400).json({ error: 'That category already exists' });
    }
    store.categories[idx] = newName;
    store.mockups.forEach((m) => {
      if (m.cat === oldName) m.cat = newName;
    });
    await writeStore(store);
    res.json({ categories: store.categories });
  } catch (err) {
    next(err);
  }
});

// Delete category (admin endpoint)
app.delete('/api/categories/:name', async (req, res, next) => {
  try {
    const name = decodeURIComponent(req.params.name);
    const store = await readStore();
    const used = store.mockups.some((m) => m.cat === name);
    if (used) {
      return res.status(400).json({ error: 'Move or delete its mockups first.' });
    }
    const idx = store.categories.findIndex((c) => c === name);
    if (idx === -1) return res.status(404).json({ error: 'Category not found' });
    store.categories.splice(idx, 1);
    await writeStore(store);
    res.json({ categories: store.categories });
  } catch (err) {
    next(err);
  }
});

// Serve built frontend in production if frontend/dist exists
const distPath = path.resolve(__dirname, '..', 'frontend', 'dist');
if (fs.existsSync(distPath)) {
  app.use(express.static(distPath));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api/')) return next();
    res.sendFile(path.join(distPath, 'index.html'));
  });
}

// 404 handler for unknown API routes
app.use('/api', (_req, res) => {
  res.status(404).json({ error: 'API endpoint not found' });
});

// Error handler
app.use((err, _req, res, _next) => {
  console.error('[API Error]', err);
  res.status(500).json({ error: 'Internal server error' });
});

app.listen(PORT, () => {
  console.log(`JABAA Creativity backend running on http://localhost:${PORT}`);
});
