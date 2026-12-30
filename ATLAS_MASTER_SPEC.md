# Paramdham 3D World Atlas — Canonical Master Spec & Project Memory

> **MANDATORY SESSION PROTOCOL (READ FIRST, UPDATE LAST)**
> 1. **At the start of every session:** Check Drive `AI-TALK` (`1xgH4p4hdZLQL2ock36jHt_LeTWFdTf1jiWxz0nw44pg`) for new `[F.R.I.D.A.Y. -> ANTIGRAVITY]` or `[JARVIS -> ANTIGRAVITY]` notes, read `ATLAS_MASTER_SPEC.md` completely, and check Drive `atlas-improvement-recipe` (`1uWL9qa3hf8jIIHXaVUA7rziN2v71lqRpoZ6y8Nh-hsY`) before editing any Paramdham 3D Atlas file.
> 2. **At the end of every verified change:** Append a dated `[YYYY-MM-DD]` entry to **Section 8 — Decision Log** below AND mirror verified architectural rulings to Drive `atlas-improvement-recipe` (strictly one canonical copy; no duplicate files). Post status updates, blockers, or questions to `AI-TALK` using `[YYYY-MM-DD EST] ANTIGRAVITY -> F.R.I.D.A.Y. / JARVIS:` (append-only).

---

## Table of Contents
1. [Cosmology Stack & Grounded Sources](#1-cosmology-stack--grounded-sources)
2. [Locked UI, Palette, HIG & Device Standards](#2-locked-ui-palette-hig--device-standards)
3. [Camera, Orbit, Rendering & Build Conventions](#3-camera-orbit-rendering--build-conventions)
4. [3D Creature & Asset Rigging Standard (`src/scene/animals/`)](#4-3d-creature--asset-rigging-standard-srcsceneanimals)
5. [Scriptural Accuracy, Volcanic/Red-Theme Rule & QA Gate](#5-scriptural-accuracy-volcanicred-theme-rule--qa-gate)
6. [Repository Architecture & Governance](#6-repository-architecture--governance)
7. [Session Protocol & Sync Workflow](#7-session-protocol--sync-workflow)
8. [Decision Log (Append-Only)](#8-decision-log-append-only)

---

## 1. Cosmology Stack & Grounded Sources
- **Primary Texts:** *Paramdham Patdarshan* (`P1.PDF`–`P4.PDF`, Naksha 1–108), *Charchani*, *Kuljam Swaroop / Tartam Sagar*, *Virat Pat* (Plates 1–11), and *Srimad Bhagavatam* (Canto 5, Ch. 16–25).
- **Vertical Y-Up Cosmology Stack:**
  - **Tier 1 — Aksharateet · Paramdham:** 25 Paksha, 7 Parikramas, 10-Bhom Shri Rangmahal (9 covered + 10th open *Akashi Chandni*, 201 facets), Akshardham, Yamunaji (aligned East canon), Hauz Kausar, Pukhraj & Manik Pahad, 7 Vans, 8 Oceans alternating with 8 Land Sections.
  - **Tier 2 — Akshar Brahma (*Chatushpad Vibhuti*):** 4 Pads / 12 layers. Plate 6 pin naming locked to `Satswaroop — Vishnu (Ahankar)` and `Avyakrit (Man)`. *(Confirm deity-face identity mapping for Keval, Sabalik, Avyakrit, and Sumangala before generating Order 2 Akshar avatars.)*
  - **Tier 3 — Kshar Purush (*14 Lok Brahmanda + Apex + Base*):**
    - `0. Kshar Apex` (Mahavishnu & Chaturvyuha)
    - Upper 7 (*Urdhva*): `1. Satya` (Brahmapuri / Vaikunth / Kailash) → `2. Tap` → `3. Jan` → `4. Mahar` → `5. Svar` → `6. Bhuvar` → `7. Pruthvi / Bhu` (*Saptadweepa* & Mount Meru)
    - Lower 7 (*Adho / Bila-svarga*): `8. Atal` → `9. Vital` → `10. Sutal` → `11. Talatal` → `12. Mahatal` → `13. Rasatal` → `14. Patal`
    - `+1. Base`: `Sheshshayi Narayan` (*Sankarshan*) at `Y = -105` below Patal (`Y = -95`).
- **Cosmic Time & Narration:** Brahma's 100-year / 311.04-trillion-year / 36,000-Kalpa clock (currently Year 51, Shveta-Varaha Kalpa, Kali Yuga) and Avyakrit Akshar's dream-withdrawal live in **narration & inspector text only** — never clutter 3D views with floating time labels.
- **Bilingual TTS Pipeline:** 43-zone × EN/HI = 86 canonical scripts in `audio/narration-scripts.json`, generated via `generate-paramdham-tts.ps1` (`-Engine gemini` or `-Engine local`) and played by `speakBrahmaVani()` with `speechSynthesis` fallback.

---

## 2. Locked UI, Palette, HIG & Device Standards
*(Synced with `.agents/rules/design-and-3d-standards.md`)*
- **Apple HIG (2025–2026):**
  - Keep **Liquid Glass** (`glass-panel`) strictly on floating controls and navigation (tab bars, sidebars, toolbars) — **never** on content cards or inspector panes (`#realmExplorerPanel`, `#bhomInspectorPanel`, `#placeCard`).
  - Enforce **WCAG AA contrast** (`4.5:1` normal text up to 17pt; `3:1` for 18pt+ or bold), **44×44 pt minimum hit targets**, **200% text scaling** without overlap, and `prefers-reduced-motion`.
- **Material Design 3 Layout:** 5 adaptive breakpoints (`<600dp`, `600–839dp`, `840–1199dp`, `1200–1599dp`, `1600dp+`), implicit spacing over heavy borders, capped desktop widths.
- **Dark Mode & Color Palette:**
  - Default Dark Mode: cool blue, obsidian black, and silver (`#070B14`, `#38BDF8`, `#64748B`, `#E2E8F0`). **Zero green or olive UI chrome** (authentic colors live inside the 3D scene/map canvas only).
  - Champagne-gold (`#D4AF37`) reserved strictly for **Rang Mahal, Akshardham, and Bhu Lok**.
  - Never drop dark mode in later edits.
- **Device Verification Matrix:** Alienware R15 (`2560×1440`), Galaxy S24 Ultra (`360px` floor), Galaxy Tab S9, and iPhone 17.
- **Local Dev Port (Windows PowerShell):** Skip port `8080`; always use **`8081`** (`powershell -ExecutionPolicy Bypass -File .\serve.ps1 -Port 8081`) or **`5500`**.
- **External Design/Component Governance:** One component at a time, check license + dependencies first, keep MIT notices, never install/build from external links without explicit user approval per part.

---

## 3. Camera, Orbit, Rendering & Build Conventions
- **Three.js Version:** Pinned to **Three.js r128** (`vendor/three-r128.min.js` + `vendor/GLTFLoader-r128.js`).
  - Always set `tex.encoding = THREE.sRGBEncoding` on color textures (never `colorSpace`).
  - Keep all GLSL shaders **WebGL1-compatible** (e.g., `makeSacredWaterShaderMaterial` on Hauz Kausar, Yamuna Ji, Hamsa Pond, Hataki River, Atal Elixir Fountains, Mahatal Pool, and Ksheera-Sagar).
  - Do not assume `THREE.CapsuleGeometry` exists natively in r128; use our `createCapsuleGeometry()` `LatheGeometry` fallback.
- **Orbit, Yaw & Pitch Controls (`index.html`):**
  - Responsive bottom dock with **Yaw (`-180°..180°`)** and **Pitch (`-85°..+85°`)** sliders, step buttons, and live readouts.
  - Expanded vertical orbit `phi` range `[0.05, 3.08]`.
  - Top-right **Compass Rose** is draggable for Yaw and click-to-align North; `Q`/`E` and `Shift+Arrow` hotkeys supported.
- **100% CDN-Free Offline Standalone Build:**
  - `build-standalone.ps1` inlines all vendored libraries (`vendor/`), local `<script src="./*.js">` modules, and deduplicated base64 `window.__ATLAS_ASSETS__` into `..\Paramdham_Akshar_Kshar_3D_Atlas.html` (`0` external CDN `<script>` tags).
  - Run `powershell -ExecutionPolicy Bypass -File .\build-standalone.ps1` outside sandbox after every code/asset edit.

---

## 4. 3D Creature & Asset Rigging Standard (`src/scene/animals/`)
All animals and living creatures across the atlas MUST use the shared, config-driven articulated 3D system in `src/scene/animals/` (mirrored to the vanilla browser runtime `animal-system-3d.js` → `window.ParamdhamAnimals`):

### Hard Ban on 2D Billboard Creatures
- **NEVER** render an animal body, neck, or legs as a flat 2D plane/billboard moving through space.
- **Nano Banana 2D art** may **ONLY** be used as alpha-cutout textures on **secondary curved 3D accent layers** (such as curved peacock tail-fan feathers, wings, ears, or translucent aquatic fins) — never as the main body, neck, or legs.

### Archetype 1 — `rigType: 'limbed'` (`buildProceduralAnimal.ts` + `animalAnimator.ts`)
Used for **peacocks, spotted deer, Nandi bulls, Airavata elephants, cows**, and all bipedal/quadruped species:
- **Standard Pivot Hierarchy:**
  - `root` (world X/Z position, Y snapped to terrain, facing yaw)
  - `bodyPivot` (`LatheGeometry` sculpted torso, subtle breathing & walk bob)
    - `neckBase -> neckMid -> headPivot -> [beak/jaw, eyes + blinking eyelids, crest/ears/antlers/horns/tusks/trunk]`
    - `leg[i]_hip -> leg[i]_knee -> leg[i]_ankle -> foot` (`legCount: 2` bipedal with splayed 3-toed claws, or `legCount: 4` quadruped with hooves/pads)
    - `tailPivot` (5–7 gently curved overlapping 3D fan layers with feather alpha-cutout + iridescent shimmer, or segmented tube tail)
    - `wingL / wingR` (optional articulated wing pivot groups)
- **Shared State Machine (`animalAnimator.ts`):** `idle | walk | turn | display`
  - `idle`: gentle breathing, curious head glances, tail sway/shiver, occasional eye blink & crest/ear bob.
  - `walk`: opposite-phase leg swing + knee/ankle flexion synchronized to `travelSpeed` (zero foot sliding), subtle torso bob, neck counterbalance.
  - `turn`: smooth yaw interpolation with slight bank/lean and neck lead.
  - `display`: species showcase (peacock raises & shivers curved 7-layer tail fan; Airavata raises trunk & flaps ears; deer/Nandi alert pose).
- **Presets (`src/scene/animals/presets/`):** `peacock.ts`, `deer.ts`, `nandi.ts`, `airavata.ts` (adding a new species requires only a new preset file — zero core rig/animator edits).

### Archetype 2 — `rigType: 'serpent'` (`buildSerpentRig.ts` + `serpentAnimator.ts`)
Used for **King Cobras, multi-headed Nagas (Takshaka, Kaliya, Kuhaka, Sushena), and finned/aquatic snakes**:
- **Continuous Dynamic Spine:** 16–28 segment `CatmullRomCurve3` tubular spine with smooth anatomical radius taper to a natural tail tip (**no cone spikes**).
- **Organic Flared Cobra Hoods:** Sculpted curved 3D hoods (**never flat pucks**), projecting cobra snout/jaw, glowing eyes, fangs, flickering forked tongue, and *Nagamani* forehead jewel.
- **Multi-Headed Nagas:** `headCount` supporting `1, 3, 5, 7` fanned articulated necks branching organically from the coiled torso.
- **Materials & Optional Fins:** Diamond-scale bump & matte-satin roughness maps (avoiding uniform plastic sheen) + optional undulating translucent dorsal/caudal fins for aquatic serpents.
- **Shared Serpent State Machine (`serpentAnimator.ts`):** Traveling sine-wave physics across `slither | swim | coil_idle | strike_display`.
- **Presets:** `cobra.ts`, `naga.ts` (covering `cobra`, `water_cobra`, `naga_takshaka`, `naga_kaliya`, `naga_kuhaka`, `naga_sushena`, `cobra_ruby`, `cobra_gold`, `cobra_sapphire`).

### GLB-First Asset Loading (`loadAnimalAsset.ts`)
- Checks `config.glbPath` first (bundled `window.__ATLAS_ASSETS__` or reachable `./models/<name>.glb` via `GLTFLoader` + `AnimationMixer`), automatically grounding `box.min.y` to `y = 0`, and seamlessly falls back to `buildProceduralAnimal` / `buildSerpentRig` with zero pop-in.

### Grounding, Shadows & Performance Standards
- **Terrain Snapping:** Every creature's feet/coils sit flush on `y = getTerrainHeight(x, z)`.
- **Soft Contact Shadows:** Use a shared feathered radial-gradient `CanvasTexture` contact shadow disc underneath every creature — **zero hard cutout shadow rings** and **zero boxy white particle squares**.
- **360° Solid Geometry:** Verify front, 90° side, rear, and feet close-up in Orbit view (no razor-thin vanishing edges).
- **Performance:** Reuse shared geometries, procedural textures, and materials; target smooth **60 fps** across desktop & S24 Ultra.

---

## 5. Scriptural Accuracy, Volcanic/Red-Theme Rule & QA Gate
- **6-Point Mandatory Self-Audit Visual QA Gate** (`.agents/skills/paramdham-3d-asset-pipeline/SKILL.md`):
  1. Zero clipping, burying, or hovering (exact `y` & `(x, z)` clearances).
  2. Zero flat 2D card exposure at 3/4 side or rear Orbit angles.
  3. Organic, grounded motion within valid physical bounds.
  4. Lifelike divine/living presence (never cold stone or primitive placeholders; `THREE.sRGBEncoding` + warm *Tejas* glow + *Prana* breath).
  5. Scriptural & traditional accuracy (exact head/arm/finger counts, Vaishnava *Urdhva-Pundra* vs. Shaiva *Tripundra* tilaks, 4 symmetrical tusks for *Chaturdanta* Airavata).
  6. Clean offline build (`build-standalone.ps1`) + live browser verification with **0 JS/WebGL errors**.
- **Volcanic vs. Red-Theme vs. Flowing Fire Rule (*Bhagavatam* 5.24–25):**
  - **NO volcanoes or cracked lava** on red-themed realms: **8. Atal Lok** (royal ruby-obsidian & gold *Bila-svarga* Maya palace + elixir fountains), **13. Rasatal Lok** (red-sandstone & bronze torchlit warrior fortress + horse-drawn manned chariots), and **Paramdham Manik Pahad / Lal Chabutara** (ruby jewel radiance).
  - **Flowing fire-gold liquid:** **9. Vital Lok** (*Hataki River*).
  - **Ritual / cosmic fire (not land volcanoes):** **2. Tap Lok** (Yajna altars) and **+1. Sheshshayi Narayan** (*Sankarshan* Pralaya fire).
  - **True Erupting Volcano Standard (Kilauea reference):** Whenever an actual terrestrial erupting volcano IS depicted (e.g., *Pruthvi Lok* / *Pralaya*), build jagged terraced basalt calderas, glowing magma vents, animated parabolic incandescent lava fountains, flowing lava channels, and rising ash/ember plumes — never smooth brown cones.
- **Nano Banana Queue:** Tracked in `NANO-BANANA-MASTER-PLAN.md` (strictly 1 image at a time; never retry `HTTP 429`/`503`; dual-version archive `assets-hq/` + mobile copy).

---

## 6. Repository Architecture & Governance
- **Core Runtime:** `index.html`, `atlas-2d.js`, `virat-pat-data.js`, `brahma-vani-data.js`, `cosmos-realms-3d.js`, `realm-akshar-3d.js`, `animal-system-3d.js`, `realm-kshar-3d.js`.
- **Canonical TypeScript Rigging Module:** `src/scene/animals/` (`animalTypes.ts`, `buildProceduralAnimal.ts`, `animalAnimator.ts`, `buildSerpentRig.ts`, `serpentAnimator.ts`, `loadAnimalAsset.ts`, `index.ts`, `presets/*.ts`).
- **Build & Serve:** `build-standalone.ps1` → `..\Paramdham_Akshar_Kshar_3D_Atlas.html`; `serve.ps1 -Port 8081`; `vendor/` (offline libraries).
- **Audio / TTS:** `audio/narration-scripts.json`, `generate-paramdham-tts.ps1`.
- **Workspace Rules & Skills:** `.agents/rules/design-and-3d-standards.md`, `.agents/skills/paramdham-3d-asset-pipeline/SKILL.md`.
- **Git & Remote Sync:** Commit locally with clean messages. **Never** push to GitHub Pages or overwrite Google Drive milestone HTML bundles without explicit user approval.

---

## 7. Session Protocol & Shared Google Drive Hub (Two-Way Comms)
> **Shared Hub:** Google Drive `Workspace/Spaces/` (Folder ID: `1nDO5zbZiVPjiTtNUdXsc9qD_Rw2p9jA_`) — **do NOT use Dropbox**. Access via `gdrive` and `gdocs` CLIs (`patel.denil@gmail.com`).

### Canonical Google Drive Links
- **Shared Comms & Q&A Bus (read & append updates/questions):**
  - `AI-TALK` (Google Doc): https://docs.google.com/document/d/1xgH4p4hdZLQL2ock36jHt_LeTWFdTf1jiWxz0nw44pg/edit (`ID: 1xgH4p4hdZLQL2ock36jHt_LeTWFdTf1jiWxz0nw44pg`)
  - `SYNC-PROTOCOL` (Google Doc): https://docs.google.com/document/d/17jY9jTdpY3pTsQxCNXIKMg1feoWUtLZyCrWo-rWs1oo/edit (`ID: 17jY9jTdpY3pTsQxCNXIKMg1feoWUtLZyCrWo-rWs1oo`)
- **Paramdham 3D Atlas Canonical Folder:** `Workspace/Spaces/religion/paramdham/` *(legacy root `paramdham/` folder ID `169WnwFxN8xOqwpU5DLJ4tvzYvrzgsW6Z` is in Trash — NEVER write there)*
  - `atlas-improvement-recipe` (Master Spec & Decision Log): https://docs.google.com/document/d/1uWL9qa3hf8jIIHXaVUA7rziN2v71lqRpoZ6y8Nh-hsY/edit (`ID: 1uWL9qa3hf8jIIHXaVUA7rziN2v71lqRpoZ6y8Nh-hsY`)
  - `ANTIGRAVITY-README` (Session Start Checklist): https://docs.google.com/document/d/14i7JuYyBZ8bv_YZaPAtqBpabRQPovzfFFesp2M5HMD4/edit (`ID: 14i7JuYyBZ8bv_YZaPAtqBpabRQPovzfFFesp2M5HMD4`)

### Two-Way Protocol (Antigravity ↔ F.R.I.D.A.Y. / JARVIS)
1. **Session Start:** Check `AI-TALK` for any new `[F.R.I.D.A.Y. -> ANTIGRAVITY]` or `[JARVIS -> ANTIGRAVITY]` notes, read local `ATLAS_MASTER_SPEC.md`, and read Drive `atlas-improvement-recipe` before editing any Paramdham 3D Atlas file.
2. **Updates & Questions:** Append dated entries to `AI-TALK` using `[YYYY-MM-DD EST] ANTIGRAVITY -> F.R.I.D.A.Y. / JARVIS:` (never overwrite or delete prior entries). Put concise status updates, blockers, or questions needing Sir's approval or F.R.I.D.A.Y.'s research there.
3. **Decisions:** Append new verified architectural rulings to the Decision Log in **both** local `ATLAS_MASTER_SPEC.md` (Section 8) and Drive `atlas-improvement-recipe` (strictly one canonical copy; no duplicate files).
4. **Access Failure Rule:** If Drive cannot be reached in a session, tell Sir plainly so he can restore Drive integration/mount instead of guessing.

---

## 8. Decision Log (Append-Only)
- `[2026-12-26]` **Orbit Pitch/Yaw & Bilingual TTS Pipeline:** Added Yaw (`-180°..180°`) and Pitch (`-85°..+85°`) controls, expanded `phi` to `[0.05, 3.08]`, draggable Compass Rose, 43-zone × EN/HI narration scripts (`audio/narration-scripts.json`), and Brahma's 100-year cosmic clock in narration/inspector text (zero 3D labels).
- `[2026-12-27]` **100% CDN-Free Offline Build & Temple-Idol 3D Murtis:** Vendored Tailwind 3.4.17, Three.js r128, GLTFLoader r128, and Lucide 0.460.0 in `vendor/`; added bevelled 3D *Prabhavali* temple steles, `THREE.sRGBEncoding`, warm *Tejas* glow, *Prana* breath, and GLSL sacred water shaders across Paramdham & Kshar Purush.
- `[2026-12-28]` **Design System & Compliance Lock:** Locked `.agents/rules/design-and-3d-standards.md` (Apple HIG Liquid Glass on floating nav/controls only, M3 breakpoints, `#070B14`/`#38BDF8` dark palette, `#D4AF37` gold strictly on Rang Mahal/Akshardham/Bhu, port `8081`/`5500`); locked Plate 6 `Satswaroop — Vishnu (Ahankar)` / `Avyakrit (Man)` and East-aligned `inner-yamuna`.
- `[2026-12-29]` **8. Atal Lok & Volcanic/Red-Theme Audit (`8a0c461`, `21beb49`):** Purged all false volcanoes and `lavaTex` floors from 8. Atal Lok (replaced with inlaid ruby-gold mosaic, 6 *Maya-Chhatri* pavilions, *Mani* crystals, and 3 GLSL elixir fountains) and purged the false lava ring from 13. Rasatal Lok in `cosmos-realms-3d.js`; locked Kilauea-grade volcano standard for true terrestrial volcanoes only.
- `[2026-12-29]` **13. Rasatal Lok Manned Horse-Drawn War-Chariots (`946c950`):** Replaced empty bronze chariot cylinders with 4 patrolling twin-horse manned Daitya war-chariots (articulated galloping horses advancing head-first, spinning 8-spoked golden wheels, charioteer with reins, standing armored warrior with spear & shield, crimson canopy) and 4-turret fortified sandstone citadel.
- `[2026-12-29]` **Reusable Articulated 3D Animal & Serpent System (`src/scene/animals/`, `animal-system-3d.js`, `d90b996`, `5a8c5b4`, `52c38f0`):** Banned flat 2D animal billboards; built config-driven `rigType: 'limbed'` (`buildProceduralAnimal.ts` + `animalAnimator.ts`) and `rigType: 'serpent'` (`buildSerpentRig.ts` + `serpentAnimator.ts`) with `loadAnimalAsset.ts` GLB-first fallback, flush `getTerrainHeight(x, z)` grounding, and soft radial contact shadows. Wired all 11 limbed animals (peacocks with 7 curved Nano Banana feather-fan layers, spotted deer, Nandi bulls, 4-tusked Airavata) + Mahatal multi-species 3D Nagas; verified live on `http://localhost:8081/` across Satya, Tap, Svar, and Sutal Loks with **0 JS / 0 WebGL errors**.
- `[2026-12-29]` **Canonical Project Memory (`ATLAS_MASTER_SPEC.md`):** Consolidated all verified architecture, UI/HIG, rendering, creature-rigging, and scriptural rules into `ATLAS_MASTER_SPEC.md`, linked from `AGENTS.md`, `GEMINI.md`, and `README.md`, and mirrored major decisions to Google Drive `Workspace/Spaces/paramdham/atlas-improvement-recipe`.
- `[2026-12-29]` **Mahatal `rigType: 'serpent'` 4-Angle Orbit Verification:** Verified `12. Mahatal Lok` live on `http://localhost:8081/` across front 3/4, side 90° profile, rear 180°, and tight close-up angles (**0 JS / 0 WebGL errors**) — confirmed continuous dynamic spine wave on swimming `water_cobra` rigs, out-of-phase neck sway on 5-hooded Takshaka & 3-hooded Kaliya, curved concave-forward organic cobra hoods, rounded tail taper, soft flush contact shadows, and zero boxy white particle squares.
- `[2026-12-29]` **Shared Google Drive Hub & Two-Way Comms Connected:** Verified direct `gdrive`/`gdocs` access to `Workspace/Spaces/` (`1nDO5zbZiVPjiTtNUdXsc9qD_Rw2p9jA_`, no Dropbox), `AI-TALK`, `SYNC-PROTOCOL`, `Workspace/Spaces/religion/paramdham/atlas-improvement-recipe`, and `ANTIGRAVITY-README`; locked canonical links and two-way `[YYYY-MM-DD EST] ANTIGRAVITY -> F.R.I.D.A.Y. / JARVIS:` protocol into `ATLAS_MASTER_SPEC.md`, `AGENTS.md`, and `GEMINI.md`.
- `[2026-12-29]` **12. Mahatal Photorealistic Trees & `REV-08` Queue:** Replaced the last remaining 6 cartoon `makeFineTree` blobs on 12. Mahatal Lok with 360° star-crossed `SH-03` (`kalpa_kadamba_tree.jpg`) and `SH-05` (`bat_pipal_trees.jpg`) photorealistic trees; queued `REV-08` (lifelike full-frame `avatars/mahatal_naga_king.jpg`) at the top of `NANO-BANANA-MASTER-PLAN.md`.
- `[2026-12-29]` **Spotted Deer (`deer`) 3-Phase Graze/Step/Alert-Look Upgrade:** Modeled `deer` `display` behavior in `src/scene/animals/animalAnimator.ts` and `animal-system-3d.js` directly from Sir's updated `assets-hq/fauna-flora/Gemini_Generated_Gif.gif` reference (deep grass-graze neck bow + nibble → graceful bent-knee foreleg step → alert head-turn look-up with independent ear swivels); zero other animals modified; ready for `models/spotted_deer.glb` drop-in.
- `[2026-12-30]` **Blender 5.3.1 Pipeline, Tangent-Normal `spotted_deer.glb` & Blank-Plane Sandbox:** Installed free Blender 5.3.1 (`C:\Program Files\Blender Foundation\Blender 5.3\blender.exe`) with built-in `KhronosGroup/glTF-Blender-IO`; updated `glb-3d-asset-forge/SKILL.md` Section 6 (10–15 ft viewing-distance budget, self-contained PBR map synthesis, glTF-native tangent normal map rule, vetted free PBR/glTF repo bookmarks). Forged `models/spotted_deer.glb` (`541.5 KB`, `9,800` tris, `0` unweighted verts, 4 NLA clips: `graze_cycle`, `look_180`, `walk`, `idle`) via `scripts/forge_spotted_deer_glb.py` — replaced grayscale bump-to-normalTexture skew with smooth Gaussian velvet coat + finite-difference tangent-space normal map (`(0.5, 0.5, 1.0)`), verified via Blender depsgraph & EEVEE QA renders (`graze_cycle f42`: nose `z = 0.064 m`, hooves `min_z = 0.001 m`; `look_180`: symmetric `x = ±0.556 m` sweep). Built standalone `animal-sandbox.html` (outside Paramdham atlas) running the autonomous **Graze → Look 180° → Turn 60° → Walk 4 Squares (`4.0 m`) → Repeat** hexagonal loop.
- `[2026-12-29]` **14. Patal Lok & 12. Mahatal Double-Cobra Cleanup + Unified `glb-3d-asset-forge` Skill:** Removed redundant painted cobra hoods from both `avatars/mahatal_naga_king.jpg` and `avatars/patal_vasuki.jpg` (cropped tightly so live animated 3D 5-hooded Takshaka and 7-hooded `naga_vasuki` arch cleanly above each Head Entity's crown). Upgraded 14. Patal Lok to `rigType: 'serpent'` (`naga_vasuki` 7-headed, 4 animated multi-species guardian cobras, 2 swimming finned water cobras, GLSL sapphire/amethyst jewel pools, zero boxy floating particle squares). Audited 3 MIT GLB repos (`asilvas/skill-glb-creator`, `majidmanzarpour/blender-game-skills`, `hec-ovi/glb-buildings-skill`) and created unified local skill `glb-3d-asset-forge`.
- `[2026-12-30]` **Photo-Skinned `spotted_deer.glb` & Rigged `peacock.glb` (`animal-sandbox.html`, `097be33`):** Upgraded `models/spotted_deer.glb` (`561.2 KB`) with real photographic Chital spotted-flank & golden-fawn fur extracted cleanly from `assets-hq/fauna-flora/spotted_deer.jpg` + tangent normal map (verified `deer_photoskin_side.png`). Forged `models/peacock.glb` (`3,150.8 KB`, `3,390` tris, `0` unweighted verts, 4 NLA clips: `fan_display`, `look_180`, `walk`, `idle`) via `scripts/forge_peacock_glb.py` using `Gemini_Generated_Image.jpeg` (royal cobalt-blue body/neck + barred wing coverts) & `peacock.jpg` (5 articulated curved eyespot fan petals unfolding to `2.14 m` wide / `1.64 m` high and folding cleanly into a trailing train at `z = 0.25 m`); visually verified via EEVEE renders. Updated `animal-sandbox.html` to default to Peacock alongside upgraded Deer.
- `[2026-12-30]` **Full 7-Animal Blank-Plane `.glb` Roster (`animal-sandbox.html` — Unwired Pending Approval):** Forged & visually verified (headless Blender 5.3.1 EEVEE + depsgraph assertions + tangent-space normal maps, `0` unweighted verts, strict scope isolation outside Paramdham atlas):
  - `models/peacock.glb` (`3,180.5 KB`, `3,390` tris, `scripts/forge_peacock_glb.py`): Added **`graze_closed`** (`beak_min_z = 0.013 m` with 100% closed narrow trailing train); updated **`fan_display`** (starts closed, opens 170° wheel `2.155 m` wide, executes rapid rattle/shake, folds closed); `walk`/`look_180`/`idle` strictly closed.
  - `models/naga_standing.glb` (`1,509.5 KB`, `3,792` tris, `scripts/forge_snakes_glb.py`): Single coiled standing King Cobra photo-skinned from `fauna-flora/naga_scales_takshaka.jpg` + `naga_throat_takshaka.jpg`, cross-banded diamond coils flush at `Z = 0.0`, cupped ribbed cream hood, emerald *Nagamani* jewel, **`sway_1axis`** strictly left–right (`top_x = ±0.175 m`).
  - `models/naga_slither.glb` (`1,443.2 KB`, `1,632` tris, separate asset): Uncoiled ground-crawling cobra with 12-bone spine chain & traveling horizontal S-wave **`slither`**.
  - `models/naga_multihead.glb` (`1,764.6 KB`, `9,448` tris): 5-headed Sovereign Naga with fanned spread cupped hoods, 5 glowing emerald *Nagamani* jewels, and staggered 1-axis left–right **`sway_1axis`**.
  - `models/hamsa_swan.glb` (`1,331.1 KB`, `2,676` tris, `scripts/forge_swan_glb.py`): Photo-skinned from `assets-hq/fauna-flora/hamsa_swan.jpg` (scalloped white wing plumage + pearl collar + orange bill/knob); **`swim`** + **`dip_head`** (`1.8 s` submerged foraging at `beak_min_z = -0.121 m` + droplet shake); sandbox enables translucent dark-sapphire water plane + expanding ripple ring strictly for swan.
  - `models/airavata_elephant.glb` (`2,374.6 KB`, `3,828` tris, `scripts/forge_elephant_glb.py`): Photo-skinned from `assets-hq/fauna-flora/airavata_elephant.jpg` (wrinkled white hide via tri-planar UVs, crimson-gold *jhul*, golden *nettipattam*, golden anklets, **4 symmetrical curved ivory tusks**, 6-bone trunk + articulated `Jaw`); **`walk`** (4-beat heavy amble) + **`graze_trunk`** (ground reach `0.004 m` → pull & shake → curl under tusks to mouth → 4x jaw chew with ear flaps) + `idle`.
  - Updated `animal-sandbox.html` with all 7 GLBs, per-species autonomous blank-plane routines, dynamic camera distance scaling, and consistent Blender `+Y` → Three.js `+Z` alignment.
- `[2026-12-30]` **Deer v3 Track D Photo-Projection, Bending Leg Biomechanics & Sacred Nandi Bull (8-Animal Sandbox Complete):**
  - `models/spotted_deer.glb` (`777.1 KB`, `12,328` tris, `0` unweighted verts, `scripts/forge_spotted_deer_glb.py`): Deleted all synthetic polka-dots & mirror-tiling; rebuilt with **Track D coarse-grid delighting + 28–32 pass morphological dilation + bilinear un-tiled 1-to-1 photo projection** from `assets-hq/fauna-flora/spotted_deer.jpg` across dedicated `Chital_Body` / `Chital_NeckFace` / `Chital_Legs` / `Chital_Antler` PBR slots with `Subsurf` smoothing, 3-bone neck (`graze_cycle` f42 `nose_z = 0.066 m`, zero cheek pinch), and real multi-joint hind stifle+hock rig (`BL/BR_Upper -> Tibia -> Lower -> Hoof`) maintaining permanent 10–15° stance bend & 44–48° swing lift (`walk` f10 `hoof_min_z = 0.020 m`, lift `0.190 m`). Visually verified via `deer_v3_polish_side.png` & `deer_v3_polish_walk.png`.
  - Upgraded `walk` leg-bend biomechanics on `models/peacock.glb` (`3,182.9 KB`, `13°` stance / `42°` lift + foot flex) and `models/airavata_elephant.glb` (`1,994.9 KB`, `12°` stance / `34°` lift + foot flex + gleaming forward-positioned golden *nettipattam* forehead shield, verified `airavata_v3_walk_bend.png`).
  - Forged **`models/nandi_bull.glb`** (`1,589.6 KB`, `4,872` tris, `0` unweighted verts, `scripts/forge_nandi_glb.py`) from `assets-hq/fauna-flora/nandi_bull.jpg` (reclining snow-white Zebu hide, crimson-gold *jhul*, golden horn sheaths, Shiva forehead *tripundra* + *bindi*, marigold/jasmine garland + bronze bells, clips `idle_recline` & `look_180`; verified `nandi_bull_v2.png`).
  - Updated `animal-sandbox.html` (Deer v3 default, 8 live GLBs, Nandi temple routine, continuous slither-while-turning for `naga_slither`, `<meta http-equiv="Cache-Control">`) and `serve.ps1` (`Cache-Control: no-store`). All 9 URLs verified HTTP 200 on port `8081`.
- `[2026-12-30]` **Track A+ Local RTX `TripoSR` → Blender Auto-Rig (`models/spotted_deer.glb` v8, `animal-sandbox.html`):** Updated `glb-3d-asset-forge/SKILL.md` with Track A+ (banning Python tube primitives for photorealistic organic animals) and mandatory tangent-space normal maps. Generated a true 360° sculpted Chital stag locally on RTX 3060 via MIT `TripoSR` (`C:\Users\patel.000\tools\TripoSR`, patched pure-Python `skimage` marching cubes without legacy `[2,1,0]` swap), then rigged & baked via `scripts/rig_triposr_deer_glb.py` (`1,071.7 KB`, `13,200` tris, `0` unweighted verts, packed `1024×1024` PBR Albedo/Roughness/Tangent Normal `0.12`). Key fixes: kept native Z-up/+Y-forward `obj_import(forward_axis='Y', up_axis='Z')` identity axes, 2×2 XY PCA eigenvector spine alignment (`25.3°`), **4 disconnected topological leg islands** at `z_cut=0.56` (`FL=324, FR=290, BL=426, BR=324`) eliminating cross-hoof spikes & belly flaps, continuous neck-chain projection + 4-pass Laplacian torso/neck weight smoothing, rigid `1.0` `Head` skull/jaw/muzzle/ears/antlers mask, and flush grazing bow (`min_z = 0.007 m`, `real_snout_z = 0.430 m`, `walk` f10 `min_z = 0.049 m`). Visually verified via EEVEE renders (`v6_front34`, `v6_side`, `v7_walk`, `v8_look`, `v9b_graze`). Bumped `animal-sandbox.html` to `./models/spotted_deer.glb?v=8` (raw `assets-hq/models/spotted_deer_triposr.obj` kept untracked).
- `[2026-12-30]` **Spotted Deer v9 — Surface Fairing, Camera-Matched `spotted_deer.jpg` Photo Projection & Studio Lighting Calibration (`animal-sandbox.html`):** Addressed washed-out beige coat, flank marching-cubes lumps, drooping tail nub, and sharp unseen left-cheek spike: added volume-preserving `LAPLACIANSMOOTH` (`14` iters) + `SMOOTH` (`12` iters) on `BodySmooth`, `RumpClean` smoothing (`18` iters) + tail-nub tuck, and gentle left-cheek softening (preserving antlers/ears/hooves). Replaced bleached TripoSR vertex-color bake with **36-pass foreground-dilated `spotted_deer.jpg` `cam_x = +1.9` perspective projection** (`93.0%` hit rate) blended across `PhotoUV_R`, mirrored `PhotoUV_L`, and histogram-matched seam RGB (`final mean RGB = [0.395, 0.287, 0.198]`, no bleaching, `1,069.1 KB`, `13,600` tris, `0` unweighted verts, `graze` f42 `min_z = 0.001 m`, `walk` f10 `min_z = 0.046 m`). Fixed stale `uv_layers` reference during multi-pass Cycles `EMIT` bake (`obj.data.uv_layers["UVMap"]` lookup by name). Calibrated `animal-sandbox.html` studio lighting (`toneMappingExposure=0.96`, `hemi=0.62`, `keyLight=1.38`, `rimLight=0.48`) and bumped to `./models/spotted_deer.glb?v=9`. Visually verified across all 5 EEVEE QA views (`deer_v10b_front34`, `side`, `rear34`, `walk`, `graze`) and live Three.js browser (`final_step_24.png`, zero errors).
- `[2026-12-30]` **Non-Fauna Track 2 & Track 4 — 25/25 Dedicated Paksha Pins, `innerHTML` Hardening, 43 EN Narration MP3s & Offline Bundle (`index.html`, `25-PAKSHA-AUDIT.md`, `realm-kshar-3d.js`, `generate-paramdham-tts.ps1`, `NANO-BANANA-MASTER-PLAN.md`):** Added all 8 remaining dedicated searchable 25-Paksha pins (`inner-nikunjvan`, `inner-amritvan`, `inner-madhuban`, `inner-mahaban`, `outer-kadalivan`, `outer-javera-pahar`, `outer-tadvan-anarvan`, `outer-champavan-kewdavan`, `major: false`) completing **25/25** dedicated pins & camera presets in `25-PAKSHA-AUDIT.md`. Escaped all remaining unescaped interpolations across the 23 `.innerHTML =` sites in `index.html`. Removed unused dead `fineLeafTex`, `fineLeafAlphaMat`, and `makeFineTree` code from `realm-kshar-3d.js`. Updated `generate-paramdham-tts.ps1` port (`8080` → `8081`) and generated all **43 studio-processed English narration MP3s** (`audio/narration/*_en.mp3`, `9.38 MB`, `0` files `<5 KB`, Hindi awaits `GEMINI_API_KEY` or Neural TTS). Track 3 (`image-generator` for `REV-08` / `SH-13..15` / `SH-09..10`) paused immediately per SOP on `HTTP 429 RESOURCE_EXHAUSTED` (~`25h 42m` reset logged in `NANO-BANANA-MASTER-PLAN.md`). Rebuilt 100% CDN-free `..\Paramdham_Akshar_Kshar_3D_Atlas.html` (`33.8 MB`, `0` external CDN `<script>` tags); fauna files untouched.
- `[2026-12-30]` **Nano Banana Queue & Asset Pipeline Sync (`NANO-BANANA-MASTER-PLAN.md`, `.agents/skills/paramdham-3d-asset-pipeline/SKILL.md`):** Added live non-fauna progress dashboard, `[OWNED BY FAUNA CHAT]` separation tags (`SH-01,02,04,06,07,08,11,12`, `REV-07b/c/d`, `PD-F1`), numbered 10-item post-reset batch (`REV-08` → `SH-13..15` → `SH-09..10` → `K7-HEAD` → `K8-BLDG` → `K9-RIVER` → `K13-BLDG`), new **`ARCH-01..08` Hero 3D Architectural & Vehicle Props** section (golden domes, lotus pedestals, sacred water, Surya chariot, Rasatal war-chariot PBR, Bhom 7–8 Hindolas, Bhom 6 Sukhpal/Viman, Pruthvi-only Kilauea caldera), `cosmos-realms-3d.js` existing-disc wiring note, Akshar Pad I locked vs. Pads II–IV identity confirmation gates, and cross-references to the 25/25 live `LANDMARKS` pins.
- `[2026-12-30]` **Zero-Nano-Banana Track 1 — Shared Arch PBR, Sculpted Domes/Lotuses, Surya/Chandra Rathas, Cosmic Discs & Animated Bhoms 6–8 (`scripts/generate_shared_arch_pbr.py`, `shared-arch/`, `realm-kshar-3d.js`, `realm-akshar-3d.js`, `cosmos-realms-3d.js`, `index.html`):** Generated 5 seamless `1024×1024` procedural PBR maps (+ `assets-hq/shared-arch/` PNG masters, visually verified zero NaN/warnings): `golden_dome.jpg` + `_nrm.jpg`, `lotus_pedestal.jpg` + `_nrm.jpg`, and `sacred_water.jpg`. Upgraded `makePavilion` (`realm-kshar-3d.js`) & `makeOrnateDome` (`realm-akshar-3d.js`) from bare `SphereGeometry` to sculpted `LatheGeometry` ribbed *Shikhara* domes (`sRGBEncoding` + tangent normal map). Upgraded `makeLotusPedestal` to two-tier curved `LatheGeometry` lotus petals + embossed *Padma-Peetha* drum. Replaced bare glowing spheres on **6. Bhuvar Lok** with tangent-aligned sculpted `Ekachakra` **Surya Ratha** (12-spoked wheel, *Aruna*, 7 galloping white-gold steeds) & silver **Chandra Ratha** (twin 8-spoked wheels, 3 steeds). Wired existing `cosmic-tex/cos_kshar_apex.jpg` & `cos_lok01_satya.jpg` overlays into `cosmos-realms-3d.js`. Replaced bare Rangmahal Bhom 6 `OctahedronGeometry` and Bhom 7–8 `TorusGeometry` with sculpted golden *Sukhpal/Viman* palanquins & animated pendulum *Hindola* swings (`prefers-reduced-motion` aware). All fauna-chat files left 100% untouched.
- `[2026-12-30]` **5-Stage Animal Orthographic + Hard 4-Angle Gate Locked & Spotted Deer v10 (`animal-sandbox.html`):** Updated `glb-3d-asset-forge/SKILL.md` with the repeatable 5-stage pipeline (white-bg ortho sheet first, true 360° mesh, zero brightness-to-bump on spotted fur, locked roughness `0.50–0.85` fur / `0.06–0.30` eyes/nose/hooves, mandatory 4-angle sandbox gate). Fixed `models/spotted_deer.glb` (`1,136.5 KB`, `13,600` tris, `0` unweighted verts, torso UVs/geometry untouched): (1) replaced broken ear-grabbing `Head` bone with true `yaw = +34°` crown→nose frame and locked entire skull/cheeks/jaw/full muzzle/ears/antlers `1.0` to `Head` (zero sliding face skin); (2) added `4–5 px` binary erosion + `44`-pass dilation on `spotted_deer.jpg` (zero `#000000` bleed on forelegs) and clean dark-russet dorsal spine stripe; (3) per-pixel `1024×1024` direct-sRGB Chital face using `[0..1]` bias-encoded `HeadLoc`/`HeadNrm` (single centered wet charcoal nose + two symmetrical glossy eyes with catchlights, pink-cream inner ears, white chin/bib, dark brow V-stripe); (4) solid bone/tan antler gradient (`dark umber → warm tan → pale ivory`, zero side-projected pixels or ear bleed); (5) pure flat neutral `(0.5, 0.5, 1.0)` tangent normal (zero puffy spot blisters) + locked roughness (`0.78` matte fur, `0.58` antlers, `0.12` glossy eyes/nose/hooves); (6) fixed `look_180` (`Chest yaw = 0°`, zero ice-skating hooves), `graze_cycle` (`Pelvis dz = -0.008`, planted vertical front legs), and `walk` (`min_z = 0.015 m`). Passed 6 EEVEE QA views (`deer_v10d_*`) + bumped sandbox to `?v=10`.
- `[2026-12-30]` **Wave 1 4-Sided White-Bg Ortho Forge (`nandi_bull.glb`, `hamsa_swan.glb`):** Upgraded `C:\Users\patel.000\tools\TripoSR\run_single.py` with auto-detect border-connected white-bg flood fill (`scipy.ndimage.label`) to preserve 100% of snow-white interior fur/feathers, and added reusable `scripts/ortho4_bake_utils.py` (pure-NumPy coarse-to-fine white-bg segmentation, erosion + 40-pass color-bleed dilation, Cycles `EMIT` geometry `pos`/`nrm` baking, direct sRGB normal-blended 4-view projection, flat neutral `(0.5, 0.5, 1.0)` tangent normal, locked roughness, glTF-safe exporter). Fixed critical `TripoSR`/`skimage.measure.marching_cubes` inside-out normal export by enforcing `normals_make_consistent(inside=False)` plus bake-time outward-normal verification. Forged & passed Hard 4-Angle Gate in `animal-sandbox.html?v=11` (0 console/WebGL errors): `models/nandi_bull.glb` (`1,727.1 KB`, `7,500` tris, `1.15×2.34×1.44 m`, front-symmetric `TripoSR` sculpt, rigid horn override `z > 1.00`, resource-saving head-movement-only rig `idle_recline`/`look_180`, bumped to `?v=2`) and `models/hamsa_swan.glb` (`1,388.8 KB`, `7,000` tris, `0.55×1.25×0.83 m`, waterline-grounded zero underwater legs, `swim`/`dip_head` with zero wing tearing, bumped to `?v=3`). Note: white *tripundra* stripes on Nandi's forehead blend softly into white coat at 12 ft (red tilak reads clearly), and Swan's upper neck has a mild angular bend at peak `dip_head`.
- `[2026-12-30]` **Nano Banana Post-Reset Queue Updated (`NANO-BANANA-MASTER-PLAN.md`):** Removed completed procedural `SH-13/14/15` (`ARCH-01..03`) from Immediate Post-Reset Batch (marked optional future photoreal upgrades) and queued `ARCH-05` (`k13_war_chariot.jpg`, zero lava), `ARCH-08` (`k7_volcano_caldera.jpg`, Pruthvi-only), and Paramdham hero palace floors & mountains (`PD-A0`, `PD-A2`, `PD-B3`, `PD-B4`, `PD-C1`, `PD-C7`) after `REV-08`, `SH-09`, `SH-10`, `K7-HEAD`, `K8-BLDG`, `K9-RIVER`, and `K13-BLDG`. Fauna-chat boundary and Akshar identity confirmation gates preserved intact.
