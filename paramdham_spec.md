# Paramdham Model Map & Snippet Studio — Grounded Specification

## 1. User Request & Goal Alignment
- **User Goal**: Build an interactive Paramdham model map based on `Paramdham_Pat_Darshan_Label.pdf` (`P1.PDF`–`P4.PDF`, 227 pages, *परमधाम पटदर्शन / Paramdham Patdarshan*, Naksha 1–108) so the user can explore every layer/direction and take clean, high-resolution image snippets.
- **UI Theme**: Dark mode default using cool blue (`#38bdf8`, `#60a5fa`, `#1d4ed8`), obsidian/black (`#06090f`, `#0b111c`, `#111827`), and silver/slate (`#e2e8f0`, `#94a3b8`, `#334155`) with **zero green or olive tinges** on any app chrome, buttons, badges, or panels. Persistent Light/Dark theme toggle in header (saved via try/catch `localStorage`). Authentic traditional colors are used strictly inside the Paramdham architectural map canvas itself.
- **Responsive Design**: Fluid layout adapting cleanly across desktop (2560x1440), tablet (800x1280 / 1280x800), and mobile (384–412px). Collapsible drawer panels on narrow screens, touch-friendly controls, no horizontal scroll.

## 2. Interactive Views & Navigation (State Machine)
- **Active View Tabs (`state.activeView`)**:
  1. `full-map` — **25 Paksh & 7 Parikrama Radial Map (Naksha 1 & 108)**:
     - Authentic Paramdham compass orientation: **Top = पश्चिम दिशा (West)**, **Bottom = पूर्व दिशा (East)**, **Left = दक्षिण दिशा (South)**, **Right = उत्तर दिशा (North)**; Corners: NE = ईशान (Ishaan), SE = आग्नेय (Agneya), SW = नैऋत्य (Nairitya), NW = वायव्य (Vayavya).
     - Concentric 7 Parikramas drawn with crisp vector geometry on HTML5 `<canvas>` (HiDPI-scaled, pan + zoom + click hit-testing):
       - Ring 7 (Outer): **बड़ी रांग — 8 सागर व 8 जमीन (Badi Raang)** divided into 8 directional sectors matching the 8 Sagars (Noor, Neer, Ksheer, Dadhi, Ghrit, Madhu, Ras, Sarvaras) with 8 Mahabiland Havelis per Sagar/Zameen, total height `14,40,00,000 Bhom` (12,000 × 12,000 Bhom).
       - Ring 6: **छोटी रांग / चार हार हवेली (Chhoti Raang)** — 4 rows × 32 = 128 Havelis, `60,000 Bhom` tall (Naksha 97–99).
       - Ring 5: **वन की नहरें / महल (Van ki Nahar)** — `60,000 Bhom` (Naksha 96a–96b).
       - Ring 4: **माणिक पहाड़ व बड़ोवन-मधुवन-महावन (Manik Pahad)** — 12,000 × 12,000 Havelis (`12,000 Bhom`), surrounded by Badovan (`12,000 Bhom`), Madhuvan (`24,000 Bhom`), Mahavan (`48,000 Bhom`) (Naksha 84–96b).
       - Ring 3: **जवेरों की नहरों के 9 फिरावे (Javeron ki Nahar)** — 10 concentric Mahanad canals (`400 Kos` wide), 9 rings of 124 Chowks (`50,000 × 50,000 Kos`), Bhom/Pahal symmetry `4, 8, 16, 32, 64, 32, 16, 8, 4` (Naksha 76–83).
       - Ring 2: **हौज कौसर, कुंज-निकुंज, 24 हांस महल, पश्चिम की चौगान, पुखराज पहाड़, यमुना जी व अक्षरधाम** (Naksha 38, 43–75).
       - Ring 1 (Core): **रंगमहल व नजदीकी परिक्रमा (Rangmahal & Close Parikrama)** (Naksha 2–42).
  2. `inner-map` — **Rangmahal & 4-Direction Inner Parikrama Map (Naksha 28–75)**:
     - Detailed architectural plan centered on **रंगमहल (Rangmahal)** with 4 corner 16-Haans Chehbacchas and Chauras Gurj (`66×66 Haath`).
     - **East (Bottom)**: **सात वन (7 Vans)** — बट, नारंगी, जाम्बू, अमृत (`2000×500 Mandir`, 8 gardens, Chandni Chowk `166×166 Mandir`), अनार, लिबोई, केल — leading to **यमुना जी (Yamuna Ji)** (`9,00,000 Kos` Ishaan to Agneya Marod, `500 Mandir` wide, `1 Bhom` deep), **केल पुल व बट पुल** (`500×500 Mandir`, 5 Bhom, `11×11` pillars), **पाटघाट** (`150×150 Mandir`, 12 pillars), **बटघाट** (`500×500 Mandir`, 5 Bhom, 320 Chowks), and **अक्षरधाम (Akshardham)**.
     - **South (Left)**: **बट-पीपल की चौकी** (`1500×500 Mandir`, 75 gardens = `15×5` rows of `100×100 Mandir`, 4 Bhom tall trees), **हौज कौसर तालाब** (`128-Haans` Chauras Pal `1000 Mandir` wide, 128 Badi & 124 Chhoti Dehuris, center Tapu Mahal `6000×6000 Mandir`, 64 Pahal, 3 Bhom; `4,50,000 Kos` center-to-center from Rangmahal), **कुंज-निकुंज वन** (Kunj square covered, Nikunj round open), **24 हांस का महल** (24 canals, 24 Gurj, 24 Kunds, 24 streams, 25 fountains).
     - **West (Top)**: **नूरबाग** (`10×10 = 100` gardens, `150×150 Mandir` each, `66,000` Noor pillars) → **फूलबाग** (`100` gardens, `1500×1500 Mandir`, 2nd Bhom 3rd Chandni) → **अन्नवन** → **दूब-दुलीचा** → **पश्चिम की चौगान** (`9 Lakh × 4.5 Lakh Kos`).
     - **North (Right)**: **लाल चबूतरा** (`1200×30 Mandir`, 40 Haans) → **ताड़वन** (`17×10 = 170` gardens, `30×30 Mandir` each; Khadokali `30×30 Mandir`, 3 Bhom deep in 2nd–3rd gardens) → **बड़ोवन** (`41×41` trees, 1600 Akhades; 17 rows 1 Bhom + 24 rows 250 Bhom) → **मधुवन** (4 rows, 500 Bhom) → **महावन** (4 rows, 1000 Bhom) → **पुखराज पहाड़** (`4,50,000 Kos` center-to-center from Rangmahal; 1000-Haans Chandni, Akashi Mahal `13×13` Havelis `1000 Bhom`, Bangla Ji `48×48` Banglas / 980th Bhom Pukhraj Tal, Adhbeech ka Kund 784 Stun / 496 Bhom, Mool Kund `1200×1200 Kos` / 3 Bhom deep).
  3. `rangmahal-bhom` — **Rangmahal 9-Bhom + 10th Akashi Floor & Elevation Explorer (Naksha 2–27)**:
     - Interactive floor selector (1st Bhom through 10th Akashi) updating an architectural floorplan on the canvas AND an elevation profile sidebar/strip.
     - Floor 1: Outer 6000 Mandirs + Tripoliya + Inner 6000 Mandirs, Dham Darwaza (`88×88 Haath`), 28-Thambh Chowk, 4 Chauras Havelis (1st = Rasoi ki Haveli `23×23 Mandir`), 4 Gol Havelis (5th = Mool Milava, 60 Mandirs, 64 outer/inner pillars + 12 named gem pillars), 9th Firava (4 rows Panchmahal), center 9 Chowks / 28-Mandir Phulwari.
     - Floor 2: Bhulavani (`12,000` Mandirs, `110×110` rows, center `8×8 Mandir` platform) & Khadokali (`30×30 Mandir`, 3 Bhom deep).
     - Floor 3: Padsal (`10×2 Mandir`, Asmani & Neela-Peela Mandirs).
     - Floor 4: Nritya ki Haveli (4th Chauras Haveli, Red/White/Yellow/Green directional pillars).
     - Floor 5: 9 Chowks Mahahaveli (`12,000` Mandirs, 64 Havelis/Chowk, 49 Chaupade, 28 Tripude, 4 Dopude, center Rangparwali Mandir `2×2 Mandir`).
     - Floor 6: Sukhpal & Takhtarava.
     - Floor 7: Do Hindolon ki Taali (`12,000` swings).
     - Floor 8: Char Hindolon ki Taali (`18,000` swings).
     - Floor 9: Doordarshika.
     - Floor 10 (Akashi): Gardens, canals, `6,000` Dehlan, `12,000` Gumtiyan, center `200-Haans` platform.
  4. `plate-crop` — **Original PDF Plate / Image Snippet Loader**:
     - Client-side drag-and-drop or file picker (`<input type="file" accept="image/*">`) allowing the user to load any exported page image from `Paramdham_Pat_Darshan_Label.pdf` directly onto the pan/zoom canvas and use the exact same Snippet Marquee Tool with optional Hindi/English title banner & scale bar.

## 3. Snippet Capture Studio (Core User Requirement)
- **Interaction Modes (`state.toolMode`)**:
  - `pan` — Drag to pan, wheel/buttons to zoom (`0.4x` to `4.5x`), click any landmark to inspect.
  - `snip` — **Marquee Snippet Tool**: Drag a silver/blue crop rectangle anywhere on the active canvas. Live pixel dimensions badge shown while dragging. On pointer up, opens an instant preview action bar (`Capture PNG`, `Copy`, `Cancel`) or immediately saves to the **Snippet Tray**.
- **One-Click Capture Actions**:
  - `Capture View` — Captures the entire current viewport at chosen resolution (`1x`, `2x`, `3x`).
  - `Capture Selected` — Auto-frames and captures a crisp snippet centered tightly on the currently selected landmark/sector with its verified metadata header.
- **Snippet Export Options**:
  - Resolution multiplier (`1x`, `2x`, `3x`).
  - Toggle: **Include Title & Naksha Banner** (bakes Hindi + English name, Naksha #, and scale legend `1 मंदिर = 100 कोस` cleanly into the exported PNG header/footer).
  - Toggle: **Compass Badge** (bakes West-Top / East-Bottom compass rose into snippet corner).
  - Background style for export: `Dark Obsidian` or `Clean Light (Print)` (re-renders vector canvas cleanly in light paper mode for print-ready snippets!).
- **Snippet Tray**:
  - Lists all captured snippets in-memory with thumbnail preview, editable filename/title, resolution tag, **Download PNG**, **Copy Image** (using `navigator.clipboard.write` with fallback toast), and **Delete**.

## 4. Layer Controls, Labels & Search Directory
- **Language / Label Toggle (`state.labelLang`)**: `Bilingual (हिन्दी + EN)`, `Hindi Only (हिन्दी)`, `English Only`.
- **Layer Toggles**: Parikrama Rings, Compass & Directions, Scale / Dimensions, Naksha Numbers, Grid / Axis Lines.
- **Searchable Landmark & Naksha Directory**:
  - Live filter input matching Hindi, English, transliteration, Parikrama number (1–7), or Naksha number (1–108).
  - Category filter chips: `All`, `7 Parikramas`, `8 Sagars`, `Rangmahal`, `4 Directions`, `Pukhraj & Yamuna`, `Outer Rings`.
  - Clicking any directory item switches to the optimal view, smoothly pans/zooms to the landmark, highlights it on canvas, and opens the Inspector Card with all verified PDF measurements.

## 5. Grounded Data Verification Checklist
- Scale units: `1 Mandir = 100 Kos`; `1 Haans = 30 Mandir` (Rangmahal, Naksha 29/31/32); `1 Haans = 400 Kos` (Manik Pahad, Naksha 85a).
- 25 Paksh verse: *"धाम तालाब कुंजवन सोहे, मानिक नेहरें वन की जोहे। पश्चिम चौगान बड़ोवन कहिए, पुखराजी जमुना जी लहिए। आठों सागर आठ जिमी ये, पच्चीस पक्ष हैं धाम धनी के।।"* (Naksha 1).
- All 8 Sagars (name, meaning, color, direction) grounded verbatim from Naksha 108 (P4 p.48).
- Pukhraj length breakdown: `66,666 + 400 + 1,00,000 + 33,333 + 11,111 + 3,700 = 2,15,210 Kos` (rounded `2,15,200 Kos`); Mool Kund to Yamuna Marod `2,34,800 Kos` (`1,17,400` Dhapi + `1,17,400` Khuli); Total `4,50,000 Kos` (P2 p.57).
- Javeron ki Nahar 9 Firave Bhom/Pahal symmetry: `4, 8, 16, 32, 64, 32, 16, 8, 4` (P3 p.33).
- All Rangmahal 1–10 Bhom details, Yamuna Ji (`9,00,000 Kos`, `500 Mandir` wide, `1 Bhom` deep), Hauz Kausar (`128-Haans`, `4,50,000 Kos` center-to-center), Manik Pahad (`12,000 × 12,000`, fractal `400 → 300 → 200 → 100 Kos`), Chhoti Raang (`128` Havelis, `60,000 Bhom`), Badi Raang (`14,40,00,000 Bhom`) grounded verbatim from `P1.PDF`–`P4.PDF`.
