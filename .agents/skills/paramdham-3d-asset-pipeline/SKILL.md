---
name: paramdham-3d-asset-pipeline
description: >-
  End-to-end Nano Banana asset generation, scriptural/iconographic web verification,
  3D temple-idol transformation, and Three.js wiring workflow for the Paramdham 3D Atlas.
  Use when generating, auditing, refining, or wiring 3D cosmology textures, murtis,
  fauna, flora, domes, or .glb models in paramdham-3d-atlas.
---

# Paramdham 3D Atlas — Asset Production & 3D Wiring Pipeline

Use this workflow whenever generating, auditing, refining, or wiring visual assets for `paramdham-3d-atlas`.

---

## 1. Execution Priority Order (Non-Fauna Queue — Common First → Special Elements)

> **Fauna Separation Rule:** Skip every item tagged `[OWNED BY FAUNA CHAT]` (`SH-01, 02, 04, 06, 07, 08, 11, 12`, `REV-07b/c/d`, `PD-F1`). Those are handled in the separate 4-view ortho + local RTX `TripoSR` → Blender `.glb` Fauna chat so runs never collide.

Work continuously through unchecked **non-fauna** `[ ]` items in `NANO-BANANA-MASTER-PLAN.md` following this locked order **until the Nano Banana quota (`HTTP 429`) or server capacity (`HTTP 503`) is reached** — utilize the full available quota on every run:

1. **Priority Refinements (`REV-08`)** — Lifelike Mahatal Naga King (`avatars/mahatal_naga_king.jpg`, zero painted background hoods).
2. **Phase 0 — Shared Arch & Flora (`SH-13..15` & `SH-09..10`) FIRST:**
   - Temple architecture (`shared-arch/`): `SH-13` Carved Golden Dome (`makePavilion`, `makeOrnateDome`, `cosmos-realms-3d.js`), `SH-14` Carved Lotus Pedestal (`makeLotusPedestal`), `SH-15` Sacred Celestial Water.
   - Reusable flora (`fauna-flora/`): `SH-09` Celestial Meadow Grass, `SH-10` Sacred Lotuses/Flowers.
3. **Hero 3D Architectural & Vehicle Props (`ARCH-04..08`)** — Bhuvar 7-horse Surya Chariot, Rasatal war-chariot PBR (zero lava), Bhom 7–8 *Hindolas*, Bhom 6 *Sukhpal/Viman*, and Pruthvi-only Kilauea caldera.
4. **Phase 1 — Kshar Purush** (`K7-HEAD` Pruthvi Earth/Meru, remaining `K2..K15` palaces/rivers, and `cos_lok02..15` + wire existing `cos_kshar_apex.jpg` / `cos_lok01_satya.jpg` into `cosmos-realms-3d.js`).
5. **Phase 2 — Akshar Purush** (Pad I `A1-HEAD` `Satswaroop — Vishnu (Ahankar)` is **`[READY — IDENTITY LOCKED]`**; hold `Keval`, `Sabalik`, `Avyakrit`, and `Sumangala` until Sir confirms deity-face identities).
6. **Phase 3 — Paramdham** (`PD-COS`, Rangmahal 10 Bhoms `PD-A0..A12`, 25 Paksha textures `PD-B1..B15` & `PD-C1..C8` cross-referenced to the 25/25 live `LANDMARKS` pins).

---

## 2. Full-Quota 6-Step Per-Asset Loop (Pipelined Throughput)

### Step 1 — Generate 1 Image at a Time, Pipelined Continuously Until Limit
- Keep `image-generator` calls **1 at a time** (sequentially) to avoid burst `HTTP 503` errors and wasted quota, **while batching all non-image work in parallel** (archiving HQ + `ffmpeg` mobile copy + `search_web` iconography check + Three.js wiring + tracker update for the finished asset in the exact same turn that launches the next `image-generator` call!).
- Keep going continuously through the queue until `image-generator` returns `HTTP 429` (quota exceeded) or `HTTP 503` (capacity unavailable), then **stop immediately without retrying** and run `build-standalone.ps1` once to bundle every asset completed in the run.
- **Prompting standards by asset type:**
  - **Deities / Animals (`avatars/`, `fauna-flora/`):** Cinematic **lifelike living divine presence** (natural radiant skin, expressive living eyes, flowing real silk & gold jewelry — NOT stiff stone/rock statues), isolated on a **pure solid `#000000` pitch-black background**, zero floor shadows, zero text/watermarks.
  - **Cosmic Discs (`cosmic-tex/`):** Strictly flat 90° top-down orthographic circular mandala centered in a 1:1 square over deep obsidian-indigo, zero text, zero figures.
  - **Architecture / Cliffs / Domes / Water (`kshar-tex/`, `akshar-tex/`, `paramdham-tex/`, `shared-arch/`):** Strictly flat 90° orthographic surface texture, horizontally tileable, even diffused shadowless studio lighting, zero sky/horizon/text/figures.

### Step 2 — Verify Against Scriptures & Traditional Practice (`read_file` + `search_web`)
- Inspect every generated image visually via `read_file`.
- Cross-check iconography against *Bhagavata Purana*, *Shilpa Shastras*, and Pranami *Kuljam Swaroop* / *Tartam Sagar* via `search_web` when needed:
  - Exact head count, arm count, 5 fingers per hand, and canonical attributes (*Shankha, Chakra, Gada, Padma, Trishula, Veena, Vajra, Kamandalu*, etc.).
  - Authentic tilak/sectarian marks: **Vaishnava *Urdhva-Pundra*** for Vishnu, Mahavishnu, Bali, Sanakadi, Bhrigu; **Shaiva *Tripundra*** for Shiva, Mayasura, Vasuki, Balasura, and Rasatal Daityas.
  - Visual distinctiveness between realms (e.g., Kshar Apex Mahavishnu standing vs. Satya Lok Vaikunth Vishnu seated).
  - Clean pure `#000000` background for cutouts; no stray text, watermarks, or harsh baked directional shadows on textures.

### Step 3 — Refine Through Nano Banana If Not Acceptable
- If an asset fails Step 2, resend a targeted edit through `image-generator` (referencing the saved file path) until acceptable.
- If Nano Banana hits a quota/capacity limit before the rework finishes, log it at the **top of `NANO-BANANA-MASTER-PLAN.md`** under Priority Refinements (`REV-*`) and do **not** wire the flawed image.

### Step 4 — Dual-Version Archive (`assets-hq/` + Mobile Copy)
- Copy the untouched native-resolution master to `assets-hq/<relative-target-path>`.
- Create a crisp mobile-optimized JPG at `<relative-target-path>` using `ffmpeg`:
  - Murtis & fauna: `-vf "scale='min(768,iw)':-2" -q:v 3`
  - Cosmic discs, architecture, domes & water: `-vf "scale='min(1024,iw)':-2" -q:v 3`

### Step 5 — Transform to Temple-Idol-Grade 3D & Wire into the Atlas
- **Three.js r128 Color Space:** Always set `tex.encoding = THREE.sRGBEncoding` on every color `TextureLoader().load(...)` texture.
- **Temple-Idol 3D Murtis (No Floating Thin Cards):**
  - Mount murtis via `makeSculpted3DCADStatue()` in `realm-kshar-3d.js`, which pairs volumetric bas-relief with a **solid, bevel-edged 3D carved *Prabhavali* temple stele** (real side thickness + carved golden back medallion) and automatically upgrades to a **true 360° `.glb` mesh** via `THREE.GLTFLoader` whenever `./models/<basename>.glb` exists.
- **Cosmic Discs:** Overlay a `CircleGeometry` textured with `./cosmic-tex/<name>.jpg` cleanly onto the realm cylinder top (`y` offset ~`+0.04` above top face), aligned with sector angles.
- **Palaces, Domes, Pedestals & Cliffs:** Apply tileable textures (`THREE.RepeatWrapping`) to `MeshStandardMaterial` so primitive untextured boxes, spheres, and cones are replaced across all realms.
- **Fauna & Flora:** Replace primitive procedural sphere/cone placeholders (e.g., Nandi Bull, trees, grass, peacocks) with photorealistic assets and subtle living animations (swaying, gliding, breathing, water ripples).

### Step 6 — Mandatory Self-Audit Visual QA Gate (NEVER Skip Before Reporting Done)
Before declaring any asset or realm change complete, proactively audit **every one of these 6 failure modes** yourself (inspecting the live 3D view from front, 3/4 side, and close-up angles — never wait for the user to spot them):
1. **Zero Clipping, Burying, or Hovering:** Verify exact `y` placement against the supporting platform's top surface and exact `(x, z)` clearances against neighboring daises, ponds, and rims (e.g., animals/pedestals must never sink into stone or float in mid-air; water creatures must stay strictly inside open water bounds).
2. **Zero Flat 2D Card Exposure:** Check 3/4 side and rear camera angles (Yaw/Pitch). Never leave a thin 2D cutout floating in a hollow arch or a flat 2D animal sprite spinning sideways.
3. **Organic, Grounded Motion Only:** Animated wildlife and elements must move organically within valid physical bounds — no rigid mechanical circles and no tilting water ripples out of the water plane.
4. **Lifelike Presence, Never Cold Rock or Cartoon Primitives:** Verify `THREE.sRGBEncoding` on all color textures, warm inner *Tejas* radiance, subtle living *Prana* animation, and lifelike art direction (flag and replace any primitive sphere/cone animal or tree placeholders first).
5. **Scriptural & Traditional Accuracy:** Confirm exact attributes, head/arm/finger counts, sectarian tilaks, and realm-distinct compositions before wiring.
   - **Volcanic vs. Red-Theme vs. Flowing Fire Rule (*Bhagavatam* 5.24–25 & Virat Pat):** Never add volcanoes or cracked lava floors to realms that are merely red/crimson/sandstone-themed (**8. Atal** = royal ruby-obsidian & gold *Bila-svarga* palace; **13. Rasatal** = red-sandstone & bronze torchlit fortress; **Paramdham Manik Pahad** = glowing ruby jewel mountain). Distinguish **flowing fiery-gold liquid** (**9. Vital Lok** *Hataki River*) and **ritual/cosmic fire** (**2. Tap Lok** Yajna altars; **+1. Sheshshayi** Sankarshan Pralaya fire) from actual volcanoes. Whenever a true erupting volcano IS required (e.g., terrestrial *Pruthvi* / *Pralaya*), model it to **Kilauea-eruption realism**: jagged terraced basalt caldera, glowing magma vent, animated parabolic incandescent lava fountains, flowing lava channels, and rising ash/ember plumes — never smooth brown cones.
6. **Clean Build & Track:** Mark `[x]` in `NANO-BANANA-MASTER-PLAN.md` and run `powershell -ExecutionPolicy Bypass -File .\build-standalone.ps1` (outside sandbox) to rebuild `..\Paramdham_Akshar_Kshar_3D_Atlas.html`. Never push to GitHub Pages or Google Drive without explicit user approval.
