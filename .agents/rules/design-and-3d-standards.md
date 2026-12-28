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

## 4. 9-Gallery Routing Order (Synced to ANTIGRAVITY-README)
1. **Tokens first:** [Refero Styles](https://styles.refero.design/) for `DESIGN.md`, Tailwind v4, and CSS variables before coding.
2. **Layout & Navigation:** [Landingfolio](https://www.landingfolio.com/) (page sections) + [Navbar Gallery](https://www.navbar.gallery/) (headers/sidebars).
3. **CTAs & Motion:** [CTA.gallery](https://www.cta.gallery/) (button micro-patterns) + [React Bits](https://reactbits.dev/) (animated React components, MCP + CLI).
4. **AI / Agent Dashboards:** [affectUI](https://www.affectui.com/) (dependency-free React 19 `.tsx`, built-in dark mode, approval cards, timelines, tool calls).
5. **3D & Paramdham Handoff:** [Scrolltide](https://www.scrolltide.co/) (scroll-linked 3D heroes), [Recordmee](https://recordmee.com/) (3D design videos & prompts), and [Codrops](https://tympanus.net/codrops/) (MIT Three.js/WebGPU/TSL demos & tutorials).
