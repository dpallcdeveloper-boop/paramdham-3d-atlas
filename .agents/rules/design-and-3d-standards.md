---
trigger: always_on
description: Locked Apple HIG (2025-2026), Material Design 3, Dark Mode, Dashboard, Local Dev Port, and 9-Gallery 3D Design Standards.
---

# Locked Design, Dashboarding & 3D Standards

Always follow these locked rules across all UI, dashboard, and 3D work in this workspace:

## 1. Apple HIG (2025–2026)
- Keep **Liquid Glass** strictly on floating controls and navigation (tab bars, sidebars, toolbars) — **never** across cards or content panes.
- Enforce **WCAG AA contrast**: `4.5:1` for normal text (up to 17pt) and `3:1` for large (18pt+) or bold text.
- Enforce **44×44 pt minimum hit targets** on interactive controls and **200% text scaling** without overlap or clipping.

## 2. Material Design 3 Layout
- Use the **5 adaptive breakpoints**:
  - Compact `<600dp` (1 pane, `16dp` margins)
  - Medium `600–839dp`
  - Expanded `840–1199dp` (2 panes with nav rail)
  - Large `1200–1599dp`
  - XL `1600dp+` (up to 3 panes)
- Use the **3 canonical layouts** (List-detail, Supporting pane, Feed), prefer **implicit spacing over heavy borders**, and cap desktop content widths cleanly.

## 3. Dark Mode, Dashboard & Device Verification Rules
- **Palette:** Default to **cool blue, black, and silver** shades — **no green or olive UI chrome**. Never drop dark mode in later edits.
- **Dashboards:** Keep dashboards **read-only** (no in-app edit/delete forms) and keep core holdings strictly as **static tables**.
- **Device Verification Matrix:** Verify responsive layout across **Alienware R15 (`2560×1440`)**, **Galaxy S24 Ultra (`360px` floor)**, **Galaxy Tab S9**, and **iPhone 17**.
- **Local Dev Port (Windows PowerShell):** Skip port `8080`; always use **`8081`** or **`5500`**.

## 4. 9-Gallery Routing Order & Vetted Design/Component Links (Checked Dec 29, 2026)
Inspiration/reference only unless license says copy. **No bulk install, no application without Sir's explicit yes per part.** Dashboards: micro-patterns only, reject spectacle. Atlas/landing: richer motion allowed.

### Copyable Components (Check License per Item)
- **shadcn/ui** (`https://ui.shadcn.com/docs`) — MIT. Base primitives/blocks, copy source in. Vet third-party registries before CLI add.
- **Magic UI** (`https://magicui.design/docs` · `https://github.com/magicuidesign/magicui`) — MIT free library (Pro paid, separate license). Animated landing components (bento, beams, marquee, spotlight). **Bookmarked Dec 29 — no application without yes.**
- **React Bits** (`https://www.reactbits.dev/get-started/introduction`) — MIT + Commons Clause (use in products incl. commercial; never sell/redistribute components themselves). Text/background/micro effects.
- **AffectUI** (`https://www.affectui.com/llms.txt` · `https://www.affectui.com/license`) — Free items MIT; Pro paid proprietary (never pass Pro source on). AI/agent product UI (tool calls, approvals, traces).
- **Aceternity UI** (`https://ui.aceternity.com/licence`) — Proprietary (free components usable in end products, never redistribute source/competing library; blocks/templates paid). Landing hero/parallax/3D cards.
- **Codrops** (`https://tympanus.net/codrops/licensing/`) — Downloadable demos MIT unless stated otherwise; verify each demo/asset. Creative WebGL/scroll tutorials (experimental, not production-ready).

### Galleries / Inspiration Only (Study — Never Copy Assets/Layout Wholesale)
- **Refero Styles** (`https://refero.design/styles`) — Tokens first (`DESIGN.md`, Tailwind v4, CSS variables); token discipline, not asset license.
- **Landingfolio** (`https://www.landingfolio.com/`) — Landing gallery + components; free browse, paid full access; check terms.
- **Navbar Gallery** (`https://www.navbar.gallery/llms.txt`) — Real desktop+mobile navbars; screenshots belong to sites, no code.
- **CTA Gallery** (`https://www.cta.gallery/`) — CTA sections by type; inspiration only.
- **Recordmee** (`https://recordmee.com/`) — 3D/design gallery & prompts; showcased work belongs to creators, prompts paid/copyrighted.
- **Scrolltide** (`https://www.scrolltide.co/llms.txt`) — Paid scroll/3D templates/shaders (personal+client use, no reselling). **Atlas only, never dashboards.**

### Strict Licensing & Governance Rules
1. One component at a time; read its license + dependencies first.
2. Keep MIT notices. Commons Clause/proprietary: end product only, never redistribute source or bundle into a kit/zip.
3. Gallery screenshots/logos/copy are never shipped.
4. Locked palette `#070B14` / `#38BDF8`, champagne-gold `#D4AF37` strictly on Rang Mahal / Akshardham / Bhu only, no green/olive UI chrome; `prefers-reduced-motion` respected.
5. **No install or build from these links without Sir's explicit yes per part.**
