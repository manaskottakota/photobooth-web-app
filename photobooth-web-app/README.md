# Photobooth (Vertical 1×4)

A lightweight, browser-based photobooth that captures four square shots from your webcam, composes a **vertical 1×4 photostrip**, and lets you **download** or **print** it. Optional backend support enables creating a **stable, copy-able image URL** you can share anywhere.

https-only | no tracking | all processing happens client-side

---

## ✨ Features

- **Live camera preview** with optional filters:
  - grayscale, sepia, warm/cool, high-contrast, matte, duotone (rose), vignette, pixelate, mirror
  - film looks: **classic** and **film+ (hard B/W)**
- **Countdown** and screen **flash** for each shot
- **Four-shot capture** → auto-compose into a **1×4 vertical strip**
- **Preview modal** sized to the strip (no scroll) with **print** and **download (PNG/JPG)**
- **Share panel (optional)**: links to Whatsapp, Gmail, Facebook, X/Twitter, Instagram
  - With the backend on, a real public **image URL** is generated for easy sharing
- **Keyboard shortcuts**: `Space` toggle camera, `Enter` start capture
- Works offline (front-end only) and on mobile (Safari/Chrome with HTTPS/localhost)

---

## 🏗️ Project layout

```
.
├─ index.html         # Frontend: UI, capture, filters, strip composition
├─ server.cjs         # Optional Node/Express backend (file upload + public links)
├─ package.json       # Scripts & deps for the backend
└─ uploads/           # (created at runtime) public image files saved by backend
```

> **Note**: If you only need download/print and don’t need shareable links, you can open `index.html` from **any** static server (or use Live Server in VS Code). A secure context (HTTPS or `http://localhost`) is required for camera access.

---

## 🚀 Quick start

### Option A — Frontend only (no backend)
1. Serve `index.html` from a static server (so you’re on **http://localhost** or **https://…**):
   - VS Code **Live Server**
   - `npx http-server` (or any static server)
2. Open the page, **Turn on camera**, then **Start photobooth**.
3. **Download** or **Print** the strip from the modal.

> In this mode, the **Share** panel will still open (for convenience links) but won’t generate a hosted URL.

### Option B — With backend (shareable image links)
1. **Install Node 18+**
2. Install deps and start the server:
   ```bash
   npm install
   npm start
   ```
   By default the server runs at **http://localhost:3000**.
3. Serve `index.html` via the same origin (simplest: drop it in the project root and open it with a local static server at `http://localhost:3000` **or** open the file from another static server on localhost; CORS is not required because the frontend calls `http://localhost:3000/api/share`).
4. After you capture a strip, click **Share** → the app will upload the image to the backend and return a **public URL**. Copy it or use any of the share buttons.

---

## 🔌 Backend API (server.cjs)

A very small Express server that:
- Accepts a file upload and saves it under `uploads/`
- Serves the uploaded file at `http://localhost:3000/uploads/<filename>`
- Returns JSON `{ url: "<public-url>" }`

**Endpoint**

```
POST /api/share
Content-Type: multipart/form-data
Fields:
  - file (binary)   # the photostrip image
  - layout          # (optional) classic | film | film-hard
  - filter          # (optional) name of the applied filter
```

**Response**
```json
{ "url": "http://localhost:3000/uploads/photostrip-2025-09-15T08-00-00Z.jpg" }
```

**Sample curl**
```bash
curl -F "file=@photostrip.jpg" http://localhost:3000/api/share
```

> You can replace this backend with your own storage (S3/Firebase/Supabase/Cloudflare R2). The frontend only needs an endpoint that accepts the image and responds with a public URL.

---

## ⚙️ Configuration

Environment variables supported by `server.cjs` (if present):
- `PORT` – server port (default `3000`)
- `PUBLIC_BASE_URL` – override the public base used in returned URLs (useful behind a tunnel or on a deployed host)

Update `package.json` scripts or `.env` to match your environment.

---

## 🧰 Development notes

- **Secure context** is required for camera access: run over **HTTPS** or **http://localhost**.
- The live preview uses CSS filters and a canvas fallback for pixelate/mirror.
- Compositing builds a tall canvas sized exactly to the 1×4 strip; the modal rescales to fit height while keeping the strip centered and fully visible.
- Printing opens an in-page iframe sized to **2in × 8in** (classic strip). Adjust `@page` size if you’re printing a different format.

---

## 🐞 Troubleshooting

- **“Camera: error / permission denied”**  
  The browser blocked the camera. Allow access and ensure you’re on HTTPS or localhost.
- **Share panel says “Failed to generate link”**  
  Start the backend (`npm start`) and make sure it’s reachable at `http://localhost:3000`. If you’re using a tunnel or a different host, set `PUBLIC_BASE_URL` so the server returns the correct public URL.
- **Modal too wide / too much whitespace**  
  The dialog width is clamped via CSS. Tweak:
  ```css
  .dialog { width: clamp(420px, 38vw, 720px); }
  ```
- **Strip not fully visible**  
  The viewer is `overflow:hidden` and the canvas is constrained by the modal height. Reduce modal padding or increase `height:min(92dvh, 900px)` if needed.

---

## ♿ Accessibility & privacy

- No cookies, no analytics. All image processing happens in the browser.
- ARIA labels and live regions are used for status text and countdown.
- Keyboard support: Space (toggle camera), Enter (start capture), Esc (browser default closes dialogs if added).

---

## 📄 License

MIT — do anything, just keep the license notice.

---

## 🙌 Credits

- You, for the idea and product direction.
- Browser APIs used: **MediaDevices.getUserMedia**, **Canvas 2D**, **Clipboard**, **Window.print**.
