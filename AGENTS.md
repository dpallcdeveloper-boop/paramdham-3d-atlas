# Antigravity / Agent Entry Point — Paramdham 3D World Atlas

**ALWAYS read [`ATLAS_MASTER_SPEC.md`](./ATLAS_MASTER_SPEC.md) first before inspecting code or making any edits in this repository.**

`ATLAS_MASTER_SPEC.md` is the single canonical source of truth for:
- Grounded cosmology stack (*Paramdham Patdarshan* Naksha 1–108, *Virat Pat*, *Srimad Bhagavatam* 5.16–25)
- Locked UI/UX, Apple HIG 2025–2026, Material Design 3, Dark Mode palette (`#070B14` / `#38BDF8`), and port `8081`/`5500` standards (`.agents/rules/design-and-3d-standards.md`)
- Three.js r128 rendering, Orbit Yaw/Pitch, WebGL1 GLSL, and offline `build-standalone.ps1` rules
- **3D Creature & Asset Rigging Standard (`src/scene/animals/` & `animal-system-3d.js`)** — strict ban on 2D billboard animal bodies, `rigType: 'limbed'` and `rigType: 'serpent'` architectures, GLB-first fallback, flush terrain grounding, and soft radial contact shadows
- Scriptural accuracy, Volcanic vs. Red-Theme vs. Flowing Fire rule, and the 6-Point Self-Audit Visual QA Gate

**Mandatory End-of-Task Rule:** Before finishing any verified change, append a dated `[YYYY-MM-DD]` entry to **Section 8 — Decision Log** in [`ATLAS_MASTER_SPEC.md`](./ATLAS_MASTER_SPEC.md) and mirror verified architectural rulings to Drive `atlas-improvement-recipe` (strictly one canonical copy; no duplicate files).

## Shared Google Drive Hub (`Workspace/Spaces/`, Folder ID `1nDO5zbZiVPjiTtNUdXsc9qD_Rw2p9jA_` — Do NOT Use Dropbox)
- **Comms & Q&A Bus (read & append):**
  - `AI-TALK`: https://docs.google.com/document/d/1xgH4p4hdZLQL2ock36jHt_LeTWFdTf1jiWxz0nw44pg/edit (`1xgH4p4hdZLQL2ock36jHt_LeTWFdTf1jiWxz0nw44pg`)
  - `SYNC-PROTOCOL`: https://docs.google.com/document/d/17jY9jTdpY3pTsQxCNXIKMg1feoWUtLZyCrWo-rWs1oo/edit (`17jY9jTdpY3pTsQxCNXIKMg1feoWUtLZyCrWo-rWs1oo`)
- **Paramdham 3D Atlas Canonical Folder:** `Workspace/Spaces/religion/paramdham/` *(old root `paramdham/` is in Trash — never write there)*
  - `atlas-improvement-recipe` (Master Spec & Decision Log): https://docs.google.com/document/d/1uWL9qa3hf8jIIHXaVUA7rziN2v71lqRpoZ6y8Nh-hsY/edit (`1uWL9qa3hf8jIIHXaVUA7rziN2v71lqRpoZ6y8Nh-hsY`)
  - `ANTIGRAVITY-README` (Session Start Checklist): https://docs.google.com/document/d/14i7JuYyBZ8bv_YZaPAtqBpabRQPovzfFFesp2M5HMD4/edit (`14i7JuYyBZ8bv_YZaPAtqBpabRQPovzfFFesp2M5HMD4`)
- **Two-Way Protocol:**
  - **Session start:** Check `AI-TALK` for `[F.R.I.D.A.Y. -> ANTIGRAVITY]` / `[JARVIS -> ANTIGRAVITY]` notes and read `atlas-improvement-recipe` before editing any Paramdham 3D Atlas file.
  - **Updates & questions:** Append dated entries to `AI-TALK` as `[YYYY-MM-DD EST] ANTIGRAVITY -> F.R.I.D.A.Y. / JARVIS:` (append-only; never overwrite/delete prior entries).
  - **Access check:** If Drive is unreachable in an environment, report it plainly to Sir instead of guessing.
