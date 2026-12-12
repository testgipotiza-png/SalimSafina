# SALIM & SAFINA — MAGIC WORLD

A bilingual (**Russian** / **Kazakh**) interactive 3D family universe designed for **Salim** (age 5–6) and **Safina** (age 2–3).

## Architecture Overview

This repository runs as a live, interactive **React 19 + TypeScript + Three.js WebGL + Express + Firebase Firestore/Auth + Gemini AI Gateway** web application on port `3000`:

- **3D Engine (`src/three/`, `src/components/WorldViewport3D.tsx`)**:
  - Seamless live switching between **Third-Person Follow Camera** and **Top-Down Isometric Builder Camera** without reloading the world.
  - Procedural 3D character rigs (`Robosaur` with 5-form morph animation, `Lumi` with wings & magic wand, and customizable 3D Hero Avatars) with speech lip-sync.
  - Living world elements (animated fountain, sunlit/sunset/night/dawn lighting, rainbow arches, northern lights, pooled rain/snow/fireflies/fireworks, butterflies, 17 interactive 3D scenes).
  - Offline-first `localStorage` persistence with automatic dual-key backup (`salim_safina_magic_world_v1` & `salim_safina_magic_world_backup_v1`).
- **Interactive Gameplay Systems (`src/components/`)**:
  - **12-Chapter Story Campaign («Тайна Волшебной Вселенной»)** with multi-step missions, pause/resume state, and non-competitive character ranks.
  - **12 Original AI Friends** (`Max`, `Rex`, `Tim`, `Bip`, `Kosmo`, `Niki`, `Lili`, `Murka`, `Bibi`, `Dr. Bonya`, `Lumi`, `Tosha`) with safe server-side Gemini responses (`/api/ai-companion`) and full offline dialogue fallback.
  - **World Builder Pro & Block Workshop**: Build, clone, scale, rotate, drag-move in 3D, undo/redo, and save city blueprints.
  - **Vehicle Factory & Transformer Workshop**: Assemble 15 vehicle types (excavator, tower crane, fire truck, etc.) and transform between 5 animated 3D forms.
  - **Safina's Veterinary Clinic & Insect Garden**: Interactive animal care steps, magnifying lens insect study, and caterpillar-to-butterfly metamorphosis.
  - **Creative Studio, Magic Image-to-World & Photo Mode**: Bring drawings into 3D (`/api/recognize-media`), capture 3D snapshots into the **Magic Book**, and create custom avatars & worlds.
- **Magic World Control Center (`ParentDashboardModal.tsx`)**:
  - PIN-protected (`1234` default) parent controls for session limits, mic & photo consent, AI difficulty & memory management, audio channel sliders, graphics quality (`low`/`medium`/`high`), closed invite-code family rooms, JSON export, and Firebase Google cloud backup (`firestore.rules` enforced).

## Running Locally

```bash
npm install
npm run dev
```

Open `http://localhost:3000` in Chrome, Safari, Edge, or a mobile browser.

## Environment Variables (Server-Side Only)

- `GEMINI_API_KEY`: Used strictly inside `server.ts` for `/api/ai-companion` and `/api/recognize-media`. Never exposed to client code.
- Firebase web configuration lives in `firebase-applet-config.json` and security rules in `firestore.rules`.

## Native Mobile & Desktop Notes

In this browser/Node.js sandbox, the live playable build targets desktop and mobile browsers (touch joystick, gesture controls, responsive HUD, adaptive WebGL pixel ratios). To package for App Store / Google Play / Windows / macOS using **Unity 6 LTS + URP + C#**, port the modular data contracts in `src/types/game.ts` and `src/data/campaignAndCharacters.ts` into Unity `ScriptableObjects`, keeping the same Express/Firebase/AI Gateway backend endpoints for safe server-side AI and cloud saves.
