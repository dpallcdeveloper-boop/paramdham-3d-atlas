/* ============================================================================
 * Unified 3D Cosmos Module: Akshar Brahma (Chatushpad Vibhuti) &
 * Kshar Purush + 14 + 1 Realms (Satya -> Bhu -> Patal + Sheshshayi Narayan)
 * Mounted directly beneath the full ultra-detailed PBR Paramdham (Y = 0)
 * inside index.html so nothing from the detailed Paramdham build is ever lost.
 * ============================================================================ */
(function (global) {
  'use strict';

  // Compact, monumental vertical spacing so Paramdham (Y=0) + Akshar (Y=-85..-255)
  // + Kshar Purush (Y=-335) + 14+1 Lok (Y=-400..-655) all shine in one hero 3D frame!
  const COSMOS_LOKS = [
    { num: 1, id: 'lok-satya', hi: '1. सत्य लोक (त्रिविध)', en: '1. Satya Lok (Brahmapuri · Vaikunth · Shivpuri)', y: -400, rx: 58, rz: 44, note: 'Tripartite upper crown: Brahmapuri, Vaikunth Dham, and Shivpuri' },
    { num: 2, id: 'lok-tap', hi: '2. तप लोक', en: '2. Tap Lok (Tapasvis)', y: -415, rx: 64, rz: 48, note: 'Abode of tapasvis and perfected ascetics' },
    { num: 3, id: 'lok-jan', hi: '3. जन लोक', en: '3. Jan Lok (Sanakadi)', y: -430, rx: 70, rz: 53, note: 'Abode of Brahma’s mind-born sons / Sanakadi' },
    { num: 4, id: 'lok-mahar', hi: '4. महर् लोक', en: '4. Mahar Lok (Dharmaraj)', y: -445, rx: 76, rz: 57, note: 'Dharmaraj’s city and celestial ganas' },
    { num: 5, id: 'lok-svar', hi: '5. स्वर् लोक (इन्द्रपुरी)', en: '5. Svar Lok (Indrapuri · Naimittik Pralay)', y: -460, rx: 83, rz: 62, note: 'Indrapuri — destroyed during Naimittik Pralay' },
    { num: 6, id: 'lok-bhuvar', hi: '6. भुवर् लोक (पितृ लोक)', en: '6. Bhuvar Lok (Pitrs / Ancestors)', y: -476, rx: 90, rz: 67, note: 'Intermediate realm of Pitrs / ancestors' },
    { num: 7, id: 'lok-bhu', hi: '7. भू लोक (पृथ्वी · मृत्युलोक)', en: '7. Bhu Lok (Earth · Mrityulok · 7 Islands)', y: -494, rx: 100, rz: 74, gold: true, note: 'Mortal terrestrial plane (Nitya Pralay) with 7 concentric islands (Saptadweepa) & 7 oceans' },
    { num: 8, id: 'lok-atal', hi: '8. अतल लोक', en: '8. Atal (Balasura)', y: -512, rx: 90, rz: 67, note: '1st nether realm — Balasura' },
    { num: 9, id: 'lok-vital', hi: '9. वितल लोक', en: '9. Vital (Hatakeshwar Mahadev)', y: -527, rx: 83, rz: 62, note: '2nd nether realm — Hatakeshwar Mahadev' },
    { num: 10, id: 'lok-sutal', hi: '10. सुतल लोक', en: '10. Sutal (King Bali)', y: -542, rx: 76, rz: 57, note: '3rd nether realm — King Bali' },
    { num: 11, id: 'lok-talatal', hi: '11. तलातल लोक', en: '11. Talatal (Mayasura)', y: -557, rx: 70, rz: 53, note: '4th nether realm — Mayasura' },
    { num: 12, id: 'lok-mahatal', hi: '12. महातल लोक', en: '12. Mahatal (Nagas of Kadru)', y: -572, rx: 64, rz: 48, note: '5th nether realm — Nagas born of Kadru' },
    { num: 13, id: 'lok-rasatal', hi: '13. रसातल लोक', en: '13. Rasatal (Nivatakavachas & Daityas)', y: -587, rx: 57, rz: 43, note: '6th nether realm — Nivatakavachas & daityas' },
    { num: 14, id: 'lok-patal', hi: '14. पाताल लोक', en: '14. Patal (Vasuki · Shankha · Kulika)', y: -604, rx: 50, rz: 38, note: '7th nether realm — Vasuki, Shankha, Kulika Nagalok (above Sheshshayi Narayan)' }
  ];

  const COSMOS_LANDMARKS = [
    {
      id: 'akshar-brahma',
      hi: 'अक्षर ब्रह्म (चतुष्पाद विभूति)',
      en: 'Akshar Brahma (Chatushpad Vibhuti)',
      naksha: 'Virat Pat · Tier 2',
      category: 'Akshar & Kshar',
      parikrama: 0,
      bestView: '3d-world',
      pos: [0, -76, 0],
      cam: { tx: 0, ty: -175, tz: 0, r: 420, theta: 0.42, phi: 1.15 },
      pinColor: '#38bdf8',
      major: true,
      summary: 'Imperishable Chatushpad Vibhuti of Akshar Brahma (residing within Paramdham; expanded vertically below for spatial clarity): Pad I Sat-Swaroop (2 layers), Pad II Keval Brahma (Divya Brahmapur + Anand Yogmaya), Pad III Sabalik Brahma (4 layers incl. Akhand Raas & Chidananda Lahari), and Pad IV Avyakrit Brahma (7 nested planes).',
      metrics: [
        ['Pad I · Sat-Swaroop', 'Turiyatit / Nirmal Chetan (1st Akhir) & Mahakaran / Ishwari Srishti (2nd Akhir · सु. 5/14 [Plate 6: खु० ५/१४])'],
        ['Pad II · Keval Brahma', 'Divya Brahmapur paired with Anand Yogmaya · Buddhi (Intellect)'],
        ['Pad III · Sabalik Brahma', 'Mahamadi / भौरमयी / भांवरी (3rd Abbal), Akhand Raas (4th · प्र. हि. 37/48–49 [Plates 4–5: ३४/४८–४९]), Braj Lila (5th), Chidananda Lahari (वृं. मु. ७५/२८)'],
        ['Antahkarana Note', 'Virat Pat Plate: Sat-Swaroop=Ahankar, Avyakrit=Man (प्र. हि. 37/24) · pranami.org swaps Sat-Swaroop=Mind, Avyakrit=Ego']
      ]
    },
    {
      id: 'akshar-sat-swaroop',
      hi: 'पाद 1 — सत्स्वरूप (2 स्तर)',
      en: 'Pad I: Sat-Swaroop (2 Layers)',
      naksha: 'Plate 6 · F Satswroop',
      category: 'Akshar & Kshar',
      parikrama: 0,
      bestView: '3d-world',
      pos: [152, -96, 0],
      cam: { tx: 0, ty: -96, tz: 0, r: 270, theta: 0.4, phi: 1.1 },
      pinColor: '#7dd3fc',
      major: false,
      summary: 'Uppermost pillar of Akshar Brahma holding Sat + Chit + Anand across two serene luminous planes: Turiyatit / Nirmal Chetan (1st Bahisht of Akhir; Kaal-srishti liberation) and Mahakaran / Ishwari Srishti (2nd Bahisht of Akhir).',
      metrics: [
        ['Citation Divergence', 'Spec: सु. 5/14 · Ratanpuri Plate 6: खु० ५/१४ (Khulasa), कि० ८१/३, सनंध ३८/३३–३४, प्र० हि० ३७/२४'],
        ['Antahkarana', 'Traditional Plate: Ahankar (Ego) · pranami.org: Mind (Man)']
      ]
    },
    {
      id: 'akshar-keval',
      hi: 'पाद 2 — केवल ब्रह्म (दिव्य ब्रह्मपुर)',
      en: 'Pad II: Keval Brahma (Divya Brahmapur)',
      naksha: 'Plate 5 · E Keval/Sablik',
      category: 'Akshar & Kshar',
      parikrama: 0,
      bestView: '3d-world',
      pos: [168, -135, 0],
      cam: { tx: 0, ty: -135, tz: 0, r: 275, theta: 0.45, phi: 1.1 },
      pinColor: '#bae6fd',
      major: false,
      summary: 'Divya Brahmapur — radiant intellect-form (Buddhi) of Akshar Brahma paired with Anand Yogmaya, sustaining the unbroken bliss and reflection of Paramdham.',
      metrics: [
        ['Essence', 'Keval Brahma + Anand Yogmaya (Bliss / Reflection of Paramdham)'],
        ['Antahkarana', 'Buddhi (Intellect · Anand) — consistent across both Plate & pranami.org']
      ]
    },
    {
      id: 'akshar-sabalik',
      hi: 'पाद 3 — सबलिक ब्रह्म (4 स्तर)',
      en: 'Pad III: Sabalik Brahma (4 Layers)',
      naksha: 'Plates 4–5 · Sablik',
      category: 'Akshar & Kshar',
      parikrama: 0,
      bestView: '3d-world',
      pos: [188, -176, 0],
      cam: { tx: 0, ty: -176, tz: 0, r: 295, theta: 0.45, phi: 1.12 },
      pinColor: '#60a5fa',
      major: false,
      summary: 'Chitta-form of Akshar Brahma across 4 luminous layers: 3rd Bahisht of Abbal, Eternal Akhand Raas (4th Abbal), Eternal Braj Lila (5th Abbal), and Chidananda Lahari + Shivakalyani Shakti.',
      metrics: [
        ['3rd Bahisht Readings', 'Spec: Mahamadi Bahisht · Plate 4: भौरमयी बहिश्त तीसरी (सीधी अब्बल की) · Plate 5: भांवरी बहिश्त तीसरी (अब्बल की)'],
        ['Citations', 'प्र. हि. 37/48–49 [Plates 4–5: प्र. हिं. ३४/४८–४९], श्री रास ७/१, ८/१०,१३,३४, खु. ५/१२, वृं. मु. ७५/१,१२,२८']
      ]
    },
    {
      id: 'akshar-avyakrit',
      hi: 'पाद 4 — अव्याकृत ब्रह्म (7 स्तर · 4 द्वीप)',
      en: 'Pad IV: Avyakrit Brahma (7 Nested Planes)',
      naksha: 'Plates 3 & 9 · Avyakrit',
      category: 'Akshar & Kshar',
      parikrama: 0,
      bestView: '3d-world',
      pos: [215, -238, 0],
      cam: { tx: 0, ty: -238, tz: 0, r: 340, theta: 0.48, phi: 1.08 },
      pinColor: '#818cf8',
      major: true,
      summary: 'Seven nested architectural chambers bridging Sabalik down to Kshar Purush: (1) Mahakaran Raas reflection, (2) Shuddha Karan Braj Lila, (3) Shuddha Sukshma 4 Islands (Vishnu Lok, Nitya Vaikunth [Plate 3 B&W: शिव लोक], Shwet Dweep, Pushkar Dweep · 6th Bahisht Malkuti / मत्स्युती), (4) Shuddha Sthula Sumangala Shakti (Avaran & Vikshep), (5) Karan 7 Voids + 5 Shaktis (7th Bahisht), (6) Sukshma Kaal-Niranjan, (7) Sthula Par Pranav (8th Bahisht) & Apar Pranav (Rohini Shakti).',
      metrics: [
        ['4 Islands (Plane 3)', 'Vishnu Lok · Nitya Vaikunth [Plate 3: शिव लोक] · Shwet Dweep · Pushkar Dweep'],
        ['6th Bahisht & Citations', 'Malkuti [Plates 3/9: मत्स्युती बहिश्त] · प्र. हि. 24/12 [Plates 3/9: ३४/१२], २९/६०, ३७/५६, कि. ६५/१०, वृं. मु. ७१/२, ७२/५,११'],
        ['7 Voids & 5 Shaktis', 'Vastavi, Anirvachaniya, Unmuni, Tuchchha, Shivakalyani · 7th Bahisht Maharshis']
      ]
    },
    {
      id: 'kshar-purush',
      hi: 'क्षर पुरुष — महाविष्णु, चतुर्व्यूह व अष्ट आवरण',
      en: 'Kshar Purush · Cosmic Origin & 5 Coverings',
      naksha: 'Plates 1–2 · Kshar Purush',
      category: 'Akshar & Kshar',
      parikrama: 0,
      bestView: '3d-world',
      pos: [0, -296, 0],
      cam: { tx: 0, ty: -335, tz: 0, r: 350, theta: 0.42, phi: 1.15 },
      pinColor: '#94a3b8',
      major: true,
      summary: 'Perishable cosmic origin emerging beneath Apar Pranav: Moh-tattva & Hiranya Garbha → Mahavishnu / Adi Narayan (Mahapralay, Ekoham Bahusyam), orbited by the Chaturvyuha (Vasudev, Sankarshan, Pradyumna, Aniruddha · भा. 12/11/21), surrounded by countless universes (Anant Koti Brahmanda) and 5 concentric coverings (7 Voids, Mahatattva, Gayatri & 4 Vedas, Ashta Avaran 8 shells, Prakrit Pralay).',
      metrics: [
        ['Chaturvyuha (भा. 12/11/21)', 'Vasudev · Sankarshan · Pradyumna · Aniruddha'],
        ['5 Concentric Rings', '7 Voids (Causal) → Mahatattva → Gayatri & 4 Vedas → Ashta Avaran (8) → Prakrit Pralay'],
        ['Ashta Avaran (8 Shells)', 'Earth, Water, Fire, Air, Space, Mind, Intellect, Ego'],
        ['Citations (Plates 1–2)', 'क. हिं. २८/१९, २४/११, प्र. हि. ३७/२३–२४, ३५/१०, संनंध ५/४०, पुराण संहिता २४/२८–२९, माहेश्वर तन्त्र २०/२७, वृं. मु. ७२/१३–२९']
      ]
    },
    {
      id: 'kshar-14-lok',
      hi: 'क्षर पुरुष — लोक ब्रह्माण्ड व शेषशायी नारायण',
      en: 'Kshar Purush · Realms (Satya → Bhu → Patal + Narayan)',
      naksha: 'Plates 1–2 · Kshar Purush',
      category: 'Akshar & Kshar',
      parikrama: 0,
      bestView: '3d-world',
      pos: [-130, -445, 0],
      cam: { tx: 0, ty: -515, tz: 0, r: 410, theta: 0.38, phi: 1.18 },
      pinColor: '#d4af37',
      major: true,
      summary: 'One Brahmanda containing the 14 vertical Lokas — Upper 7 (Satya tripartite, Tap, Jan, Mahar, Svar, Bhuvar, champagne-gold Bhu Earth/Mrityulok) and Lower 7 (Atal, Vital, Sutal, Talatal, Mahatal, Rasatal, Patal) — plus the +1 foundation realm Sheshshayi Narayan resting distinctly below Patal (manifested from Sankarshan).',
      metrics: [
        ['Upper 7 (Urdhva)', '1. Satya (Brahmapuri/Vaikunth/Shivpuri) · 2. Tap · 3. Jan · 4. Mahar · 5. Svar (Naimittik Pralay) · 6. Bhuvar · 7. Bhu'],
        ['Lower 7 (Adho)', '8. Atal · 9. Vital · 10. Sutal · 11. Talatal · 12. Mahatal · 13. Rasatal · 14. Patal'],
        ['+1 Base Realm', 'Sheshshayi Narayan resting below Patal (manifested from Sankarshan)'],
        ['Footer Citation', 'Spec: Gita 9/25 · Plate 1: गीता १/२५ [both readings preserved]']
      ]
    },
    {
      id: 'lok-bhu',
      hi: '7. भू लोक (पृथ्वी · मृत्युलोक)',
      en: '7. Bhu Lok (Earth · Mrityulok · 7 Islands)',
      naksha: 'Lok 7 of 14 · Mortal Plane',
      category: 'Akshar & Kshar',
      parikrama: 0,
      bestView: '3d-world',
      pos: [120, -494, 0],
      cam: { tx: 0, ty: -494, tz: 0, r: 220, theta: 0.45, phi: 1.04 },
      pinColor: '#d4af37',
      major: true,
      summary: 'The mortal terrestrial plane (Mrityulok) dividing the 7 upper realms from the 7 subterranean realms. Subject to Nitya Pralay and sculpted with 7 concentric islands (Saptadweepa) and 7 surrounding oceans in champagne-gold (#D4AF37).',
      metrics: [
        ['Position', '7th of 14 Lok (Center of Brahmanda Ovoid)'],
        ['Structure', '7 Concentric Islands (Saptadweepa) & 7 Oceans · Nitya Pralay'],
        ['Citation', 'Gita 9/25 [Plate 1: गीता १/२५]']
      ]
    },
    {
      id: 'kshar-sheshshayi',
      hi: '+1 आधार — शेषशायी नारायण (पाताल के नीचे)',
      en: '+1 Base: Sheshshayi Narayan (Below Patal)',
      naksha: 'Plates 1–2 · Base Node',
      category: 'Akshar & Kshar',
      parikrama: 0,
      bestView: '3d-world',
      pos: [78, -650, 0],
      cam: { tx: 0, ty: -642, tz: 0, r: 210, theta: 0.42, phi: 1.18 },
      pinColor: '#38bdf8',
      major: true,
      summary: 'The +1 foundational realm resting distinctly below 14. Patal along the cosmic axis, manifested from Sankarshan of the Chaturvyuha to support the entire 14-Lok Brahmanda.',
      metrics: [
        ['Origin', 'Manifested from Sankarshan (Chaturvyuha · भा. 12/11/21)'],
        ['Position', 'Distinct base realm directly beneath 14. Patal']
      ]
    },
    ...COSMOS_LOKS.filter((l) => l.id !== 'lok-bhu').map((l) => ({
      id: l.id,
      hi: l.hi,
      en: l.en,
      naksha: `Lok ${l.num} of 14`,
      category: 'Akshar & Kshar',
      parikrama: 0,
      bestView: '3d-world',
      pos: [l.rx + 18, l.y, 0],
      cam: { tx: 0, ty: l.y, tz: 0, r: 205, theta: 0.42, phi: 1.12 },
      pinColor: l.num <= 7 ? '#38bdf8' : '#64748b',
      major: l.num === 1 || l.num === 5 || l.num === 14,
      summary: `${l.en} — ${l.note}. Part of the Kshar Purush Brahmanda stack.`,
      metrics: [
        ['Plane', l.num <= 7 ? `Upper 7 Lokas (Urdhva · #${l.num})` : `Lower 7 Lokas (Adho · #${l.num})`],
        ['Annotation', l.note],
        ['Source', 'virat-pat-3d-spec-v2.md & Ratanpuri Plates 1–2']
      ]
    }))
  ];

  // Procedural high-detail mandala/concentric surface textures for Akshar & Bhu Lok
  function makeRadialSurfaceTex(THREE, mode) {
    const c = document.createElement('canvas');
    c.width = 512; c.height = 512;
    const ctx = c.getContext('2d');
    const cx = 256, cy = 256;

    if (mode === 'bhu') {
      // Saptadweepa (7 concentric golden-sand continents & sapphire oceans)
      ctx.fillStyle = '#0c4a6e';
      ctx.fillRect(0, 0, 512, 512);
      for (let i = 7; i >= 1; i--) {
        const rOut = (i / 7) * 244;
        const rIn = Math.max(0, rOut - 18);
        ctx.beginPath();
        ctx.arc(cx, cy, rOut, 0, Math.PI * 2);
        ctx.fillStyle = i % 2 === 1 ? '#d4af37' : '#0284c7';
        ctx.fill();
        ctx.beginPath();
        ctx.arc(cx, cy, rIn, 0, Math.PI * 2);
        ctx.fillStyle = i % 2 === 1 ? '#0369a1' : '#b89428';
        ctx.fill();
      }
      // Central Meru golden peak
      const g = ctx.createRadialGradient(cx, cy, 4, cx, cy, 34);
      g.addColorStop(0, '#fef3c7');
      g.addColorStop(0.6, '#d4af37');
      g.addColorStop(1, '#78350f');
      ctx.beginPath();
      ctx.arc(cx, cy, 34, 0, Math.PI * 2);
      ctx.fillStyle = g;
      ctx.fill();
    } else if (mode === 'akshar') {
      // Luminous crystalline concentric mandala grain for Akshar planes
      const g = ctx.createRadialGradient(cx, cy, 12, cx, cy, 254);
      g.addColorStop(0, '#e0f2fe');
      g.addColorStop(0.45, '#38bdf8');
      g.addColorStop(0.85, '#1e3a8a');
      g.addColorStop(1, '#0f172a');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 512, 512);
      ctx.strokeStyle = 'rgba(226, 232, 240, 0.35)';
      ctx.lineWidth = 1.5;
      for (let r = 28; r <= 240; r += 26) {
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.stroke();
      }
      for (let a = 0; a < 24; a++) {
        const ang = (a / 24) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(ang) * 24, cy + Math.sin(ang) * 24);
        ctx.lineTo(cx + Math.cos(ang) * 246, cy + Math.sin(ang) * 246);
        ctx.stroke();
      }
    } else {
      // Stone-etched celestial Lok plane texture
      const g = ctx.createRadialGradient(cx, cy, 8, cx, cy, 250);
      g.addColorStop(0, '#64748b');
      g.addColorStop(0.6, '#334155');
      g.addColorStop(1, '#0f172a');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 512, 512);
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.25)';
      ctx.lineWidth = 1.2;
      for (let r = 36; r <= 236; r += 34) {
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
    const tex = new THREE.CanvasTexture(c);
    tex.anisotropy = 4;
    return tex;
  }

  function buildCosmosRealms3D(THREE, scene) {
    const root = new THREE.Group();
    root.name = 'CosmosLowerRealmsGroup';
    scene.add(root);

    const clickableMeshes = [];
    function tagMesh(mesh, landmarkId) {
      mesh.userData.cosmosLandmarkId = landmarkId;
      clickableMeshes.push(mesh);
      return mesh;
    }

    const aksharTex = makeRadialSurfaceTex(THREE, 'akshar');
    const bhuTex = makeRadialSurfaceTex(THREE, 'bhu');
    const lokTex = makeRadialSurfaceTex(THREE, 'lok');

    function matStd(color, emissive, emInt, opacity, metal, rough, mapTex) {
      return new THREE.MeshStandardMaterial({
        color,
        map: mapTex || null,
        emissive: emissive || 0x000000,
        emissiveIntensity: emInt || 0,
        transparent: opacity !== undefined && opacity < 1,
        opacity: opacity === undefined ? 1 : opacity,
        metalness: metal === undefined ? 0.36 : metal,
        roughness: rough === undefined ? 0.36 : rough,
        side: THREE.DoubleSide
      });
    }

    const GOLD_MAT = matStd(0xD4AF37, 0xD4AF37, 0.38, 1.0, 0.78, 0.22);
    const SILVER_MAT = matStd(0xE2E8F0, 0x38BDF8, 0.26, 0.96, 0.42, 0.28);

    // Subtle luminous lotus medallion right beneath Paramdham (Y = -6) so underside looks celestial!
    const underMandala = new THREE.Mesh(
      new THREE.RingGeometry(40, 304, 72),
      new THREE.MeshBasicMaterial({ map: aksharTex, transparent: true, opacity: 0.28, side: THREE.DoubleSide })
    );
    underMandala.rotation.x = Math.PI / 2;
    underMandala.position.y = -6.2;
    root.add(underMandala);

    // 1. Luminous Vertical Cosmic Axis (Paramdham Y = -6 -> Sheshshayi Y = -660)
    const axisBeam = new THREE.Mesh(
      new THREE.CylinderGeometry(1.15, 1.15, 656, 16),
      new THREE.MeshBasicMaterial({ color: 0x38BDF8, transparent: true, opacity: 0.32 })
    );
    axisBeam.position.y = -334;
    root.add(axisBeam);

    // Dedicated Realm Lights so Akshar & Kshar glow crisply beneath Paramdham
    [
      [0x38BDF8, 1.9, 550, 0, -165, 150],
      [0x93C5FD, 1.8, 560, 0, -395, 160],
      [0xD4AF37, 1.7, 420, 0, -494, 130],
      [0x38BDF8, 1.8, 300, 0, -650, 90]
    ].forEach(([col, intensity, dist, x, y, z]) => {
      const l = new THREE.PointLight(col, intensity, dist, 1.25);
      l.position.set(x, y, z);
      root.add(l);
    });

    // 1B. Crisp Cosmic Boundary Dividing Lines separating the 3 Grand Tiers:
    //     Y = -48  : AKSHARATEET (PARAMDHAM) ▲  |  ▼ AKSHAR PURUSH
    //     Y = -298 : AKSHAR PURUSH ▲            |  ▼ KSHAR PURUSH (14+1 BRAHMANDA)
    function makeCosmicDivider(yPos, colorHex, topLabel, bottomLabel) {
      const dg = new THREE.Group();
      dg.position.y = yPos;

      // Wide glowing dashed cosmic horizon ring (R = 328)
      const dashSegs = 64;
      const ringR = 328;
      const dashMat = new THREE.MeshBasicMaterial({ color: colorHex, transparent: true, opacity: 0.72, depthWrite: false });
      for (let i = 0; i < dashSegs; i += 2) {
        const a0 = (i / dashSegs) * Math.PI * 2;
        const a1 = ((i + 1.15) / dashSegs) * Math.PI * 2;
        const arcPts = [
          new THREE.Vector3(Math.cos(a0) * ringR, 0, Math.sin(a0) * ringR),
          new THREE.Vector3(Math.cos((a0 + a1) * 0.5) * ringR, 0, Math.sin((a0 + a1) * 0.5) * ringR),
          new THREE.Vector3(Math.cos(a1) * ringR, 0, Math.sin(a1) * ringR)
        ];
        const dash = new THREE.Mesh(
          new THREE.TubeGeometry(new THREE.CatmullRomCurve3(arcPts), 3, 0.95, 6, false),
          dashMat
        );
        dash.userData.noHit = true;
        dg.add(dash);
      }

      // Crisp horizontal X-axis & Z-axis dividing sightlines spanning across the cosmos
      const lineMat = new THREE.LineDashedMaterial({ color: colorHex, dashSize: 12, gapSize: 8, transparent: true, opacity: 0.55 });
      [
        [new THREE.Vector3(-340, 0, 0), new THREE.Vector3(340, 0, 0)],
        [new THREE.Vector3(0, 0, -340), new THREE.Vector3(0, 0, 340)]
      ].forEach((pair) => {
        const g = new THREE.BufferGeometry().setFromPoints(pair);
        const ln = new THREE.Line(g, lineMat);
        ln.computeLineDistances();
        ln.userData.noHit = true;
        dg.add(ln);
      });

      // Subtle translucent boundary horizon disc veil
      const veil = new THREE.Mesh(
        new THREE.RingGeometry(18, ringR, 72),
        new THREE.MeshBasicMaterial({ color: colorHex, transparent: true, opacity: 0.045, side: THREE.DoubleSide, depthWrite: false })
      );
      veil.rotation.x = -Math.PI / 2;
      veil.userData.noHit = true;
      dg.add(veil);

      // Crisp 3D Floating Boundary Plaque mounted on the right edge of the dividing line
      const sc = document.createElement('canvas');
      sc.width = 768; sc.height = 128;
      const sctx = sc.getContext('2d');
      sctx.fillStyle = 'rgba(10, 16, 28, 0.88)';
      sctx.strokeStyle = '#' + colorHex.toString(16).padStart(6, '0');
      sctx.lineWidth = 4;
      sctx.beginPath();
      sctx.roundRect ? sctx.roundRect(8, 12, 752, 104, 24) : sctx.rect(8, 12, 752, 104);
      sctx.fill(); sctx.stroke();
      sctx.textAlign = 'center';
      sctx.fillStyle = '#fde68a';
      sctx.font = 'bold 26px Inter, system-ui, sans-serif';
      sctx.fillText('▲  ' + topLabel, 384, 52);
      sctx.fillStyle = '#7dd3fc';
      sctx.font = 'bold 26px Inter, system-ui, sans-serif';
      sctx.fillText('▼  ' + bottomLabel, 384, 94);

      const spTex = new THREE.CanvasTexture(sc);
      spTex.anisotropy = 4;
      const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: spTex, transparent: true, depthWrite: false }));
      sprite.scale.set(175, 29, 1);
      sprite.position.set(275, 0, 140);
      sprite.userData.noHit = true;
      dg.add(sprite);

      root.add(dg);
    }

    makeCosmicDivider(-48, 0xfbbf24, 'AKSHARATEET · PARAMDHAM (PERFECTION / NOOR)', 'AKSHAR PURUSH · CHATUSHPAD VIBHUTI (4 PADS)');
    makeCosmicDivider(-298, 0x38bdf8, 'AKSHAR PURUSH · IMPERISHABLE REALMS', 'KSHAR PURUSH · PERISHABLE BRAHMANDA');

    // ------------------------------------------------------------------
    // 2. TIER 2: AKSHAR BRAHMA · CHATUSHPAD VIBHUTI (Y = -88..-268)
    // ------------------------------------------------------------------
    const aksharGroup = new THREE.Group();
    root.add(aksharGroup);

    const aksharCutawayItems = [];
    function addAksharDisc(y, r, h, color, emissive, opacity, landmarkId) {
      const fullGeo = new THREE.CylinderGeometry(r, r * 1.01, h, 72);
      const cutGeo = new THREE.CylinderGeometry(r, r * 1.01, h, 54, 1, false, Math.PI * 0.25, Math.PI * 1.5);
      const mesh = tagMesh(new THREE.Mesh(fullGeo, matStd(color, emissive, 0.28, opacity, 0.35, 0.28, aksharTex)), landmarkId);
      mesh.position.y = y;
      aksharGroup.add(mesh);
      aksharCutawayItems.push({ mesh, fullGeo, cutGeo });

      const rim = new THREE.Mesh(
        new THREE.TorusGeometry(r, 1.2, 12, 84),
        matStd(0xE2E8F0, emissive, 0.48, 0.92, 0.5, 0.24)
      );
      rim.rotation.x = Math.PI / 2;
      rim.position.y = y;
      aksharGroup.add(rim);
    }

    // Pad I: Sat-Swaroop (2 luminous silver-gold celestial planes)
    addAksharDisc(-88, 122, 4.0, 0xE0F2FE, 0x38BDF8, 0.72, 'akshar-sat-swaroop');
    addAksharDisc(-106, 136, 4.0, 0xBAE6FD, 0x38BDF8, 0.68, 'akshar-sat-swaroop');

    // Pad II: Keval Brahma (Lush forested sanctuary + Ornate Golden Simhasan Pavilion)
    addAksharDisc(-135, 152, 4.8, 0x22C55E, 0x15803D, 0.78, 'akshar-keval');
    const kevalBase = tagMesh(new THREE.Mesh(new THREE.CylinderGeometry(24, 28, 8, 24), GOLD_MAT), 'akshar-keval');
    kevalBase.position.y = -128;
    const kevalDome = tagMesh(new THREE.Mesh(new THREE.SphereGeometry(18, 22, 14, 0, Math.PI * 2, 0, Math.PI / 2), GOLD_MAT), 'akshar-keval');
    kevalDome.position.y = -124;
    aksharGroup.add(kevalBase, kevalDome);

    // Pad III: Sabalik Brahma (4 vibrant traditional planes: Emerald Lake, Moonlit Raas, Braj Meadow, Turquoise River)
    [
      { y: -162, r: 164, col: 0x0D9488, em: 0x0F766E },
      { y: -173, r: 172, col: 0x16A34A, em: 0x14532D },
      { y: -184, r: 180, col: 0x22C55E, em: 0x166534 },
      { y: -195, r: 188, col: 0x0EA5E9, em: 0x0369A1 }
    ].forEach((lvl) => {
      addAksharDisc(lvl.y, lvl.r, 3.0, lvl.col, lvl.em, 0.76, 'akshar-sabalik');
    });

    // Pad IV: Avyakrit Brahma (7 vibrant rainbow-tiered concentric rings, Y = -214..-268)
    const avyakritRings = [
      { r: 204, y: -214, c: 0xEF4444 }, // 1. Mahakaran Raas reflection
      { r: 182, y: -223, c: 0xF97316 }, // 2. Shuddha Karan Braj Lila
      { r: 160, y: -232, c: 0x06B6D4 }, // 3. Shuddha Sukshma: 4 Islands
      { r: 138, y: -241, c: 0xEAB308 }, // 4. Shuddha Sthula: Sumangala Shakti
      { r: 116, y: -250, c: 0x22C55E }, // 5. Karan: 7 Voids + 5 Shaktis
      { r: 94,  y: -259, c: 0x3B82F6 }, // 6. Sukshma: Kaal-Niranjan
      { r: 72,  y: -268, c: 0x8B5CF6 }  // 7. Sthula: Par & Apar Pranav
    ];
    avyakritRings.forEach((rk) => {
      const ring = tagMesh(
        new THREE.Mesh(new THREE.TorusGeometry(rk.r, 2.8, 14, 96), matStd(rk.c, rk.c, 0.38, 0.86, 0.35, 0.24)),
        'akshar-avyakrit'
      );
      ring.rotation.x = Math.PI / 2;
      ring.position.y = rk.y;
      aksharGroup.add(ring);
    });

    // 4 Sculpted 3D Island Palaces on Avyakrit Plane 3 (Vishnu Lok, Nitya Vaikunth / Shiv Lok, Shwet Dweep, Pushkar Dweep)
    for (let i = 0; i < 4; i++) {
      const ang = (i / 4) * Math.PI * 2 + Math.PI / 4;
      const ix = Math.cos(ang) * 160;
      const iz = Math.sin(ang) * 160;
      const isl = tagMesh(new THREE.Mesh(new THREE.CylinderGeometry(13, 15, 5.5, 24), SILVER_MAT), 'akshar-avyakrit');
      isl.position.set(ix, -229, iz);
      const hall = tagMesh(new THREE.Mesh(new THREE.CylinderGeometry(7.5, 8.2, 6.5, 16), matStd(0xF8FAFC, 0x38BDF8, 0.25, 0.96, 0.35, 0.28)), 'akshar-avyakrit');
      hall.position.set(ix, -223.5, iz);
      const dome = tagMesh(new THREE.Mesh(new THREE.SphereGeometry(7.6, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2), matStd(0x38BDF8, 0x38BDF8, 0.5, 0.95, 0.3, 0.2)), 'akshar-avyakrit');
      dome.position.set(ix, -220, iz);
      aksharGroup.add(isl, hall, dome);
    }

    // Sumangala Shakti flanked by Avaran & Vikshep on Avyakrit Plane 4
    [[-138, 0, 7.8], [-138, -18, 4.8], [-138, 18, 4.8]].forEach(([x, z, sz]) => {
      const shakti = tagMesh(new THREE.Mesh(new THREE.OctahedronGeometry(sz, 1), matStd(0xBAE6FD, 0x818CF8, 0.52, 0.95, 0.4, 0.22)), 'akshar-avyakrit');
      shakti.position.set(x, -239, z);
      aksharGroup.add(shakti);
    });

    // 7 Voids + 5 Shakti Gems on Avyakrit Plane 5 (Karan)
    for (let i = 0; i < 7; i++) {
      const ang = (i / 7) * Math.PI * 2;
      const vRing = tagMesh(new THREE.Mesh(new THREE.TorusGeometry(6.2, 1.35, 10, 24), matStd(0x0F172A, 0x94A3B8, 0.34, 0.94, 0.5, 0.3)), 'akshar-avyakrit');
      vRing.position.set(Math.cos(ang) * 116, -249, Math.sin(ang) * 116);
      vRing.rotation.y = -ang;
      aksharGroup.add(vRing);
    }
    for (let i = 0; i < 5; i++) {
      const ang = (i / 5) * Math.PI * 2 + 0.3;
      const sOrb = tagMesh(new THREE.Mesh(new THREE.SphereGeometry(3.8, 16, 12), matStd(0x38BDF8, 0x38BDF8, 0.68, 0.96, 0.3, 0.2)), 'akshar-avyakrit');
      sOrb.position.set(Math.cos(ang) * 102, -249, Math.sin(ang) * 102);
      aksharGroup.add(sOrb);
    }

    // ------------------------------------------------------------------
    // 3. TIER 3: KSHAR PURUSH · ORIGIN, CHATURVYUHA & 5 COVERINGS (Y = -335)
    // ------------------------------------------------------------------
    const ksharOriginGroup = new THREE.Group();
    ksharOriginGroup.position.set(0, -335, 0);
    root.add(ksharOriginGroup);

    // Kshar Purush Apex Cosmic Mandala Disc overlay (cosmic-tex/cos_kshar_apex.jpg)
    const _cosTexLoader = new THREE.TextureLoader();
    const ksharApexTex = _cosTexLoader.load('./cosmic-tex/cos_kshar_apex.jpg');
    ksharApexTex.encoding = THREE.sRGBEncoding;
    const ksharApexDisc = tagMesh(
      new THREE.Mesh(
        new THREE.CircleGeometry(64, 48),
        new THREE.MeshStandardMaterial({ map: ksharApexTex, emissive: 0x38bdf8, emissiveIntensity: 0.14, roughness: 0.45, metalness: 0.25, transparent: true, opacity: 0.90 })
      ),
      'kshar-purush'
    );
    ksharApexDisc.rotation.x = -Math.PI / 2;
    ksharApexDisc.position.y = -24;
    ksharOriginGroup.add(ksharApexDisc);

    const mahaCore = tagMesh(
      new THREE.Mesh(new THREE.SphereGeometry(22, 32, 24), matStd(0xE2E8F0, 0x38BDF8, 0.74, 0.98, 0.35, 0.2)),
      'kshar-purush'
    );
    ksharOriginGroup.add(mahaCore);

    // Chaturvyuha (4 orbiting nodes: Vasudev, Sankarshan, Pradyumna, Aniruddha)
    const chaturvyuhaGroup = new THREE.Group();
    for (let i = 0; i < 4; i++) {
      const ang = (i / 4) * Math.PI * 2;
      const node = tagMesh(
        new THREE.Mesh(new THREE.OctahedronGeometry(8.5, 1), matStd(0xBAE6FD, 0x38BDF8, 0.6, 0.96, 0.45, 0.2)),
        'kshar-purush'
      );
      node.position.set(Math.cos(ang) * 52, 2, Math.sin(ang) * 52);
      chaturvyuhaGroup.add(node);
    }
    ksharOriginGroup.add(chaturvyuhaGroup);

    // 5 Explicit Concentric Cosmic Coverings around Kshar Purush
    [
      { r: 72,  c: 0x64748B, wire: true,  op: 0.24 }, // 1. 7 Voids
      { r: 92,  c: 0x38BDF8, wire: false, op: 0.08 }, // 2. Mahatattva
      { r: 112, c: 0x93C5FD, wire: true,  op: 0.16 }, // 3. Gayatri & 4 Vedas
      { r: 134, c: 0x38BDF8, wire: false, op: 0.07 }, // 4. Ashta Avaran (8 shells)
      { r: 158, c: 0x94A3B8, wire: true,  op: 0.16 }  // 5. Prakrit Pralay outer shell
    ].forEach((cv) => {
      const shell = tagMesh(
        new THREE.Mesh(
          new THREE.SphereGeometry(cv.r, 32, 20),
          new THREE.MeshBasicMaterial({ color: cv.c, wireframe: cv.wire, transparent: true, opacity: cv.op, depthWrite: false })
        ),
        'kshar-purush'
      );
      shell.scale.set(1.06, 0.36, 1.06);
      ksharOriginGroup.add(shell);
    });

    // Anant Koti Brahmanda micro-universes
    const brPos = new Float32Array(260 * 3);
    for (let i = 0; i < 260; i++) {
      const a = (i / 260) * Math.PI * 2 + (i % 7) * 0.31;
      const rad = 166 + (i % 13) * 5.2;
      brPos[i * 3] = Math.cos(a) * rad;
      brPos[i * 3 + 1] = ((i % 11) - 5) * 6.5;
      brPos[i * 3 + 2] = Math.sin(a) * rad;
    }
    const brGeo = new THREE.BufferGeometry();
    brGeo.setAttribute('position', new THREE.BufferAttribute(brPos, 3));
    const brahmandaSwarm = new THREE.Points(brGeo, new THREE.PointsMaterial({ color: 0xBAE6FD, size: 3.4, transparent: true, opacity: 0.74 }));
    ksharOriginGroup.add(brahmandaSwarm);

    // ------------------------------------------------------------------
    // 4. TIER 4: KSHAR · 14 LOK STEPPED OVOID + 1 SHESHSHAYI NARAYAN (Y = -400..-650)
    // ------------------------------------------------------------------
    const lokGroup = new THREE.Group();
    root.add(lokGroup);

    // Translucent Brahmanda Egg Shell framing the 14 Lokas
    const eggShell = new THREE.Mesh(
      new THREE.SphereGeometry(148, 36, 24),
      new THREE.MeshBasicMaterial({ color: 0x38BDF8, wireframe: true, transparent: true, opacity: 0.08, depthWrite: false })
    );
    eggShell.scale.set(0.96, 0.92, 0.78);
    eggShell.position.y = -504;
    lokGroup.add(eggShell);

    COSMOS_LOKS.forEach((lok) => {
      if (lok.num === 1) {
        // 1. Satya Lok: Tripartite split with 3 Sculpted Mini-Sanctuaries (Brahmapuri, Vaikunth Dham, Shivpuri)
        const sColors = [0x93C5FD, 0x38BDF8, 0xE2E8F0];
        for (let s = 0; s < 3; s++) {
          const start = (s / 3) * Math.PI * 2;
          const len = (Math.PI * 2) / 3 - 0.1;
          const sector = tagMesh(
            new THREE.Mesh(
              new THREE.CylinderGeometry(lok.rx, lok.rx * 0.96, 6.2, 28, 1, false, start, len),
              matStd(sColors[s], sColors[s], 0.3, 0.9, 0.35, 0.3, lokTex)
            ),
            lok.id
          );
          sector.position.y = lok.y;
          sector.scale.set(1, 1, lok.rz / lok.rx);
          lokGroup.add(sector);

          // Mini shrine dome in each of the 3 sectors
          const midA = start + len / 2;
          const sx = Math.sin(midA) * lok.rx * 0.52;
          const sz = Math.cos(midA) * lok.rz * 0.52;
          const shrine = tagMesh(new THREE.Mesh(new THREE.CylinderGeometry(5.5, 6.5, 5.2, 12), SILVER_MAT), lok.id);
          shrine.position.set(sx, lok.y + 5.6, sz);
          const sDome = tagMesh(new THREE.Mesh(new THREE.SphereGeometry(5.6, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2), matStd(sColors[s], sColors[s], 0.5, 0.95, 0.3, 0.2)), lok.id);
          sDome.position.set(sx, lok.y + 8.2, sz);
          lokGroup.add(shrine, sDome);
        }
        // Satya Lok Cosmic Mandala Disc overlay (cosmic-tex/cos_lok01_satya.jpg)
        const satyaCosTex = _cosTexLoader.load('./cosmic-tex/cos_lok01_satya.jpg');
        satyaCosTex.encoding = THREE.sRGBEncoding;
        const satyaOverlay = tagMesh(
          new THREE.Mesh(
            new THREE.CircleGeometry(lok.rx * 0.985, 56),
            new THREE.MeshStandardMaterial({ map: satyaCosTex, emissive: 0x1e3a8a, emissiveIntensity: 0.12, roughness: 0.42, metalness: 0.22, polygonOffset: true, polygonOffsetFactor: -1 })
          ),
          lok.id
        );
        satyaOverlay.rotation.x = -Math.PI / 2;
        satyaOverlay.scale.set(1, lok.rz / lok.rx, 1);
        satyaOverlay.position.y = lok.y + 3.16;
        lokGroup.add(satyaOverlay);
      } else {
        const isGold = !!lok.gold;
        const biomeCols = {
          2: 0xFDE68A, 3: 0xE0F2FE, 4: 0xCBD5E1, 5: 0xFBBF24, 6: 0x94A3B8,
          7: 0xD4AF37, 8: 0xB91C1C, 9: 0xD97706, 10: 0x15803D, 11: 0x475569,
          12: 0x0F766E, 13: 0x78350F, 14: 0x4C1D95
        };
        const color = biomeCols[lok.num] || 0x475569;
        const emissive = isGold ? 0xD4AF37 : (lok.num === 8 ? 0xEA580C : lok.num === 14 ? 0x7C3AED : 0x1E293B);
        const emInt = isGold ? 0.34 : (lok.num === 8 || lok.num === 14 ? 0.28 : 0.14);

        const disc = tagMesh(
          new THREE.Mesh(
            new THREE.CylinderGeometry(lok.rx, lok.rx * 0.97, isGold ? 8.4 : 5.4, 56),
            matStd(color, emissive, emInt, isGold ? 0.99 : 0.9, isGold ? 0.65 : 0.38, isGold ? 0.3 : 0.42, isGold ? bhuTex : lokTex)
          ),
          lok.id
        );
        disc.position.y = lok.y;
        disc.scale.set(1, 1, lok.rz / lok.rx);
        lokGroup.add(disc);

        const rim = new THREE.Mesh(
          new THREE.TorusGeometry(lok.rx + (isGold ? 4.2 : 1.0), isGold ? 1.65 : 0.65, 10, 64),
          isGold ? GOLD_MAT : matStd(0x94A3B8, 0x38BDF8, 0.28, 0.85, 0.45, 0.28)
        );
        rim.rotation.x = Math.PI / 2;
        rim.position.y = lok.y;
        rim.scale.set(1, lok.rz / lok.rx, 1);
        lokGroup.add(rim);

        // Bhu Lok (Earth): Sculpted 3D Mt. Meru peak + 7 Concentric Saptadweepa ridges & ocean rings
        if (isGold) {
          const meru = tagMesh(new THREE.Mesh(new THREE.ConeGeometry(8.5, 12, 8), GOLD_MAT), lok.id);
          meru.position.set(0, lok.y + 9.5, 0);
          lokGroup.add(meru);
          for (let isl = 1; isl <= 7; isl++) {
            const ir = isl * 12.2;
            const ring = new THREE.Mesh(
              new THREE.TorusGeometry(ir, 0.85, 8, 56),
              isl % 2 === 0 ? matStd(0x38BDF8, 0x38BDF8, 0.48, 0.92, 0.2, 0.2) : GOLD_MAT
            );
            ring.rotation.x = Math.PI / 2;
            ring.position.y = lok.y + 4.6;
            ring.scale.set(1, lok.rz / lok.rx, 1);
            lokGroup.add(ring);
          }
        }
      }
    });

    // +1 Foundation Realm: SHESHSHAYI NARAYAN distinctly below 14. Patal (Y = -650)
    const narayanGroup = new THREE.Group();
    narayanGroup.position.set(0, -650, 0);
    const coil1 = tagMesh(new THREE.Mesh(new THREE.TorusGeometry(34, 5.0, 16, 64), matStd(0x94A3B8, 0x38BDF8, 0.36, 0.95, 0.5, 0.28)), 'kshar-sheshshayi');
    coil1.rotation.x = Math.PI / 2;
    const coil2 = tagMesh(new THREE.Mesh(new THREE.TorusGeometry(23, 3.8, 14, 56), matStd(0xCBD5E1, 0x38BDF8, 0.46, 0.96, 0.45, 0.24)), 'kshar-sheshshayi');
    coil2.rotation.x = Math.PI / 2;
    coil2.position.y = 5.2;
    const nCore = tagMesh(new THREE.Mesh(new THREE.SphereGeometry(12, 24, 18), matStd(0xE2E8F0, 0x38BDF8, 0.92, 1.0, 0.3, 0.16)), 'kshar-sheshshayi');
    nCore.scale.set(1.55, 0.72, 1.0);
    nCore.position.y = 8.4;
    narayanGroup.add(coil1, coil2, nCore);
    lokGroup.add(narayanGroup);

    // ==================================================================
    // 5. FLY-CLOSER 3D PREVIEW VIGNETTES — miniature landmarks + live
    //    animation on every Akshar layer and every Kshar Lok so that
    //    simply zooming in on 3D Cosmos reveals what each realm is about.
    // ==================================================================
    const previewAnims = [];
    let previewT = 0;
    const PM = {};
    function pm(color, em, ei, op) {
      const k = color + '_' + (em || 0) + '_' + (ei === undefined ? 0.3 : ei) + '_' + (op === undefined ? 1 : op);
      if (!PM[k]) PM[k] = matStd(color, em === undefined ? color : em, ei === undefined ? 0.3 : ei, op === undefined ? 1 : op, 0.4, 0.32);
      return PM[k];
    }
    function freshMat(color, em, ei, op) { return matStd(color, em, ei, op === undefined ? 1 : op, 0.4, 0.3); }
    function add(id, geo, mat, x, y, z, parent) {
      const m = tagMesh(new THREE.Mesh(geo, mat), id);
      m.position.set(x, y, z);
      (parent || root).add(m);
      return m;
    }
    function dome(id, x, y, z, r, col, parent) {
      add(id, new THREE.CylinderGeometry(r * 0.9, r, r * 0.9, 14), pm(0xF8FAFC, 0xE2E8F0, 0.12), x, y + r * 0.45, z, parent);
      return add(id, new THREE.SphereGeometry(r * 0.85, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2), pm(col, col, 0.45), x, y + r * 0.9, z, parent);
    }
    function tree(id, x, y, z, s, col, parent) {
      add(id, new THREE.CylinderGeometry(0.35 * s, 0.5 * s, 2.4 * s, 6), pm(0x78350F, 0x3B1D0A, 0.1), x, y + 1.2 * s, z, parent);
      return add(id, new THREE.IcosahedronGeometry(1.9 * s, 0), pm(col, col, 0.22), x, y + 3.2 * s, z, parent);
    }
    function ringOf(n, rad, fn, rz) {
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2;
        fn(Math.cos(a) * rad, Math.sin(a) * (rz === undefined ? rad : rz), a, i);
      }
    }
    function flame(id, x, y, z, s, parent) {
      const f = add(id, new THREE.ConeGeometry(1.1 * s, 3.2 * s, 8), pm(0xF97316, 0xF97316, 0.95, 0.9), x, y + 1.6 * s, z, parent);
      const ph = (x * 0.37 + z * 0.11) % 6;
      previewAnims.push((t) => { f.scale.set(1, 0.75 + 0.35 * Math.abs(Math.sin(t * 7 + ph)), 1); });
      return f;
    }
    function spin(obj, axis, speed) { previewAnims.push((t, dt) => { obj.rotation[axis] += dt * speed; }); return obj; }
    function pulse(mat, base, amp, freq, ph) { previewAnims.push((t) => { mat.emissiveIntensity = base + amp * Math.sin(t * freq + (ph || 0)); }); return mat; }
    function bob(obj, amp, freq, ph) { const y0 = obj.position.y; previewAnims.push((t) => { obj.position.y = y0 + amp * Math.sin(t * freq + (ph || 0)); }); return obj; }
    function hTorus(id, r, tube, mat, x, y, z, parent, sz) {
      const m = add(id, new THREE.TorusGeometry(r, tube, 8, 64), mat, x, y, z, parent);
      m.rotation.x = Math.PI / 2;
      if (sz) m.scale.set(1, sz, 1);
      return m;
    }
    function risingMotes(cx, cy, cz, spread, height, count, color, size, speed) {
      const pos = new Float32Array(count * 3);
      const seeds = [];
      for (let i = 0; i < count; i++) {
        const a = i * 2.399;
        const r = spread * Math.sqrt((i + 0.5) / count);
        seeds.push({ x: cx + Math.cos(a) * r, z: cz + Math.sin(a) * r, p: (i * 0.618) % 1 });
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      const pts = new THREE.Points(g, new THREE.PointsMaterial({ color, size: size || 1.6, transparent: true, opacity: 0.85, depthWrite: false, blending: THREE.AdditiveBlending }));
      root.add(pts);
      previewAnims.push((t) => {
        for (let i = 0; i < count; i++) {
          const s = seeds[i];
          const u = (t * (speed || 0.25) + s.p) % 1;
          pos[i * 3] = s.x + Math.sin(t + i) * 0.6;
          pos[i * 3 + 1] = cy + u * height;
          pos[i * 3 + 2] = s.z + Math.cos(t * 0.8 + i) * 0.6;
        }
        g.attributes.position.needsUpdate = true;
      });
      return pts;
    }

    // ---------------- AKSHAR BRAHMA PREVIEWS ----------------
    // Pad I.1 Turiyatit: twin-domed pavilion + grand golden toran
    (function () {
      const id = 'akshar-sat-swaroop', y = -86;
      add(id, new THREE.BoxGeometry(30, 2.4, 14), pm(0xF8FAFC, 0xE0F2FE, 0.18), 0, y + 1.2, -10);
      dome(id, -7, y + 2.4, -10, 6, 0xD4AF37);
      dome(id, 7, y + 2.4, -10, 6, 0xD4AF37);
      const toran = add(id, new THREE.TorusGeometry(20, 1.0, 8, 40, Math.PI), GOLD_MAT, 0, y, 6);
      toran.scale.set(1, 0.85, 1);
      // Pad I.2 Mahakaran: twin fountains with bobbing plumes
      const y2 = -104;
      [-52, 52].forEach((fx, k) => {
        add(id, new THREE.CylinderGeometry(8, 8.6, 1.2, 8), pm(0x38BDF8, 0x0EA5E9, 0.5, 0.9), fx, y2 + 0.6, 22);
        const plume = add(id, new THREE.ConeGeometry(2.4, 7, 10, 1, true), freshMat(0xE0F2FE, 0x7DD3FC, 0.8, 0.7), fx, y2 + 4.6, 22);
        plume.rotation.x = Math.PI;
        bob(plume, 0.8, 2.6, k * 1.4);
      });
      dome(id, 0, y2, 6, 5, 0xD4AF37);
    })();

    // Pad II Keval Brahma: Paramdham U-canal reflection, 7 vans, elephants, forest
    (function () {
      const id = 'akshar-keval', y = -132.6;
      const water = pulse(freshMat(0x0284C7, 0x38BDF8, 0.6), 0.55, 0.2, 2.1);
      add(id, new THREE.BoxGeometry(96, 0.8, 7), water, 0, y + 0.4, 74);
      add(id, new THREE.BoxGeometry(7, 0.8, 56), water, -48, y + 0.4, 46);
      add(id, new THREE.BoxGeometry(7, 0.8, 56), water, 48, y + 0.4, 46);
      const vanCols = [0x15803D, 0xF97316, 0x7E22CE, 0x84CC16, 0xE11D48, 0xFACC15, 0x10B981];
      vanCols.forEach((c, i) => add(id, new THREE.BoxGeometry(9, 1.2, 44), pm(0x166534, c, 0.25), -36 + i * 12, y + 0.6, 44));
      add(id, new THREE.CylinderGeometry(8, 8, 1.4, 20), pm(0x38BDF8, 0x0EA5E9, 0.5), -48, y + 0.7, 14);
      add(id, new THREE.ConeGeometry(8, 9, 8), pm(0xFBBF24, 0xD4AF37, 0.45), 48, y + 4.5, 14);
      [-66, 66].forEach((ex) => {
        add(id, new THREE.BoxGeometry(9, 6, 5), pm(0xF8FAFC, 0xE2E8F0, 0.2), ex, y + 4, -18);
        add(id, new THREE.BoxGeometry(3, 3, 3), pm(0xF8FAFC, 0xE2E8F0, 0.2), ex + Math.sign(-ex) * 6, y + 5, -18);
      });
      for (let i = 0; i < 22; i++) {
        const a = Math.PI * (1.05 + (i / 21) * 0.9);
        tree(id, Math.cos(a) * 128, y, Math.sin(a) * 128, 1.6, i % 2 ? 0x16A34A : 0x22C55E);
      }
    })();

    // Pad III.1 Sabalik Mahamadi: emerald lotus lake + white waterfall
    (function () {
      const id = 'akshar-sabalik', y = -160.5;
      ringOf(14, 90, (x, z, a, i) => {
        const lotus = add(id, new THREE.ConeGeometry(4, 3.2, 8), pm(0xF472B6, 0xDB2777, 0.4), x * (0.7 + (i % 3) * 0.15), y + 1.6, z * (0.7 + (i % 3) * 0.15));
        lotus.rotation.x = Math.PI;
        bob(lotus, 0.5, 1.7, i);
      });
      const fall = add(id, new THREE.PlaneGeometry(26, 9), pulse(freshMat(0xFFFFFF, 0xBAE6FD, 0.9, 0.85), 0.8, 0.25, 3.2), -26, y + 4.5, -130);
      fall.rotation.y = 0.3;
      add(id, new THREE.DodecahedronGeometry(10, 0), pm(0x334155, 0x166534, 0.15), -26, y + 3, -142);
      dome(id, 20, y, -60, 6, 0xD4AF37);
    })();

    // Pad III.2 Akhand Raas: revolving circle of 16 dancers around golden flute beacon
    (function () {
      const id = 'akshar-sabalik', y = -171.5;
      const raas = new THREE.Group();
      raas.position.set(0, y, 0);
      root.add(raas);
      hTorus(id, 72, 1.2, GOLD_MAT, 0, 0.6, 0, raas);
      const cols = [0x2563EB, 0xF97316, 0x2563EB, 0xDC2626, 0x2563EB, 0xEAB308, 0x2563EB, 0xDB2777];
      ringOf(16, 72, (x, z, a, i) => {
        const d = add(id, new THREE.ConeGeometry(2.2, 5, 10), pm(cols[i % 8], cols[i % 8], 0.5), x, 2.5, z, raas);
        add(id, new THREE.SphereGeometry(1.1, 10, 8), pm(0xFDE68A, 0xFBBF24, 0.4), x, 5.6, z, raas);
        bob(d, 0.4, 2.4, i * 0.4);
      });
      spin(raas, 'y', 0.25);
      add(id, new THREE.CylinderGeometry(3, 6, 7, 16), pulse(freshMat(0xFDE68A, 0xFDE68A, 0.8, 0.8), 0.7, 0.3, 2.1), 0, y + 3.5, 0);
    })();

    // Pad III.3 Braj Lila: S-curve river, Surabhi cows, Kadamba groves
    (function () {
      const id = 'akshar-sabalik', y = -182.4;
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-150, 0, -48), new THREE.Vector3(-64, 0, 44), new THREE.Vector3(18, 0, 58), new THREE.Vector3(88, 0, -16), new THREE.Vector3(150, 0, -52)
      ]);
      const river = add(id, new THREE.TubeGeometry(curve, 48, 7, 6, false), pulse(freshMat(0x0EA5E9, 0x0284C7, 0.5), 0.45, 0.2, 1.6), 0, y + 0.3, 0);
      river.scale.set(1, 0.08, 1);
      [[-30, 10], [-20, 18], [40, 30]].forEach(([cx, cz]) => {
        add(id, new THREE.BoxGeometry(4.5, 3, 2.4), pm(0xF8FAFC, 0xE2E8F0, 0.15), cx, y + 2, cz);
      });
      dome(id, 0, y, -40, 5, 0xD97706);
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * Math.PI * 2;
        tree(id, Math.cos(a) * 158, y, Math.sin(a) * 158, 1.1, 0x15803D);
        add(id, new THREE.SphereGeometry(0.9, 8, 6), pm(0xFBBF24, 0xD97706, 0.4), Math.cos(a) * 158, y + 5, Math.sin(a) * 158 + 1.5);
      }
    })();

    // Pad III.4 Chidananda Lahari: expanding bliss waves + Shivakalyani pink lotus
    (function () {
      const id = 'akshar-sabalik', y = -193.3;
      for (let i = 0; i < 3; i++) {
        const mat = new THREE.MeshBasicMaterial({ color: 0x7DD3FC, transparent: true, opacity: 0.5, side: THREE.DoubleSide, depthWrite: false });
        const wave = add(id, new THREE.RingGeometry(40, 43, 64), mat, -16, y + 0.3, 0);
        wave.rotation.x = -Math.PI / 2;
        previewAnims.push((t) => {
          const p = (t * 0.22 + i / 3) % 1;
          const s = 0.4 + p * 3.6;
          wave.scale.set(s, s, 1);
          mat.opacity = Math.sin(p * Math.PI) * 0.55;
        });
      }
      add(id, new THREE.BoxGeometry(18, 2.8, 9), pm(0x991B1B, 0x7F1D1D, 0.3), -16, y + 1.4, 0);
      const lotus = new THREE.Group();
      lotus.position.set(76, y + 1, 16);
      root.add(lotus);
      ringOf(8, 6, (x, z, a) => {
        const pet = add(id, new THREE.SphereGeometry(4, 10, 8), pm(0xF472B6, 0xEC4899, 0.45), x, 1.5, z, lotus);
        pet.scale.set(0.5, 0.35, 1.0);
        pet.rotation.y = -a;
      });
      add(id, new THREE.OctahedronGeometry(3.6, 1), pm(0xFDE68A, 0xF59E0B, 0.7), 0, 4.5, 0, lotus);
      spin(lotus, 'y', 0.35);
    })();

    // Pad IV.1 Mahakaran reflected Raas crown orbs
    (function () {
      const id = 'akshar-avyakrit';
      const crown = new THREE.Group();
      crown.position.y = -211;
      root.add(crown);
      ringOf(12, 194, (x, z) => add(id, new THREE.SphereGeometry(2.8, 12, 10), pm(0xFDE68A, 0xF59E0B, 0.6), x, 0, z, crown));
      spin(crown, 'y', 0.18);
      // Pad IV.2 Goloka: Kadamba bower ring + river glint
      ringOf(14, 172, (x, z, a, i) => tree(id, x, -223, z, 1.05, i % 2 ? 0x15803D : 0x65A30D));
      // Pad IV.3: pulsing aura halos on 4 islands
      ringOf(4, 160, (x, z, a, i) => {
        const cols = [0x38BDF8, 0xF9A8D4, 0xFFFFFF, 0xFDE047];
        const halo = hTorus(id, 11, 0.7, pulse(freshMat(cols[i], cols[i], 0.7, 0.85), 0.6, 0.35, 1.9, i * 1.57), 0, -226, 0);
        halo.position.set(Math.cos(a + Math.PI / 4) * 160, -216, Math.sin(a + Math.PI / 4) * 160);
        halo.rotation.x = 0;
        halo.lookAt(0, -216, 0);
      });
      // Pad IV.4 Sumangala: counter-rotating Avaran (crimson) & Vikshep (sapphire-gold) bands
      const av = add(id, new THREE.TorusGeometry(15, 1.1, 10, 48), freshMat(0x9F1239, 0x4C1D95, 0.6, 0.85), -138, -239, 0);
      av.rotation.set(0.42, 0, 0.28);
      spin(av, 'y', 0.4);
      const vk = add(id, new THREE.TorusGeometry(21, 1.0, 10, 48), freshMat(0x38BDF8, 0xFBBF24, 0.7, 0.9), -138, -239, 0);
      vk.rotation.set(-0.38, 0, -0.32);
      spin(vk, 'y', -0.55);
      // Pad IV.5 Karan: 7-band rainbow arch with 5 Shakti beacons
      const rb = [0x8B5CF6, 0x3B82F6, 0x06B6D4, 0x22C55E, 0xEAB308, 0xF97316, 0xEF4444];
      const arch = new THREE.Group();
      arch.position.set(0, -248, 118);
      arch.scale.set(1, 0.4, 1);
      root.add(arch);
      rb.forEach((c, i) => add(id, new THREE.TorusGeometry(30 + i * 1.8, 0.85, 8, 48, Math.PI), pulse(freshMat(c, c, 0.7), 0.6, 0.25, 2.2, -i * 0.55), 0, 0, 0, arch));
      [152, 122, 90, 58, 28].forEach((deg, i) => {
        const a = (deg * Math.PI) / 180;
        const b = add(id, new THREE.OctahedronGeometry(i === 2 ? 3.2 : 2.4, 0), pm(0xFEF3C7, 0xFDE047, 0.8), Math.cos(a) * 42, -248 + Math.sin(a) * 42 * 0.4 + 2, 118);
        bob(b, 0.6, 2.0, i * 1.25);
      });
      // Pad IV.6 Kaal-Niranjan: rotating tri-medallion ring + central time-wheel
      const kaal = new THREE.Group();
      kaal.position.y = -255;
      root.add(kaal);
      [[210, 0x38BDF8], [90, 0xFDE68A], [330, 0xA78BFA]].forEach(([deg, c]) => {
        const a = (deg * Math.PI) / 180;
        const med = add(id, new THREE.TorusGeometry(7, 1.0, 8, 28), pm(c, c, 0.6), Math.cos(a) * 94, 0, Math.sin(a) * 94, kaal);
        med.lookAt(0, 0, 0);
        add(id, new THREE.OctahedronGeometry(2.6, 0), pm(c, c, 0.8), Math.cos(a) * 94, 0, Math.sin(a) * 94, kaal);
      });
      spin(kaal, 'y', 0.22);
      const wheel = add(id, new THREE.TorusGeometry(10, 1.0, 8, 32), pm(0x38BDF8, 0x38BDF8, 0.6), 0, -254, 0);
      spin(wheel, 'z', 0.5);
      // Pad IV.7 Par & Apar Pranav: twin lakes + downward conduit feeding Kshar Purush
      const par = add(id, new THREE.CylinderGeometry(60, 60, 0.8, 40, 1, false, Math.PI * 0.5, Math.PI), pm(0x1D4ED8, 0x1E3A8A, 0.5), 0, -266.5, 0);
      par.rotation.y = 0;
      add(id, new THREE.CylinderGeometry(60, 60, 0.8, 40, 1, false, -Math.PI * 0.5, Math.PI), pm(0xFBBF24, 0xD97706, 0.45), 0, -266.5, 0);
      const funnelMat = new THREE.MeshBasicMaterial({ color: 0xFBBF24, transparent: true, opacity: 0.25, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending });
      add(id, new THREE.CylinderGeometry(16, 4.5, 44, 24, 1, true), funnelMat, 0, -290, 0);
      previewAnims.push((t) => { funnelMat.opacity = 0.2 + 0.1 * Math.sin(t * 2.1); });
    })();

    // ---------------- KSHAR 14 + 1 LOK PREVIEWS ----------------
    const LK = {};
    COSMOS_LOKS.forEach((l) => { LK[l.num] = l; });
    function lokTop(n) { return LK[n].y + (LK[n].gold ? 4.2 : 2.7); }
    function P(n, fx, fz) { return [fx * LK[n].rx, fz * LK[n].rz]; }

    // 1. Satya Lok — Brahma (lotus + aura), Vishnu (spinning Sudarshana), Mahesh (Kailash + Trishul + Ganga)
    (function () {
      const l = LK[1], id = l.id, y = l.y;
      const mids = [0, 1, 2].map((s) => (s / 3) * Math.PI * 2 + ((Math.PI * 2) / 3 - 0.1) / 2);
      const at = mids.map((m) => [Math.sin(m) * l.rx * 0.52, Math.cos(m) * l.rz * 0.52]);
      // Brahmapuri: blooming lotus throne + rotating golden aura
      ringOf(8, 7.5, (x, z, a) => {
        const p = add(id, new THREE.SphereGeometry(2.6, 10, 8), pm(0xF472B6, 0xDB2777, 0.4), at[0][0] + x, y + 3.6, at[0][1] + z);
        p.scale.set(0.5, 0.3, 1);
        p.rotation.y = -a;
      });
      const bAura = add(id, new THREE.TorusGeometry(5.2, 0.4, 8, 32), freshMat(0xFDE68A, 0xFBBF24, 0.9), at[0][0], y + 11.5, at[0][1]);
      spin(bAura, 'z', 0.6);
      // Vaikunth: spinning Sudarshana Chakra with spokes
      const chakra = new THREE.Group();
      chakra.position.set(at[1][0], y + 15.2, at[1][1]);
      root.add(chakra);
      add(id, new THREE.TorusGeometry(3.4, 0.5, 8, 32), freshMat(0xFDE68A, 0xF59E0B, 1.0), 0, 0, 0, chakra);
      for (let k = 0; k < 8; k++) {
        const sp = add(id, new THREE.BoxGeometry(0.3, 6.6, 0.3), GOLD_MAT, 0, 0, 0, chakra);
        sp.rotation.z = (k / 8) * Math.PI;
      }
      spin(chakra, 'z', 4.5);
      // Shivpuri: snow Kailash, golden Trishul, flowing Ganga
      const kx = at[2][0] * 1.35, kz = at[2][1] * 1.35;
      add(id, new THREE.ConeGeometry(6, 10, 7), pm(0xF8FAFC, 0xBAE6FD, 0.25), kx, y + 8, kz);
      add(id, new THREE.CylinderGeometry(0.25, 0.25, 9, 6), GOLD_MAT, at[2][0] + 6, y + 7.6, at[2][1]);
      [-1, 0, 1].forEach((k) => add(id, new THREE.ConeGeometry(0.45, 2, 6), GOLD_MAT, at[2][0] + 6 + k * 0.9, y + 12.6, at[2][1]));
      const gMat = pulse(freshMat(0x7DD3FC, 0x38BDF8, 0.8, 0.75), 0.7, 0.3, 4);
      const ganga = add(id, new THREE.CylinderGeometry(0.6, 1.4, 10, 8), gMat, (kx + at[2][0]) / 2, y + 7, (kz + at[2][1]) / 2);
      ganga.rotation.z = 0.5;
    })();

    // 2. Tap Lok — eternal Yajna fire altar, meditating ascetic domes, rising embers
    (function () {
      const n = 2, id = LK[n].id, y = lokTop(n);
      [7, 5.4, 3.8].forEach((s, i) => add(id, new THREE.BoxGeometry(s, 1, s), pm(0xD99B52, 0xC27834, 0.2), 0, y + 0.5 + i, 0));
      flame(id, 0, y + 3, 0, 1.5);
      ringOf(6, 0.62 * LK[n].rx, (x, z) => dome(id, x, y, z * (LK[n].rz / LK[n].rx), 3, 0xFBBF24), 0.62 * LK[n].rx);
      risingMotes(0, y + 3, 0, 4, 10, 40, 0xFB923C, 1.4, 0.35);
    })();

    // 3. Jan Lok — Chatur-Veda crystal sabha, lotus pool, 4 Kumaras with orbiting halos
    (function () {
      const n = 3, id = LK[n].id, y = lokTop(n);
      hTorus(id, 0.5 * LK[n].rx, 2.2, pm(0x22D3EE, 0x06B6D4, 0.5, 0.85), 0, y + 0.3, 0, null, LK[n].rz / LK[n].rx);
      [[-4, -4], [4, -4], [-4, 4], [4, 4]].forEach(([x, z]) => add(id, new THREE.CylinderGeometry(0.5, 0.5, 6, 6), pm(0xE0F2FE, 0xBAE6FD, 0.4), x, y + 3, z));
      dome(id, 0, y + 5.4, 0, 4.4, 0xFEF3C7);
      const kum = new THREE.Group();
      kum.position.set(0, y + 2, 0);
      root.add(kum);
      ringOf(4, 13, (x, z) => {
        add(id, new THREE.SphereGeometry(1.2, 10, 8), pm(0xFDE68A, 0xFBBF24, 0.6), x, 0, z, kum);
        const h = add(id, new THREE.TorusGeometry(1.8, 0.15, 6, 24), pm(0xFEF3C7, 0xFEF3C7, 0.9), x, 1.2, z, kum);
        h.rotation.x = Math.PI / 2;
      });
      spin(kum, 'y', 0.4);
    })();

    // 4. Mahar Lok — Dharmaraj's court: oscillating Scales of Dharma, spinning Dharma-Chakra, Naimittika heat rim
    (function () {
      const n = 4, id = LK[n].id, y = lokTop(n);
      add(id, new THREE.CylinderGeometry(9, 10, 1.6, 8), pm(0xF2E2C2, 0xD9B374, 0.2), 0, y + 0.8, 0);
      add(id, new THREE.CylinderGeometry(0.5, 0.6, 7, 8), GOLD_MAT, 0, y + 5, 4);
      const beam = new THREE.Group();
      beam.position.set(0, y + 8.5, 4);
      root.add(beam);
      add(id, new THREE.BoxGeometry(10, 0.4, 0.4), GOLD_MAT, 0, 0, 0, beam);
      add(id, new THREE.SphereGeometry(1.1, 10, 8), pm(0x7DD3FC, 0x38BDF8, 0.8), -5, -1.6, 0, beam);
      add(id, new THREE.SphereGeometry(1.1, 10, 8), pm(0xFDE68A, 0xFBBF24, 0.8), 5, -1.6, 0, beam);
      previewAnims.push((t) => { beam.rotation.z = Math.sin(t * 0.8) * 0.12; });
      const wheel = add(id, new THREE.TorusGeometry(3.6, 0.35, 8, 32), GOLD_MAT, 0, y + 7.5, -5);
      for (let k = 0; k < 6; k++) { const s = add(id, new THREE.BoxGeometry(0.2, 7, 0.2), GOLD_MAT, 0, 0, 0, wheel); s.rotation.z = (k / 6) * Math.PI; }
      spin(wheel, 'z', 0.6);
      hTorus(id, LK[n].rx * 0.95, 0.9, pulse(freshMat(0xF97316, 0xEA580C, 0.8, 0.9), 0.7, 0.35, 2.4), 0, y + 0.6, 0, null, LK[n].rz / LK[n].rx);
    })();

    // 5. Svar Lok — Indra's golden Vaijayanta palace, glowing Kalpavriksha, drifting clouds, orbiting Vimanas
    (function () {
      const n = 5, id = LK[n].id, y = lokTop(n);
      add(id, new THREE.CylinderGeometry(9, 10, 3, 8), pm(0x1D4ED8, 0x1E3A8A, 0.3), 0, y + 1.5, -6);
      dome(id, 0, y + 3, -6, 6, 0xD4AF37);
      [[-8, -14], [8, -14], [-8, 2], [8, 2]].forEach(([x, z]) => dome(id, x, y + 3, z, 2.2, 0xFBBF24));
      const kalpa = add(id, new THREE.IcosahedronGeometry(4, 1), pulse(freshMat(0x22C55E, 0xFBBF24, 0.6), 0.5, 0.3, 1.8), 0.5 * LK[n].rx, y + 6, -0.3 * LK[n].rz);
      add(id, new THREE.CylinderGeometry(0.6, 0.9, 4, 6), pm(0x92400E, 0x78350F, 0.2), kalpa.position.x, y + 2, kalpa.position.z);
      add(id, new THREE.BoxGeometry(5, 4, 3), pm(0xF8FAFC, 0xE2E8F0, 0.2), -0.5 * LK[n].rx, y + 2, 0.3 * LK[n].rz);
      const clouds = new THREE.Group();
      clouds.position.y = y + 1.5;
      root.add(clouds);
      ringOf(12, LK[n].rx * 0.98, (x, z) => {
        const c = add(id, new THREE.SphereGeometry(4.5, 10, 8), pm(0xFFFFFF, 0xFEF3C7, 0.25, 0.85), x, 0, z * (LK[n].rz / LK[n].rx), clouds);
        c.scale.set(1.4, 0.5, 1);
      });
      spin(clouds, 'y', 0.05);
      const vim = new THREE.Group();
      vim.position.y = y + 9;
      root.add(vim);
      [0, Math.PI].forEach((a) => { const v = add(id, new THREE.ConeGeometry(1.6, 3.4, 6), GOLD_MAT, Math.cos(a) * 40, 0, Math.sin(a) * 30, vim); v.rotation.z = Math.PI / 2; });
      spin(vim, 'y', 0.3);
    })();

    // 6. Bhuvar Lok — Pitriloka silver court, orbiting Surya & Chandra chariots, twinkling 27 Nakshatras
    (function () {
      const n = 6, id = LK[n].id, y = lokTop(n), rr = LK[n].rz / LK[n].rx;
      dome(id, 0, y, 0, 5, 0xE2E8F0);
      const orb = new THREE.Group();
      orb.position.y = y + 6;
      orb.scale.set(1, 1, rr);
      root.add(orb);
      add(id, new THREE.SphereGeometry(3, 16, 12), freshMat(0xFDE047, 0xF59E0B, 1.0), LK[n].rx * 0.55, 0, 0, orb);
      const moonOrb = new THREE.Group();
      moonOrb.position.y = y + 8;
      moonOrb.scale.set(1, 1, rr);
      root.add(moonOrb);
      add(id, new THREE.SphereGeometry(2.2, 14, 10), freshMat(0xE0F2FE, 0x7DD3FC, 0.8), -LK[n].rx * 0.78, 0, 0, moonOrb);
      spin(orb, 'y', 0.35);
      spin(moonOrb, 'y', 0.5);
      hTorus(id, LK[n].rx * 0.55, 0.3, pm(0xD4AF37, 0xD4AF37, 0.4), 0, y + 6, 0, null, rr);
      hTorus(id, LK[n].rx * 0.78, 0.25, pm(0xE2E8F0, 0x7DD3FC, 0.4), 0, y + 8, 0, null, rr);
      const sp = new Float32Array(27 * 3);
      ringOf(27, LK[n].rx * 0.92, (x, z, a, i) => { sp[i * 3] = x; sp[i * 3 + 1] = y + 10; sp[i * 3 + 2] = z; }, LK[n].rz * 0.92);
      const sg = new THREE.BufferGeometry();
      sg.setAttribute('position', new THREE.BufferAttribute(sp, 3));
      const starMat = new THREE.PointsMaterial({ color: 0xBAE6FD, size: 3, transparent: true, opacity: 0.9, depthWrite: false, blending: THREE.AdditiveBlending });
      root.add(new THREE.Points(sg, starMat));
      previewAnims.push((t) => { starMat.size = 2.4 + 1.2 * Math.abs(Math.sin(t * 2.3)); });
    })();

    // 7. Bhu Lok — orbiting Sun & Moon over Saptadweepa + Meru
    (function () {
      const n = 7, id = LK[n].id, y = lokTop(n), rr = LK[n].rz / LK[n].rx;
      const sunG = new THREE.Group();
      sunG.position.y = y + 11;
      sunG.scale.set(1, 1, rr);
      root.add(sunG);
      add(id, new THREE.SphereGeometry(3.4, 16, 12), freshMat(0xFDE047, 0xF59E0B, 1.1), LK[n].rx * 0.82, 0, 0, sunG);
      add(id, new THREE.SphereGeometry(2.3, 14, 10), freshMat(0xE0F2FE, 0x7DD3FC, 0.8), -LK[n].rx * 0.82, 0, 0, sunG);
      spin(sunG, 'y', -0.3);
      [0, 1, 2, 3].forEach((k) => {
        const a = (k / 4) * Math.PI * 2;
        const rib = add(id, new THREE.PlaneGeometry(1.6, 9), freshMat(0x7DD3FC, 0x38BDF8, 0.8, 0.8), Math.cos(a) * 4, y + 9, Math.sin(a) * 4);
        rib.rotation.y = -a;
      });
    })();

    // 8. Atal — Balasura's jeweled ruby-gold Bila-svarga Maya citadel, 24 orbiting maya prisms, 4 golden-crimson elixir basins (ZERO volcanoes/lava!)
    (function () {
      const n = 8, id = LK[n].id, y = lokTop(n), rr = LK[n].rz / LK[n].rx;
      add(id, new THREE.CylinderGeometry(9, 11, 3, 8), pm(0x3B0722, 0x6B0F2A, 0.35), 0, y + 1.5, 0);
      dome(id, 0, y + 3, 0, 5.5, 0xD4A23A);
      const maya = new THREE.Group();
      maya.position.y = y + 9;
      root.add(maya);
      const myMat = pulse(freshMat(0xF43F5E, 0xE11D48, 0.9), 0.8, 0.35, 2.4);
      ringOf(24, 18, (x, z) => add(id, new THREE.OctahedronGeometry(1.1, 0), myMat, x, 0, z, maya));
      spin(maya, 'y', 0.35);
      ringOf(4, LK[n].rx * 0.55, (x, z) => add(id, new THREE.CylinderGeometry(5, 5, 0.6, 16), pm(0x9D174D, 0xFBBF24, 0.55), x, y + 0.3, z * rr));
      risingMotes(0, y + 1, 0, LK[n].rx * 0.6, 11, 42, 0xF472B6, 1.35, 0.25);
    })();

    // 9. Vital — Hatakeshwar golden shikhara, Shivalingam, flowing molten Hataki river
    (function () {
      const n = 9, id = LK[n].id, y = lokTop(n), rr = LK[n].rz / LK[n].rx;
      add(id, new THREE.CylinderGeometry(7, 8, 2.4, 8), pm(0x18131B, 0x261D2B, 0.2), 0, y + 1.2, -4);
      add(id, new THREE.ConeGeometry(5, 10, 8), GOLD_MAT, 0, y + 7.4, -4);
      add(id, new THREE.CylinderGeometry(1, 1.1, 2.2, 16), pm(0x1E1B2E, 0xD4AF37, 0.2), 0, y + 3.5, 4);
      const river = hTorus(id, LK[n].rx * 0.6, 1.6, pulse(freshMat(0xFBBF24, 0xD97706, 0.9), 0.75, 0.3, 1.6), 0, y + 0.4, 0, null, rr);
      river.geometry.dispose();
      river.geometry = new THREE.TorusGeometry(LK[n].rx * 0.6, 1.6, 8, 48, Math.PI * 1.3);
      risingMotes(0, y + 1, 0, LK[n].rx * 0.55, 8, 36, 0xFDE68A, 1.3, 0.25);
    })();

    // 10. Sutal — King Bali's emerald palace, Lord Vamana at the gate with golden halo, 4 fountains
    (function () {
      const n = 10, id = LK[n].id, y = lokTop(n), rr = LK[n].rz / LK[n].rx;
      add(id, new THREE.CylinderGeometry(8, 9, 2.4, 8), pm(0x047857, 0x064E3B, 0.3), 0, y + 1.2, -4);
      dome(id, 0, y + 2.4, -4, 5.5, 0x059669);
      const gz = LK[n].rz * 0.75;
      [-5, 5].forEach((gx) => add(id, new THREE.BoxGeometry(2, 9, 2), pm(0x047857, 0xD4AF37, 0.3), gx, y + 4.5, gz));
      add(id, new THREE.BoxGeometry(12, 1.2, 1.6), GOLD_MAT, 0, y + 9.5, gz);
      add(id, new THREE.CylinderGeometry(0.7, 1.1, 3.6, 8), pm(0xFBBF24, 0xF59E0B, 0.5), 0, y + 1.8, gz + 3);
      add(id, new THREE.SphereGeometry(0.8, 10, 8), pm(0x3B82F6, 0x1D4ED8, 0.4), 0, y + 4.2, gz + 3);
      const halo = add(id, new THREE.TorusGeometry(1.8, 0.2, 6, 24), freshMat(0xFDE68A, 0xFBBF24, 1.0), 0, y + 4.4, gz + 2.4);
      spin(halo, 'z', 0.8);
      ringOf(4, LK[n].rx * 0.5, (x, z, a, i) => {
        const f = add(id, new THREE.ConeGeometry(1.4, 4, 8, 1, true), freshMat(0x5EEAD4, 0x14B8A6, 0.7, 0.8), x, y + 2, z * rr);
        f.rotation.x = Math.PI;
        bob(f, 0.5, 3, i);
        tree(id, x * 1.4, y, z * rr * 1.4, 0.9, 0x16A34A);
      });
    })();

    // 11. Talatal — Mayasura's 3 counter-rotating Tripura rings (gold, silver, iron) + spinning orrery
    (function () {
      const n = 11, id = LK[n].id, y = lokTop(n);
      add(id, new THREE.CylinderGeometry(6, 7, 3, 8), pm(0x1E1B4B, 0x312E81, 0.4), 0, y + 1.5, 0);
      const rings = [[LK[n].rx * 0.55, 0xC8923B, 3, 0.25], [LK[n].rx * 0.4, 0xCBD5E1, 5, -0.18], [LK[n].rx * 0.26, 0x475569, 7, 0.1]];
      rings.forEach(([r, c, h, s]) => {
        const g = new THREE.Group();
        g.position.y = y + h;
        g.rotation.z = 0.15;
        root.add(g);
        hTorus(id, r, 0.8, pm(c, c, 0.4), 0, 0, 0, g);
        ringOf(6, r, (x, z) => add(id, new THREE.BoxGeometry(1.6, 2.2, 1.6), pm(c, c, 0.4), x, 1, z, g));
        spin(g, 'y', s);
      });
      const orr = new THREE.Group();
      orr.position.y = y + 9;
      root.add(orr);
      const o1 = add(id, new THREE.TorusGeometry(3, 0.2, 6, 24), pm(0x22D3EE, 0x22D3EE, 0.8), 0, 0, 0, orr);
      const o2 = add(id, new THREE.TorusGeometry(2.3, 0.2, 6, 24), pm(0xC084FC, 0xC084FC, 0.8), 0, 0, 0, orr);
      o2.rotation.x = Math.PI / 2;
      spin(o1, 'x', 0.9);
      spin(orr, 'y', 0.5);
    })();

    // 12. Mahatal — Kadru's many-hooded Nagas: undulating serpent arches, pulsing jewel manis
    (function () {
      const n = 12, id = LK[n].id, y = lokTop(n), rr = LK[n].rz / LK[n].rx;
      dome(id, 0, y, 0, 4.5, 0x0F766E);
      const maniMat = pulse(freshMat(0xFF2A5F, 0xF43F5E, 1.0), 0.8, 0.45, 2.1);
      ringOf(4, LK[n].rx * 0.5, (x, z, a, i) => {
        const arch = add(id, new THREE.TorusGeometry(4.2, 0.8, 8, 24, Math.PI), pm(0x14B8A6, 0x0D9488, 0.4), x, y, z * rr);
        arch.rotation.y = -a + Math.PI / 2;
        bob(arch, 0.5, 1.15, i);
        add(id, new THREE.SphereGeometry(0.7, 10, 8), maniMat, x, y + 4.8, z * rr);
      });
      ringOf(5, 2.6, (x, z) => {
        const hood = add(id, new THREE.SphereGeometry(1.4, 10, 8), pm(0x0F766E, 0x14B8A6, 0.4), x, y + 9.5, z * 0.4 - 1);
        hood.scale.set(0.8, 1.2, 0.3);
      });
    })();

    // 13. Rasatal — Nivatakavacha red-sandstone & bronze fortress, torchlit watchtowers, carved chariot patrol ring (ZERO lava!)
    (function () {
      const n = 13, id = LK[n].id, y = lokTop(n), rr = LK[n].rz / LK[n].rx;
      hTorus(id, LK[n].rx * 0.62, 1.4, pm(0x5C2D16, 0x7C2D12, 0.25), 0, y + 1.2, 0, null, rr);
      ringOf(6, LK[n].rx * 0.62, (x, z) => {
        add(id, new THREE.CylinderGeometry(1.8, 2.2, 7, 8), pm(0x7C2D12, 0x451A03, 0.22), x, y + 3.5, z * rr);
        flame(id, x, y + 7, z * rr, 0.7);
      });
      hTorus(id, LK[n].rx * 0.38, 1.1, pm(0x92400E, 0xB45309, 0.35), 0, y + 0.35, 0, null, rr);
      add(id, new THREE.CylinderGeometry(3, 4.5, 10, 8), pm(0x5C2D16, 0x9A3412, 0.28), 0, y + 5, -2);
      risingMotes(0, y + 1, 0, LK[n].rx * 0.4, 8, 28, 0xFBBF24, 1.1, 0.25);
    })();

    // 14. Patal — Vasuki's crystal Bhogavati: twinkling amethyst/sapphire spires, 7-hooded crest, glowing portal to Narayan
    (function () {
      const n = 14, id = LK[n].id, y = lokTop(n), rr = LK[n].rz / LK[n].rx;
      ringOf(12, LK[n].rx * 0.62, (x, z, a, i) => {
        const c = i % 2 ? 0xA855F7 : 0x38BDF8;
        const sp = add(id, new THREE.ConeGeometry(1.4, 6 + (i % 3) * 2, 5), pulse(freshMat(c, c, 0.7), 0.6, 0.4, 2 + (i % 4) * 0.5, i), x, y + 3.5, z * rr);
        sp.rotation.y = a;
      });
      hTorus(id, 6, 0.9, pulse(freshMat(0x38BDF8, 0x38BDF8, 1.0), 0.8, 0.4, 1.2), 0, y + 0.4, 0);
      [-3, -2, -1, 0, 1, 2, 3].forEach((k) => {
        const hood = add(id, new THREE.SphereGeometry(1.5, 10, 8), pm(0x4C1D95, 0x7C3AED, 0.4), k * 1.6, y + 6 + (3 - Math.abs(k)) * 0.5, -8);
        hood.scale.set(0.7, 1.3, 0.3);
      });
      add(id, new THREE.OctahedronGeometry(1, 1), freshMat(0xE0F2FE, 0xE0F2FE, 1.4), 0, y + 8.6, -7.6);
    })();

    // +1 Sheshshayi Narayan — 5-hooded Shesha canopy + expanding cosmic-ocean ripples
    (function () {
      const id = 'kshar-sheshshayi';
      [-2, -1, 0, 1, 2].forEach((k) => {
        const hood = add(id, new THREE.SphereGeometry(4, 12, 10), pm(0xD4AF37, 0xD4AF37, 0.45), -24 + k * 0.5, -640 + (2 - Math.abs(k)) * 1.6, k * 5.5);
        hood.scale.set(0.4, 1.3, 0.9);
      });
      for (let i = 0; i < 3; i++) {
        const mat = new THREE.MeshBasicMaterial({ color: 0x38BDF8, transparent: true, opacity: 0.4, side: THREE.DoubleSide, depthWrite: false });
        const rip = add(id, new THREE.RingGeometry(36, 38, 64), mat, 0, -652, 0);
        rip.rotation.x = -Math.PI / 2;
        previewAnims.push((t) => {
          const p = (t * 0.18 + i / 3) % 1;
          const s = 1 + p * 1.8;
          rip.scale.set(s, s, 1);
          mat.opacity = Math.sin(p * Math.PI) * 0.45;
        });
      }
    })();

    return {
      root,
      aksharGroup,
      ksharOriginGroup,
      lokGroup,
      clickableMeshes,
      setAksharCutaway(on) {
        aksharCutawayItems.forEach((it) => { it.mesh.geometry = on ? it.cutGeo : it.fullGeo; });
      },
      animate(dt) {
        previewT += dt;
        if (root.visible) {
          for (let i = 0; i < previewAnims.length; i++) previewAnims[i](previewT, dt);
        }
        chaturvyuhaGroup.rotation.y += dt * 0.32;
        brahmandaSwarm.rotation.y -= dt * 0.08;
        narayanGroup.rotation.y += dt * 0.18;
      }
    };
  }

  global.ParamdhamCosmos3D = {
    COSMOS_LOKS,
    COSMOS_LANDMARKS,
    buildCosmosRealms3D
  };
})(window);
