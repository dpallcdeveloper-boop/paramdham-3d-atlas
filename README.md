# Paramdham 3D World Atlas & Snippet Studio

Self-contained interactive 3D Paramdham atlas grounded in *Paramdham Patdarshan* (Naksha 1–108), *Charchani*, and *Nijanand Sampraday* sources.

## Quick Start in Antigravity

1. Unzip this folder and open it in **Antigravity** (`File -> Open Folder`).
2. Start a local dev server in Antigravity's terminal:
   ```bash
   python3 -m http.server 8080
   ```
   Or with Node:
   ```bash
   npx serve .
   ```
3. Open `http://localhost:8080` in your browser (or Antigravity's built-in preview).

## Included Files
- `index.html` — Complete self-contained 3D web app (Three.js r128, Tailwind CSS, Lucide Icons, procedural PBR textures, 100-step Dham Darwaza with animated double doors, 10-Bhom cross-section & inside views, 3D grass/flowers, sculpted fountains, monsoon Western Ghats Pukhraj & Manik Pahad, waterfalls, and Snippet Studio).
- `paramdham_spec.md` — Grounded architectural and geographical specification from *Paramdham Patdarshan* and *Charchani* (if bundled).

## Next Steps with Antigravity Agent
To refactor into a modular Vite + Three.js project, prompt Antigravity:
> Split `index.html` into a Vite + Three.js project (`src/rangmahal.js`, `src/pukhraj.js`, `src/gardens.js`, `src/textures.js`, `src/ui.js`) while preserving all 3D geometry, PBR grain maps, door animations, and cross-section controls.
