# Opto-Chromatic Aerospace Showcase

![Showcase Preview](./showcase.gif)

A high-fidelity visual exploration of iridescent aerospace materials and thin-film interference patterns, implemented in **Zig** and **GLSL**.

## 🚀 Overview

This project showcases "Opto-Chromatic" color shifts—the unique visual property of materials like heat-treated titanium, stealth coatings, and plasma-reactive surfaces used in aerospace engineering.

### Tech Stack
- **Backend/Renderer**: [Zig](https://ziglang.org/) (High-performance PPM frame generation)
- **Frontend**: [React](https://reactjs.org/) + [Three.js](https://threejs.org/) (Real-time GLSL implementation)
- **Runtime**: [Bun](https://bun.sh/) + [Vite](https://vitejs.dev/)
- **Encoding**: FFmpeg (Video and GIF generation)

## 🛠 Features
- **Zig Generator**: A native Zig application that generates deterministic high-fidelity frames using Fractional Brownian Motion (fbm).
- **Web Shader**: A real-time port of the Zig logic using React Three Fiber for interactive viewing.
- **Aerospace Palette**: Deep base (Dark Violet) → Shift (Electric Blue) → Peak (Anodic Gold).

## 🏃 Getting Started

### Web Showcase (Real-time)
```bash
bun install
bun run dev
```
Visit [localhost:3000](http://localhost:3000)

### Native Generator (Offline)
Requires Zig 0.13.0 (included in `zig-bin/`).
```bash
./zig-bin/zig run showcase.zig
```
This generates `.ppm` frames in the `frames/` directory.

## 📦 Artifacts
- `showcase.mp4`: High-bitrate video render.
- `showcase.gif`: Animated preview for documentation.

---
Created by [stussysenik](https://github.com/stussysenik)
