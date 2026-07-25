# 🟢 Monster Energy Drink Website

An interactive, high-performance scroll animation website built with **HTML5 Canvas**, **Vanilla CSS**, and **JavaScript** — featuring a 240-frame image sequence scroll experience.

## 🚀 Live Demo

Deploy with one click on Vercel ↓

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/KushagraKatiyar08/Monster-Energy-Drink-Website)

---

## ✨ Features

- **240-Frame Canvas Scroll Animation** — Scroll-driven image sequence rendered on HTML5 Canvas at native DPI resolution
- **Smooth Lerp Interpolation** — Ultra-liquid frame transitions synced to scroll position
- **Hero Text Overlay** — "Monster Energy Drink" & "Unleash the Beast" fade out at 30% scroll
- **Product Lineup (Bento Grid)** — Showcase of Monster Energy variants
- **Monster Army Gallery** — Horizontal scroll athlete roster
- **Preloader** — Frame preloading progress bar before animation starts
- **Fully Responsive** — Works on all screen sizes
- **Dark Industrial Aesthetic** — Neon green on deep black, glassmorphism elements

---

## 📁 Project Structure

```
/
├── index.html        # Main HTML entry point
├── style.css         # All styles (no framework dependencies)
├── main.js           # Canvas scroll engine & animation logic
├── vercel.json       # Vercel deployment configuration
└── frames/           # 240 JPG animation frames (ezgif-frame-001.jpg ... ezgif-frame-240.jpg)
```

---

## 🛠️ Local Development

No build step needed — it's pure HTML/CSS/JS.

```bash
# Serve locally using npx serve
npx serve -l 5173
```

Then open **http://localhost:5173**

---

## ☁️ Deploy on Vercel

### Option 1 — Vercel Dashboard (Recommended)
1. Go to [vercel.com](https://vercel.com) → **New Project**
2. Import this GitHub repository
3. Framework Preset: **Other** (Static Site)
4. Click **Deploy** — done!

### Option 2 — Vercel CLI
```bash
npm i -g vercel
vercel
```

> ⚠️ **Note:** The `frames/` folder contains 240 JPG images (~large assets). Vercel's free plan supports up to **100MB** per deployment. Ensure your frames folder is within limits.

---

## 🎨 Tech Stack

| Technology | Usage |
|---|---|
| HTML5 Canvas | Frame-by-frame scroll animation rendering |
| Vanilla CSS | All styling — no CSS frameworks |
| JavaScript (ES6+) | Scroll engine, preloader, lerp animation |
| Anton / Outfit / Inter | Google Fonts |
| Font Awesome 6 | Icons |
| Tailwind CSS CDN | Product & athlete sections |

---

## 📄 License

© 2026 Monster Energy Website Project. All rights reserved.
