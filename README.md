<div align="center">

<img src="./public/icon-512.png" alt="Sketch3D Logo" width="128" height="128" />

# Sketch3D (Sketching-3D)

**Draw. Rotate. Create in 3D.**  
A lightweight, stroke-based 3D sketching web application inspired by Feather 3D.

[![Vite](https://img.shields.io/badge/Vite-6.x-646CFF?style=flat-square&logo=vite)](https://vitejs.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6?style=flat-square&logo=typescript)](https://www.typescriptlang.org/)
[![Three.js](https://img.shields.io/badge/Three.js-r170-000000?style=flat-square&logo=three.js)](https://threejs.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.x-38BDF8?style=flat-square&logo=tailwindcss)](https://tailwindcss.com/)

<br />

<img src="./public/x-banner.jpg" alt="Sketch3D Banner" width="100%" />

</div>

---

## 💡 Overview

**Sketch3D** bridges the gap between 2D digital sketching and 3D modeling. Instead of pushing vertices or sculpting heavy polygonal meshes, Sketch3D allows artists to draw vector-based strokes directly onto customizable 3D guide frames and spatial planes.

### Key Highlights
- **Stroke-based 3D Canvas:** Convert 2D screen input directly into smooth 3D ribbon geometry in real-time.
- **Dynamic 3D Guide Planes:** Lock and orientation-align reference planes to draw from any spatial angle.
- **Radial Menu & Touch Gizmo:** Seamless mobile and desktop workflow with intuitive gesture/radial controls.
- **Responsive Studio Interface:** Optimized for both desktop displays and mobile touch devices.

---

## 🖼️ Screenshots & Previews

### Desktop Studio Environment
<div align="center">
  <img src="./screenshots/desk-studio.png" alt="Desktop Studio View" width="48%" />
  <img src="./screenshots/desk-radial.png" alt="Desktop Radial Control" width="48%" />
</div>

<br />

### 3D Model Samples
<div align="center">
  <img src="./screenshots/built-sample.png" alt="3D Chair model" width="60%" />
</div>

---

### Mobile & Touch Interface
<div align="center">
  <img src="./screenshots/mob-studio.png" alt="Mobile Studio View" width="30%" />
  <img src="./screenshots/mob-radial.png" alt="Mobile Radial Menu" width="30%" />
  <img src="./screenshots/app-builder-preview-mobile.png" alt="Home Page" width="30%" />
</div>

---

## 🛠️ Tech Stack & Core Engine Architecture

```text
src/
├── core/
│   ├── Engine.ts          # WebGL render loop, scene management & controls
│   ├── GuideFrame.ts      # Spatial reference plane & orient matrix
│   ├── RaycasterInput.ts  # 2D Screen-to-3D World coordinate projection
│   ├── StrokeFilter.ts    # Catmull-Rom smoothing & noise filtering
│   ├── StrokeMesh.ts      # Real-time ribbon BufferGeometry generator
│   └── SnapEngine.ts      # Spatial nearest-neighbor snapping
```

- **Frontend Framework:** React 18 / Vite + TypeScript
- **3D Graphics Engine:** Three.js (WebGL / Custom BufferGeometry)
- **Styling & UI:** Tailwind CSS, Lucide React
- **Input Processing:** Native Pointer Events & Custom Raycasting Engine

---

## 🚀 Getting Started

### Prerequisites
- **Node.js**: `v18.x` or higher
- **Package Manager**: `npm`, `pnpm`, or `yarn`

### Installation

1. **Clone the repository:**
   ```bash
   git clone https://github.com/dannz510/Sketching-3D.git
   cd Sketching-3D
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start local development server:**
   ```bash
   npm run dev
   ```

4. **Build for production:**
   ```bash
   npm run build
   ```

---

## 📬 Author & License

Developed by **Dannz** ([@dannz510](https://github.com/dannz510))

Distributed under the **MIT License**.
