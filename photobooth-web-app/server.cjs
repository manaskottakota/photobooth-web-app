// server.cjs
// Minimal backend for Photobooth Share feature
// Run: npm i && npm start
// Env:
//   PORT (default 3000)
//   PUBLIC_BASE_URL (default http://localhost:PORT)

const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { customAlphabet } = require('nanoid');

const app = express();
const upload = multer({ storage: multer.memoryStorage() });
const nanoid = customAlphabet('1234567890abcdefghijklmnopqrstuvwxyz', 10);

const PORT = process.env.PORT || 3000;
const PUBLIC_BASE_URL = process.env.PUBLIC_BASE_URL || `http://localhost:${PORT}`;

// Serve your frontend from /public
app.use(express.static(path.join(__dirname, 'public')));

// Ensure /public/strips exists
const STRIPS_DIR = path.join(__dirname, 'public', 'strips');
fs.mkdirSync(STRIPS_DIR, { recursive: true });

// server.cjs (only the /api/share endpoint)
app.post('/api/share', (req, res) => {
  try {
    const { image } = req.body || {};
    if (!image || typeof image !== 'string') {
      return res.status(400).json({ error: 'Missing "image" data URL.' });
    }
    const m = image.match(/^data:(image\/png|image\/jpeg);base64,(.+)$/i);
    if (!m) return res.status(400).json({ error: 'Invalid data URL.' });

    const mime = m[1];
    const b64  = m[2];
    const buf  = Buffer.from(b64, 'base64');
    const ext  = mime === 'image/png' ? 'png' : 'jpg';

    const id = `${Date.now().toString(36)}-${Math.random().toString(16).slice(2,10)}.${ext}`;
    const out = path.join(STRIPS_DIR, id);
    fs.writeFileSync(out, buf);

    // Help caches
    fs.utimesSync(out, new Date(), new Date());
    // If deployed, set BASE_URL=https://your.domain
    const base = process.env.BASE_URL || '';
    const url  = base ? `${base}/strips/${id}` : `/strips/${id}`;
    return res.json({ url });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: 'Failed to save image.' });
  }
});

app.use((req, res, next) => {
  if (req.url.startsWith('/strips/')) {
    res.set('Cache-Control', 'public, max-age=31536000, immutable');
  }
  next();
});

// // Share endpoint (used by the frontend's fetch('/api/share'))
// app.post('/api/share', upload.single('file'), (req, res) => {
//   try {
//     if (!req.file) return res.status(400).json({ error: 'missing file' });

//     const id = nanoid();
//     const ext = req.file.mimetype === 'image/png' ? 'png' : 'jpg';
//     const filename = `${id}.${ext}`;

//     fs.writeFile(path.join(STRIPS_DIR, filename), req.file.buffer, (err) => {
//       if (err) return res.status(500).json({ error: 'save failed' });
//       const url = `${PUBLIC_BASE_URL}/strips/${filename}`;
//       res.json({ id, url });
//     });
//   } catch (e) {
//     console.error(e);
//     res.status(500).json({ error: 'unexpected error' });
//   }
// });

// Health check
app.get('/api/healthz', (_, res) => res.send('ok'));

app.listen(PORT, () => {
  console.log(`Photobooth backend running → ${PUBLIC_BASE_URL}`);
  console.log(`POST /api/share to save and get a shareable link`);
});

