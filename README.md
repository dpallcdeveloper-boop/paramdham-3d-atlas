# Paramdham 3D World Atlas & Snippet Studio

Self-contained interactive 3D cosmology atlas (**Aksharateet Paramdham · Akshar Brahma · Kshar Purush 14 Loks**) grounded in *Paramdham Patdarshan* (Naksha 1–108), *Charchani*, *Virat Pat*, and *Srimad Bhagavatam*.

> **Canonical Project Spec & Memory:** Read [`ATLAS_MASTER_SPEC.md`](./ATLAS_MASTER_SPEC.md) first before making any edits (auto-linked from [`AGENTS.md`](./AGENTS.md) and [`GEMINI.md`](./GEMINI.md)).

## Quick Start (Windows PowerShell)

1. Start the local dev server on port **`8081`** (skip `8080`):
   ```powershell
   powershell -ExecutionPolicy Bypass -File .\serve.ps1 -Port 8081
   ```
2. Open `http://localhost:8081/` in your browser.
3. Rebuild the 100% CDN-free offline standalone HTML (`..\Paramdham_Akshar_Kshar_3D_Atlas.html`):
   ```powershell
   powershell -ExecutionPolicy Bypass -File .\build-standalone.ps1
   ```

## Key Files & Modules
- [`ATLAS_MASTER_SPEC.md`](./ATLAS_MASTER_SPEC.md) — Canonical project memory, architecture, UI/HIG rules, 3D creature rigging standard, and append-only Decision Log.
- `index.html`, `cosmos-realms-3d.js`, `realm-akshar-3d.js`, `realm-kshar-3d.js`, `atlas-2d.js`, `virat-pat-data.js`, `brahma-vani-data.js` — Core Three.js r128 interactive atlas & Snippet Studio.
- `src/scene/animals/` & `animal-system-3d.js` — Reusable config-driven articulated 3D creature system (`rigType: 'limbed'` and `rigType: 'serpent'`, GLB-first fallback, terrain-snapped feet/coils, soft contact shadows).
- `paramdham_spec.md` — Grounded architectural & geographical measurements from *Paramdham Patdarshan* (Naksha 1–108).
- `NANO-BANANA-MASTER-PLAN.md` — Asset production queue & progress tracker.
