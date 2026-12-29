# Antigravity / Agent Entry Point — Paramdham 3D World Atlas

**ALWAYS read [`ATLAS_MASTER_SPEC.md`](./ATLAS_MASTER_SPEC.md) first before inspecting code or making any edits in this repository.**

`ATLAS_MASTER_SPEC.md` is the single canonical source of truth for:
- Grounded cosmology stack (*Paramdham Patdarshan* Naksha 1–108, *Virat Pat*, *Srimad Bhagavatam* 5.16–25)
- Locked UI/UX, Apple HIG 2025–2026, Material Design 3, Dark Mode palette (`#070B14` / `#38BDF8`), and port `8081`/`5500` standards (`.agents/rules/design-and-3d-standards.md`)
- Three.js r128 rendering, Orbit Yaw/Pitch, WebGL1 GLSL, and offline `build-standalone.ps1` rules
- **3D Creature & Asset Rigging Standard (`src/scene/animals/` & `animal-system-3d.js`)** — strict ban on 2D billboard animal bodies, `rigType: 'limbed'` and `rigType: 'serpent'` architectures, GLB-first fallback, flush terrain grounding, and soft radial contact shadows
- Scriptural accuracy, Volcanic vs. Red-Theme vs. Flowing Fire rule, and the 6-Point Self-Audit Visual QA Gate

**Mandatory End-of-Task Rule:** Before finishing any verified change, append a dated `[YYYY-MM-DD]` entry to **Section 8 — Decision Log** in [`ATLAS_MASTER_SPEC.md`](./ATLAS_MASTER_SPEC.md) (and mirror major decisions to Google Drive `Workspace/Spaces/paramdham/atlas-improvement-recipe` when syncing).
