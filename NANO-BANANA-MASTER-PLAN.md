# Nano Banana 3D Cosmology — Master Production Plan & Progress Tracker

**Execution Order (Updated by Sir — Common Assets First):**
> **0. FINISH ALL SHARED COMMON ASSETS (`SH-02`..`SH-15`: Animals, Trees, Grass, Flowers, Domes, Pedestals, Water)** → **1. FINISH KSHAR PURUSH** → **2. FINISH AKSHAR PURUSH** → **3. FINISH PARAMDHAM (Rangmahal 10 Bhoms + All 25 Pakshas)**

> **Quota Status (`[2027-01-01 18:17 EST]`):** Completed **12 consecutive non-animal Nano Banana assets** (`REV-08`, `SH-09`, `SH-10`, `ARCH-05`, `ARCH-08`, `K7-HEAD`, `K8-BLDG`, `K9-RIVER`, `K13-BLDG`, `PD-A0`, `PD-A2`, `PD-B3`) before `PD-B4` hit `HTTP 429 RESOURCE_EXHAUSTED` (reset in **`4h 51m 15s`**, approx. **`2027-01-01 23:08 EST`** / `2027-01-02 04:08 UTC`). Stopped immediately without retrying. Resume queue at `PD-B4` → `PD-C1` → `PD-C7` → `K2..K15` remaining palaces/discs once quota resets.

---

## Live Non-Fauna Progress Dashboard & Post-Reset Queue (Synced `[2026-12-30]`)

> **Fauna-Chat Boundary:** All living-creature items (`SH-01, 02, 04, 06, 07, 08, 11, 12`, `REV-07b/c/d`, `PD-F1`) are tagged **`[OWNED BY FAUNA CHAT]`** (handled in the dedicated 4-view ortho + RTX `TripoSR` → Blender `.glb` chat). Autonomous Atlas runs MUST skip fauna items so the two tracks never collide.

| Track (Non-Fauna Scope) | Done | Remaining | Key Notes / Gates |
|---|---:|---:|---|
| **Shared Flora & Arch (`SH-03,05,09,10,13..15`)** | `7 / 7` | `0` | ALL DONE! Trees + `SH-09` grass + `SH-10` flowers (Nano Banana) + `SH-13/14/15` PBR |
| **Hero 3D Arch & Vehicle Props (`ARCH-01..08`)** | `8 / 8` | `0` | ALL DONE! `ARCH-01..04,06,07` + Nano Banana `ARCH-05` & `ARCH-08` complete! |
| **Order 1 — Kshar Head Entities** | `20 / 20` | `0` | ALL 20 DONE! `REV-08` Naga King & `K7-HEAD` Saptadweepa/Meru complete! |
| **Order 1 — Kshar Palaces / Rivers** | `7 / 19` | `12` | `K0, K1(×3), K8, K9, K13` Nano Banana done! Remaining have procedural stand-ins |
| **Order 1 — Kshar Cosmic Discs (`cosmic-tex/`)** | `2 / 16` | `14` | `cos_kshar_apex.jpg` & `cos_lok01_satya.jpg` **WIRED** into `cosmos-realms-3d.js`! |
| **Order 2 — Akshar Brahma (`akshar-tex/`)** | `0 / 19` | `19` | `A1-HEAD` (`Satswaroop — Vishnu`) locked; Keval/Sabalik/Avyakrit = NO Head Entity (Sir 2026-12-30; non-portrait visuals TBD); Sumangala on hold |
| **Order 3 — Paramdham (`paramdham-tex/`)** | `3 / 40` | `37` | 25/25 pins done; `PD-A0`, `PD-A2`, `PD-B3` Nano Banana done + wired! |
| **Audio TTS (EN / HI)** | `43 / 86` | `43` HI | All 43 EN MP3s live (`9.38 MB`); HI awaits `GEMINI_API_KEY` or Neural TTS |

> **Procedural Stand-Ins Live (`[2027-01-01]`):** While Nano Banana waits for its `2027-01-05` reset, **21 seamless `1024×1024` procedural PBR texture sets** (`scripts/generate_realm_standin_pbr.py` + `scripts/generate_next_non_animal_pbr.py`) are **live & bundled**: `ARCH-05` Rasatal chariot armor, `K13-BLDG` Rasatal fort, `K8-BLDG` Atal ruby-obsidian citadel, `K9-RIVER` Vital liquid-gold Hataki River, `ARCH-08` Pruthvi-only Kilauea caldera, `K7-HEAD` Saptadweepa/Meru mandala, `K2/3/4/5/10/11/12/14` Kshar palaces, `K15-RIVER` Ksheera-Sagar, `PD-A0` Rangmahal facade, `PD-A2` Bhom 2 Bhulavani mirror mosaic, `PD-B3` Manek Chowk, `PD-B4` Pukhraj Pahar, `PD-C1` Manik Pahar, and `PD-C7` 8 Sagars water — alongside non-portrait Akshar visuals in `realm-akshar-3d.js`. They remain queued below for optional Nano Banana photoreal upgrades after reset (leaving `REV-08` deity portrait + `SH-09/10` botanical cutouts as top post-reset priorities).

### Immediate Post-Reset Batch (Non-Fauna Nano Banana Queue — Strictly 1 at a Time)
> **Note:** `SH-13` / `ARCH-01` (`shared-arch/golden_dome.jpg`), `SH-14` / `ARCH-02` (`shared-arch/lotus_pedestal.jpg`), and `SH-15` / `ARCH-03` (`shared-arch/sacred_water.jpg`) are **already live** via procedural 1024×1024 PBR (`scripts/generate_shared_arch_pbr.py`). They have been removed from the immediate queue and remain available strictly as **optional future Nano Banana photoreal upgrades** once the items below complete.

1. `REV-08` — `avatars/mahatal_naga_king.jpg` *(lifelike sovereign, zero painted background hoods)*
2. `SH-09` — `fauna-flora/celestial_grass.jpg` *(reusable grass cutout)*
3. `SH-10` — `fauna-flora/sacred_flowers.jpg` *(reusable lotus/floral cutout)*
4. `ARCH-05` — `kshar-tex/k13_war_chariot.jpg` *(Rasatal bronze/sandstone war-chariot armor — **ZERO lava/volcanoes**)*
5. `ARCH-08` — `kshar-tex/k7_volcano_caldera.jpg` *(Pruthvi-only Kilauea basalt/magma caldera — **NEVER on Atal or Rasatal**)*
6. `K7-HEAD` — `kshar-tex/k7_pruthvi_earth.jpg` *(4K Earth / Saptadweepa & Golden Mount Meru)*
7. `K8-BLDG` — `kshar-tex/k8_atal_citadel.jpg` *(ruby-obsidian Maya citadel — **ZERO volcanoes**)*
8. `K9-RIVER` — `kshar-tex/k9_hataki_river.jpg` *(liquid-gold Hataki River & Hatakeshwar temple)*
9. `K13-BLDG` — `kshar-tex/k13_rasatal_fort.jpg` *(red-sandstone & bronze fort — **ZERO lava**)*
10. **Paramdham Hero Palace Floors & Mountains (Added per Sir's request):**
    - `PD-A0` — `paramdham-tex/rm_exterior_facade.jpg` *(4K 201-faceted ivory-ruby-gold Rangmahal facade)*
    - `PD-A2` — `paramdham-tex/rm_bhom02_bhulavani.jpg` *(12,000-mirror crystalline labyrinth floor & mirror-mosaic walls)*
    - `PD-B3` — `paramdham-tex/pd_manek_chowk.jpg` *(4K inlaid ruby-marble Manek Chowk pavement)*
    - `PD-B4` — `paramdham-tex/pd_pukhraj_pahar.jpg` *(luminous golden-topaz Pukhraj Pahar cliffs)*
    - `PD-C1` — `paramdham-tex/pd_manik_pahar.jpg` *(glowing crimson-ruby Manik Pahar mountain)*
    - `PD-C7` — `paramdham-tex/pd_8_sagars_water.jpg` *(opalescent 8 Sagars concentric water ripples)*

*Optional future photoreal upgrades (after above queue): `SH-13`/`ARCH-01` golden dome, `SH-14`/`ARCH-02` lotus pedestal, `SH-15`/`ARCH-03` sacred water.*

---

---

## Core Production Rules (Locked)
1. **Strictly 1 Nano Banana image at a time** — zero parallel image batches.
2. **Autonomous Self-Audit & Continuous 1-by-1 Loop:** Self-audit every rendering against the 6-Point Visual QA Gate in `.agents/skills/paramdham-3d-asset-pipeline/SKILL.md` (resend if flawed) and **automatically keep going 1-by-1 without pausing for `"next"`** until Nano Banana hits its `HTTP 429` quota or `HTTP 503` capacity limit.
3. **Zero Blank Realms:** Every single realm/layer has its dedicated **Head Entity**, **Cosmic Level Disc View**, and **Individual Palaces / Rivers / Mountains / Gardens / Landmarks**.
4. **Deduplicated Shared Fauna & Flora (`fauna-flora/`):** Common animals & plants (Peacock, Swan, Deer, Cow, Songbirds, Nandi, Airavata, Naga, Meadow Grass, Flowers, Kalpa/Kadamba Tree, Bat-Pipal) are generated **ONCE** the first time a realm needs them, then reused & animated across all other realms.
5. **Living 3D Animations:** Every generated asset is animated in Three.js (swaying trees/grass, UV-scrolling rivers/sagars, swinging Bhom 7–8 *Hindolas*, pulsing divine halos/chakras/yajna fires, and natural habitat paths for all animals).
6. **Dual-Version High-Quality Pipeline (Zero Quality Loss):**
   - **Version 1 — Full Native-Res / 4K Master (`assets-hq/` + GitHub Pages / Desktop):** Every Nano Banana output is archived untouched at full native resolution so desktop & high-res web viewing never loses detail.
   - **Version 2 — S24 Ultra Standalone Offline HTML (`Paramdham_Akshar_Kshar_3D_Atlas.html`):** Built automatically from crisp mobile-optimized copies (`avatars/`, `paramdham-tex/`, etc.) so the single-file offline build stays fast and rock-solid on Samsung S24 Ultra Chrome.
   - **No GitHub Pages or Google Drive sync** until Sir approves a milestone release.

---

## Priority Iconography Refinements (Top of Queue — From Scriptural Audit)
- [x] `REV-01` — **Differentiate Kshar Apex Mahavishnu** (`avatars/mahavishnu.jpg`) → *Give Kshar Apex Mahavishnu a distinct cosmic Chaturvyuha / Karanodakashayi radiant aura & majestic composition so it doesn't duplicate Satya Lok Vaikunth `vishnu.jpg`*
- [x] `REV-02` — **Refine Balasura Tilak (Atal Lok)** (`avatars/atal_asura_king.jpg`) → *Replace Vaishnava Urdhva-Pundra tilak with traditional Shaiva Tripundra or plain crimson/gold royal tilak*
- [x] `REV-03` — **Refine Daitya War-Sovereign Tilak (Rasatal Lok)** (`avatars/rasatal_daitya_warriors.jpg`) → *Replace Vaishnava Urdhva-Pundra tilak with traditional Shaiva Tripundra or plain crimson/gold warrior tilak*
- [x] `REV-04` — **Upgrade Sheshshayi Narayan + Realistic Multi-Hooded Sheshnag & Brahma on Navel Lotus** (`avatars/sheshshayi_narayan.jpg`) → *Cinematic lifelike Narayan reclining in Yoganidra on massive realistic coiled multi-hooded Ananta Sheshnag, with blooming pink lotus rising from his navel and realistic 4-headed Lord Brahma Ji seated atop holding Vedas & lotus (ref: user-uploaded Sheshnag/Brahma reference)*
- [x] `REV-05` — **Upgrade Lord Brahma Ji to More Lifelike / Realistic Presence** (`avatars/brahma.jpg`) → *More realistic, lifelike celestial sage-creator Brahma Ji with natural skin texture, flowing white beard, serene living eyes, and realistic lotus/Vedas (less stiff plastic/statue look)*
- [x] `REV-06` — **Add 4 Symmetrical Tusks (*Chaturdanta*) to Airavata (`SH-07`)** (`fauna-flora/airavata_elephant.jpg`) → *Refined to 4 symmetrical curved ivory tusks (2 on each side of trunk) on pure `#000000` with authentic golden nettipattam, crimson-gold jhul, garland, and anklets; HQ archived & wired into Svar Lok Indrapuri*
- [x] `REV-07a` — **Mahatal Naga 1: Takshaka Emerald-Gold King Cobra (`SH-12a`)** (`fauna-flora/naga_takshaka.jpg`) → *Generated photorealistic living King Cobra on pure `#000000` (ZERO humanoid body); HQ archived + real photographic scale (`naga_scales_takshaka.jpg`) & ribbed ventral throat (`naga_throat_takshaka.jpg`) PBR textures extracted and wired onto all animated 3D sculpted King Cobras in Mahatal & Patal!*
- [x] `REV-08` — **Upgrade Mahatal Naga King Head Entity (`avatars/mahatal_naga_king.jpg`)** → *Lifelike living royal Naga Sovereign (Takshaka/Karkotaka) with warm natural skin, radiant eyes, Shaiva Tripundra, emerald-gold royal mukut crown, silk angavastram, glowing emerald Nagamani orb, serpent-finial scepter, 5 anatomical fingers/hand, ZERO painted background cobra hoods on pure `#000000` — HQ archived & wired!*
- [ ] `REV-07b` — **`[OWNED BY FAUNA CHAT]`** **Mahatal Naga 2: Kaliya Obsidian-Sapphire Cobra (`SH-12b`)** (`fauna-flora/naga_kaliya.jpg`) → *Actual photorealistic living multi-hooded obsidian-sapphire king cobra (ZERO humanoid body) coiled in rearing posture, iridescent indigo-black & cobalt scales, glowing sapphire Nagamani on pure `#000000`*
- [ ] `REV-07c` — **`[OWNED BY FAUNA CHAT]`** **Mahatal Naga 3: Kuhaka Copper-Crimson Cobra (`SH-12c`)** (`fauna-flora/naga_kuhaka.jpg`) → *Actual photorealistic living king cobra (ZERO humanoid body) in alert S-curved rearing posture, burnished copper-crimson & gold spectacle hood markings, glowing ruby Nagamani on pure `#000000`*
- [ ] `REV-07d` — **`[OWNED BY FAUNA CHAT]`** **Mahatal Naga 4: Sushena Pearl-Jade Cobra (`SH-12d`)** (`fauna-flora/naga_sushena.jpg`) → *Actual photorealistic living hooded cobra (ZERO humanoid body) coiled in graceful cobra posture, iridescent pearl-silver & jade scales, glowing cyan Nagamani on pure `#000000`*

---

## Shared Cross-Realm Fauna, Flora & Architectural Primitives (`fauna-flora/` & `shared-arch/` · 15 Assets — Generate FIRST, Reuse Everywhere)
- [x] `SH-01` — **White Swan (*Hamsa*)** (`fauna-flora/hamsa_swan.jpg`) → *Satya Lok Brahmapuri, Akshar lakes, Paramdham Yamuna & Hauz Kausar* *(Audit note: upgrade water reflection / optional `.glb` for 360° realism)*
- [x] `SH-02` — **Sacred Nandi Bull** (`fauna-flora/nandi_bull.jpg`) → *Replaces primitive white sphere-placeholder on Satya Lok Kailash & Vital Lok Hatakeshwar*
- [x] `SH-03` — **Kalpa-Vriksha / Kadamba Sacred Tree** (`fauna-flora/kalpa_kadamba_tree.jpg`) → *Satya Lok, Svar Lok, Akshar Raas/Braj, Paramdham groves*
- [x] `SH-04` — **Spotted Forest Deer (*Mriga*)** (`fauna-flora/spotted_deer.jpg`) → *Tap/Mahar Lok hermitages, Akshar Braj, Paramdham Kunjvan*
- [x] `SH-05` — **Bat-Pipal Sacred Banyan & Peepal** (`fauna-flora/bat_pipal_trees.jpg`) → *Tap/Mahar Lok ashrams, Paramdham Bat-Pipal (75 gardens)*
- [x] `SH-06` — **Indian Peacock (Fanned Plumes)** (`fauna-flora/peacock.jpg`) → *Svar Lok, Sutal Lok, Akshar Pad III Raas/Braj, Paramdham Vans*
- [x] `SH-07` — **White Elephant (*Airavata*)** (`fauna-flora/airavata_elephant.jpg`) → *Svar Lok Indrapuri, Akshar ceremonial groves*
- [ ] `SH-08` — **`[OWNED BY FAUNA CHAT]`** **Celestial Songbirds (Parrot & Maina)** (`fauna-flora/songbirds.jpg`) → *Svar Lok, Akshar groves, Paramdham 7 Vans*
- [x] `SH-09` — **Lush Celestial Meadow Grass** (`fauna-flora/celestial_grass.jpg`) → *Photorealistic Doob meadow grass tuft with morning dewdrops on pure `#000000` — HQ archived & mobile 768px encoded!*
- [x] `SH-10` — **Sacred Lotus & Floral Cluster** (`fauna-flora/sacred_flowers.jpg`) → *Photorealistic pink & white Indian lotuses, emerald pads, jasmine & marigolds on pure `#000000` — HQ archived & mobile 768px encoded!*
- [ ] `SH-11` — **`[OWNED BY FAUNA CHAT]`** **Sacred Cow (*Kamdhenu*)** (`fauna-flora/kamdhenu_cow.jpg`) → *Pruthvi Lok, Svar Lok, Akshar Pad III Braj Lila*
- [ ] `SH-12` — **`[OWNED BY FAUNA CHAT]`** **Jeweled King Cobra / Naga** (`fauna-flora/naga_serpent.jpg`) → *Mahatal, Patal & +1 Sheshshayi Base*
- [x] `SH-13` — **Carved Golden Temple Dome (*Shikhara & Kalash*)** (`shared-arch/golden_dome.jpg` + `golden_dome_nrm.jpg`) → *Procedural 1024×1024 seamless PBR wired onto sculpted `LatheGeometry` domes in `realm-kshar-3d.js` (`makePavilion`) & `realm-akshar-3d.js` (`makeOrnateDome`)*
- [x] `SH-14` — **Carved Ivory-Gold Lotus Pedestal & Pillar Relief** (`shared-arch/lotus_pedestal.jpg` + `lotus_pedestal_nrm.jpg`) → *Procedural 1024×1024 seamless PBR + two-tier curved `LatheGeometry` petals wired into `makeLotusPedestal` (`realm-kshar-3d.js`)*
- [x] `SH-15` — **Sacred Celestial Water & Ripples** (`shared-arch/sacred_water.jpg`) → *Procedural 1024×1024 seamless turquoise-sapphire golden-caustic water texture loaded into `realm-kshar-3d.js` (`sharedSacredWaterMat`)*

---

## Hero 3D Architectural & Vehicle Props (`ARCH-01`..`ARCH-08` — Non-Fauna PBR / Blender `.glb`)
*Upgrades remaining primitive geometry (`136` `SphereGeometry` domes/orbs, blocky pedestals, chariot shells, swings) — can run via Blender PBR + Nano Banana textures cleanly separate from the Fauna chat.*

- [x] `ARCH-01` *(alias `SH-13`)* — **Carved Golden *Shikhara* Dome & *Kalash*** (`shared-arch/golden_dome.jpg` + `golden_dome_nrm.jpg`) → *Sculpted ribbed `LatheGeometry` dome profile wired in `realm-kshar-3d.js` (`makePavilion`) & `realm-akshar-3d.js` (`makeOrnateDome`)*
- [x] `ARCH-02` *(alias `SH-14`)* — **Carved Ivory-Gold Lotus Pedestal (*Padma-Peetha*)** (`shared-arch/lotus_pedestal.jpg` + `lotus_pedestal_nrm.jpg`) → *Two-tier curved lotus petals + embossed *Padma-Peetha* drum wired in `makeLotusPedestal`*
- [x] `ARCH-03` *(alias `SH-15`)* — **Sacred Celestial Water Surface** (`shared-arch/sacred_water.jpg`) → *Tileable fallback/static pond texture with `THREE.sRGBEncoding` & `RepeatWrapping`*
- [x] `ARCH-04` — **Bhuvar Lok 7-Horse Golden Surya Chariot & 3-Horse Chandra Chariot** → *Built sculpted `Ekachakra` Surya Ratha (12-spoked golden wheel, prow, canopy, *Aruna* halo, 7 galloping white-gold steeds) & silver `Chandra Ratha` (twin 8-spoked wheels, 3 steeds) tangent-aligned in `realm-kshar-3d.js`!*
- [x] `ARCH-05` — **Rasatal Lok Manned Daitya War-Chariot PBR Armor & Horses** (`kshar-tex/k13_war_chariot.jpg`) → *Nano Banana photorealistic hammered dark-bronze, riveted bands, carved red-sandstone & embossed gold lotus medallions (**ZERO lava/volcanoes**) — HQ archived & wired into Rasatal war-chariots!*
- [x] `ARCH-06` — **Rangmahal Bhom 7–8 Animated *Do/Char Tali Hindolas*** → *Replaced bare `TorusGeometry` with sculpted golden arch + twin chains + crimson velvet pendulum seat swinging gently in `animate()` (`prefers-reduced-motion` aware) in `index.html`!*
- [x] `ARCH-07` — **Rangmahal Bhom 6 Celestial *Sukhpal* & *Viman*** → *Replaced bare `OctahedronGeometry` with sculpted golden palanquin hull, crimson velvet cushion, 4 pillars, *Shikhara* canopy & twin aerial wing-scrolls in `index.html`!*
- [x] `ARCH-08` — **Pruthvi / Pralaya Kilauea-Grade Volcanic Caldera** (`kshar-tex/k7_volcano_caldera.jpg`) → *Nano Banana photorealistic Hawaiian pahoehoe/a'a charcoal basalt crust with incandescent Kilauea magma fissures — **strictly terrestrial Pruthvi / Pralaya ONLY, NEVER Atal (8) or Rasatal (13)** — HQ archived & 1024px encoded!*

---

# ORDER 1 — KSHAR PURUSH (Complete Realm-by-Realm)
*Completed so far: `19 / 20` Head-Entity 3D Murtis, `4 / 19` Palaces/Rivers, `2 / 16` Cosmic Discs. **`cosmos-realms-3d.js` 3-Oval Wiring Note:** `cosmic-tex/cos_kshar_apex.jpg` and `cosmic-tex/cos_lok01_satya.jpg` exist on disk but are NOT yet wired into `cosmos-realms-3d.js` (`0` `cosmic-tex/` references currently) — wire them alongside remaining `cos_lok02..15` discs.*

### 0. Kshar Apex — Mahavishnu & Chaturvyuha
- [x] `K0-HEAD` — **Head Entity:** Cosmic Mahavishnu 3D Murti (`avatars/mahavishnu.jpg`)
- [x] `K0-COS` — **Cosmic Disc:** Apex Chaturvyuha & Sansar Vriksha Disc (`cosmic-tex/cos_kshar_apex.jpg`)
- [x] `K0-BLDG` — **Palace/Landmark:** 4-Arch Chaturvyuha Pavilion & Inverted Cosmic *Sansar Vriksha* (`kshar-tex/k0_chaturvyuha.jpg`)

### 1. Satya Lok — Tripartite Crown (Brahmapuri · Vaikunth · Kailash)
- [x] `K1-HEAD-1` — **Head Entity:** Lord Brahma (`avatars/brahma.jpg`)
- [x] `K1-HEAD-2` — **Head Entity:** Goddess Saraswati (`avatars/saraswati.jpg`)
- [x] `K1-HEAD-3` — **Head Entity:** Lord Vishnu (`avatars/vishnu.jpg`)
- [x] `K1-HEAD-4` — **Head Entity:** Goddess Lakshmi (`avatars/lakshmi.jpg`)
- [x] `K1-HEAD-5` — **Head Entity:** Lord Shiva / Mahesh (`avatars/shiva.jpg`)
- [x] `K1-HEAD-6` — **Head Entity:** Goddess Parvati (`avatars/parvati.jpg`)
- [x] `K1-COS` — **Cosmic Disc:** 3-Sector Satya Lok Disc (`cosmic-tex/cos_lok01_satya.jpg`)
- [x] `K1-BLDG-1` — **Palace:** Brahmapuri Golden-Amber Lotus Palace (`kshar-tex/k1_brahmapuri.jpg`)
- [x] `K1-BLDG-2` — **Palace:** Vaikunth Sapphire-Gold Sanctuary (`kshar-tex/k1_vaikunth.jpg`)
- [x] `K1-BLDG-3` — **Mountain:** Mount Kailash Snow-Slate Cliff & Sacred Ganga Fall (`kshar-tex/k1_kailash.jpg`)
- *(Shared Fauna/Flora: `SH-01` Hamsa, `SH-02` Nandi, `SH-03` Kalpa-Vriksha)*

### 2. Tap Lok — Perfected Tapasvis
- [x] `K2-HEAD` — **Head Entity:** Vedic Tapasvi Maharishi (`avatars/tap_rishis.jpg`)
- [ ] `K2-COS` — **Cosmic Disc:** Tap Lok Himalayan Hermitage Disc (`cosmic-tex/cos_lok02_tap.jpg`)
- [ ] `K2-BLDG` — **Palace/Landmark:** Sandstone Tapasvi Ashram, Himalayan Cedar Forest & Blazing Yajna Altar (`kshar-tex/k2_tap_ashram.jpg`)
- *(Shared Fauna/Flora: `SH-04` Deer, `SH-05` Bat-Pipal)*

### 3. Jan Lok — Four Eternal Sanakadi Kumaras
- [x] `K3-HEAD` — **Head Entity:** Four Sanakadi Kumaras (`avatars/sanakadi.jpg`)
- [ ] `K3-COS` — **Cosmic Disc:** Jan Lok Marble Pavilions Disc (`cosmic-tex/cos_lok03_jan.jpg`)
- [ ] `K3-BLDG` — **Palace/Landmark:** Pearl-White Sanakadi Wisdom Pavilions & Reflective Pools (`kshar-tex/k3_jan_pavilions.jpg`)

### 4. Mahar Lok — Maharishi Bhrigu & Dharmaraj's City
- [x] `K4-HEAD` — **Head Entity:** Maharishi Bhrigu (`avatars/dharmaraj_bhrigu.jpg`)
- [ ] `K4-COS` — **Cosmic Disc:** Mahar Lok Golden Dharma Disc (`cosmic-tex/cos_lok04_mahar.jpg`)
- [ ] `K4-BLDG` — **Palace/Landmark:** Dharmaraj's Golden Court & Celestial Gana Colonnades (`kshar-tex/k4_mahar_city.jpg`)

### 5. Svar Lok — Indrapuri (Amaravati)
- [x] `K5-HEAD` — **Head Entity:** Lord Indra (`avatars/indra_airavata.jpg`)
- [ ] `K5-COS` — **Cosmic Disc:** Indrapuri Golden Palace & Nandana-Vana Disc (`cosmic-tex/cos_lok05_svar.jpg`)
- [ ] `K5-BLDG` — **Palace/Landmark:** Amaravati Golden Palace & *Nandana-Vana* Celestial Gardens (`kshar-tex/k5_amaravati.jpg`)
- *(Shared Fauna/Flora: `SH-06` Peacock, `SH-07` Airavata, `SH-08` Songbirds, `SH-09` Grass, `SH-10` Flowers)*

### 6. Bhuvar Lok — Pitrs, Siddhas & Solar Plane
- [x] `K6-HEAD` — **Head Entity:** Lord Surya Dev 3D Murti (`avatars/pitr_surya.jpg`)
- [ ] `K6-COS` — **Cosmic Disc:** Bhuvar Lok Solar Chariot & Cloud Disc (`cosmic-tex/cos_lok06_bhuvar.jpg`)
- [ ] `K6-BLDG` — **Landmark:** 7-Horse Golden Solar Chariot & Luminous Atmospheric Cloud-Floor (`kshar-tex/k6_surya_chariot.jpg`)

### 7. Pruthvi / Bhu Lok — Mortal Universe & Saptadweepa
- [x] `K7-HEAD` — **Centerpiece Entity:** 4K Earth / Saptadweepa & Golden Mount Meru (`kshar-tex/k7_pruthvi_earth.jpg`) → *Nano Banana 90° top-down Saptadweepa & golden lotus Mount Meru mandala — HQ archived & 1024px encoded!*
- [ ] `K7-COS` — **Cosmic Disc:** Pruthvi Lok Mortal Universe Disc (`cosmic-tex/cos_lok07_pruthvi.jpg`)
- *(Shared Fauna/Flora: `SH-09` Grass, `SH-11` Cow)*

### 8. Atal Lok — Realm of Balasura
- [x] `K8-HEAD` — **Head Entity:** Balasura Sovereign 3D Murti (`avatars/atal_asura_king.jpg`)
- [ ] `K8-COS` — **Cosmic Disc:** Atal Lok Royal Ruby-Obsidian & Gold Inlaid *Bila-svarga* Disc (`cosmic-tex/cos_lok08_atal.jpg`) → *ZERO volcanoes or lava — opulent ruby-amethyst-gold geometric palace mosaic & elixir basins*
- [x] `K8-BLDG` — **Palace:** Jeweled Ruby-Obsidian *Maya-Chhatri* Citadel & Elixir Fountains (`kshar-tex/k8_atal_citadel.jpg`) → *Nano Banana photorealistic ruby-obsidian & gold filigree arches with amethyst/garnet medallions (ZERO volcanoes/lava) — HQ archived & wired!*

### 9. Vital Lok — Hatakeshwar Mahadev & Hataki River
- [x] `K9-HEAD` — **Head Entities:** Golden Hatakeshwar Shiva & Bhavani *(uses volumetric `shiva.jpg` + `parvati.jpg` golden-lit)*
- [ ] `K9-COS` — **Cosmic Disc:** Vital Lok Golden Hataki River Disc (`cosmic-tex/cos_lok09_vital.jpg`)
- [x] `K9-RIVER` — **River & Shrine:** Liquid-Gold **Hataki River** & Hatakeshwar Golden Temple (`kshar-tex/k9_hataki_river.jpg`) → *Nano Banana photorealistic liquid-gold Hataki River caustics & ripples — HQ archived & wired!*
- *(Shared Fauna: `SH-02` Nandi)*

### 10. Sutal Lok — King Bali & Lord Vamana
- [x] `K10-HEAD` — **Head Entity:** King Mahabali & Lord Vamana 3D Murti (`avatars/king_bali_vamana.jpg`)
- [ ] `K10-COS` — **Cosmic Disc:** Sutal Lok Verdant Garden Palace Disc (`cosmic-tex/cos_lok10_sutal.jpg`)
- [ ] `K10-BLDG` — **Palace:** King Bali's Emerald-Gold Palace & Marble Fountains (`kshar-tex/k10_sutal_palace.jpg`)
- *(Shared Fauna/Flora: `SH-06` Peacock, `SH-09` Grass, `SH-10` Flowers)*

### 11. Talatal Lok — Citadels of Mayasura (Tripura)
- [x] `K11-HEAD` — **Head Entity:** Mayasura / Shiva Tripurantaka 3D Murti (`avatars/talatal_tripurantaka_maya.jpg`)
- [ ] `K11-COS` — **Cosmic Disc:** Talatal Golden Meru Sri-Yantra Disc (`cosmic-tex/cos_lok11_talatal.jpg`)
- [ ] `K11-BLDG` — **Palace:** Mayasura's 3-Metal Tripura Citadel (Gold, Silver, Iron) & Arcane Forge (`kshar-tex/k11_maya_sabha.jpg`)

### 12. Mahatal Lok — Kadru's Many-Hooded Nagas
- [x] `K12-HEAD` — **Head Entity:** Naga King Takshaka / Karkotaka 3D Murti (`avatars/mahatal_naga_king.jpg`)
- [ ] `K12-COS` — **Cosmic Disc:** Mahatal Serpent-Kingdom Cavern Disc (`cosmic-tex/cos_lok12_mahatal.jpg`)
- [ ] `K12-BLDG` — **Landmark:** Subterranean Emerald-Cavern Arches & Hooded Naga Pillars (`kshar-tex/k12_mahatal_cavern.jpg`)
- *(Shared Fauna: `SH-12` Jeweled Naga)*

### 13. Rasatal Lok — Nivatakavachas & Daitya Clans
- [x] `K13-HEAD` — **Head Entity:** Daitya War-Sovereign 3D Murti (`avatars/rasatal_daitya_warriors.jpg`)
- [ ] `K13-COS` — **Cosmic Disc:** Rasatal Carved Red-Sandstone & Bronze Chariot-Track Fortress Disc (`cosmic-tex/cos_lok13_rasatal.jpg`) → *ZERO volcanoes or lava — red sandstone cavern & bronze track only*
- [x] `K13-BLDG` — **Palace:** Red-Sandstone & Dark-Bronze Fortified Bastion Citadel (`kshar-tex/k13_rasatal_fort.jpg`) → *Nano Banana photorealistic red-sandstone ashlar, carved fortress battlements & riveted bronze bands (ZERO lava) — HQ archived & wired!*

### 14. Patal Lok — Jewel-Lit Nagalok (Vasuki)
- [x] `K14-HEAD` — **Head Entity:** Naga King Vasuki on Gem Throne 3D Murti (`avatars/patal_vasuki.jpg`)
- [ ] `K14-COS` — **Cosmic Disc:** Patal Jewel-Lit Nagalok Disc (`cosmic-tex/cos_lok14_patal.jpg`)
- [ ] `K14-BLDG` — **Palace:** Bioluminescent Diamond-Gem Naga Palace Floor & Crown Columns (`kshar-tex/k14_patal_palace.jpg`)
- *(Shared Fauna: `SH-12` Jeweled Naga)*

### +1. Base — Sheshshayi Narayan
- [x] `K15-HEAD` — **Head Entity:** Sheshshayi Narayan Reclining on Sheshnag 3D Murti (`avatars/sheshshayi_narayan.jpg`)
- [ ] `K15-COS` — **Cosmic Disc:** Sheshshayi Cosmic Ocean Disc (`cosmic-tex/cos_kshar_base.jpg`)
- [ ] `K15-RIVER` — **Ocean:** Luminous Cosmic *Ksheera-Sagar* Milk-Ocean Waves (`kshar-tex/k15_ksheera_sagar.jpg`)

---

# ORDER 2 — AKSHAR PURUSH (Chatushpad Vibhuti · All 4 Pads / 12 Layers)

### Pad I — Sat-Swaroop (Ahankar · Turiyatit & Mahakaran)
- [ ] `A1-HEAD` — **`[READY — IDENTITY LOCKED]`** **Head Entity:** Satswaroop — Vishnu (Ahankar) 3D Murti (`avatars/akshar_satswaroop.jpg`)
- [ ] `A1-COS` — **Cosmic Disc:** Pad I Radiant Noor Disc (`cosmic-tex/cos_akshar_pad1.jpg`)
- [ ] `A1-BLDG` — **Palace:** Pure Noor White-Gold Marble Terrace & Crystalline Light Pillars (`akshar-tex/a1_satswaroop_terrace.jpg`)

### Pad II — Keval Brahma (Buddhi · Divya Brahmapur)
- ~~`A2-HEAD-1`~~ — **`[REMOVED — NO HEAD ENTITY PER SIR RULING 2026-12-30]`** *(Buddhi is a luminous consciousness/reflection plane — non-portrait visuals TBD)*
- [ ] `A2-HEAD-2` — **Head Entity:** Anand Yogmaya 3D Murti (`avatars/akshar_yogmaya.jpg`)
- [ ] `A2-COS` — **Cosmic Disc:** Pad II Divya Brahmapur Disc (`cosmic-tex/cos_akshar_pad2.jpg`)
- [ ] `A2-BLDG` — **Palace & Inlay:** Divya Brahmapur Golden Palace & Miniature Yamuna/Hindole Reflection Inlay (`akshar-tex/a2_divya_brahmapur.jpg`)

### Pad III — Sabalik Brahma (Chitta · 4 Animated Worlds)
- ~~`A3-HEAD-1`~~ — **`[REMOVED — NO HEAD ENTITY PER SIR RULING 2026-12-30]`** *(Chitta is the emerald lotus lake & Raas/Braj/Chidananda memory plane — non-portrait visuals TBD)*
- [ ] `A3-HEAD-2` — **Head Entity (III.2):** Akhand Raas Lila 3D Sculpt (`avatars/akshar_raas.jpg`)
- [ ] `A3-HEAD-3` — **Head Entity (III.3):** Braj Lila 3D Sculpt (`avatars/akshar_braj.jpg`)
- [ ] `A3-HEAD-4` — **Head Entity (III.4):** Shiv Kalyani Shakti 3D Murti (`avatars/akshar_shiv_kalyani.jpg`)
- [ ] `A3-COS` — **Cosmic Disc:** Pad III Sabalik 4-World Disc (`cosmic-tex/cos_akshar_pad3.jpg`)
- [ ] `A3-BLDG-1` — **Palace (III.1):** Mahamadi / Bhauramayi Bahisht Golden Pavilions (`akshar-tex/a3_mahamadi_bahisht.jpg`)
- [ ] `A3-BLDG-2` — **Courtyard & River (III.2–III.3):** Moonlit Raas Mandala, Pastoral Braj Meadow & Winding Yamuna (`akshar-tex/a3_braj_raas_river.jpg`)
- [ ] `A3-RIVER` — **Ocean (III.4):** Chidanand Lahari Luminous Wave-Ocean (`akshar-tex/a3_chidanand_waves.jpg`)
- *(Shared Fauna/Flora: `SH-01` Swan, `SH-03` Kadamba, `SH-04` Deer, `SH-06` Peacock, `SH-09` Grass, `SH-11` Kamdhenu Cow)*

### Pad IV — Avyakrit Brahma (Man · 7 Nested Planes & 4 Islands)
*(**Avyakrit [Manas / Mann] = NO Head Entity** per Sir ruling 2026-12-30; non-portrait dreaming/projecting plane visuals TBD.)*
- [ ] `A4-HEAD-1` — **`[ON HOLD — VISUALS TBD PER SIR]`** **Head Entity:** Sumangala Shakti 3D Murti (`avatars/akshar_sumangala.jpg`)
- [ ] `A4-HEAD-2` — **Head Entity:** Kaal Purush 3D Murti (`avatars/akshar_kaal.jpg`)
- [ ] `A4-HEAD-3` — **Head Entity:** Goddess Gayatri 3D Murti (`avatars/akshar_gayatri.jpg`)
- [ ] `A4-HEAD-4` — **Head Entity:** Goddess Rohini 3D Murti (`avatars/akshar_rohini.jpg`)
- [ ] `A4-COS` — **Cosmic Disc:** Pad IV 4-Island & 7-Level Disc (`cosmic-tex/cos_akshar_pad4.jpg`)
- [ ] `A4-BLDG` — **Islands & Pavilions:** 4-Island Emerald-Gold Sanctuaries & 7th Bahisht Arches (`akshar-tex/a4_avyakrit_islands.jpg`)
- *(Shared Fauna/Flora: `SH-08` Songbirds, `SH-09` Grass, `SH-10` Flowers)*

---

# ORDER 3 — PARAMDHAM (Aksharateet · Rangmahal 10 Bhoms + All 25 Pakshas)

### 3.0. Paramdham Cosmic Disc
- [ ] `PD-COS` — **Cosmic Disc:** Full 25-Paksha Paramdham, Rangmahal, Yamuna, Pukhraj & 8 Sagars Disc (`cosmic-tex/cos_paramdham.jpg`)

### 3A. Shri Rangmahal — Exterior & Inside Every Single Bhom (Bhom 1 → 10) (`paramdham-tex/` · 16 Assets)
- [x] `PD-A0` — **Rangmahal Exterior:** Seamless 4K 201-Faceted Ivory-Ruby-Gold Palace Facade (`paramdham-tex/rm_exterior_facade.jpg`) → *Nano Banana photorealistic Makrana ivory marble jharokha colonnades, lotus corbels & ruby-gold pietra dura — HQ archived & wired!*
- [ ] `PD-A1a` — **Inside Bhom 1 (Mool Milava — Floor & 64 Gem Pillars):** 4K Ruby-Emerald-Diamond Inlaid Throne Hall Mosaic (`paramdham-tex/rm_bhom01_floor.jpg`)
- [ ] `PD-A1b` — **Inside Bhom 1 (Mool Milava — Central Singhasan):** 3D Sculpted Jeweled *Singhasan* Noor-Light Altar (`paramdham-tex/rm_bhom01_singhasan.jpg`)
- [x] `PD-A2` — **Inside Bhom 2 (Bhulavani):** 12,000-Mirror Crystalline Labyrinth Floor & Jeweled Mirror-Arch Walls (`paramdham-tex/rm_bhom02_bhulavani.jpg`) → *Nano Banana Sheesh Mahal beveled crystal-mirror star tessellation & antique-gold filigree — HQ archived & wired!*
- [ ] `PD-A3` — **Inside Bhom 3 (Padsal & Chhajja):** Carved Golden Chhajja Eaves, Silk Canopies & Ruby Colonnades (`paramdham-tex/rm_bhom03_padsal.jpg`)
- [ ] `PD-A4` — **Inside Bhom 4 (Nritya Haveli):** Circular Gemstone-Inlaid Celestial Dance Floor Mandala (`paramdham-tex/rm_bhom04_nritya.jpg`)
- [ ] `PD-A5` — **Inside Bhom 5 (9-Chowk Rang Paravali Shayan):** 9-Courtyard Royal Jewel-Bedchamber Tessellation (`paramdham-tex/rm_bhom05_9chowks.jpg`)
- [ ] `PD-A6a` — **Inside Bhom 6 (Sukhpal Verandah Floor):** Open Sunlit Marble-and-Gold Terrace Floor (`paramdham-tex/rm_bhom06_floor.jpg`)
- [ ] `PD-A6b` — **Inside Bhom 6 (Sukhpal & Viman):** Sculpted 3D Celestial *Sukhpal* Palanquin & Jeweled *Viman* (`paramdham-tex/rm_bhom06_sukhpal.jpg`)
- [ ] `PD-A7` — **Inside Bhom 7 (Do Tali Hindola — 12k Swings):** Sculpted 3D Golden-Ruby Twin Swing (animated!) (`paramdham-tex/rm_bhom07_hindola2.jpg`)
- [ ] `PD-A8` — **Inside Bhom 8 (Char Tali Hindola — 18k Swings):** Sculpted 3D 4-Sided Grand Jeweled Hindola Pavilion (animated!) (`paramdham-tex/rm_bhom08_hindola4.jpg`)
- [ ] `PD-A9` — **Inside Bhom 9 (Doordarshika — 201 Jharokhas):** Seamless 4K Carved Golden Observatory Balcony Elevation (`paramdham-tex/rm_bhom09_doordarshika.jpg`)
- [ ] `PD-A10a` — **Inside Bhom 10 (Akashi Chandni — Rooftop Gardens & Canals):** Concentric Rooftop Parks, Jewel Canals & 6,000 *Dehlan* (`paramdham-tex/rm_bhom10_gardens.jpg`)
- [ ] `PD-A10b` — **Inside Bhom 10 (Akashi — 12k Gumtiyan & 200-Haans Throne):** Golden Domes, Crimson Flags & Central 200-Haans Platform (`paramdham-tex/rm_bhom10_throne.jpg`)
- [ ] `PD-A11` — **East Dham Darwaza (88×88 Haath Gate):** Sculpted Jeweled Palace Gateway with 100 Steps & 20 *Chande* (`paramdham-tex/rm_dham_darwaza.jpg`)
- [ ] `PD-A12` — **Rangmahal Interior Carved Pillars & Arches (Shared Bhoms 1–9):** Seamless Ruby-Gold Jeweled Pillar & Arch Texture (`paramdham-tex/rm_interior_pillars.jpg`)

### 3B. Individual Paramdham Palaces, Chowks, Mountains, Rivers, Bridges, Ghats & Gardens (`paramdham-tex/` · 15 Assets)
- [ ] `PD-B1` — **Shri Akshardham (Main Palace, East):** 4K White-Marble & Diamond-Gold Palace Facade (`paramdham-tex/pd_akshardham_palace.jpg`)
- [ ] `PD-B2` — **Shri Akshardham (4 Chandni Chowks):** 4-Quadrant Celestial Diamond-Marble Courtyard Mosaic (`paramdham-tex/pd_akshardham_4chowks.jpg`)
- [x] `PD-B3` — **Manek Chowk (Ruby Courtyard & Pavilion):** 4K Carved Ruby-Marble *Manek Chowk* Pavement & Jeweled Pavilion (`paramdham-tex/pd_manek_chowk.jpg`) → *Nano Banana Makrana marble with crimson-ruby pietra dura lotus stars & brass-gold inlay — HQ archived & wired!*
- [ ] `PD-B4` — **Pukhraj Pahar (Topaz Mountain Cliffs):** Luminous Golden-Topaz Faceted Mountain Rock Texture (`paramdham-tex/pd_pukhraj_pahar.jpg`)
- [ ] `PD-B5` — **Pukhraj Pahar — Akashi Mahal (13×13) & Bangla Ji (48×48):** Sculpted Topaz-Gold Summit Palace Elevation (`paramdham-tex/pd_pukhraj_palaces.jpg`)
- [ ] `PD-B6` — **Pukhraj Pahar — Adhbeech Kund & Mool Kund:** Terraced Golden-Crystal Cascade & Sacred Water Pools (`paramdham-tex/pd_pukhraj_kunds.jpg`)
- [ ] `PD-B7` — **Shri Yamuna Ji (Celestial River):** Flowing Turquoise-Sapphire River Surface with Lotus Shimmer (`paramdham-tex/pd_yamuna_water.jpg`)
- [ ] `PD-B8` — **Yamuna Ji — Kel Pul & Bat Pul Bridges:** Carved 5-Bhom Jeweled Marble River Bridges (`paramdham-tex/pd_yamuna_bridges.jpg`)
- [ ] `PD-B9` — **Yamuna Ji — Patghat & Bat Ghat:** Sculpted White-Marble & Gold Riverfront Ghats (`paramdham-tex/pd_yamuna_ghats.jpg`)
- [ ] `PD-B10` — **Hauz Kausar (South):** Glowing Turquoise-Emerald Nectar Pond & Jeweled Steps (`paramdham-tex/pd_hauz_kausar.jpg`)
- [ ] `PD-B11` — **Lal Chabutra (South-East):** Carved Crimson-Ruby Royal Terrace Platform (`paramdham-tex/pd_lal_chabutra.jpg`)
- [ ] `PD-B12` — **Noorbagh (100 Gardens · 66,000 Noor Pillars):** Radiant Light-Pillar Garden Mosaic (`paramdham-tex/pd_noorbagh.jpg`)
- [ ] `PD-B13` — **Phoolbagh (100 Flower Gardens):** Lush Multi-Hue Celestial Flowerbed Mosaic (`paramdham-tex/pd_phoolbagh.jpg`)
- [ ] `PD-B14` — **Kunjvan & Nikunjvan (North-West / South-West):** Shaded Jeweled Bower & Trellis Groves (`paramdham-tex/pd_kunjvan_nikunjvan.jpg`) *(pins live: `inner-kunj-nikunj`, `inner-nikunjvan`)*
- [ ] `PD-B15` — **Jewel Canals (*Javeran ki Naharen*):** Sparkling Gem-Lined Garden Canal Stonework (`paramdham-tex/pd_jewel_canals.jpg`) *(pin live: `parikrama-3`)*
- *(Bat-Pipal 75 Gardens reuses `SH-05` + `SH-09`; pin live: `inner-bat-peepal`)*

### 3C. Outer Parikrama Rings, Manik & Javera Pahar, 8 Sagars & Unique Paramdham Fauna (`paramdham-tex/`, `fauna-flora/` · 9 Assets)
- [ ] `PD-C1` — **Manik Pahar (Parikrama 4 Ruby Range):** Seamless Glowing Crimson-Ruby Faceted Mountain Texture (`paramdham-tex/pd_manik_pahar.jpg`) *(pin live: `parikrama-4`)*
- [ ] `PD-C2` — **Javera Pahar (Jewel Hills):** Multi-Gem Faceted Outer Mountain Ridge Texture (`paramdham-tex/pd_javera_pahar.jpg`) *(pin live: `outer-javera-pahar`)*
- [ ] `PD-C3` — **Bada Van, Amritvan, Madhuban & Mahaban:** Eastern 7 Vans Jeweled Forest Canopy (`paramdham-tex/pd_eastern_7vans.jpg`) *(pins live: `inner-amritvan`, `inner-madhuban`, `inner-mahaban`)*
- [ ] `PD-C4` — **Kadalivan (Plantain Grove):** Sculpted 3D Golden-Emerald Banana/Plantain Grove (`fauna-flora/kadalivan_trees.jpg`) *(pin live: `outer-kadalivan`)*
- [ ] `PD-C5` — **Tadvan & Anarvan (Palm & Pomegranate Orchards):** Sculpted 3D Celestial Palm & Pomegranate Trees (`fauna-flora/tadvan_anarvan.jpg`) *(pin live: `outer-tadvan-anarvan`)*
- [ ] `PD-C6` — **Champavan & Kewdavan (Fragrant Groves):** Sculpted 3D Champa & Kewda Blossom Trees (`fauna-flora/champavan_kewdavan.jpg`) *(pin live: `outer-champavan-kewdavan`)*
- [ ] `PD-C7` — **8 Sagars (Noor → Meher Sagar):** Opalescent Nectar-Ocean Concentric Ripple Texture (`paramdham-tex/pd_8_sagars_water.jpg`)
- [ ] `PD-C8` — **8 Jimi & Noor Horizon:** Radiant Diamond-Gold Celestial Ground Tessellation (`paramdham-tex/pd_8_jimi_ground.jpg`)
- [ ] `PD-F1` — **`[OWNED BY FAUNA CHAT]`** **Paramdham Golden Deer (*Swarna-Mriga*):** Unique Celestial Golden Deer (`fauna-flora/golden_deer.jpg`) *(Peacock, Swan, Grass, Flowers & Songbirds reused from `SH-01, 06, 08, 09, 10`)*

---

## How to Resume Any Session
Just say: **`"Next"`** (runs the next single unchecked **non-fauna** `[ ]` item in **Immediate Post-Reset Batch → `ORDER 1: Kshar` → `ORDER 2: Akshar` → `ORDER 3: Paramdham`**, skipping `[OWNED BY FAUNA CHAT]` and procedural-complete `SH-13..15`), or call out any specific ID like **`"Do REV-08"`**, **`"Do ARCH-05"`**, or **`"Do PD-A0"`**.
