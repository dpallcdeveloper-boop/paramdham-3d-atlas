/* ============================================================================
 * Ultra-Detailed Museum-Grade Fine-PBR 3D Realm: AKSHAR BRAHMA (Chatushpad Vibhuti)
 * Built lazily on first "Enter Akshar Brahma" for silky 60fps LOD performance!
 * Grounded in Traditional & B&W Architectural Plates:
 *   - plate-bw-satswaroop.jpg (Pad I: Turiyatit & Mahakaran twin pavilions, toran,
 *     2 animated marble fountains, central celestial music courtyard)
 *   - plate-bw-keval-sabalik.jpg & plate-trad-keval-sabalik.jpg
 *     (Pad II: Keval Brahma + Anand Yogmaya twin-arch pavilion, white-elephant &
 *     peacock plinths, lush fine-leaf forest, 3D miniature Paramdham/Yamuna/7-Vans/
 *     Hindole reflection; Pad III: 4 individually sliceable Sabalik worlds)
 *   - plate-trad-avyakrit.jpg (Pad IV: 7 sliceable Avyakrit worlds — Sunlit Raas &
 *     Goloka, 4 Island Palaces, Sumangala + Avaran/Vikshep + sage sanctuaries,
 *     7-Band Rainbow Arch + 5 Shaktis, Snow-Capped Kaal-Niranjan + 3 Medallions,
 *     Twin Par & Apar Pranav Sacred Lakes with 5-Veda/Gayatri & Rohini Shakti)
 * ============================================================================ */
(function (global) {
  'use strict';

  // NOTE: Index 2 MUST remain 'ak-keval' (sliceIdx: 1) so Enter Akshar opens on Pad II Keval Brahma.
  const AKSHAR_ZONES = [
    { id: 'ak-all', sliceIdx: 99, hi: 'अक्षर ब्रह्म — संपूर्ण दर्शन (Full Stack)', en: 'Full Akshar Chatushpad Stack (All 4 Pads)', cam: { tx: 0, ty: 14, tz: 0, r: 325, theta: 0.34, phi: 1.02 } },
    { id: 'ak-sat', sliceIdx: 0, hi: 'पाद 1 — सत्स्वरूप — विष्णु (अहंकार · तुरीयातीत व महाकारण)', en: 'Pad I: Satswaroop — Vishnu (Ahankar · Turiyatit & Mahakaran)', cam: { tx: 0, ty: 105, tz: 4, r: 108, theta: 0.26, phi: 0.80 } },
    { id: 'ak-keval', sliceIdx: 1, hi: 'पाद 2 — केवल ब्रह्म (बुद्धि · सिंहासन व प्रतिबिंब)', en: 'Pad II: Keval Brahma (Buddhi · Divya Brahmapur & Anand Yogmaya)', cam: { tx: 0, ty: 77, tz: 4, r: 106, theta: 0.22, phi: 0.78 } },
    { id: 'ak-sabalik-lake', sliceIdx: 2, hi: 'पाद 3.1 — सबलिक ब्रह्म (चित्त · कमल सरोवर व झरना)', en: 'Pad III.1: Sabalik Brahma (Chitta · Emerald Lotus Lake & Waterfall)', cam: { tx: 0, ty: 51, tz: 2, r: 118, theta: 0.22, phi: 0.76 } },
    { id: 'ak-sabalik-raas', sliceIdx: 3, hi: 'पाद 3.2 — सबलिक अखंड रास (चांदनी वन व रास मंडल)', en: 'Pad III.2: Sabalik — Akhand Raas Moonlit Mandala', cam: { tx: 0, ty: 37, tz: 0, r: 116, theta: 0.28, phi: 0.76 } },
    { id: 'ak-sabalik-braj', sliceIdx: 4, hi: 'पाद 3.3 — सबलिक ब्रजलीला (कदम्ब वन व सरिता)', en: 'Pad III.3: Sabalik — Braj Lila Meadow & Winding River', cam: { tx: 0, ty: 22, tz: 0, r: 118, theta: 0.28, phi: 0.76 } },
    { id: 'ak-sabalik-chid', sliceIdx: 5, hi: 'पाद 3.4 — चिदानन्द लहरी व शिवकल्याणी शक्ति', en: 'Pad III.4: Chidananda Lahari & Shivakalyani Shakti', cam: { tx: 0, ty: 8, tz: 2, r: 118, theta: 0.22, phi: 0.76 } },
    { id: 'ak-avy-raas', sliceIdx: 5.5, hi: 'पाद 4.1–4.2 — अव्याकृत (मनस्वरूप · रास घाटी व गोलोक)', en: 'Pad IV.1–2: Avyakrit (Manaswaroop · Sunlit Raas & Goloka)', cam: { tx: 0, ty: -6, tz: 0, r: 122, theta: 0.24, phi: 0.76 } },
    { id: 'ak-avy-islands', sliceIdx: 6, hi: 'पाद 4.3 — अव्याकृत (चार द्वीप · विष्णु / नित्य वैकुंठ)', en: 'Pad IV.3: Avyakrit — 4 Island Palaces (Vishnu / Vaikunth / Shwet / Pushkar)', cam: { tx: 0, ty: -20, tz: 4, r: 126, theta: 0.14, phi: 0.74 } },
    { id: 'ak-avy-sumangala', sliceIdx: 7, hi: 'पाद 4.4 — सुमंगला शक्ति (आवरण व विक्षेप)', en: 'Pad IV.4: Sumangala Shakti (Avaran, Vikshep & Sages)', cam: { tx: 0, ty: -36, tz: 2, r: 120, theta: 0.18, phi: 0.78 } },
    { id: 'ak-avy-rainbow', sliceIdx: 8, hi: 'पाद 4.5 — इंद्रधनुषी 7 शून्य, 5 शक्तियाँ व सप्तम बहिश्त महर्षि', en: 'Pad IV.5: 7-Band Rainbow Voids, 5 Shaktis & 7th Bahisht Maharshis', cam: { tx: 0, ty: -42, tz: 0, r: 132, theta: 0.14, phi: 1.06 } },
    { id: 'ak-avy-kaal', sliceIdx: 9, hi: 'पाद 4.6 — काल-निरंजन (शिव स्वरूप · हिम पर्वत व 3 मंडल)', en: 'Pad IV.6: Kaal-Niranjan (Shiva · Snow-Capped Range & 3 Medallions)', cam: { tx: 0, ty: -64, tz: 4, r: 124, theta: 0.16, phi: 0.86 } },
    { id: 'ak-avy-pranav', sliceIdx: 10, hi: 'पाद 4.7 — पर प्रणव (गायत्री / 5 वेद) व अपर प्रणव (रोहिनी)', en: 'Pad IV.7: Par Pranav (Gayatri · 5 Vedas) & Apar Pranav (Rohini Shakti)', cam: { tx: 0, ty: -84, tz: 2, r: 112, theta: 0.18, phi: 0.76 } }
  ];

  const AKSHAR_LABELS = [
    { sliceIdx: 0, text: 'Satswaroop — Vishnu · Turiyatit (Ahankar · Plate 6: खु. 5/14)', pos: [0, 129, -14], color: '#38bdf8' },
    { sliceIdx: 0, text: 'Satswaroop — Vishnu · Mahakaran (Ishwari Srishti · 2 Fountains)', pos: [0, 111, 2], color: '#fbbf24' },
    { sliceIdx: 0, text: 'Celestial Music Courtyard (Sangeet Chowk)', pos: [0, 102, 20], color: '#f472b6' },
    { sliceIdx: 1, text: 'Keval Brahma (Buddhi) & Anand Yogmaya · Divya Brahmapur', pos: [0, 91, -14], color: '#fbbf24' },
    { sliceIdx: 1, text: 'Miniature Paramdham · Yamuna · 7-Vans · Hindole Reflection', pos: [0, 79, 14], color: '#38bdf8' },
    { sliceIdx: 2, text: 'Sabalik Brahma (Chitta) · सबलिक ब्रह्म का धाम', pos: [0, 63, -17], color: '#fbbf24' },
    { sliceIdx: 2, text: 'Sabalik Emerald Lotus Lake (Mahamadi / Bhauramayi · 24 Lotuses)', pos: [0, 53, 12], color: '#2dd4bf' },
    { sliceIdx: 2, text: 'Sacred Waterfall Cascade & Mist', pos: [-26, 62, -32], color: '#7dd3fc' },
    { sliceIdx: 3, text: 'Sabalik — Akhand Raas Mandala & Lantern Ring (4th Abbal)', pos: [0, 46, 0], color: '#fbbf24' },
    { sliceIdx: 4, text: 'Sabalik — Braj Lila Meadow, Winding River & Kadamba Groves (5th Abbal)', pos: [0, 31, 0], color: '#4ade80' },
    { sliceIdx: 5, text: 'Chidananda Lahari — Vishnu (Bliss Waves Sanctuary)', pos: [-6, 18, 0], color: '#38bdf8' },
    { sliceIdx: 5, text: 'Shivakalyani Shakti — Parvati Pink-Lotus Shrine', pos: [26, 15, 6], color: '#f472b6' },
    { sliceIdx: 5.5, text: 'Avyakrit (Manaswaroop) · Sunlit Raas Valley & Goloka Hills', pos: [0, 4, 0], color: '#fde047' },
    { sliceIdx: 6, text: '1. Vishnu Lok (Vishnu)', pos: [-34, -6, 0], color: '#fbbf24' },
    { sliceIdx: 6, text: '2. Nitya Vaikunth [Plate 3: शिव लोक]', pos: [-11, -6, 16], color: '#38bdf8' },
    { sliceIdx: 6, text: '3. Shwet Dweep (Vishnu)', pos: [11, -6, 16], color: '#f8fafc' },
    { sliceIdx: 6, text: '4. Pushkar Dweep (Vishnu)', pos: [34, -6, 0], color: '#f472b6' },
    { sliceIdx: 7, text: 'Sumangala Shakti (Lakshmi) Pavilion · प्र. हिं. 24/12', pos: [0, -22, 0], color: '#fbbf24' },
    { sliceIdx: 7, text: 'Avaran Shakti Tower', pos: [-24, -18, 0], color: '#94a3b8' },
    { sliceIdx: 7, text: 'Vikshep Shakti Tower', pos: [24, -18, 0], color: '#f59e0b' },
    { sliceIdx: 8, text: '7th Bahisht Maharshis · 7-Band Rainbow Arch & 5 Shaktis', pos: [0, -4, 0], color: '#f472b6' },
    { sliceIdx: 9, text: 'Kaal-Niranjan (Shiva) · Snow-Capped Alpine Range', pos: [0, -46, -24], color: '#e2e8f0' },
    { sliceIdx: 9, text: 'Adhyatma · Adhidaiv · Adhibhut Medallions', pos: [0, -52, 14], color: '#38bdf8' },
    { sliceIdx: 10, text: 'Par Pranav · Gayatri (Saraswati · 5 Vedas · 8th Bahisht)', pos: [-17, -72, 0], color: '#fbbf24' },
    { sliceIdx: 10, text: 'Apar Pranav · Rohini Shakti (Parvati → Kshar)', pos: [17, -72, 0], color: '#f472b6' }
  ];

  function seeded(s) {
    const x = Math.sin(s * 127.1 + 311.7) * 43758.5453;
    return x - Math.floor(x);
  }

  function makeCanvasTex(THREE, w, h, repX, repY, fn, isColor) {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    fn(c.getContext('2d'), w, h);
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(repX, repY);
    t.anisotropy = 4;
    if (isColor !== false && THREE.sRGBEncoding) t.encoding = THREE.sRGBEncoding;
    return t;
  }

  // Paramdham-grade procedural fine-leaf cluster alpha-cutout texture (210 pointed leaves + twigs)
  function createLeafClusterTexture(THREE) {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext('2d');
    ctx.clearRect(0, 0, 256, 256);

    // Fine radiating twigs
    ctx.strokeStyle = 'rgba(72, 46, 26, 0.85)';
    ctx.lineCap = 'round';
    for (let b = 0; b < 9; b++) {
      const ang = (b / 9) * Math.PI * 2 + seeded(b * 7.3) * 0.4;
      ctx.lineWidth = 2.3;
      ctx.beginPath();
      ctx.moveTo(128, 134);
      ctx.quadraticCurveTo(
        128 + Math.cos(ang + 0.25) * 46,
        132 + Math.sin(ang + 0.25) * 46,
        128 + Math.cos(ang) * 95,
        128 + Math.sin(ang) * 95
      );
      ctx.stroke();
    }

    // 215 crisp pointed leaves with natural air gaps, sunlit shade variation & midrib veins
    for (let i = 0; i < 215; i++) {
      const rNorm = Math.pow(seeded(i * 11.7 + 1.3), 0.62);
      const ang = seeded(i * 5.9 + 2.1) * Math.PI * 2;
      const dist = rNorm * 104;
      const lx = 128 + Math.cos(ang) * dist;
      const ly = 128 + Math.sin(ang) * dist;
      const leafLen = 9 + seeded(i * 3.7) * 9.5;
      const leafWid = leafLen * (0.34 + seeded(i * 8.1) * 0.16);
      const rot = ang + (seeded(i * 13.1) - 0.5) * 1.15;

      // Neutral sunlit silver-green so material tinting works across emerald, moonlit, and Kadamba palettes
      const shade = Math.round(145 + (1 - rNorm * 0.28) * 66 + (seeded(i * 17.3) - 0.5) * 44);
      const gVal = Math.min(255, shade + 20);
      const bVal = Math.max(92, shade - 16);
      ctx.save();
      ctx.translate(lx, ly);
      ctx.rotate(rot);
      ctx.fillStyle = `rgb(${shade},${gVal},${bVal})`;
      ctx.beginPath();
      ctx.moveTo(-leafLen * 0.5, 0);
      ctx.quadraticCurveTo(0, -leafWid, leafLen * 0.55, 0);
      ctx.quadraticCurveTo(0, leafWid, -leafLen * 0.5, 0);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = 'rgba(255,255,255,0.22)';
      ctx.lineWidth = 0.7;
      ctx.beginPath();
      ctx.moveTo(-leafLen * 0.35, 0);
      ctx.lineTo(leafLen * 0.4, 0);
      ctx.stroke();
      ctx.restore();
    }

    const tex = new THREE.CanvasTexture(c);
    if (THREE.sRGBEncoding) tex.encoding = THREE.sRGBEncoding;
    tex.anisotropy = 4;
    return tex;
  }

  // 5-plane crossed leafy branch BufferGeometry (crisp organic fine-leaf canopy from any 3D angle)
  function createFoliageClusterGeometry(THREE) {
    const planes = [
      { w: 3.4, h: 3.4, rx: 0.12, ry: 0.0, rz: 0.05, ox: 0, oy: 0.1, oz: 0 },
      { w: 3.3, h: 3.3, rx: -0.1, ry: Math.PI / 3, rz: -0.06, ox: 0.08, oy: 0.0, oz: -0.05 },
      { w: 3.3, h: 3.3, rx: 0.14, ry: (2 * Math.PI) / 3, rz: 0.04, ox: -0.08, oy: 0.05, oz: 0.06 },
      { w: 3.1, h: 3.1, rx: Math.PI / 2 - 0.22, ry: 0.35, rz: 0, ox: 0, oy: 0.62, oz: 0 },
      { w: 2.9, h: 2.9, rx: Math.PI / 2 + 0.18, ry: 1.4, rz: 0, ox: 0, oy: -0.36, oz: 0 }
    ];
    const positions = [];
    const normals = [];
    const uvs = [];
    const indices = [];
    const dummy = new THREE.Object3D();
    const v = new THREE.Vector3();
    const n = new THREE.Vector3();
    const normalMat = new THREE.Matrix3();
    let vOffset = 0;

    planes.forEach((p) => {
      const pg = new THREE.PlaneGeometry(p.w, p.h);
      dummy.position.set(p.ox, p.oy, p.oz);
      dummy.rotation.set(p.rx, p.ry, p.rz);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      normalMat.getNormalMatrix(dummy.matrix);

      const posAttr = pg.attributes.position;
      const normAttr = pg.attributes.normal;
      const uvAttr = pg.attributes.uv;
      for (let i = 0; i < posAttr.count; i++) {
        v.fromBufferAttribute(posAttr, i).applyMatrix4(dummy.matrix);
        positions.push(v.x, v.y, v.z);
        n.fromBufferAttribute(normAttr, i).applyMatrix3(normalMat).normalize();
        normals.push(n.x, n.y, n.z);
        uvs.push(uvAttr.getX(i), uvAttr.getY(i));
      }
      const idxAttr = pg.index;
      for (let i = 0; i < idxAttr.count; i++) {
        indices.push(idxAttr.getX(i) + vOffset);
      }
      vOffset += posAttr.count;
      pg.dispose();
    });

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geo.setIndex(indices);
    return geo;
  }

  function createGlowSpriteTex(THREE) {
    const c = document.createElement('canvas');
    c.width = 64;
    c.height = 64;
    const ctx = c.getContext('2d');
    const g = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(0.35, 'rgba(255,250,235,0.75)');
    g.addColorStop(0.7, 'rgba(200,235,255,0.22)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 64, 64);
    const t = new THREE.CanvasTexture(c);
    if (THREE.sRGBEncoding) t.encoding = THREE.sRGBEncoding;
    return t;
  }

  function buildDetailedAksharRealm(THREE) {
    const root = new THREE.Group();
    root.name = 'DetailedAksharRealm';

    const animatedFloats = [];
    const animatedSpins = [];
    const animatedPulses = [];
    const animatedFountains = [];
    const animatedWaves = [];
    const animatedParticles = [];
    const animatedRainbows = [];
    const clickable = [];

    function tag(obj, landmarkId) {
      obj.traverse((c) => {
        if (c.isMesh && !c.userData.skipClick) {
          c.userData.cosmosLandmarkId = landmarkId;
          clickable.push(c);
        }
      });
      return obj;
    }

    // =========================================================================
    // 1. PROCEDURAL MUSEUM-GRADE PBR TEXTURES & SHARED GEOMETRIES
    // =========================================================================
    const marbleTex = makeCanvasTex(THREE, 256, 256, 3, 3, (ctx, s) => {
      ctx.fillStyle = '#faf7f2';
      ctx.fillRect(0, 0, s, s);
      for (let i = 0; i < 48; i++) {
        ctx.strokeStyle = i % 5 === 0
          ? `rgba(217,170,90,${0.08 + seeded(i) * 0.1})`
          : `rgba(148,163,184,${0.07 + seeded(i) * 0.13})`;
        ctx.lineWidth = 0.7 + seeded(i + 9) * 1.4;
        ctx.beginPath();
        let x = seeded(i * 3) * s;
        ctx.moveTo(x, 0);
        for (let k = 1; k <= 6; k++) {
          x += (seeded(i * 11 + k) - 0.5) * 44;
          ctx.lineTo(x, (k / 6) * s);
        }
        ctx.stroke();
      }
    });

    const goldTex = makeCanvasTex(THREE, 256, 256, 2, 2, (ctx, s) => {
      const g = ctx.createLinearGradient(0, 0, s, s);
      g.addColorStop(0, '#fde68a');
      g.addColorStop(0.45, '#d97706');
      g.addColorStop(0.75, '#f59e0b');
      g.addColorStop(1, '#fcd34d');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, s, s);
      for (let i = 0; i < 1100; i++) {
        ctx.fillStyle = i % 2 ? 'rgba(255,251,235,0.18)' : 'rgba(120,53,15,0.12)';
        ctx.fillRect(seeded(i * 2.3) * s, seeded(i * 5.7) * s, 2.5, 2.5);
      }
    });

    const meadowTex = makeCanvasTex(THREE, 256, 256, 6, 6, (ctx, s) => {
      ctx.fillStyle = '#1b5e30';
      ctx.fillRect(0, 0, s, s);
      const cols = ['#166534', '#228b3e', '#2d7a42', '#14532d', '#4ade80', '#15803d'];
      for (let i = 0; i < 1900; i++) {
        ctx.fillStyle = cols[i % cols.length];
        ctx.globalAlpha = 0.36;
        ctx.fillRect(seeded(i * 3.1) * s, seeded(i * 7.3) * s, 3.5, 4);
      }
      ctx.globalAlpha = 0.78;
      for (let f = 0; f < 68; f++) {
        ctx.fillStyle = ['#f472b6', '#fbbf24', '#fef08a', '#f9a8d4', '#fffbeb'][f % 5];
        ctx.beginPath();
        ctx.arc(seeded(f * 13) * s, seeded(f * 19) * s, 2.0, 0, Math.PI * 2);
        ctx.fill();
      }
    });

    const moonMeadowTex = makeCanvasTex(THREE, 256, 256, 6, 6, (ctx, s) => {
      ctx.fillStyle = '#0c3539';
      ctx.fillRect(0, 0, s, s);
      const cols = ['#0f4c4c', '#134e4a', '#0d3b3e', '#115e59', '#1d4ed8'];
      for (let i = 0; i < 1600; i++) {
        ctx.fillStyle = cols[i % cols.length];
        ctx.globalAlpha = 0.32;
        ctx.fillRect(seeded(i * 2.9) * s, seeded(i * 6.7) * s, 4, 4);
      }
      ctx.globalAlpha = 0.65;
      for (let f = 0; f < 64; f++) {
        ctx.fillStyle = f % 3 === 0 ? '#bae6fd' : '#fde68a';
        ctx.beginPath();
        ctx.arc(seeded(f * 17) * s, seeded(f * 23) * s, 1.8, 0, Math.PI * 2);
        ctx.fill();
      }
    });

    const waterTex = makeCanvasTex(THREE, 256, 256, 4, 4, (ctx, s) => {
      const g = ctx.createLinearGradient(0, 0, s, s);
      g.addColorStop(0, '#0284c7');
      g.addColorStop(0.5, '#0ea5e9');
      g.addColorStop(1, '#0369a1');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, s, s);
      ctx.strokeStyle = 'rgba(224,242,254,0.38)';
      ctx.lineWidth = 2;
      for (let y = 10; y < s; y += 16) {
        ctx.beginPath();
        for (let x = 0; x <= s; x += 16) {
          const wy = y + Math.sin((x / s) * Math.PI * 4 + y * 0.4) * 3.5;
          if (x === 0) ctx.moveTo(x, wy);
          else ctx.lineTo(x, wy);
        }
        ctx.stroke();
      }
    });

    const emeraldWaterTex = makeCanvasTex(THREE, 256, 256, 4, 4, (ctx, s) => {
      const g = ctx.createLinearGradient(0, 0, 0, s);
      g.addColorStop(0, '#0d9488');
      g.addColorStop(0.5, '#0f766e');
      g.addColorStop(1, '#115e59');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, s, s);
      ctx.strokeStyle = 'rgba(153,246,228,0.32)';
      ctx.lineWidth = 1.6;
      for (let y = 8; y < s; y += 14) {
        ctx.beginPath();
        for (let x = 0; x <= s; x += 16) {
          const wy = y + Math.sin((x / s) * Math.PI * 6 + y * 0.35) * 3.2;
          if (x === 0) ctx.moveTo(x, wy);
          else ctx.lineTo(x, wy);
        }
        ctx.stroke();
      }
    });

    const waterfallTex = makeCanvasTex(THREE, 128, 256, 2, 2, (ctx, w, h) => {
      const g = ctx.createLinearGradient(0, 0, w, 0);
      g.addColorStop(0, '#0ea5e9');
      g.addColorStop(0.5, '#7dd3fc');
      g.addColorStop(1, '#0284c7');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 60; i++) {
        ctx.fillStyle = i % 3 === 0 ? 'rgba(255,255,255,0.68)' : 'rgba(224,242,254,0.38)';
        const rx = seeded(i * 4.1) * w;
        const ry = seeded(i * 9.3) * h;
        const rw = 2 + seeded(i * 2.7) * 5;
        const rh = 24 + seeded(i * 7.1) * 54;
        ctx.fillRect(rx, ry, rw, rh);
        if (ry + rh > h) ctx.fillRect(rx, ry - h, rw, rh);
      }
    });

    const rockTex = makeCanvasTex(THREE, 256, 256, 3, 2, (ctx, s) => {
      ctx.fillStyle = '#475569';
      ctx.fillRect(0, 0, s, s);
      for (let y = 0; y < s; y += 5) {
        const v = 58 + Math.round(seeded(y * 1.7) * 62);
        const tilt = Math.sin(y * 0.12) * 14;
        ctx.fillStyle = `rgb(${v},${v + 8},${v + 20})`;
        ctx.fillRect(0, y, s, 4.5);
        ctx.fillStyle = 'rgba(241,245,249,0.16)';
        ctx.fillRect((tilt + s) % s, y, s * 0.4, 1.5);
      }
      for (let i = 0; i < 320; i++) {
        ctx.fillStyle = i % 2 ? 'rgba(15,23,42,0.22)' : 'rgba(226,232,240,0.16)';
        ctx.fillRect(seeded(i * 3.9) * s, seeded(i * 8.3) * s, 8, 2.5);
      }
    });

    const mandalaFloorTex = makeCanvasTex(THREE, 256, 256, 1, 1, (ctx, s) => {
      const cx = s / 2, cy = s / 2;
      const g = ctx.createRadialGradient(cx, cy, 8, cx, cy, cx);
      g.addColorStop(0, '#fef3c7');
      g.addColorStop(0.28, '#b91c1c');
      g.addColorStop(0.52, '#faf7f2');
      g.addColorStop(0.76, '#991b1b');
      g.addColorStop(0.92, '#f59e0b');
      g.addColorStop(1, '#faf7f2');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, s, s);
      // 16 lotus petals in gold & ivory
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * Math.PI * 2;
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(a);
        ctx.strokeStyle = '#fde68a';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(22, 0);
        ctx.quadraticCurveTo(64, -14, 108, 0);
        ctx.quadraticCurveTo(64, 14, 22, 0);
        ctx.stroke();
        ctx.restore();
      }
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 3;
      [34, 68, 96, 118].forEach((r) => {
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.stroke();
      });
    });

    const leafClusterTex = createLeafClusterTexture(THREE);
    const leafClusterGeo = createFoliageClusterGeometry(THREE);
    const glowSpriteTex = createGlowSpriteTex(THREE);

    // Core PBR Materials (Calibrated Albedos — Zero White-Out Under ACES!)
    const marbleMat = new THREE.MeshStandardMaterial({ map: marbleTex, color: 0xa6b2c2, bumpMap: marbleTex, bumpScale: 0.18, roughness: 0.48, metalness: 0.12 });
    const warmMarbleMat = new THREE.MeshStandardMaterial({ map: marbleTex, color: 0xc9b99c, roughness: 0.50, metalness: 0.1 });
    const sandstoneMat = new THREE.MeshStandardMaterial({ map: marbleTex, color: 0xb5895e, roughness: 0.68, metalness: 0.08 });
    const goldMat = new THREE.MeshStandardMaterial({ map: goldTex, color: 0xd4ad42, bumpMap: goldTex, bumpScale: 0.16, roughness: 0.26, metalness: 0.80 });
    // Shared Seamless 1024x1024 Procedural Golden Shikhara Dome PBR (SH-13 / ARCH-01)
    const _akTexLoader = new THREE.TextureLoader();
    const akDomeMap = _akTexLoader.load('./shared-arch/golden_dome.jpg');
    akDomeMap.wrapS = THREE.RepeatWrapping; akDomeMap.wrapT = THREE.RepeatWrapping; akDomeMap.encoding = THREE.sRGBEncoding;
    const akDomeNrm = _akTexLoader.load('./shared-arch/golden_dome_nrm.jpg');
    akDomeNrm.wrapS = THREE.RepeatWrapping; akDomeNrm.wrapT = THREE.RepeatWrapping;
    const akOrnateDomeMat = new THREE.MeshStandardMaterial({
      map: akDomeMap, normalMap: akDomeNrm, normalScale: new THREE.Vector2(0.85, 0.85),
      color: 0xffffff, emissive: 0x78350f, emissiveIntensity: 0.12, roughness: 0.24, metalness: 0.78
    });
    const akShikharaGeo = new THREE.LatheGeometry([
      new THREE.Vector2(0.94, 0.00), new THREE.Vector2(1.03, 0.14), new THREE.Vector2(1.05, 0.34),
      new THREE.Vector2(0.96, 0.56), new THREE.Vector2(0.76, 0.78), new THREE.Vector2(0.50, 0.96),
      new THREE.Vector2(0.24, 1.07), new THREE.Vector2(0.08, 1.12), new THREE.Vector2(0.01, 1.14)
    ], 28);
    const crimsonVelvetMat = new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.55, metalness: 0.12 });
    const meadowMat = new THREE.MeshStandardMaterial({ map: meadowTex, color: 0x8fb896, bumpMap: meadowTex, bumpScale: 0.24, roughness: 0.86 });
    const moonMeadowMat = new THREE.MeshStandardMaterial({ map: moonMeadowTex, bumpMap: moonMeadowTex, bumpScale: 0.2, roughness: 0.82 });
    const mandalaFloorMat = new THREE.MeshStandardMaterial({ map: mandalaFloorTex, color: 0xb0bccb, roughness: 0.44, metalness: 0.18 });
    const turqWaterMat = new THREE.MeshStandardMaterial({ map: waterTex, color: 0x2980b9, emissive: 0x0369a1, emissiveIntensity: 0.18, roughness: 0.16, metalness: 0.44, transparent: true, opacity: 0.94 });
    const emeraldLakeMat = new THREE.MeshStandardMaterial({ map: emeraldWaterTex, color: 0x0f9688, emissive: 0x0f766e, emissiveIntensity: 0.16, roughness: 0.14, metalness: 0.42, transparent: true, opacity: 0.95 });
    const waterfallMat = new THREE.MeshStandardMaterial({ map: waterfallTex, color: 0x93c5fd, emissive: 0x0284c7, emissiveIntensity: 0.24, roughness: 0.18, transparent: true, opacity: 0.90, side: THREE.DoubleSide });
    const snowRockMat = new THREE.MeshStandardMaterial({ map: rockTex, bumpMap: rockTex, bumpScale: 0.35, color: 0x94a3b8, roughness: 0.78 });
    const snowCapMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, emissive: 0x64748b, emissiveIntensity: 0.05, roughness: 0.50 });
    const barkMat = new THREE.MeshStandardMaterial({ color: 0x5c3a21, roughness: 0.92 });
    const pinkLotusMat = new THREE.MeshStandardMaterial({ color: 0xf472b6, emissive: 0xdb2777, emissiveIntensity: 0.20, roughness: 0.36, side: THREE.DoubleSide });
    const blushLotusMat = new THREE.MeshStandardMaterial({ color: 0xf4a8cc, emissive: 0xdb2777, emissiveIntensity: 0.16, roughness: 0.36, side: THREE.DoubleSide });
    const padMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.76 });
    const whiteElephantMat = new THREE.MeshStandardMaterial({ map: marbleTex, color: 0xcbd5e1, roughness: 0.42, metalness: 0.08 });
    const peacockBlueMat = new THREE.MeshStandardMaterial({ color: 0x0284c7, emissive: 0x0369a1, emissiveIntensity: 0.28, roughness: 0.28, metalness: 0.45 });
    const peacockTailMat = new THREE.MeshStandardMaterial({ color: 0x10b981, emissive: 0x047857, emissiveIntensity: 0.3, roughness: 0.28, metalness: 0.5, side: THREE.DoubleSide });
    const lampGlowMat = new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xf59e0b, emissiveIntensity: 1.15, roughness: 0.2 });
    const dropletMat = new THREE.MeshStandardMaterial({ color: 0xe0f2fe, emissive: 0x38bdf8, emissiveIntensity: 0.55, roughness: 0.1, transparent: true, opacity: 0.88 });

    // Fine-leaf alpha-cutout foliage materials (2 layered shades per biome, DoubleSide, alphaTest: 0.42)
    function makeFoliageMat(hexColor, emissiveHex, emissiveInt) {
      return new THREE.MeshStandardMaterial({
        map: leafClusterTex,
        color: hexColor,
        emissive: emissiveHex || 0x000000,
        emissiveIntensity: emissiveInt || 0,
        alphaTest: 0.42,
        side: THREE.DoubleSide,
        roughness: 0.72,
        metalness: 0.04
      });
    }
    const leafRich1 = makeFoliageMat(0x1f8a42, 0x064e3b, 0.08);
    const leafRich2 = makeFoliageMat(0x4ade80, 0x15803d, 0.1);
    const leafMoon1 = makeFoliageMat(0x0f766e, 0x0c4a6e, 0.16);
    const leafMoon2 = makeFoliageMat(0x2dd4bf, 0x0369a1, 0.18);
    const leafKadamba1 = makeFoliageMat(0x2b8a3e, 0x14532d, 0.08);
    const leafKadamba2 = makeFoliageMat(0x86efac, 0x3f6212, 0.12);
    const leafBlossom = makeFoliageMat(0xfde047, 0xf59e0b, 0.28);
    const leafCelestial = makeFoliageMat(0x34d399, 0x065f46, 0.15);

    // Calibrated Studio-Contrast Lights inside Detailed Akshar Realm (Zero Overexposure!)
    const keySun = new THREE.DirectionalLight(0xfffbeb, 0.46);
    keySun.position.set(140, 220, 160);
    root.add(keySun);
    const coolFill = new THREE.DirectionalLight(0x7dd3fc, 0.18);
    coolFill.position.set(-140, 40, -120);
    root.add(coolFill);

    // =========================================================================
    // 2. ARCHITECTURAL, SCULPTURAL & ORGANIC HELPER BUILDERS
    // =========================================================================

    // Helper: Ornate Sculpted Ribbed Shikhara Dome with Lotus Neck & Golden Kalash Spire (SH-13 / ARCH-01)
    function makeOrnateDome(radius, domeMat) {
      const dg = new THREE.Group();
      const neck = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.94, radius * 1.04, radius * 0.24, 24), goldMat);
      neck.position.y = radius * 0.12;
      const useMat = (!domeMat || domeMat === goldMat)
        ? akOrnateDomeMat
        : (() => {
            const tm = akOrnateDomeMat.clone();
            if (domeMat.color) tm.color.copy(domeMat.color).lerp(new THREE.Color(0xffffff), 0.25);
            return tm;
          })();
      const dome = new THREE.Mesh(akShikharaGeo, useMat);
      dome.scale.set(radius, radius * 0.92, radius);
      dome.position.y = radius * 0.22;
      const apexY = radius * 0.22 + radius * 0.92 * 1.14;
      // Inverted golden lotus cap at apex
      const cap = new THREE.Mesh(new THREE.ConeGeometry(radius * 0.32, radius * 0.24, 12), goldMat);
      cap.position.y = apexY + radius * 0.04;
      const pot = new THREE.Mesh(new THREE.SphereGeometry(radius * 0.15, 10, 8), goldMat);
      pot.position.y = apexY + radius * 0.22;
      const finial = new THREE.Mesh(new THREE.ConeGeometry(radius * 0.10, radius * 0.50, 8), goldMat);
      finial.position.y = apexY + radius * 0.50;
      dg.add(neck, dome, cap, pot, finial);
      return dg;
    }

    // Helper: Twin-Domed Arched Golden-Marble Royal Pavilion (Sat-Swaroop, Keval, Sabalik, Sumangala)
    function makeTwinDomePavilion(w, h, d, opts) {
      const o = opts || {};
      const g = new THREE.Group();
      const domeMat = o.domeColor
        ? new THREE.MeshStandardMaterial({ color: o.domeColor, roughness: 0.26, metalness: 0.62 })
        : goldMat;
      const pillarMat = o.pillarMat || goldMat;

      // Stepped carved marble plinth + golden trim
      const step1 = new THREE.Mesh(new THREE.BoxGeometry(w + 1.8, 0.65, d + 1.8), marbleMat);
      step1.position.y = 0.325;
      const base = new THREE.Mesh(new THREE.BoxGeometry(w, 1.05, d), marbleMat);
      base.position.y = 1.15;
      const trim = new THREE.Mesh(new THREE.BoxGeometry(w + 0.45, 0.3, d + 0.45), goldMat);
      trim.position.y = 1.75;
      // Front carved marble stairs
      for (let st = 0; st < 3; st++) {
        const stair = new THREE.Mesh(new THREE.BoxGeometry(w * 0.48, 0.42, 0.9 + st * 0.65), marbleMat);
        stair.position.set(0, 1.35 - st * 0.42, d * 0.5 + 0.55 + st * 0.45);
        g.add(stair);
      }
      g.add(step1, base, trim);

      // 6 fluted pillars (front 3 + back 3 forming iconic twin arched bays!)
      const px = w * 0.44;
      const pz = d * 0.42;
      const colXs = [-px, 0, px];
      const colZs = [-pz, pz];
      colXs.forEach((x) => {
        colZs.forEach((z) => {
          const pBase = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.56, 0.5, 10), marbleMat);
          pBase.position.set(x, 2.05, z);
          const col = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.38, h, 10), pillarMat);
          col.position.set(x, 1.9 + h / 2, z);
          const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.35, 0.45, 10), goldMat);
          cap.position.set(x, 1.8 + h, z);
          g.add(pBase, col, cap);
        });
      });

      // Twin cusped golden scalloped arches spanning left & right bays on front & back
      const baySpan = px * 0.48;
      [-px * 0.5, px * 0.5].forEach((bx) => {
        [pz, -pz].forEach((az) => {
          const arch = new THREE.Mesh(new THREE.TorusGeometry(baySpan, 0.24, 8, 22, Math.PI), goldMat);
          arch.position.set(bx, 1.9 + h - baySpan * 0.72, az);
          g.add(arch);
        });
      });

      // Overhanging chhajja eave + chased cornice + parapet
      const eave = new THREE.Mesh(new THREE.BoxGeometry(w + 1.9, 0.34, d + 1.9), goldMat);
      eave.position.y = 1.95 + h;
      const cornice = new THREE.Mesh(new THREE.BoxGeometry(w + 0.9, 0.65, d + 0.9), marbleMat);
      cornice.position.y = 2.4 + h;
      const roofRim = new THREE.Mesh(new THREE.BoxGeometry(w + 1.1, 0.24, d + 1.1), goldMat);
      roofRim.position.y = 2.8 + h;
      g.add(eave, cornice, roofRim);

      // Twin ornate ribbed lotus domes over left & right bays + 4 corner chhatri finials
      const domeR = Math.min(w * 0.225, d * 0.39);
      [-w * 0.245, w * 0.245].forEach((dx) => {
        const dObj = makeOrnateDome(domeR, domeMat);
        dObj.position.set(dx, 2.85 + h, 0);
        g.add(dObj);
      });
      // Center decorative lotus crest between twin domes
      const midCrest = new THREE.Mesh(new THREE.ConeGeometry(0.65, 2.1, 8), goldMat);
      midCrest.position.set(0, 3.8 + h, 0);
      g.add(midCrest);
      // 4 corner pinnacles
      [[-px, -pz], [px, -pz], [-px, pz], [px, pz]].forEach(([cx, cz]) => {
        const pin = new THREE.Mesh(new THREE.ConeGeometry(0.42, 1.7, 8), goldMat);
        pin.position.set(cx, 3.6 + h, cz);
        g.add(pin);
      });

      // Optional royal throne / Simhasan inside pavilion
      if (o.withThrone) {
        const dais = new THREE.Mesh(new THREE.BoxGeometry(w * 0.62, 1.2, d * 0.44), goldMat);
        dais.position.set(0, 2.45, -d * 0.08);
        const cushion = new THREE.Mesh(new THREE.BoxGeometry(w * 0.56, 0.45, d * 0.38), crimsonVelvetMat);
        cushion.position.set(0, 3.22, -d * 0.08);
        const back = new THREE.Mesh(new THREE.BoxGeometry(w * 0.6, h * 0.52, 0.62), crimsonVelvetMat);
        back.position.set(0, 3.2 + h * 0.25, -d * 0.28);
        const backFrame = new THREE.Mesh(new THREE.BoxGeometry(w * 0.64, h * 0.55, 0.45), goldMat);
        backFrame.position.set(0, 3.2 + h * 0.25, -d * 0.31);
        g.add(dais, cushion, back, backFrame);
        // Twin golden bolsters
        [-w * 0.22, w * 0.22].forEach((bx) => {
          const bol = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, d * 0.32, 10), goldMat);
          bol.rotation.x = Math.PI / 2;
          bol.position.set(bx, 3.6, -d * 0.08);
          g.add(bol);
        });
      }

      return g;
    }

    // Helper: Multi-Domed Sanctuary Palace with 4 Corner Chhatris & Pulsing Aura Halo
    function makeMultiDomePalace(w, h, d, domeColor, auraColor) {
      const g = new THREE.Group();
      const domeMat = new THREE.MeshStandardMaterial({
        color: domeColor,
        emissive: domeColor,
        emissiveIntensity: 0.16,
        roughness: 0.24,
        metalness: 0.55
      });

      const plinth = new THREE.Mesh(new THREE.BoxGeometry(w + 1.4, 1.3, d + 1.4), marbleMat);
      plinth.position.y = 0.65;
      const trim = new THREE.Mesh(new THREE.BoxGeometry(w + 1.8, 0.32, d + 1.8), goldMat);
      trim.position.y = 1.4;
      g.add(plinth, trim);

      const px = w * 0.42, pz = d * 0.42;
      [[-px, -pz], [px, -pz], [-px, pz], [px, pz], [0, -pz], [0, pz], [-px, 0], [px, 0]].forEach(([x, z]) => {
        const col = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.34, h, 8), goldMat);
        col.position.set(x, 1.5 + h / 2, z);
        g.add(col);
      });

      const cornice = new THREE.Mesh(new THREE.BoxGeometry(w + 1.2, 0.55, d + 1.2), goldMat);
      cornice.position.y = 1.6 + h;
      const mainDome = makeOrnateDome(Math.min(w, d) * 0.38, domeMat);
      mainDome.position.y = 1.88 + h;
      g.add(cornice, mainDome);

      // 4 Corner miniature Chhatri domes
      const chR = Math.min(w, d) * 0.14;
      [[-px * 0.85, -pz * 0.85], [px * 0.85, -pz * 0.85], [-px * 0.85, pz * 0.85], [px * 0.85, pz * 0.85]].forEach(([cx, cz]) => {
        const ch = makeOrnateDome(chR, goldMat);
        ch.position.set(cx, 1.88 + h, cz);
        g.add(ch);
      });

      // Pulsing luminous sanctuary aura halo inside palace
      if (auraColor) {
        const auraGroup = new THREE.Group();
        auraGroup.position.set(0, 1.6 + h * 0.52, 0);
        const haloMat = new THREE.MeshBasicMaterial({
          color: auraColor,
          transparent: true,
          opacity: 0.78,
          side: THREE.DoubleSide
        });
        const halo = new THREE.Mesh(new THREE.TorusGeometry(Math.min(w, d) * 0.24, 0.22, 10, 28), haloMat);
        const core = new THREE.Mesh(
          new THREE.SphereGeometry(Math.min(w, d) * 0.14, 14, 12),
          new THREE.MeshBasicMaterial({ color: auraColor, transparent: true, opacity: 0.88 })
        );
        auraGroup.add(halo, core);
        g.add(auraGroup);
        animatedPulses.push({ obj: auraGroup, mat: haloMat, baseScale: 1.0, amp: 0.14, speed: 2.2, phase: w + domeColor });
      }

      return g;
    }

    // Helper: Fine-Leaf Alpha-Cutout Instanced Tree Ring (2 layered foliage clusters per tree!)
    function addFineLeafTreeRing(parent, y, rMin, rMax, count, seedOff, opts) {
      const o = opts || {};
      const mat1 = o.mat1 || leafRich1;
      const mat2 = o.mat2 || leafRich2;
      const aStart = o.angleStart !== undefined ? o.angleStart : 0;
      const aSpan = o.angleSpan !== undefined ? o.angleSpan : Math.PI * 2;
      const scaleMult = o.scale || 1.0;

      const placements = [];
      for (let i = 0; i < count; i++) {
        const frac = (i + 0.5) / count;
        const a = aStart + frac * aSpan + (seeded(i + seedOff) - 0.5) * 0.14;
        const rr = rMin + seeded(i * 3.7 + seedOff) * (rMax - rMin);
        const tx = Math.cos(a) * rr;
        const tz = Math.sin(a) * rr;
        if (o.excludeFn && o.excludeFn(tx, tz)) continue;
        const s = (0.82 + seeded(i * 5.3 + seedOff) * 0.64) * scaleMult;
        placements.push({ tx, tz, a, s, i });
      }
      if (!placements.length) return;

      const n = placements.length;
      const trunkGeo = new THREE.CylinderGeometry(0.22, 0.44, 3.9, 6);
      const trunks = new THREE.InstancedMesh(trunkGeo, barkMat, n);
      const canopyLow = new THREE.InstancedMesh(leafClusterGeo, mat1, n);
      const canopyHigh = new THREE.InstancedMesh(leafClusterGeo, mat2, n);
      trunks.userData.skipClick = true;
      canopyLow.userData.skipClick = true;
      canopyHigh.userData.skipClick = true;

      let blossoms = null;
      if (o.withBlossoms) {
        blossoms = new THREE.InstancedMesh(leafClusterGeo, o.blossomMat || leafBlossom, n);
        blossoms.userData.skipClick = true;
      }

      const dummy = new THREE.Object3D();
      placements.forEach((p, idx) => {
        const s = p.s;
        // Trunk
        dummy.position.set(p.tx, y + 1.95 * s, p.tz);
        dummy.rotation.set(0, p.a, 0);
        dummy.scale.set(s, s, s);
        dummy.updateMatrix();
        trunks.setMatrixAt(idx, dummy.matrix);

        // Layer 1: Broad lush lower fine-leaf foliage cluster
        dummy.position.set(p.tx, y + 4.25 * s, p.tz);
        dummy.rotation.set(0.08 * (seeded(idx * 2.1 + seedOff) - 0.5), p.a * 1.7, 0.08 * (seeded(idx * 4.3 + seedOff) - 0.5));
        dummy.scale.set(1.42 * s, 1.24 * s, 1.42 * s);
        dummy.updateMatrix();
        canopyLow.setMatrixAt(idx, dummy.matrix);

        // Layer 2: Elevated sunlit upper crown fine-leaf cluster
        dummy.position.set(
          p.tx + (seeded(idx * 9.1 + seedOff) - 0.5) * 0.9 * s,
          y + 5.75 * s,
          p.tz + (seeded(idx * 6.7 + seedOff) - 0.5) * 0.9 * s
        );
        dummy.rotation.set(0.12 * (seeded(idx * 3.3 + seedOff) - 0.5), p.a + 1.15, 0.1 * (seeded(idx * 8.9 + seedOff) - 0.5));
        dummy.scale.set(1.06 * s, 1.02 * s, 1.06 * s);
        dummy.updateMatrix();
        canopyHigh.setMatrixAt(idx, dummy.matrix);

        if (blossoms) {
          dummy.position.set(p.tx + 0.35 * s, y + 5.1 * s, p.tz - 0.25 * s);
          dummy.rotation.set(0.2, p.a + 2.2, 0.15);
          dummy.scale.set(0.86 * s, 0.78 * s, 0.86 * s);
          dummy.updateMatrix();
          blossoms.setMatrixAt(idx, dummy.matrix);
        }
      });

      trunks.instanceMatrix.needsUpdate = true;
      canopyLow.instanceMatrix.needsUpdate = true;
      canopyHigh.instanceMatrix.needsUpdate = true;
      parent.add(trunks, canopyLow, canopyHigh);
      if (blossoms) {
        blossoms.instanceMatrix.needsUpdate = true;
        parent.add(blossoms);
      }
    }

    // Helper: Multi-Petal 3D Sculpted Pink Lotus on Lily Pad
    function makeDetailedLotus(scale) {
      const s = scale || 1;
      const lg = new THREE.Group();
      const pad = new THREE.Mesh(new THREE.CylinderGeometry(1.55 * s, 1.55 * s, 0.1, 14, 1, false, 0, Math.PI * 1.88), padMat);
      lg.add(pad);
      // Outer 8 rose-pink petals
      for (let p = 0; p < 8; p++) {
        const ang = (p / 8) * Math.PI * 2;
        const pet = new THREE.Mesh(new THREE.ConeGeometry(0.44 * s, 1.1 * s, 4), pinkLotusMat);
        pet.scale.set(1, 1, 0.36);
        pet.position.set(Math.cos(ang) * 0.58 * s, 0.34 * s, Math.sin(ang) * 0.58 * s);
        pet.rotation.y = -ang;
        pet.rotation.z = -0.82;
        lg.add(pet);
      }
      // Inner 6 blush-pink uplifted petals
      for (let p = 0; p < 6; p++) {
        const ang = (p / 6) * Math.PI * 2 + 0.3;
        const pet = new THREE.Mesh(new THREE.ConeGeometry(0.32 * s, 0.85 * s, 4), blushLotusMat);
        pet.scale.set(1, 1, 0.38);
        pet.position.set(Math.cos(ang) * 0.3 * s, 0.48 * s, Math.sin(ang) * 0.3 * s);
        pet.rotation.y = -ang;
        pet.rotation.z = -0.42;
        lg.add(pet);
      }
      const stamen = new THREE.Mesh(new THREE.SphereGeometry(0.26 * s, 8, 6), lampGlowMat);
      stamen.position.y = 0.45 * s;
      lg.add(stamen);
      return lg;
    }

    function addLotuses(parent, y, count, rMin, rMax, seedOff, excludeFn) {
      let placed = 0;
      for (let i = 0; i < count * 10 && placed < count; i++) {
        const a = seeded(i * 7.1 + seedOff) * Math.PI * 2;
        const r = rMin + seeded(i * 11.3 + seedOff) * (rMax - rMin);
        const lx = Math.cos(a) * r;
        const lz = Math.sin(a) * r;
        if (excludeFn && excludeFn(lx, lz)) continue;
        const lg = makeDetailedLotus(0.85 + seeded(i * 4.9 + seedOff) * 0.32);
        lg.position.set(lx, y, lz);
        lg.rotation.y = seeded(i * 2.3 + seedOff) * Math.PI * 2;
        parent.add(lg);
        animatedFloats.push({ obj: lg, baseY: y, phase: placed * 0.72, spin: 0.12 });
        placed++;
      }
    }

    // Helper: Animated Multi-Tiered Marble Fountain with Live Rising & Falling Water Droplet Jets!
    function makeAnimatedFountain(parentLayerGrp, x, y, z, scale) {
      const s = scale || 1.0;
      const fg = new THREE.Group();
      fg.position.set(x, y, z);

      // Octagonal carved marble pool + water surface
      const rim = new THREE.Mesh(new THREE.TorusGeometry(4.2 * s, 0.46 * s, 10, 16), marbleMat);
      rim.rotation.x = Math.PI / 2;
      rim.position.y = 0.55 * s;
      const poolWall = new THREE.Mesh(new THREE.CylinderGeometry(4.4 * s, 4.7 * s, 0.95 * s, 16), marbleMat);
      poolWall.position.y = 0.45 * s;
      const poolWater = new THREE.Mesh(new THREE.CylinderGeometry(4.0 * s, 4.0 * s, 0.18 * s, 20), turqWaterMat);
      poolWater.position.y = 0.88 * s;

      // Multi-tiered carved pedestal + overflowing middle & upper lotus bowls
      const col1 = new THREE.Mesh(new THREE.CylinderGeometry(0.75 * s, 1.2 * s, 2.2 * s, 12), marbleMat);
      col1.position.y = 1.8 * s;
      const bowl1 = new THREE.Mesh(new THREE.CylinderGeometry(2.3 * s, 0.85 * s, 0.65 * s, 16), marbleMat);
      bowl1.position.y = 2.95 * s;
      const bowl1Water = new THREE.Mesh(new THREE.CylinderGeometry(2.05 * s, 2.05 * s, 0.1 * s, 16), turqWaterMat);
      bowl1Water.position.y = 3.28 * s;
      const col2 = new THREE.Mesh(new THREE.CylinderGeometry(0.45 * s, 0.65 * s, 1.8 * s, 10), goldMat);
      col2.position.y = 4.05 * s;
      const bowl2 = new THREE.Mesh(new THREE.CylinderGeometry(1.35 * s, 0.45 * s, 0.48 * s, 14), goldMat);
      bowl2.position.y = 4.95 * s;
      const nozzle = new THREE.Mesh(new THREE.ConeGeometry(0.32 * s, 0.8 * s, 8), goldMat);
      nozzle.position.y = 5.45 * s;
      fg.add(rim, poolWall, poolWater, col1, bowl1, bowl1Water, col2, bowl2, nozzle);

      // Expanding animated surface ripple ring
      const rippleMat = new THREE.MeshBasicMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.65, side: THREE.DoubleSide });
      const ripple = new THREE.Mesh(new THREE.RingGeometry(0.6 * s, 0.9 * s, 24), rippleMat);
      ripple.rotation.x = -Math.PI / 2;
      ripple.position.y = 1.02 * s;
      fg.add(ripple);

      // Live parabolic rising & falling water droplet jets (8 radial arcs x 5 droplets + 6 center plume droplets)
      const droplets = [];
      const dropGeo = new THREE.SphereGeometry(0.16 * s, 6, 5);
      for (let j = 0; j < 8; j++) {
        const ang = (j / 8) * Math.PI * 2;
        for (let d = 0; d < 5; d++) {
          const m = new THREE.Mesh(dropGeo, dropletMat);
          m.userData.skipClick = true;
          fg.add(m);
          droplets.push({ mesh: m, ang, offset: d / 5 + j * 0.07, maxR: 3.35 * s, peakY: 7.4 * s, startY: 5.55 * s, endY: 0.95 * s, isCenter: false });
        }
      }
      for (let c = 0; c < 6; c++) {
        const m = new THREE.Mesh(dropGeo, dropletMat);
        m.userData.skipClick = true;
        fg.add(m);
        droplets.push({ mesh: m, ang: c * 1.1, offset: c / 6, maxR: 0.55 * s, peakY: 8.6 * s, startY: 5.7 * s, endY: 5.1 * s, isCenter: true });
      }

      animatedFountains.push({ layerGrp: parentLayerGrp, droplets, ripple, rippleMat, scale: s });
      return fg;
    }

    // =========================================================================
    // PHOTOREALISTIC PROCEDURAL PBR TEXTURES FOR ROYAL ELEPHANT & PEACOCK
    // =========================================================================
    const elephantSkinTex = makeCanvasTex(THREE, 256, 256, 2, 2, (ctx, w, h) => {
      const g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, '#e5e0d8'); g.addColorStop(0.5, '#d6cfc4'); g.addColorStop(1, '#b8afa2');
      ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
      // Organic Asian elephant skin wrinkles & cross-creases
      ctx.strokeStyle = 'rgba(92,82,70,0.22)';
      for (let i = 0; i < 65; i++) {
        ctx.lineWidth = 0.8 + seeded(i * 3.1) * 1.4;
        ctx.beginPath();
        const y = seeded(i * 7.3) * h;
        ctx.moveTo(0, y);
        for (let x = 32; x <= w; x += 32) {
          ctx.lineTo(x, y + Math.sin(x * 0.04 + i) * 6 + (seeded(i * 11 + x) - 0.5) * 4);
        }
        ctx.stroke();
      }
      // Subtle ivory pores
      for (let p = 0; p < 500; p++) {
        ctx.fillStyle = p % 2 ? 'rgba(255,255,255,0.14)' : 'rgba(70,60,50,0.12)';
        ctx.fillRect(seeded(p * 4.1) * w, seeded(p * 8.7) * h, 2, 2);
      }
    });

    const brocadeJhoolTex = makeCanvasTex(THREE, 256, 256, 1, 1, (ctx, w, h) => {
      const g = ctx.createLinearGradient(0, 0, w, h);
      g.addColorStop(0, '#7f1d1d'); g.addColorStop(0.5, '#991b1b'); g.addColorStop(1, '#5c1111');
      ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
      // Gold embroidered damask lattice + lotus motifs
      ctx.strokeStyle = 'rgba(234,179,8,0.68)'; ctx.lineWidth = 2;
      for (let i = -h; i < w + h; i += 32) {
        ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i + h, h); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(i, h); ctx.lineTo(i + h, 0); ctx.stroke();
      }
      ctx.fillStyle = '#facc15';
      for (let y = 16; y < h; y += 32) {
        for (let x = 16; x < w; x += 32) {
          ctx.beginPath(); ctx.arc(x, y, 3.2, 0, Math.PI * 2); ctx.fill();
        }
      }
      // Ornate gold border trim
      ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 10;
      ctx.strokeRect(8, 8, w - 16, h - 16);
    });

    const peacockBodyTex = makeCanvasTex(THREE, 256, 256, 2, 2, (ctx, w, h) => {
      const g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, '#0ea5e9'); g.addColorStop(0.45, '#1d4ed8'); g.addColorStop(1, '#0f3d7a');
      ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
      // Fine overlapping scalloped iridescent cobalt-teal breast feathers
      for (let row = 0; row < 16; row++) {
        for (let col = 0; col < 10; col++) {
          const cx = (col + (row % 2) * 0.5) * 28;
          const cy = row * 17;
          ctx.beginPath();
          ctx.arc(cx, cy, 13, 0.15 * Math.PI, 0.85 * Math.PI);
          ctx.strokeStyle = row % 3 === 0 ? 'rgba(56,189,248,0.55)' : 'rgba(20,184,166,0.45)';
          ctx.lineWidth = 1.8;
          ctx.stroke();
        }
      }
    });

    // High-res Alpha-Cutout Iridescent Peacock Feather with Radiating Barbules & Multi-Ring Ocellus Eye!
    const peacockFeatherTex = (() => {
      const c = document.createElement('canvas');
      c.width = 256; c.height = 512;
      const ctx = c.getContext('2d');
      ctx.clearRect(0, 0, 256, 512);
      const cx = 128;
      // Radiating delicate emerald-gold barbules from central rachis shaft
      for (let y = 490; y >= 55; y -= 4.5) {
        const t = 1 - (y - 55) / 435; // 0 at base, 1 at tip
        const span = 18 + Math.sin(t * Math.PI * 0.88) * 92;
        const hue = t > 0.65 ? '#10b981' : (t > 0.35 ? '#059669' : '#047857');
        ctx.strokeStyle = hue;
        ctx.lineWidth = 1.7;
        ctx.globalAlpha = 0.86;
        // Left barbule
        ctx.beginPath(); ctx.moveTo(cx, y);
        ctx.quadraticCurveTo(cx - span * 0.5, y - 16, cx - span, y - 28);
        ctx.stroke();
        // Right barbule
        ctx.beginPath(); ctx.moveTo(cx, y);
        ctx.quadraticCurveTo(cx + span * 0.5, y - 16, cx + span, y - 28);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
      // Central golden-green rachis quill
      const qg = ctx.createLinearGradient(cx, 505, cx, 75);
      qg.addColorStop(0, '#a16207'); qg.addColorStop(0.5, '#d4af37'); qg.addColorStop(1, '#34d399');
      ctx.strokeStyle = qg; ctx.lineWidth = 4.5;
      ctx.beginPath(); ctx.moveTo(cx, 508); ctx.lineTo(cx, 120); ctx.stroke();

      // Concentric Iridescent Ocellus ("Eye") near feather tip (y = 128)
      const ey = 124;
      // 1. Outer emerald-gold halo
      ctx.fillStyle = '#10b981';
      ctx.beginPath(); ctx.ellipse(cx, ey, 68, 78, 0, 0, Math.PI * 2); ctx.fill();
      // 2. Burnished bronze-gold ring
      ctx.fillStyle = '#d97706';
      ctx.beginPath(); ctx.ellipse(cx, ey + 4, 52, 60, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#facc15';
      ctx.beginPath(); ctx.ellipse(cx, ey + 5, 44, 51, 0, 0, Math.PI * 2); ctx.fill();
      // 3. Glowing turquoise-cyan ring
      ctx.fillStyle = '#06b6d4';
      ctx.beginPath(); ctx.ellipse(cx, ey + 8, 33, 39, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath(); ctx.ellipse(cx, ey + 9, 26, 31, 0, 0, Math.PI * 2); ctx.fill();
      // 4. Deep sapphire-indigo heart pupil (with subtle kidney notch)
      ctx.fillStyle = '#1e1b4b';
      ctx.beginPath(); ctx.ellipse(cx, ey + 13, 18, 22, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#312e81';
      ctx.beginPath(); ctx.ellipse(cx - 4, ey + 8, 6, 8, 0.2, 0, Math.PI * 2); ctx.fill();

      const t = new THREE.CanvasTexture(c);
      t.anisotropy = 4;
      if (THREE.sRGBEncoding) t.encoding = THREE.sRGBEncoding;
      return t;
    })();

    const elephantSkinMat = new THREE.MeshStandardMaterial({
      map: elephantSkinTex, bumpMap: elephantSkinTex, bumpScale: 0.16,
      color: 0xd8d2c7, roughness: 0.62, metalness: 0.04
    });
    const elephantInnerEarMat = new THREE.MeshStandardMaterial({ color: 0xc9a79d, roughness: 0.72 });
    const brocadeJhoolMat = new THREE.MeshStandardMaterial({
      map: brocadeJhoolTex, bumpMap: brocadeJhoolTex, bumpScale: 0.12,
      roughness: 0.42, metalness: 0.34, side: THREE.DoubleSide
    });
    const ivoryTuskMat = new THREE.MeshStandardMaterial({ color: 0xf0e6d2, roughness: 0.28, metalness: 0.08 });
    const darkEyeMat = new THREE.MeshStandardMaterial({ color: 0x0b0f19, roughness: 0.12, metalness: 0.3 });
    const peacockPlumageMat = new THREE.MeshStandardMaterial({
      map: peacockBodyTex, bumpMap: peacockBodyTex, bumpScale: 0.08,
      color: 0x0ea5e9, emissive: 0x0c4a6e, emissiveIntensity: 0.18, roughness: 0.28, metalness: 0.56
    });
    const peacockWingMat = new THREE.MeshStandardMaterial({
      map: peacockBodyTex, color: 0x92724b, roughness: 0.46, metalness: 0.28
    });
    const peacockFeatherMat = new THREE.MeshStandardMaterial({
      map: peacockFeatherTex, transparent: true, alphaTest: 0.14,
      emissive: 0x065f46, emissiveIntensity: 0.16, roughness: 0.26, metalness: 0.52, side: THREE.DoubleSide
    });

    const animatedAnimals = [];
    const _aksharGltfLoader = typeof THREE.GLTFLoader === 'function' ? new THREE.GLTFLoader() : null;
    let prevAnimT = null;

    function attachAksharAnimalGlb(parentGrp, proceduralNodes, glbKey, targetHeight, defaultClip) {
      const glbState = {
        loaded: false,
        mixer: null,
        clips: {},
        activeName: null,
        activeAction: null,
        playClip(name, speed) {
          if (!this.mixer) return;
          const clip = this.clips[name] || this.clips[defaultClip] || this.clips[Object.keys(this.clips)[0]];
          if (!clip) return;
          const ts = speed !== undefined ? speed : 1.0;
          if (this.activeName === clip.name && this.activeAction) {
            this.activeAction.timeScale = ts;
            return;
          }
          const next = this.mixer.clipAction(clip);
          if (this.activeAction && this.activeAction !== next) this.activeAction.fadeOut(0.22);
          next.reset().setLoop(THREE.LoopRepeat);
          next.timeScale = ts;
          next.fadeIn(0.22).play();
          this.activeAction = next;
          this.activeName = clip.name;
        }
      };
      if (!_aksharGltfLoader) return glbState;
      const glbSrc = (window.__ATLAS_ASSETS__ && window.__ATLAS_ASSETS__[glbKey]) || glbKey;
      const loadGlb = () => {
        _aksharGltfLoader.load(glbSrc, (gltf) => {
          if (!gltf || !gltf.scene) return;
          const model = gltf.scene;
          model.traverse((obj) => {
            if (obj.isMesh && obj.material) {
              const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
              mats.forEach((m) => {
                if (m.map) m.map.encoding = THREE.sRGBEncoding;
                if (m.emissiveMap) m.emissiveMap.encoding = THREE.sRGBEncoding;
                if (m.name && m.name.toLowerCase().includes('fan')) {
                  m.side = THREE.DoubleSide;
                  m.alphaTest = 0.25;
                  m.transparent = false;
                }
                m.needsUpdate = true;
              });
            }
          });
          // Blender +Y forward -> Three.js +Z forward
          model.rotation.y = Math.PI;
          model.updateMatrixWorld(true);
          const box = new THREE.Box3().setFromObject(model);
          const size = new THREE.Vector3();
          box.getSize(size);
          const scaleFactor = targetHeight / Math.max(0.01, size.y);
          model.scale.setScalar(scaleFactor);
          model.updateMatrixWorld(true);
          const gBox = new THREE.Box3().setFromObject(model);
          const gCenter = new THREE.Vector3();
          gBox.getCenter(gCenter);
          model.position.set(-gCenter.x, -gBox.min.y, -gCenter.z);
          parentGrp.add(model);
          proceduralNodes.forEach((n) => { if (n) n.visible = false; });
          if (gltf.animations && gltf.animations.length > 0) {
            glbState.mixer = new THREE.AnimationMixer(model);
            gltf.animations.forEach((c) => { glbState.clips[c.name] = c; });
            glbState.playClip(defaultClip, 1.0);
          }
          glbState.loaded = true;
        }, undefined, () => {});
      };
      if (typeof glbSrc === 'string' && glbSrc.startsWith('data:')) {
        loadGlb();
      } else if (typeof fetch === 'function' && !String(window.location && window.location.protocol).startsWith('file')) {
        fetch(glbSrc, { method: 'HEAD' }).then((r) => { if (r.ok) loadGlb(); }).catch(() => {});
      }
      return glbState;
    }

    // Helper: Living Anatomical 3D CAD Royal White Elephant with 4-Legged Walking Gait,
    // Organic Flapping Ears, Swishing Tail, Curved Tusks & Lotus-Holding Trunk!
    function makeSculptedElephant(scale, facingY) {
      const s = scale || 1.0;
      const g = new THREE.Group();
      g.rotation.y = facingY || 0;

      const bodyRoot = new THREE.Group();
      bodyRoot.position.y = 0.05 * s;
      g.add(bodyRoot);

      // Multi-part anatomical Asian elephant torso (broad chest, domed back ridge, sloping hindquarters)
      const chest = new THREE.Mesh(new THREE.SphereGeometry(1.42 * s, 22, 18), elephantSkinMat);
      chest.scale.set(0.92, 1.02, 1.08);
      chest.position.set(0, 1.82 * s, 0.65 * s);
      const midBack = new THREE.Mesh(new THREE.SphereGeometry(1.52 * s, 22, 18), elephantSkinMat);
      midBack.scale.set(0.95, 1.04, 1.24);
      midBack.position.set(0, 1.92 * s, -0.18 * s);
      const rump = new THREE.Mesh(new THREE.SphereGeometry(1.26 * s, 20, 16), elephantSkinMat);
      rump.scale.set(0.90, 0.96, 1.05);
      rump.position.set(0, 1.66 * s, -1.15 * s);
      const neckBridge = new THREE.Mesh(new THREE.CylinderGeometry(0.95 * s, 1.22 * s, 1.05 * s, 18), elephantSkinMat);
      neckBridge.rotation.x = Math.PI * 0.42;
      neckBridge.position.set(0, 2.18 * s, 1.45 * s);
      bodyRoot.add(chest, midBack, rump, neckBridge);

      // Ornate Gold-Embroidered Crimson Brocade Jhool (draped royal saddlecloth)
      const jhool = new THREE.Mesh(
        new THREE.CylinderGeometry(1.55 * s, 1.62 * s, 1.72 * s, 24, 1, true, -Math.PI * 0.62, Math.PI * 1.24),
        brocadeJhoolMat
      );
      jhool.rotation.x = Math.PI / 2;
      jhool.rotation.z = Math.PI;
      jhool.position.set(0, 1.96 * s, -0.1 * s);
      const jhoolCrest = new THREE.Mesh(new THREE.CylinderGeometry(0.68 * s, 0.82 * s, 0.34 * s, 16), goldMat);
      jhoolCrest.position.set(0, 3.48 * s, -0.1 * s);
      bodyRoot.add(jhool, jhoolCrest);

      // 4 Anatomical Pillar Legs pivoted at shoulder/hip for true diagonal elephant walking gait!
      const legs = [];
      [
        [-0.78, 0.92, true, 0], [0.78, 0.92, true, Math.PI],
        [-0.76, -1.08, false, Math.PI], [0.76, -1.08, false, 0]
      ].forEach(([lx, lz, isFront, phase]) => {
        const legG = new THREE.Group();
        legG.position.set(lx * s, 1.65 * s, lz * s);
        const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.48 * s, 0.38 * s, 1.15 * s, 14), elephantSkinMat);
        upper.position.y = -0.37 * s;
        const lower = new THREE.Mesh(new THREE.CylinderGeometry(0.37 * s, 0.42 * s, 0.92 * s, 14), elephantSkinMat);
        lower.position.y = -1.17 * s;
        const footPad = new THREE.Mesh(new THREE.CylinderGeometry(0.44 * s, 0.48 * s, 0.22 * s, 16), elephantSkinMat);
        footPad.position.y = -1.54 * s;
        const anklet = new THREE.Mesh(new THREE.TorusGeometry(0.41 * s, 0.065 * s, 8, 18), goldMat);
        anklet.rotation.x = Math.PI / 2;
        anklet.position.y = -1.31 * s;
        legG.add(upper, lower, footPad, anklet);
        for (let n = -1.5; n <= 1.5; n += 1.0) {
          const na = n * 0.36;
          const nail = new THREE.Mesh(new THREE.SphereGeometry(0.10 * s, 8, 6), ivoryTuskMat);
          nail.scale.set(0.95, 0.72, 0.65);
          nail.position.set(Math.sin(na) * 0.44 * s, -1.55 * s, Math.cos(na) * 0.44 * s + (isFront ? 0.02 * s : 0));
          legG.add(nail);
        }
        bodyRoot.add(legG);
        legs.push({ pivot: legG, phase });
      });

      // Swishing Tapered Tail pivoted at rump
      const tailPivot = new THREE.Group();
      tailPivot.position.set(0, 1.65 * s, -2.18 * s);
      const tailCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0, 0),
        new THREE.Vector3(0.06 * s, -0.53 * s, -0.20 * s),
        new THREE.Vector3(0.08 * s, -1.10 * s, -0.12 * s)
      ]);
      const tail = new THREE.Mesh(new THREE.TubeGeometry(tailCurve, 10, 0.09 * s, 8, false), elephantSkinMat);
      const tailTuft = new THREE.Mesh(new THREE.ConeGeometry(0.14 * s, 0.36 * s, 8), darkEyeMat);
      tailTuft.position.set(0.08 * s, -1.25 * s, -0.12 * s);
      tailPivot.add(tail, tailTuft);
      bodyRoot.add(tailPivot);

      // Sculpted Asian Elephant Head with Twin-Domed Cranium (Kumbha), Expressive Eyes, Royal Shringar, Organic Ears & Curved Tusks
      const headG = new THREE.Group();
      headG.position.set(0, 2.42 * s, 2.02 * s);
      bodyRoot.add(headG);

      const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.96 * s, 20, 16), elephantSkinMat);
      cranium.scale.set(0.95, 1.08, 0.96);
      // Iconic twin-domed Asian elephant forehead bumps (Kumbha)
      const domeL = new THREE.Mesh(new THREE.SphereGeometry(0.52 * s, 14, 12), elephantSkinMat);
      domeL.position.set(-0.32 * s, 0.62 * s, -0.05 * s);
      const domeR = domeL.clone(); domeR.position.x = 0.32 * s;
      // Royal golden forehead Shringar + jewelled crown crest
      const shringar = new THREE.Mesh(new THREE.ConeGeometry(0.42 * s, 0.78 * s, 12), goldMat);
      shringar.position.set(0, 1.28 * s, 0.12 * s);
      const tilakBand = new THREE.Mesh(new THREE.TorusGeometry(0.72 * s, 0.06 * s, 8, 22, Math.PI), goldMat);
      tilakBand.position.set(0, 0.48 * s, 0.46 * s);
      headG.add(cranium, domeL, domeR, shringar, tilakBand);

      // Expressive Dark Eyes with Sculpted Brow Ridges, Organic Extruded Asian Elephant Ears & Gracefully Curved Ivory Tusks
      const earShape = new THREE.Shape();
      earShape.moveTo(0, 0.75 * s);
      earShape.bezierCurveTo(0.85 * s, 0.95 * s, 1.15 * s, 0.35 * s, 0.92 * s, -0.35 * s);
      earShape.bezierCurveTo(0.72 * s, -0.92 * s, 0.22 * s, -0.95 * s, 0, -0.45 * s);
      earShape.closePath();
      const earGeo = new THREE.ExtrudeGeometry(earShape, { depth: 0.09 * s, bevelEnabled: true, bevelThickness: 0.04 * s, bevelSize: 0.04 * s, bevelSegments: 3 });

      const ears = [];
      [-1, 1].forEach((side) => {
        // Eye + brow ridge
        const eye = new THREE.Mesh(new THREE.SphereGeometry(0.11 * s, 10, 8), darkEyeMat);
        eye.position.set(side * 0.66 * s, 0.14 * s, 0.68 * s);
        const brow = new THREE.Mesh(new THREE.SphereGeometry(0.18 * s, 10, 8), elephantSkinMat);
        brow.scale.set(1.2, 0.6, 0.9);
        brow.position.set(side * 0.66 * s, 0.28 * s, 0.64 * s);
        headG.add(eye, brow);

        // Organic swept ear
        const earPivot = new THREE.Group();
        earPivot.position.set(side * 0.82 * s, 0.16 * s, -0.18 * s);
        const earMesh = new THREE.Mesh(earGeo, elephantSkinMat);
        if (side < 0) earMesh.scale.x = -1;
        const innerEar = new THREE.Mesh(new THREE.CircleGeometry(0.45 * s, 12), elephantInnerEarMat);
        innerEar.position.set(side * 0.42 * s, -0.05 * s, 0.12 * s);
        earPivot.add(earMesh, innerEar);
        earPivot.rotation.y = -side * 0.48;
        headG.add(earPivot);
        ears.push({ pivot: earPivot, side });

        // Gracefully upward-curved tapered ivory tusk with golden ornamental band
        const tuskCurve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(side * 0.44 * s, -0.42 * s, 0.56 * s),
          new THREE.Vector3(side * 0.56 * s, -0.58 * s, 1.18 * s),
          new THREE.Vector3(side * 0.60 * s, -0.22 * s, 1.72 * s)
        ]);
        const tusk = new THREE.Mesh(new THREE.TubeGeometry(tuskCurve, 14, 0.11 * s, 8, false), ivoryTuskMat);
        const tuskTip = new THREE.Mesh(new THREE.ConeGeometry(0.105 * s, 0.36 * s, 8), ivoryTuskMat);
        tuskTip.position.set(side * 0.61 * s, -0.08 * s, 1.86 * s);
        tuskTip.rotation.x = Math.PI * 0.32;
        const tuskBand = new THREE.Mesh(new THREE.TorusGeometry(0.12 * s, 0.03 * s, 6, 12), goldMat);
        tuskBand.position.set(side * 0.54 * s, -0.54 * s, 1.05 * s);
        headG.add(tusk, tuskTip, tuskBand);
      });

      // Organically Tapered S-Curved Uplifted Ceremonial Trunk holding a Blooming Pink Lotus!
      const trunkPivot = new THREE.Group();
      trunkPivot.position.set(0, -0.15 * s, 0.85 * s);
      headG.add(trunkPivot);
      const trunkSegs = [
        [0, 0.0, 0.0, 0.44],
        [0, -0.34, 0.42, 0.36],
        [0, -0.42, 0.88, 0.30],
        [0, -0.05, 1.28, 0.24],
        [0, 0.54, 1.38, 0.19],
        [0, 1.04, 1.15, 0.15]
      ];
      for (let i = 0; i < trunkSegs.length - 1; i++) {
        const a = trunkSegs[i], b = trunkSegs[i + 1];
        const vA = new THREE.Vector3(a[0] * s, a[1] * s, a[2] * s);
        const vB = new THREE.Vector3(b[0] * s, b[1] * s, b[2] * s);
        const len = vA.distanceTo(vB);
        const seg = new THREE.Mesh(new THREE.CylinderGeometry(b[3] * s, a[3] * s, len * 1.12, 12), elephantSkinMat);
        seg.position.copy(vA).add(vB).multiplyScalar(0.5);
        seg.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), vB.clone().sub(vA).normalize());
        trunkPivot.add(seg);
      }
      // Blooming Pink Lotus held aloft at the tip of the welcoming trunk!
      const heldLotus = new THREE.Group();
      heldLotus.position.set(0, 1.22 * s, 1.10 * s);
      for (let lp = 0; lp < 6; lp++) {
        const la = (lp / 6) * Math.PI * 2;
        const pet = new THREE.Mesh(new THREE.ConeGeometry(0.16 * s, 0.38 * s, 6), pinkLotusMat);
        pet.position.set(Math.cos(la) * 0.16 * s, 0.08 * s, Math.sin(la) * 0.16 * s);
        pet.rotation.z = -Math.cos(la) * 0.65; pet.rotation.x = Math.sin(la) * 0.65;
        heldLotus.add(pet);
      }
      trunkPivot.add(heldLotus);

      const elephGlb = attachAksharAnimalGlb(g, [bodyRoot], './models/airavata_elephant.glb', 4.15 * s, 'walk');
      animatedAnimals.push({ kind: 'elephant', root: g, bodyRoot, legs, tailPivot, ears, trunkPivot, glb: elephGlb, walkAngle: (facingY || 0) * 2.1 + s, ph: (facingY || 0) * 2.1 + s, basePos: null });
      return g;
    }

    // Helper: Living Anatomical 3D CAD Iridescent Peacock with Natural Strutting Gait,
    // Avian Head-Bob & Periodic Courtship Tail-Fan Shimmer Dance!
    function makeSculptedPeacock(scale, facingY) {
      const s = scale || 1.0;
      const g = new THREE.Group();
      g.rotation.y = facingY || 0;

      // Slender avian legs pivoted at hip for natural strutting walk!
      const pLegs = [];
      [[-0.28, 0], [0.28, Math.PI]].forEach(([lx, phase]) => {
        const legG = new THREE.Group();
        legG.position.set(lx * s, 1.05 * s, 0.05 * s);
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.055 * s, 0.045 * s, 0.96 * s, 8), ivoryTuskMat);
        leg.position.y = -0.48 * s;
        const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.18 * s, 0.22 * s, 0.06 * s, 6), ivoryTuskMat);
        foot.position.set(0, -0.96 * s, 0.08 * s);
        legG.add(leg, foot);
        g.add(legG);
        pLegs.push({ pivot: legG, phase });
      });

      const bodyWrap = new THREE.Group();
      bodyWrap.position.y = -0.78 * s;
      g.add(bodyWrap);

      // Anatomical teardrop avian torso (LatheGeometry profile) + folded scalloped wings
      const torsoPts = [
        new THREE.Vector2(0.01 * s, -0.95 * s),
        new THREE.Vector2(0.32 * s, -0.75 * s),
        new THREE.Vector2(0.68 * s, -0.25 * s),
        new THREE.Vector2(0.76 * s, 0.25 * s),
        new THREE.Vector2(0.56 * s, 0.72 * s),
        new THREE.Vector2(0.24 * s, 0.96 * s),
        new THREE.Vector2(0.01 * s, 1.04 * s)
      ];
      const torso = new THREE.Mesh(new THREE.LatheGeometry(torsoPts, 18), peacockPlumageMat);
      torso.rotation.x = Math.PI * 0.42;
      torso.position.set(0, 1.88 * s, 0.08 * s);
      bodyWrap.add(torso);

      // Folded layered bronze-gold wing shells hugging both flanks
      [-1, 1].forEach((side) => {
        const wing = new THREE.Mesh(new THREE.SphereGeometry(0.68 * s, 14, 10), peacockWingMat);
        wing.scale.set(0.34, 0.72, 1.48);
        wing.position.set(side * 0.56 * s, 1.92 * s, -0.06 * s);
        wing.rotation.y = side * 0.14;
        bodyWrap.add(wing);
      });

      // Graceful S-curved slender neck + sculpted head + white facial patch + curved beak + 5-Plume Kalgi Crown Crest!
      const neckCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 2.08 * s, 0.72 * s),
        new THREE.Vector3(0, 2.58 * s, 1.02 * s),
        new THREE.Vector3(0, 3.12 * s, 0.94 * s),
        new THREE.Vector3(0, 3.48 * s, 1.12 * s)
      ]);
      const neck = new THREE.Mesh(new THREE.TubeGeometry(neckCurve, 16, 0.16 * s, 10, false), peacockPlumageMat);
      bodyWrap.add(neck);

      const headG = new THREE.Group();
      headG.position.set(0, 3.54 * s, 1.16 * s);
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.26 * s, 14, 12), peacockPlumageMat);
      head.scale.set(0.88, 0.92, 1.18);
      const beak = new THREE.Mesh(new THREE.ConeGeometry(0.085 * s, 0.36 * s, 8), ivoryTuskMat);
      beak.rotation.x = Math.PI * 0.56;
      beak.position.set(0, -0.02 * s, 0.36 * s);
      headG.add(head, beak);
      [-1, 1].forEach((side) => {
        const patch = new THREE.Mesh(new THREE.CircleGeometry(0.11 * s, 10), ivoryTuskMat);
        patch.position.set(side * 0.22 * s, 0.02 * s, 0.08 * s);
        patch.rotation.y = side * Math.PI * 0.45;
        const eye = new THREE.Mesh(new THREE.SphereGeometry(0.05 * s, 8, 6), darkEyeMat);
        eye.position.set(side * 0.22 * s, 0.04 * s, 0.12 * s);
        headG.add(patch, eye);
      });
      // Iconic 5-Plume Royal Crown Crest (Kalgi)
      for (let c = -2; c <= 2; c++) {
        const ca = c * 0.22;
        const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.015 * s, 0.015 * s, 0.44 * s, 5), goldMat);
        stem.position.set(Math.sin(ca) * 0.14 * s, 0.38 * s, -0.06 * s + Math.cos(ca) * 0.06 * s);
        stem.rotation.z = -ca;
        const tip = new THREE.Mesh(new THREE.SphereGeometry(0.055 * s, 8, 6), peacockPlumageMat);
        tip.position.set(Math.sin(ca) * 0.24 * s, 0.58 * s, -0.06 * s + Math.cos(ca) * 0.06 * s);
        headG.add(stem, tip);
      }
      bodyWrap.add(headG);

      // Multi-Tiered Fanned Iridescent Tail Train (19 Alpha-Cutout Ocellus Feathers across 2 Lush Concentric Arcs!)
      const tailFan = new THREE.Group();
      tailFan.position.set(0, 2.02 * s, -0.68 * s);
      const tiers = [
        { count: 11, len: 3.6 * s, wid: 1.08 * s, rad: 1.72 * s, zOff: -0.18 * s, tilt: -0.14 },
        { count: 8,  len: 2.75 * s, wid: 0.92 * s, rad: 1.28 * s, zOff: 0.04 * s,  tilt: -0.22 }
      ];
      tiers.forEach((tr) => {
        for (let i = 0; i < tr.count; i++) {
          const u = (i / (tr.count - 1)) - 0.5; // -0.5 to +0.5
          const ang = u * Math.PI * 0.96;
          const fMesh = new THREE.Mesh(new THREE.PlaneGeometry(tr.wid, tr.len), peacockFeatherMat);
          fMesh.position.set(Math.sin(ang) * tr.rad, Math.cos(ang) * tr.rad + 0.35 * s, tr.zOff - Math.abs(u) * 0.22 * s);
          fMesh.rotation.z = -ang;
          fMesh.rotation.x = tr.tilt;
          tailFan.add(fMesh);
        }
      });
      bodyWrap.add(tailFan);

      const peacockProcNodes = [bodyWrap].concat(pLegs.map((l) => l.pivot));
      const peacockGlb = attachAksharAnimalGlb(g, peacockProcNodes, './models/peacock.glb', 4.65 * s, 'walk');
      animatedAnimals.push({ kind: 'peacock', root: g, bodyWrap, pLegs, headG, tailFan, glb: peacockGlb, walkAngle: (facingY || 0) * 1.7 + s, ph: (facingY || 0) * 1.7 + s, basePos: null });
      return g;
    }

    // Helper: Ornate Arched Ceremonial Toran Gateway with Glowing Hanging Lamps
    function makeToranArch(radius, height, lampCount) {
      const g = new THREE.Group();
      const archRing = new THREE.Mesh(new THREE.TorusGeometry(radius, 0.52, 10, 42, Math.PI), goldMat);
      archRing.position.y = height;
      const innerArch = new THREE.Mesh(new THREE.TorusGeometry(radius - 0.85, 0.26, 8, 36, Math.PI), marbleMat);
      innerArch.position.y = height;
      g.add(archRing, innerArch);

      // Twin carved flanking piers
      [-radius, radius].forEach((px) => {
        const pier = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.72, height + 0.4, 10), marbleMat);
        pier.position.set(px, height / 2, 0);
        const cap = new THREE.Mesh(new THREE.SphereGeometry(0.85, 10, 8), goldMat);
        cap.position.set(px, height + 0.35, 0);
        g.add(pier, cap);
      });
      // Apex golden kalash finial
      const apex = new THREE.Mesh(new THREE.ConeGeometry(0.8, 2.6, 10), goldMat);
      apex.position.set(0, height + radius + 1.5, 0);
      g.add(apex);

      // Hanging glowing ceremonial lamps along the arch
      const count = lampCount || 7;
      for (let i = 1; i <= count; i++) {
        const ang = (i / (count + 1)) * Math.PI;
        const lx = Math.cos(ang) * (radius - 0.9);
        const ly = height + Math.sin(ang) * (radius - 0.9);
        const chain = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.5, 5), goldMat);
        chain.position.set(lx, ly - 0.75, 0);
        const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.42, 8, 8), lampGlowMat);
        bulb.position.set(lx, ly - 1.65, 0);
        g.add(chain, bulb);
      }
      return g;
    }

    // Luminous central vertical connecting pillar through all 4 Pads (visible in Full Stack)
    const spine = new THREE.Mesh(
      new THREE.CylinderGeometry(0.85, 0.85, 214, 12),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.28 })
    );
    spine.position.y = 14;
    spine.userData.skipClick = true;
    root.add(spine);

    // Layer registry for crisp top-slicing (every zone hides all overhanging discs strictly above it)
    const orderedLayers = [];
    function registerLayer(idx, grp) {
      orderedLayers.push({ idx, grp });
      root.add(grp);
    }

    // =========================================================================
    // PAD I (sliceIdx: 0): SAT-SWAROOP — TURIYATIT (Y=+114) & MAHAKARAN (Y=+98)
    // Grounded in plate-bw-satswaroop.jpg:
    //   - Upper Turiyatit recessed slightly North (Z=-14) so BOTH tiers shine in 45° view!
    //   - Twin-domed arched golden-marble throne pavilions on both tiers
    //   - Grand arched Toran & hanging glowing lamps framing Turiyatit
    //   - Two animated multi-tiered marble fountains flanking Mahakaran pavilion
    //   - Central celestial music courtyard (Sangeet Chowk) directly in front!
    // =========================================================================
    const satGrp = new THREE.Group();

    // --- Tier 1.2: Mahakaran / Ishwari Srishti (Broad Lower Marble Terrace, Y = 98) ---
    const mahaDisc = new THREE.Mesh(new THREE.CylinderGeometry(46, 48, 2.4, 72), marbleMat);
    mahaDisc.position.y = 98;
    const mahaRim = new THREE.Mesh(new THREE.TorusGeometry(46.5, 0.8, 12, 72), goldMat);
    mahaRim.rotation.x = Math.PI / 2;
    mahaRim.position.y = 99.15;
    satGrp.add(mahaDisc, mahaRim);

    // Mahakaran Twin-Domed Golden-Marble Throne Pavilion
    const mahaPav = makeTwinDomePavilion(15, 6.0, 9.5, { withThrone: true });
    mahaPav.position.set(0, 99.2, 2);
    satGrp.add(mahaPav);

    // TWO Animated Multi-Tiered Marble Fountains flanking Mahakaran Pavilion (plate-bw-satswaroop.jpg!)
    satGrp.add(makeAnimatedFountain(satGrp, -23, 99.2, 11, 1.05));
    satGrp.add(makeAnimatedFountain(satGrp, 23, 99.2, 11, 1.05));

    // Central Celestial Music Courtyard (Sangeet Chowk) directly in front of Mahakaran Pavilion
    const musicCourtyard = new THREE.Mesh(new THREE.CylinderGeometry(11.5, 12.2, 0.35, 36), mandalaFloorMat);
    musicCourtyard.position.set(0, 99.38, 22);
    const musicTrim = new THREE.Mesh(new THREE.TorusGeometry(11.8, 0.32, 8, 40), goldMat);
    musicTrim.rotation.x = Math.PI / 2;
    musicTrim.position.set(0, 99.55, 22);
    satGrp.add(musicCourtyard, musicTrim);

    // Ceremonial Golden Musical Dais & Sculpted Veena / Mridangam Plinths in Music Courtyard
    const stageCenter = new THREE.Mesh(new THREE.CylinderGeometry(3.8, 4.4, 0.6, 20), warmMarbleMat);
    stageCenter.position.set(0, 99.8, 22);
    const veenaNeck = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.22, 3.6, 8), goldMat);
    veenaNeck.rotation.z = 0.65;
    veenaNeck.position.set(-1.1, 101.4, 22);
    const veenaGourd = new THREE.Mesh(new THREE.SphereGeometry(0.72, 10, 8), crimsonVelvetMat);
    veenaGourd.position.set(-2.1, 100.65, 22);
    const mridangam = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.52, 2.2, 12), goldMat);
    mridangam.rotation.z = Math.PI / 2;
    mridangam.position.set(1.6, 100.6, 22.4);
    satGrp.add(stageCenter, veenaNeck, veenaGourd, mridangam);

    // Ring of glowing celestial lamp pillars around Mahakaran perimeter
    for (let p = 0; p < 12; p++) {
      const a = (p / 12) * Math.PI * 2;
      const lx = Math.cos(a) * 41.5;
      const lz = Math.sin(a) * 41.5;
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.48, 4.6, 8), goldMat);
      post.position.set(lx, 101.5, lz);
      const glow = new THREE.Mesh(new THREE.SphereGeometry(0.55, 8, 8), lampGlowMat);
      glow.position.set(lx, 104.0, lz);
      satGrp.add(post, glow);
    }

    // --- Tier 1.1: Turiyatit / Nirmal Chetan (Elevated Celestial Terrace, Y = 114, Z = -14) ---
    const turiDisc = new THREE.Mesh(new THREE.CylinderGeometry(24, 26, 2.2, 64), marbleMat);
    turiDisc.position.set(0, 114, -14);
    const turiRim = new THREE.Mesh(new THREE.TorusGeometry(24.4, 0.72, 10, 64), goldMat);
    turiRim.rotation.x = Math.PI / 2;
    turiRim.position.set(0, 115.1, -14);
    // Sculpted marble pillars supporting the elevated Turiyatit terrace above Mahakaran
    for (let c = 0; c < 8; c++) {
      const a = (c / 8) * Math.PI * 2;
      const sup = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.95, 14.5, 10), marbleMat);
      sup.position.set(Math.cos(a) * 20, 106.2, -14 + Math.sin(a) * 20);
      satGrp.add(sup);
    }
    satGrp.add(turiDisc, turiRim);

    // Turiyatit Twin-Domed Golden-Marble Throne Pavilion
    const turiPav = makeTwinDomePavilion(13.5, 5.6, 8.8, { withThrone: true });
    turiPav.position.set(0, 115.1, -14);
    satGrp.add(turiPav);

    // Grand Arched Ceremonial Toran & Glowing Hanging Lamps framing Turiyatit (plate-bw-satswaroop.jpg!)
    const turiToran = makeToranArch(16.5, 3.2, 9);
    turiToran.position.set(0, 115.1, -8.2);
    satGrp.add(turiToran);

    // Lush celestial flowering fine-leaf trees framing the rear rim of Mahakaran
    addFineLeafTreeRing(satGrp, 99.2, 34, 42, 18, 55, {
      mat1: leafCelestial,
      mat2: leafRich2,
      withBlossoms: true,
      angleStart: Math.PI * 1.05,
      angleSpan: Math.PI * 0.9,
      scale: 0.92
    });
    registerLayer(0, tag(satGrp, 'akshar-sat-swaroop'));

    // =========================================================================
    // PAD II (sliceIdx: 1): KEVAL BRAHMA — DIVYA BRAHMAPUR (Y = +74)
    // Grounded in plate-bw-keval-sabalik.jpg & plate-trad-keval-sabalik.jpg:
    //   - Lush fine-leaf sacred forest backdrop
    //   - Ornate twin-arch golden Keval Brahma + Anand Yogmaya royal pavilion
    //   - Sculpted white-elephant & peacock corner plinths
    //   - Detailed 3D miniature Paramdham / Yamuna / 7-Vans / Hindole reflection!
    // =========================================================================
    const kevalGrp = new THREE.Group();
    const kevalDisc = new THREE.Mesh(new THREE.CylinderGeometry(54, 56, 2.8, 72), [marbleMat, meadowMat, marbleMat]);
    kevalDisc.position.y = 74;
    const kevalRim = new THREE.Mesh(new THREE.TorusGeometry(54.4, 0.95, 12, 72), goldMat);
    kevalRim.rotation.x = Math.PI / 2;
    kevalRim.position.y = 75.4;
    kevalGrp.add(kevalDisc, kevalRim);

    // Dense lush fine-leaf sacred forest framing the pavilion (leaves clear sightline in front)
    addFineLeafTreeRing(kevalGrp, 75.4, 35, 50, 56, 101, {
      mat1: leafRich1,
      mat2: leafRich2,
      scale: 1.08,
      excludeFn: (x, z) => (z > -2 && Math.abs(x) < 33) || (z > -26 && z <= -2 && Math.abs(x) < 22)
    });

    // Ornate Twin-Arch Golden Keval Brahma + Anand Yogmaya Royal Pavilion (North terrace)
    const kevalPav = makeTwinDomePavilion(19, 8.2, 11.5, { withThrone: true });
    kevalPav.position.set(0, 75.4, -14);
    kevalGrp.add(kevalPav);

    // Sculpted White-Elephant Corner Promenades (safely clear of the Rangmahal/Akshardham moats!)
    const leftEleph = makeSculptedElephant(1.12, 0.55);
    leftEleph.position.set(-30, 75.4, -12.5);
    const rightEleph = makeSculptedElephant(1.12, -0.55);
    rightEleph.position.set(30, 75.4, -12.5);
    kevalGrp.add(leftEleph, rightEleph);

    // Sculpted Vibrant Peacock Corner Plinths beside the Pavilion
    const leftPeacock = makeSculptedPeacock(1.08, 0.35);
    leftPeacock.position.set(-15.5, 75.4, -9);
    const rightPeacock = makeSculptedPeacock(1.08, -0.35);
    rightPeacock.position.set(15.5, 75.4, -9);
    kevalGrp.add(leftPeacock, rightPeacock);

    // --- Detailed 3D Miniature Paramdham / Yamuna / 7-Vans / Hindole Reflection Inlay ---
    const reflGroup = new THREE.Group();
    reflGroup.position.set(0, 75.45, 0);

    // Marble inlay frame under the reflection diagram
    const inlayPad = new THREE.Mesh(new THREE.BoxGeometry(50, 0.24, 28), warmMarbleMat);
    inlayPad.position.set(0, 0.12, 11.5);
    reflGroup.add(inlayPad);

    // Iconic U-shaped Turquoise Yamuna Ji & Moat Canal System (per plate-bw-keval-sabalik.jpg!)
    const yamunaBottom = new THREE.Mesh(new THREE.BoxGeometry(44, 0.42, 4.2), turqWaterMat);
    yamunaBottom.position.set(0, 0.34, 21.5);
    const leftCanalArm = new THREE.Mesh(new THREE.BoxGeometry(4.0, 0.42, 19.5), turqWaterMat);
    leftCanalArm.position.set(-20, 0.34, 12.2);
    const rightCanalArm = new THREE.Mesh(new THREE.BoxGeometry(4.0, 0.42, 19.5), turqWaterMat);
    rightCanalArm.position.set(20, 0.34, 12.2);
    // Golden canal edging rails
    const yamunaRail = new THREE.Mesh(new THREE.BoxGeometry(45.2, 0.26, 4.8), goldMat);
    yamunaRail.position.set(0, 0.24, 21.5);
    reflGroup.add(yamunaRail, yamunaBottom, leftCanalArm, rightCanalArm);

    // Left Arm Crown: Miniature Circular Rangmahal / Paramdham Lotus-Palace Reflection + Kunjvan
    const miniRangMoat = new THREE.Mesh(new THREE.CylinderGeometry(6.2, 6.4, 0.4, 28), turqWaterMat);
    miniRangMoat.position.set(-20, 0.36, 2.6);
    const miniRangOuter = new THREE.Mesh(new THREE.CylinderGeometry(4.6, 4.9, 1.5, 24), marbleMat);
    miniRangOuter.position.set(-20, 0.98, 2.6);
    const miniRangRing = new THREE.Mesh(new THREE.TorusGeometry(4.65, 0.28, 8, 28), crimsonVelvetMat);
    miniRangRing.rotation.x = Math.PI / 2;
    miniRangRing.position.set(-20, 1.75, 2.6);
    const miniRangDome = makeOrnateDome(2.1, goldMat);
    miniRangDome.position.set(-20, 1.72, 2.6);
    reflGroup.add(miniRangMoat, miniRangOuter, miniRangRing, miniRangDome);

    // Miniature Kunjvan grove to the outer-left of Rangmahal reflection
    for (let k = 0; k < 5; k++) {
      const ka = Math.PI * 0.75 + k * 0.24;
      const kt = new THREE.Mesh(leafClusterGeo, leafRich2);
      kt.scale.set(0.55, 0.55, 0.55);
      kt.position.set(-20 + Math.cos(ka) * 8.2, 1.35, 2.6 + Math.sin(ka) * 8.2);
      reflGroup.add(kt);
    }

    // Right Arm Crown: Miniature Golden Akshardham / 4-Quadrant Chandni Chowk Mandala + Hindole!
    const miniAkshMoat = new THREE.Mesh(new THREE.CylinderGeometry(6.2, 6.4, 0.4, 28), turqWaterMat);
    miniAkshMoat.position.set(20, 0.36, 2.6);
    const miniAkshBase = new THREE.Mesh(new THREE.CylinderGeometry(4.6, 4.9, 1.4, 24), goldMat);
    miniAkshBase.position.set(20, 0.94, 2.6);
    const crossBar1 = new THREE.Mesh(new THREE.BoxGeometry(8.8, 0.35, 0.65), warmMarbleMat);
    crossBar1.position.set(20, 1.7, 2.6);
    const crossBar2 = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.35, 8.8), warmMarbleMat);
    crossBar2.position.set(20, 1.7, 2.6);
    const miniAkshDome = makeOrnateDome(1.85, goldMat);
    miniAkshDome.position.set(20, 1.72, 2.6);
    reflGroup.add(miniAkshMoat, miniAkshBase, crossBar1, crossBar2, miniAkshDome);

    // Iconic Hindole (Golden Royal Swing Arch on eastern bank of Right Arm, per plate!)
    const hindoleGrp = new THREE.Group();
    hindoleGrp.position.set(26.5, 0.25, 16.5);
    const hLeft = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.28, 4.6, 8), goldMat);
    hLeft.position.set(-1.8, 2.3, 0);
    const hRight = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.28, 4.6, 8), goldMat);
    hRight.position.set(1.8, 2.3, 0);
    const hTop = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.42, 0.55), goldMat);
    hTop.position.set(0, 4.65, 0);
    const hSeat = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.25, 0.9), crimsonVelvetMat);
    hSeat.position.set(0, 1.35, 0);
    const hChainL = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 3.2, 5), goldMat);
    hChainL.position.set(-0.9, 3.0, 0);
    const hChainR = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 3.2, 5), goldMat);
    hChainR.position.set(0.9, 3.0, 0);
    hindoleGrp.add(hLeft, hRight, hTop, hSeat, hChainL, hChainR);
    reflGroup.add(hindoleGrp);

    // 7 Parallel Miniature Van (Orchard) Strips between Simhasan and Yamuna Ji!
    const vanColors = [0x15803d, 0x22c55e, 0xf472b6, 0xfbbf24, 0x34d399, 0x16a34a, 0x10b981];
    for (let v = -3; v <= 3; v++) {
      const vx = v * 4.4;
      const strip = new THREE.Mesh(
        new THREE.BoxGeometry(2.4, 0.35, 16.5),
        new THREE.MeshStandardMaterial({ color: vanColors[v + 3], roughness: 0.65 })
      );
      strip.position.set(vx, 0.34, 9.8);
      reflGroup.add(strip);
      // 4 miniature fine-leaf garden bushes along each Van strip
      for (let b = 0; b < 4; b++) {
        const bush = new THREE.Mesh(leafClusterGeo, v === 0 ? leafBlossom : (b % 2 ? leafRich2 : leafRich1));
        bush.scale.set(0.42, 0.36, 0.42);
        bush.position.set(vx, 0.92, 3.6 + b * 4.1);
        reflGroup.add(bush);
      }
    }
    // --- Keval Brahma (Buddhi — Clarity & Discernment): Crystalline Mirror Floor & Prism Light Dome ---
    const buddhiMirrorMat = new THREE.MeshStandardMaterial({
      color: 0xe0f2fe,
      emissive: 0x38bdf8,
      emissiveIntensity: 0.16,
      roughness: 0.06,
      metalness: 0.88,
      transparent: true,
      opacity: 0.42,
      polygonOffset: true,
      polygonOffsetFactor: -1
    });
    const buddhiMirrorDisc = new THREE.Mesh(new THREE.CircleGeometry(34, 64), buddhiMirrorMat);
    buddhiMirrorDisc.rotation.x = -Math.PI / 2;
    buddhiMirrorDisc.position.set(0, 75.43, 6);
    buddhiMirrorDisc.userData.skipClick = true;

    const buddhiPrismGrp = new THREE.Group();
    buddhiPrismGrp.position.set(-3.8, 79.4, -14.2);
    const prismShell = new THREE.Mesh(
      new THREE.IcosahedronGeometry(3.2, 1),
      new THREE.MeshBasicMaterial({ color: 0xbae6fd, wireframe: true, transparent: true, opacity: 0.34, depthWrite: false })
    );
    const prismCore = new THREE.Mesh(
      new THREE.OctahedronGeometry(1.55, 0),
      new THREE.MeshStandardMaterial({ color: 0xf0f9ff, emissive: 0x38bdf8, emissiveIntensity: 0.72, roughness: 0.08, metalness: 0.45, transparent: true, opacity: 0.82 })
    );
    const prismRing = new THREE.Mesh(
      new THREE.TorusGeometry(3.8, 0.09, 8, 48),
      new THREE.MeshBasicMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0.55, depthWrite: false })
    );
    prismRing.rotation.x = Math.PI / 2;
    buddhiPrismGrp.add(prismShell, prismCore, prismRing);
    for (let ray = 0; ray < 8; ray++) {
      const ra = (ray / 8) * Math.PI * 2;
      const rBeam = new THREE.Mesh(
        new THREE.CylinderGeometry(0.04, 0.14, 5.2, 6),
        new THREE.MeshBasicMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.24, depthWrite: false, blending: THREE.AdditiveBlending })
      );
      rBeam.position.set(Math.cos(ra) * 1.4, 1.2, Math.sin(ra) * 1.4);
      rBeam.rotation.z = -Math.cos(ra) * 0.42;
      rBeam.rotation.x = Math.sin(ra) * 0.42;
      buddhiPrismGrp.add(rBeam);
    }
    buddhiPrismGrp.userData.skipClick = true;
    kevalGrp.add(buddhiMirrorDisc, buddhiPrismGrp);
    animatedSpins.push({ obj: prismShell, axis: 'y', speed: 0.22 });
    animatedSpins.push({ obj: prismCore, axis: 'y', speed: -0.38 });

    kevalGrp.add(reflGroup);
    registerLayer(1, tag(kevalGrp, 'akshar-keval'));

    // =========================================================================
    // PAD III (sliceIdx: 2, 3, 4, 5): SABALIK BRAHMA — 4 SLICEABLE ANIMATED WORLDS
    // =========================================================================

    // --- III.1 (sliceIdx: 2): Mahamadi / Bhauramayi / Bhanwari Bahisht (Y = 48) ---
    // Twin-domed सबलिक ब्रह्म का धाम pavilion + animated emerald lotus lake +
    // 24 gently bobbing 3D pink lotuses + animated cascading waterfall with rising mist + fountain!
    const sab1Grp = new THREE.Group();
    const s1Base = new THREE.Mesh(new THREE.CylinderGeometry(58, 60, 2.6, 72), [marbleMat, emeraldLakeMat, marbleMat]);
    s1Base.position.y = 48;
    const s1Rim = new THREE.Mesh(new THREE.TorusGeometry(58.4, 1.1, 12, 72), marbleMat);
    s1Rim.rotation.x = Math.PI / 2;
    s1Rim.position.y = 49.4;
    const s1ShoreRing = new THREE.Mesh(new THREE.RingGeometry(46, 58, 64), meadowMat);
    s1ShoreRing.rotation.x = -Math.PI / 2;
    s1ShoreRing.position.y = 49.36;
    sab1Grp.add(s1Base, s1Rim, s1ShoreRing);

    // Twin-Domed "सबलिक ब्रह्म का धाम" Pavilion on elevated lakeside marble peninsula
    const s1Island = new THREE.Mesh(new THREE.CylinderGeometry(13.5, 15.2, 1.8, 32), marbleMat);
    s1Island.position.set(0, 49.9, -18);
    const s1Pav = makeTwinDomePavilion(15.5, 6.8, 10.0, { withThrone: true });
    s1Pav.position.set(0, 50.8, -18);
    sab1Grp.add(s1Island, s1Pav);

    // --- Sabalik Brahma (Chitta — Deep Reservoir of Eternal Memory): Concentric Golden Ripples & Luminous Lotus Aura ---
    for (let r = 0; r < 5; r++) {
      const chittaRipMat = new THREE.MeshBasicMaterial({
        color: r % 2 === 0 ? 0xfde68a : 0x6ee7b7,
        transparent: true,
        opacity: 0.55,
        side: THREE.DoubleSide,
        depthWrite: false
      });
      const chittaRip = new THREE.Mesh(new THREE.RingGeometry(4.2, 4.9, 56), chittaRipMat);
      chittaRip.rotation.x = -Math.PI / 2;
      chittaRip.position.set(0, 49.45, 4);
      chittaRip.userData.skipClick = true;
      sab1Grp.add(chittaRip);
      animatedWaves.push({ layerGrp: sab1Grp, mesh: chittaRip, mat: chittaRipMat, phase: r * 0.20, minScale: 0.85, maxScale: 7.4 });
    }
    const chittaCoreAura = new THREE.Mesh(
      new THREE.TorusGeometry(2.6, 0.14, 10, 40),
      new THREE.MeshStandardMaterial({ color: 0xfef3c7, emissive: 0xfbbf24, emissiveIntensity: 0.78, roughness: 0.18, metalness: 0.65, transparent: true, opacity: 0.85 })
    );
    chittaCoreAura.rotation.x = Math.PI / 2;
    chittaCoreAura.position.set(0, 54.4, -18.2);
    chittaCoreAura.userData.skipClick = true;
    sab1Grp.add(chittaCoreAura);
    animatedPulses.push({ obj: chittaCoreAura, mat: chittaCoreAura.material, baseScale: 1.0, amp: 0.10, speed: 1.6, phase: 0.8 });

    // 24 Gently Bobbing 3D Sculpted Pink Lotuses on the Emerald Lake
    addLotuses(sab1Grp, 49.42, 24, 8, 43, 202, (x, z) => {
      const distPav = Math.hypot(x, z + 18);
      const distFnt = Math.hypot(x + 26, z - 8);
      const distWf = Math.hypot(x + 26, z + 28);
      return distPav < 17.5 || distFnt < 7.5 || distWf < 10;
    });

    // Animated Cascading Waterfall plunging down mossy stratified cliffs (NW bank, unobstructed!)
    const wfGrp = new THREE.Group();
    wfGrp.position.set(-26, 49.3, -32);
    wfGrp.rotation.y = 0.52;
    const cliffMain = new THREE.Mesh(new THREE.DodecahedronGeometry(11.5, 1), snowRockMat);
    cliffMain.scale.set(1.55, 1.15, 0.78);
    cliffMain.position.set(0, 8.2, -3.5);
    const cliffL = new THREE.Mesh(new THREE.DodecahedronGeometry(7.2, 1), snowRockMat);
    cliffL.position.set(-10, 5.2, -1.8);
    const cliffR = new THREE.Mesh(new THREE.DodecahedronGeometry(6.8, 1), snowRockMat);
    cliffR.position.set(10, 4.8, -1.5);
    const wfSheet = new THREE.Mesh(new THREE.PlaneGeometry(8.5, 15.2), waterfallMat);
    wfSheet.position.set(0, 7.6, 2.2);
    wfSheet.rotation.x = -0.18;
    const wfFoam = new THREE.Mesh(new THREE.CircleGeometry(5.6, 20), new THREE.MeshBasicMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.58 }));
    wfFoam.rotation.x = -Math.PI / 2;
    wfFoam.position.set(0, 0.22, 3.8);
    wfGrp.add(cliffMain, cliffL, cliffR, wfSheet, wfFoam);

    // Rising Waterfall Mist Spray Particles (60 billowing soft sprites)
    const mistCount = 60;
    const mistPos = new Float32Array(mistCount * 3);
    const mistSeeds = [];
    for (let i = 0; i < mistCount; i++) {
      mistSeeds.push({
        phase: seeded(i * 5.1),
        sx: (seeded(i * 3.3) - 0.5) * 9.5,
        sz: 3.0 + (seeded(i * 7.7) - 0.5) * 4.5,
        speed: 0.45 + seeded(i * 11.1) * 0.55
      });
      mistPos[i * 3] = mistSeeds[i].sx;
      mistPos[i * 3 + 1] = 0.6;
      mistPos[i * 3 + 2] = mistSeeds[i].sz;
    }
    const mistGeo = new THREE.BufferGeometry();
    mistGeo.setAttribute('position', new THREE.BufferAttribute(mistPos, 3));
    const mistPoints = new THREE.Points(
      mistGeo,
      new THREE.PointsMaterial({ map: glowSpriteTex, color: 0xe0f2fe, size: 3.4, transparent: true, opacity: 0.62, depthWrite: false, blending: THREE.AdditiveBlending })
    );
    wfGrp.add(mistPoints);
    animatedParticles.push({ layerGrp: sab1Grp, type: 'mist', geo: mistGeo, seeds: mistSeeds });
    sab1Grp.add(wfGrp);

    // Sculptural Multi-Tiered Fountain (left lakeshore, matching plate-bw-keval-sabalik.jpg!)
    sab1Grp.add(makeAnimatedFountain(sab1Grp, -26, 49.4, 8, 1.15));

    // Lakeshore Elephant & Peacock Promenades on the verdant grassy shore (never walking on water!)
    const s1Eleph = makeSculptedElephant(1.0, -0.8);
    s1Eleph.position.set(48, 49.4, -14);
    const s1Peacock = makeSculptedPeacock(1.05, -0.6);
    s1Peacock.position.set(46, 49.4, 18);
    sab1Grp.add(s1Eleph, s1Peacock);

    addFineLeafTreeRing(sab1Grp, 49.4, 48, 56, 42, 210, {
      mat1: leafRich1,
      mat2: leafRich2,
      scale: 1.05,
      excludeFn: (x, z) => (
        Math.hypot(x + 26, z + 32) < 16 ||
        Math.hypot(x - 48, z + 14) < 10.5 ||
        Math.hypot(x - 46, z - 18) < 9.5
      )
    });
    registerLayer(2, tag(sab1Grp, 'akshar-sabalik'));

    // --- III.2 (sliceIdx: 3): Mahakaran — Akhand Raas (Moonlit Mandala, Y = 34) ---
    // Moonlit forest glade + circular marble-and-gold Raas Mandala +
    // slowly rotating ring of glowing golden lotus lanterns + swirling celestial firefly motes!
    const sab2Grp = new THREE.Group();
    const s2Base = new THREE.Mesh(new THREE.CylinderGeometry(60, 62, 2.4, 72), [marbleMat, moonMeadowMat, marbleMat]);
    s2Base.position.y = 34;
    const s2Rim = new THREE.Mesh(new THREE.TorusGeometry(60.4, 0.85, 10, 72), goldMat);
    s2Rim.rotation.x = Math.PI / 2;
    s2Rim.position.y = 35.2;
    sab2Grp.add(s2Base, s2Rim);

    // Circular Marble-and-Gold Raas Mandala Platform with Inlaid Lotus Floor
    const raasBase = new THREE.Mesh(new THREE.CylinderGeometry(23.5, 25.2, 1.15, 48), marbleMat);
    raasBase.position.y = 35.75;
    const raasFloor = new THREE.Mesh(new THREE.CylinderGeometry(22.2, 22.2, 0.22, 48), mandalaFloorMat);
    raasFloor.position.y = 36.4;
    const raasGoldRing = new THREE.Mesh(new THREE.TorusGeometry(23.6, 0.55, 10, 56), goldMat);
    raasGoldRing.rotation.x = Math.PI / 2;
    raasGoldRing.position.y = 36.42;
    const raasInnerDais = new THREE.Mesh(new THREE.CylinderGeometry(5.2, 6.2, 0.95, 24), marbleMat);
    raasInnerDais.position.y = 36.9;
    const raasCenterLotus = makeDetailedLotus(2.2);
    raasCenterLotus.position.y = 37.45;
    sab2Grp.add(raasBase, raasFloor, raasGoldRing, raasInnerDais, raasCenterLotus);

    // 16 Carved Golden Pillars around Raas Mandala with Festooned Upper Ring
    const upperCanopyRing = new THREE.Mesh(new THREE.TorusGeometry(20.8, 0.42, 10, 56), goldMat);
    upperCanopyRing.rotation.x = Math.PI / 2;
    upperCanopyRing.position.y = 41.8;
    sab2Grp.add(upperCanopyRing);
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      const px = Math.cos(a) * 20.8;
      const pz = Math.sin(a) * 20.8;
      const pil = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.4, 5.4, 8), goldMat);
      pil.position.set(px, 39.1, pz);
      const fin = new THREE.Mesh(new THREE.ConeGeometry(0.46, 1.3, 8), goldMat);
      fin.position.set(px, 42.6, pz);
      sab2Grp.add(pil, fin);
    }

    // Slowly Rotating Ring of 16 Glowing Golden Lotus Lanterns!
    const lanternRingGrp = new THREE.Group();
    lanternRingGrp.position.y = 43.2;
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      const r = 16.5;
      const lg = new THREE.Group();
      lg.position.set(Math.cos(a) * r, 0, Math.sin(a) * r);
      const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.35, 0.65, 8), goldMat);
      const orb = new THREE.Mesh(new THREE.SphereGeometry(0.68, 10, 8), lampGlowMat);
      orb.position.y = 0.65;
      const halo = new THREE.Mesh(new THREE.TorusGeometry(1.05, 0.08, 6, 16), lampGlowMat);
      halo.rotation.x = Math.PI / 2;
      halo.position.y = 0.55;
      lg.add(cup, orb, halo);
      lanternRingGrp.add(lg);
    }
    sab2Grp.add(lanternRingGrp);
    animatedSpins.push({ obj: lanternRingGrp, axis: 'y', speed: 0.24 });

    // Swirling Celestial Firefly Motes (160 luminous swirling sprites around the moonlit glade)
    const fireflyCount = 160;
    const ffPos = new Float32Array(fireflyCount * 3);
    const ffSeeds = [];
    for (let i = 0; i < fireflyCount; i++) {
      const r = 6 + seeded(i * 4.3) * 44;
      const a = seeded(i * 7.9) * Math.PI * 2;
      const baseH = 36.5 + seeded(i * 2.7) * 11;
      ffSeeds.push({ r, a, baseH, spd: 0.14 + seeded(i * 9.1) * 0.24, bob: seeded(i * 6.3) * Math.PI * 2 });
      ffPos[i * 3] = Math.cos(a) * r;
      ffPos[i * 3 + 1] = baseH;
      ffPos[i * 3 + 2] = Math.sin(a) * r;
    }
    const ffGeo = new THREE.BufferGeometry();
    ffGeo.setAttribute('position', new THREE.BufferAttribute(ffPos, 3));
    const ffPoints = new THREE.Points(
      ffGeo,
      new THREE.PointsMaterial({ map: glowSpriteTex, color: 0xfde68a, size: 1.7, transparent: true, opacity: 0.88, depthWrite: false, blending: THREE.AdditiveBlending })
    );
    sab2Grp.add(ffPoints);
    animatedParticles.push({ layerGrp: sab2Grp, type: 'fireflies', geo: ffGeo, seeds: ffSeeds });

    // Moonlit Fine-Leaf Forest Glade
    addFineLeafTreeRing(sab2Grp, 35.2, 31, 56, 56, 303, { mat1: leafMoon1, mat2: leafMoon2, scale: 1.08 });
    registerLayer(3, tag(sab2Grp, 'akshar-sabalik'));

    // --- III.3 (sliceIdx: 4): Karan — Braj Lila (Pastoral Meadow, Winding River & Kadamba Groves, Y = 20) ---
    const sab3Grp = new THREE.Group();
    const s3Base = new THREE.Mesh(new THREE.CylinderGeometry(62, 64, 2.4, 72), [marbleMat, meadowMat, marbleMat]);
    s3Base.position.y = 20;
    const s3Rim = new THREE.Mesh(new THREE.TorusGeometry(62.4, 0.85, 10, 72), goldMat);
    s3Rim.rotation.x = Math.PI / 2;
    s3Rim.position.y = 21.2;
    sab3Grp.add(s3Base, s3Rim);

    // Gentle pastoral green mounds
    [[-34, -22, 14], [32, -26, 15], [36, 22, 13], [-32, 26, 12]].forEach(([mx, mz, mr]) => {
      const mound = new THREE.Mesh(new THREE.SphereGeometry(mr, 18, 10, 0, Math.PI * 2, 0, Math.PI * 0.32), meadowMat);
      mound.scale.set(1, 0.28, 1);
      mound.position.set(mx, 21.1, mz);
      sab3Grp.add(mound);
    });

    // Animated Winding Turquoise River (graceful S-curve meandering across the meadow!)
    const riverPts = [
      new THREE.Vector3(-56, 0, -14),
      new THREE.Vector3(-34, 0, -4),
      new THREE.Vector3(-16, 0, 16),
      new THREE.Vector3(6, 0, 22),
      new THREE.Vector3(26, 0, 6),
      new THREE.Vector3(44, 0, -14),
      new THREE.Vector3(56, 0, -18)
    ];
    const riverCurve = new THREE.CatmullRomCurve3(riverPts);
    const riverTube = new THREE.Mesh(new THREE.TubeGeometry(riverCurve, 64, 3.6, 8, false), turqWaterMat);
    riverTube.scale.set(1, 0.09, 1);
    riverTube.position.y = 21.32;
    sab3Grp.add(riverTube);

    // Arched Sandstone-and-Gold Vraj Footbridge crossing the river
    const bridgeArch = new THREE.Mesh(new THREE.TorusGeometry(4.4, 0.65, 8, 22, Math.PI), sandstoneMat);
    bridgeArch.position.set(6, 21.0, 22);
    bridgeArch.rotation.y = Math.PI / 2 - 0.15;
    const bridgeRail = new THREE.Mesh(new THREE.TorusGeometry(4.75, 0.18, 6, 22, Math.PI), goldMat);
    bridgeRail.position.set(6, 21.4, 22);
    bridgeRail.rotation.y = Math.PI / 2 - 0.15;
    sab3Grp.add(bridgeArch, bridgeRail);

    // Carved Vraj Pavilions (Central Ornate Vraj Mandap + 2 Flanking Carved Chhatris)
    const brajMain = makeTwinDomePavilion(13.5, 5.8, 9.5, { domeColor: 0xf59e0b, pillarMat: sandstoneMat, withThrone: true });
    brajMain.position.set(0, 21.2, -10);
    const brajChhatriL = makeMultiDomePalace(7.5, 4.4, 7.5, 0xf97316, null);
    brajChhatriL.position.set(-24, 21.2, -18);
    const brajChhatriR = makeMultiDomePalace(7.5, 4.4, 7.5, 0xfbbf24, null);
    brajChhatriR.position.set(24, 21.2, -18);
    sab3Grp.add(brajMain, brajChhatriL, brajChhatriR);

    // Flowering Kadamba Fine-Leaf Groves (with golden Kadamba blossom accents, clear of pavilions, river & cows!)
    addFineLeafTreeRing(sab3Grp, 21.2, 22, 57, 60, 404, {
      mat1: leafKadamba1,
      mat2: leafKadamba2,
      withBlossoms: true,
      scale: 1.06,
      excludeFn: (x, z) => {
        if (Math.hypot(x, z + 10) < 13 || Math.hypot(x + 24, z + 18) < 8.5 || Math.hypot(x - 24, z + 18) < 8.5) return true;
        if (Math.hypot(x, z - 4.5) < 9.5) return true;
        if (Math.hypot(x + 18, z - 2) < 6.5 || Math.hypot(x - 18, z - 2) < 6.5 || Math.hypot(x + 32, z + 8) < 6.5 || Math.hypot(x - 32, z + 4) < 6.5) return true;
        // Keep river channel open
        const sampleZ = Math.sin((x + 18) * 0.065) * 19 + 4;
        return Math.abs(z - sampleZ) < 6.8;
      }
    });
    registerLayer(4, tag(sab3Grp, 'akshar-sabalik'));

    // --- III.4 (sliceIdx: 5): Sukshma — Chidananda Lahari + Shivakalyani Shakti (Y = 6) ---
    // Animated concentric glowing waves of Chidananda Lahari rippling around the central royal pavilion
    // & gently rotating pink-lotus Shivakalyani Shakti shrine!
    const sab4Grp = new THREE.Group();
    const s4Base = new THREE.Mesh(new THREE.CylinderGeometry(64, 66, 2.4, 72), [marbleMat, turqWaterMat, marbleMat]);
    s4Base.position.y = 6;
    const s4Rim = new THREE.Mesh(new THREE.TorusGeometry(64.4, 0.9, 10, 72), goldMat);
    s4Rim.rotation.x = Math.PI / 2;
    s4Rim.position.y = 7.25;
    sab4Grp.add(s4Base, s4Rim);

    // Central Verdant Sanctuary Island & Royal Resting Pavilion (Chidananda Lahari)
    const chidIsland = new THREE.Mesh(new THREE.CylinderGeometry(20, 22.5, 1.5, 48), [marbleMat, meadowMat, marbleMat]);
    chidIsland.position.set(-6, 7.6, 0);
    const chidPav = makeTwinDomePavilion(14.5, 6.2, 9.5, { domeColor: 0xfbbf24, withThrone: true });
    chidPav.position.set(-6, 8.35, 0);
    sab4Grp.add(chidIsland, chidPav);

    // 5 Animated Concentric Glowing Waves of Chidananda Lahari radiating continuously!
    for (let w = 0; w < 5; w++) {
      const wMat = new THREE.MeshBasicMaterial({
        color: w % 2 === 0 ? 0x7dd3fc : 0xfde68a,
        transparent: true,
        opacity: 0.65,
        side: THREE.DoubleSide
      });
      const waveRing = new THREE.Mesh(new THREE.TorusGeometry(23, 0.36, 8, 64), wMat);
      waveRing.rotation.x = Math.PI / 2;
      waveRing.position.set(-6, 7.45, 0);
      sab4Grp.add(waveRing);
      animatedWaves.push({ layerGrp: sab4Grp, mesh: waveRing, mat: wMat, phase: w / 5, minScale: 0.96, maxScale: 2.38 });
    }

    // Gently Rotating Pink-Lotus Shivakalyani Shakti Shrine on Eastern Islet
    const shivIslet = new THREE.Mesh(new THREE.CylinderGeometry(11, 12.6, 1.4, 32), marbleMat);
    shivIslet.position.set(27, 7.5, 6);
    const shivShrine = new THREE.Group();
    shivShrine.position.set(27, 8.25, 6);
    const bigLotus = makeDetailedLotus(4.2);
    const shivHalo = new THREE.Mesh(new THREE.TorusGeometry(4.8, 0.24, 10, 36), goldMat);
    shivHalo.position.y = 5.4;
    shivShrine.add(bigLotus, shivHalo);
    sab4Grp.add(shivIslet, shivShrine);
    animatedSpins.push({ obj: bigLotus, axis: 'y', speed: 0.28 });

    // Fine-leaf riverside trees framing Chidananda Island
    const chidTrees = new THREE.Group();
    chidTrees.position.set(-6, 0, 0);
    addFineLeafTreeRing(chidTrees, 8.35, 14.5, 18.5, 12, 470, {
      mat1: leafRich1,
      mat2: leafRich2,
      scale: 0.82,
      angleStart: Math.PI * 0.9,
      angleSpan: Math.PI * 1.2
    });
    sab4Grp.add(chidTrees);
    registerLayer(5, tag(sab4Grp, 'akshar-sabalik'));

    // =========================================================================
    // PAD IV (sliceIdx: 5.5, 6, 7, 8, 9, 10): AVYAKRIT BRAHMA — 7 SLICEABLE WORLDS
    // =========================================================================

    // --- IV.1–2 (sliceIdx: 5.5): Sunlit Raas Valley & Goloka Hills (Y = -8) ---
    const avy1Grp = new THREE.Group();
    const a1Disc = new THREE.Mesh(new THREE.CylinderGeometry(66, 68, 2.2, 72), [marbleMat, meadowMat, marbleMat]);
    a1Disc.position.y = -8;
    const a1Rim = new THREE.Mesh(new THREE.TorusGeometry(66.4, 0.85, 10, 72), goldMat);
    a1Rim.rotation.x = Math.PI / 2;
    a1Rim.position.y = -6.85;
    avy1Grp.add(a1Disc, a1Rim);

    // Rolling sunlit Goloka hills along back & flanks
    [[-36, -28, 17, 7.5], [-12, -38, 18, 9.0], [14, -38, 17, 8.5], [38, -26, 16, 7.0], [-44, 4, 14, 5.5], [44, 6, 14, 5.5]].forEach(([hx, hz, hr, hh]) => {
      const hill = new THREE.Mesh(new THREE.SphereGeometry(hr, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.45), meadowMat);
      hill.scale.set(1, hh / hr, 1);
      hill.position.set(hx, -7.0, hz);
      avy1Grp.add(hill);
    });

    // Sunlit Raas Valley Golden Courtyard & Sanctuary Mandap
    const a1Court = new THREE.Mesh(new THREE.CylinderGeometry(20, 21.5, 0.65, 40), mandalaFloorMat);
    a1Court.position.set(0, -6.65, 4);
    const a1Ring = new THREE.Mesh(new THREE.TorusGeometry(20.5, 0.6, 10, 48), goldMat);
    a1Ring.rotation.x = Math.PI / 2;
    a1Ring.position.set(0, -6.3, 4);
    const a1Pav = makeTwinDomePavilion(12.5, 5.4, 8.5, { domeColor: 0xfbbf24, withThrone: true });
    a1Pav.position.set(0, -6.35, -14);
    avy1Grp.add(a1Court, a1Ring, a1Pav);

    // --- Avyakrit Brahma (Manas / Mann — Fluctuating Dreaming & Projecting Mind): Moon-Silver Mist Rings ---
    const manasMistRings = [];
    [
      { grp: avy1Grp, y: -5.4, r: 30, tube: 0.55, speed: 0.16 },
      { grp: avy1Grp, y: -3.6, r: 44, tube: 0.42, speed: -0.11 },
      { grp: avy1Grp, y: -1.8, r: 56, tube: 0.35, speed: 0.08 }
    ].forEach((mr, idx) => {
      const mMat = new THREE.MeshBasicMaterial({
        color: idx % 2 === 0 ? 0xe2e8f0 : 0xbae6fd,
        transparent: true,
        opacity: 0.24,
        depthWrite: false
      });
      const mRing = new THREE.Mesh(new THREE.TorusGeometry(mr.r, mr.tube, 10, 72), mMat);
      mRing.rotation.x = Math.PI / 2 + (idx - 1) * 0.06;
      mRing.position.y = mr.y;
      mRing.userData.skipClick = true;
      mr.grp.add(mRing);
      manasMistRings.push({ mesh: mRing, mat: mMat, baseY: mr.y, speed: mr.speed, phase: idx * 1.9 });
    });

    addFineLeafTreeRing(avy1Grp, -6.8, 28, 60, 56, 505, {
      mat1: leafRich1,
      mat2: leafKadamba2,
      withBlossoms: true,
      scale: 1.04,
      excludeFn: (x, z) => (
        Math.hypot(x, z - 4) < 23 || Math.hypot(x, z + 14) < 12 ||
        Math.hypot(x + 26, z - 10) < 6.5 || Math.hypot(x - 26, z - 10) < 6.5
      )
    });
    registerLayer(5.5, tag(avy1Grp, 'akshar-avyakrit'));

    // --- IV.3 (sliceIdx: 6): 4 Islands (Vishnu Lok, Nitya Vaikunth, Shwet Dweep, Pushkar Dweep, Y = -22) ---
    const avy3Grp = new THREE.Group();
    const a3Ocean = new THREE.Mesh(new THREE.CylinderGeometry(68, 70, 2.4, 72), [marbleMat, turqWaterMat, marbleMat]);
    a3Ocean.position.y = -22;
    const a3Rim = new THREE.Mesh(new THREE.TorusGeometry(68.4, 0.9, 10, 72), goldMat);
    a3Rim.rotation.x = Math.PI / 2;
    a3Rim.position.y = -20.75;
    avy3Grp.add(a3Ocean, a3Rim);

    const islandSpecs = [
      { x: -34, z: 0, domeCol: 0xfbbf24, auraCol: 0xfde047, trimCol: 0xf59e0b },
      { x: -11, z: 16, domeCol: 0x38bdf8, auraCol: 0x60a5fa, trimCol: 0x0284c7 },
      { x: 11, z: 16, domeCol: 0xf8fafc, auraCol: 0xe2e8f0, trimCol: 0xcbd5e1 },
      { x: 34, z: 0, domeCol: 0xf472b6, auraCol: 0xf9a8d4, trimCol: 0xdb2777 }
    ];
    islandSpecs.forEach((isl, idx) => {
      // Sculpted island terrace with marble ghat rim + lush garden turf
      const landBase = new THREE.Mesh(new THREE.CylinderGeometry(12.2, 13.8, 2.2, 28), [marbleMat, meadowMat, marbleMat]);
      landBase.position.set(isl.x, -20.1, isl.z);
      const landRim = new THREE.Mesh(
        new THREE.TorusGeometry(12.3, 0.38, 8, 32),
        new THREE.MeshStandardMaterial({ color: isl.trimCol, roughness: 0.28, metalness: 0.65 })
      );
      landRim.rotation.x = Math.PI / 2;
      landRim.position.set(isl.x, -18.95, isl.z);
      // Richly sculpted multi-domed Island Palace + pulsing interior aura halo!
      const pal = makeMultiDomePalace(11.8, 6.4, 11.8, isl.domeCol, isl.auraCol);
      pal.position.set(isl.x, -19.0, isl.z);
      avy3Grp.add(landBase, landRim, pal);

      // 4 fine-leaf ornamental garden trees per island
      const islTrees = new THREE.Group();
      islTrees.position.set(isl.x, 0, isl.z);
      addFineLeafTreeRing(islTrees, -18.95, 9.2, 10.6, 5, 610 + idx * 17, { mat1: leafRich1, mat2: leafRich2, scale: 0.62 });
      avy3Grp.add(islTrees);
    });
    addLotuses(avy3Grp, -20.72, 20, 14, 58, 606, (x, z) =>
      islandSpecs.some((isl) => Math.hypot(x - isl.x, z - isl.z) < 15.5)
    );
    registerLayer(6, tag(avy3Grp, 'akshar-avyakrit'));

    // --- IV.4 (sliceIdx: 7): Sumangala Shakti + Rotating Avaran & Vikshep Towers + Sage Sanctuaries (Y = -38) ---
    const avy4Grp = new THREE.Group();
    const a4Base = new THREE.Mesh(new THREE.CylinderGeometry(66, 68, 2.2, 72), [marbleMat, meadowMat, marbleMat]);
    a4Base.position.y = -38;
    const a4Rim = new THREE.Mesh(new THREE.TorusGeometry(66.4, 0.85, 10, 72), goldMat);
    a4Rim.rotation.x = Math.PI / 2;
    a4Rim.position.y = -36.85;
    avy4Grp.add(a4Base, a4Rim);

    // Ornate Central Golden Sumangala Shakti Pavilion
    const sumangala = makeTwinDomePavilion(17.5, 7.6, 11.5, { domeColor: 0xf59e0b, withThrone: true });
    sumangala.position.set(0, -36.8, -2);
    avy4Grp.add(sumangala);

    // Rotating Avaran Shakti (Left: veiled indigo-slate energy spire + counter-rotating rings)
    // & Vikshep Shakti (Right: blazing amber-gold projecting energy spire + counter-rotating rings)
    [
      { x: -24, bodyCol: 0x334155, ringCol: 0x94a3b8, glowCol: 0x64748b, spd: 0.72 },
      { x: 24, bodyCol: 0xd97706, ringCol: 0xfde047, glowCol: 0xf59e0b, spd: -0.88 }
    ].forEach((twSpec) => {
      const twGrp = new THREE.Group();
      twGrp.position.set(twSpec.x, -36.8, 0);
      const ped = new THREE.Mesh(new THREE.CylinderGeometry(5.2, 6.2, 1.4, 14), marbleMat);
      ped.position.y = 0.7;
      const core = new THREE.Mesh(
        new THREE.CylinderGeometry(2.6, 3.8, 12.2, 10),
        new THREE.MeshStandardMaterial({ color: twSpec.bodyCol, emissive: twSpec.glowCol, emissiveIntensity: 0.25, roughness: 0.3, metalness: 0.55 })
      );
      core.position.y = 7.2;
      const spire = new THREE.Mesh(new THREE.ConeGeometry(3.4, 4.6, 10), goldMat);
      spire.position.y = 15.6;
      const orb = new THREE.Mesh(
        new THREE.OctahedronGeometry(1.45, 0),
        new THREE.MeshStandardMaterial({ color: twSpec.ringCol, emissive: twSpec.ringCol, emissiveIntensity: 0.85 })
      );
      orb.position.y = 19.2;
      twGrp.add(ped, core, spire, orb);

      // Rotating Energy Rings around each tower!
      const ringMat = new THREE.MeshStandardMaterial({ color: twSpec.ringCol, emissive: twSpec.ringCol, emissiveIntensity: 0.7, roughness: 0.2, metalness: 0.5 });
      const r1 = new THREE.Mesh(new THREE.TorusGeometry(5.2, 0.32, 8, 32), ringMat);
      r1.position.y = 6.2;
      r1.rotation.x = Math.PI * 0.42;
      const r2 = new THREE.Mesh(new THREE.TorusGeometry(4.4, 0.28, 8, 32), ringMat);
      r2.position.y = 10.6;
      r2.rotation.x = -Math.PI * 0.38;
      twGrp.add(r1, r2);
      animatedSpins.push({ obj: r1, axis: 'y', speed: twSpec.spd });
      animatedSpins.push({ obj: r2, axis: 'y', speed: -twSpec.spd * 1.25 });
      animatedSpins.push({ obj: orb, axis: 'y', speed: twSpec.spd * 1.5 });
      avy4Grp.add(twGrp);
    });

    // Flanking Devotee & Sage Sanctuaries (6 carved marble-and-gold chhatris lining left & right arcs!)
    [-44, -36, -15, 15, 36, 44].forEach((sx, idx) => {
      const sz = idx === 2 || idx === 3 ? 20 : 14;
      const ch = new THREE.Group();
      ch.position.set(sx, -36.8, sz);
      const base = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 3.6, 0.8, 12), marbleMat);
      base.position.y = 0.4;
      for (let p = 0; p < 4; p++) {
        const a = (p / 4) * Math.PI * 2 + Math.PI / 4;
        const col = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 3.8, 8), goldMat);
        col.position.set(Math.cos(a) * 2.1, 2.7, Math.sin(a) * 2.1);
        ch.add(col);
      }
      const dm = makeOrnateDome(2.2, warmMarbleMat);
      dm.position.y = 4.6;
      const glow = new THREE.Mesh(new THREE.SphereGeometry(0.55, 8, 8), lampGlowMat);
      glow.position.y = 1.65;
      ch.add(base, dm, glow);
      avy4Grp.add(ch);
    });

    addFineLeafTreeRing(avy4Grp, -36.8, 42, 60, 38, 707, {
      mat1: leafRich1,
      mat2: leafRich2,
      excludeFn: (x, z) => z > 6 && Math.abs(x) > 30 && Math.abs(x) < 50
    });
    registerLayer(7, tag(avy4Grp, 'akshar-avyakrit'));

    // --- IV.5 (sliceIdx: 8): 7 Voids + 5 Shaktis (7-Band Shimmering Rainbow Arch + 5 Orbiting Lotus Shrines, Y = -54) ---
    const avy5Grp = new THREE.Group();
    const a5Base = new THREE.Mesh(new THREE.CylinderGeometry(64, 66, 2.2, 72), [marbleMat, meadowMat, marbleMat]);
    a5Base.position.y = -54;
    const a5Pool = new THREE.Mesh(new THREE.CylinderGeometry(32, 32, 0.24, 56), turqWaterMat);
    a5Pool.position.y = -52.82;
    avy5Grp.add(a5Base, a5Pool);

    // Dramatic 7-Band Shimmering Rainbow Arch (7 Voids)
    const rainbowCols = [0xef4444, 0xf97316, 0xeab308, 0x22c55e, 0x06b6d4, 0x3b82f6, 0x8b5cf6];
    rainbowCols.forEach((col, i) => {
      const rMat = new THREE.MeshStandardMaterial({
        color: col,
        emissive: col,
        emissiveIntensity: 0.65,
        roughness: 0.18,
        metalness: 0.25
      });
      const arch = new THREE.Mesh(new THREE.TorusGeometry(33 + i * 1.72, 0.88, 12, 72, Math.PI), rMat);
      arch.position.set(0, -52.7, 0);
      avy5Grp.add(arch);
      animatedRainbows.push({ mat: rMat, idx: i });
    });

    // 5 Orbiting / Pulsing Golden Shakti Lotus Shrines arrayed across the Rainbow Arch
    const shaktiShrineCols = [0xf472b6, 0xfbbf24, 0x38bdf8, 0xa855f7, 0x34d399];
    for (let s = 0; s < 5; s++) {
      const baseAng = Math.PI * (0.14 + s * 0.18);
      const orbitR = 46.8;
      const sg = new THREE.Group();
      sg.position.set(Math.cos(baseAng) * orbitR, -52.7 + Math.sin(baseAng) * orbitR, 0);
      const lotusPed = makeDetailedLotus(1.85);
      lotusPed.position.y = -0.8;
      const crystal = new THREE.Mesh(
        new THREE.OctahedronGeometry(2.1, 1),
        new THREE.MeshStandardMaterial({ color: shaktiShrineCols[s], emissive: shaktiShrineCols[s], emissiveIntensity: 0.65, roughness: 0.18, metalness: 0.45 })
      );
      crystal.position.y = 1.6;
      const halo = new THREE.Mesh(new THREE.TorusGeometry(3.2, 0.22, 8, 28), goldMat);
      halo.position.y = 1.6;
      sg.add(lotusPed, crystal, halo);
      avy5Grp.add(sg);
      animatedSpins.push({ obj: crystal, axis: 'y', speed: 0.7 + s * 0.08 });
      animatedPulses.push({
        obj: sg,
        baseScale: 1.0,
        amp: 0.08,
        speed: 2.0,
        phase: s * 1.25,
        orbitArc: { centerY: -52.7, radius: orbitR, baseAng, swing: 0.045 }
      });
    }
    registerLayer(8, tag(avy5Grp, 'akshar-avyakrit'));

    // --- IV.6 (sliceIdx: 9): Kaal-Niranjan (Craggy Snow-Capped Alpine Range + 3 Rotating Cosmic Medallions, Y = -70) ---
    const avy6Grp = new THREE.Group();
    const a6Base = new THREE.Mesh(new THREE.CylinderGeometry(60, 62, 2.2, 72), [marbleMat, meadowMat, marbleMat]);
    a6Base.position.y = -70;
    const a6Rim = new THREE.Mesh(new THREE.TorusGeometry(60.4, 0.85, 10, 72), goldMat);
    a6Rim.rotation.x = Math.PI / 2;
    a6Rim.position.y = -68.85;
    avy6Grp.add(a6Base, a6Rim);

    // Craggy Rock-Strata Snow-Capped Alpine Mountain Range (Primary Tall Ridge + Secondary Foothills)
    for (let m = -5; m <= 5; m++) {
      const mh = 13 + Math.abs(Math.cos(m * 1.05)) * 11 + seeded(m + 91) * 3.5;
      const mr = 7.8 + seeded(m + 33) * 3.2;
      const mx = m * 9.2;
      const mz = -20 - Math.abs(m) * 2.1 + (seeded(m * 4.7) - 0.5) * 4;
      const peak = new THREE.Mesh(new THREE.ConeGeometry(mr, mh, 7), snowRockMat);
      peak.position.set(mx, -68.9 + mh * 0.5, mz);
      peak.rotation.y = seeded(m * 11) * Math.PI;
      const snowCap = new THREE.Mesh(new THREE.ConeGeometry(mr * 0.48, mh * 0.46, 7), snowCapMat);
      snowCap.position.set(mx, -68.9 + mh * 0.77, mz);
      snowCap.rotation.y = peak.rotation.y;
      avy6Grp.add(peak, snowCap);

      // Secondary jagged crag buttresses
      if (Math.abs(m) <= 4) {
        const sh = mh * 0.56;
        const subPeak = new THREE.Mesh(new THREE.ConeGeometry(mr * 0.65, sh, 6), snowRockMat);
        subPeak.position.set(mx + 3.6, -68.9 + sh * 0.5, mz + 6.5);
        const subCap = new THREE.Mesh(new THREE.ConeGeometry(mr * 0.28, sh * 0.4, 6), snowCapMat);
        subCap.position.set(mx + 3.6, -68.9 + sh * 0.8, mz + 6.5);
        avy6Grp.add(subPeak, subCap);
      }
    }

    // Central Golden Alpine Sanctuary Niche at the base of the central snow peak
    const kaalSanctuary = makeMultiDomePalace(8.8, 4.6, 8.8, 0xfbbf24, 0xfde047);
    kaalSanctuary.position.set(0, -68.8, -8);
    avy6Grp.add(kaalSanctuary);

    // 3 Gently Rotating Luminous Cosmic Medallions (Adhyatma / Adhidaiv / Adhibhut)
    [
      { x: -26, outerCol: 0x38bdf8, innerCol: 0x7dd3fc, spd: 0.42 },
      { x: 0, outerCol: 0xfbbf24, innerCol: 0xfef08a, spd: -0.38 },
      { x: 26, outerCol: 0xa78bfa, innerCol: 0xe2e8f0, spd: 0.45 }
    ].forEach((ms, i) => {
      const medGrp = new THREE.Group();
      medGrp.position.set(ms.x, -59.5, 14);
      const outerMat = new THREE.MeshStandardMaterial({ color: ms.outerCol, emissive: ms.outerCol, emissiveIntensity: 0.62, roughness: 0.2, metalness: 0.55 });
      const innerMat = new THREE.MeshStandardMaterial({ color: ms.innerCol, emissive: ms.innerCol, emissiveIntensity: 0.72, roughness: 0.22 });
      const outerRing = new THREE.Mesh(new THREE.TorusGeometry(6.8, 0.72, 12, 36), outerMat);
      const innerRing = new THREE.Mesh(new THREE.TorusGeometry(4.8, 0.42, 10, 28), goldMat);
      const disc = new THREE.Mesh(
        new THREE.CircleGeometry(4.5, 28),
        new THREE.MeshBasicMaterial({ color: ms.outerCol, transparent: true, opacity: 0.28, side: THREE.DoubleSide })
      );
      const star = new THREE.Mesh(new THREE.OctahedronGeometry(1.75, 0), innerMat);
      medGrp.add(outerRing, innerRing, disc, star);
      avy6Grp.add(medGrp);
      animatedSpins.push({ obj: outerRing, axis: 'z', speed: ms.spd });
      animatedSpins.push({ obj: innerRing, axis: 'z', speed: -ms.spd * 1.4 });
      animatedSpins.push({ obj: star, axis: 'y', speed: ms.spd * 1.8 });
      animatedFloats.push({ obj: medGrp, baseY: -59.5, phase: i * 1.6 });
    });
    registerLayer(9, tag(avy6Grp, 'akshar-avyakrit'));

    // --- IV.7 (sliceIdx: 10): Par & Apar Pranav (Twin Shimmering Lakes, Rotating 5-Veda/Gayatri Altar & Rohini Shakti Temple, Y = -86) ---
    const avy7Grp = new THREE.Group();
    const a7Base = new THREE.Mesh(new THREE.CylinderGeometry(56, 58, 2.4, 72), marbleMat);
    a7Base.position.y = -86;
    const a7Rim = new THREE.Mesh(new THREE.TorusGeometry(56.4, 0.9, 10, 72), goldMat);
    a7Rim.rotation.x = Math.PI / 2;
    a7Rim.position.y = -84.75;
    avy7Grp.add(a7Base, a7Rim);

    // Twin Shimmering Sacred Lakes (Left: Par Pranav Lagoon; Right: Apar Pranav Lagoon + connecting channel)
    const lakeLeft = new THREE.Mesh(new THREE.CylinderGeometry(24.5, 24.5, 0.34, 48), turqWaterMat);
    lakeLeft.position.set(-18, -84.68, 0);
    const lakeLeftRim = new THREE.Mesh(new THREE.TorusGeometry(24.7, 0.55, 10, 56), goldMat);
    lakeLeftRim.rotation.x = Math.PI / 2;
    lakeLeftRim.position.set(-18, -84.52, 0);

    const lakeRight = new THREE.Mesh(new THREE.CylinderGeometry(24.5, 24.5, 0.34, 48), emeraldLakeMat);
    lakeRight.position.set(18, -84.68, 0);
    const lakeRightRim = new THREE.Mesh(new THREE.TorusGeometry(24.7, 0.55, 10, 56), goldMat);
    lakeRightRim.rotation.x = Math.PI / 2;
    lakeRightRim.position.set(18, -84.52, 0);

    const linkCanal = new THREE.Mesh(new THREE.BoxGeometry(16, 0.32, 6.2), turqWaterMat);
    linkCanal.position.set(0, -84.68, 0);
    avy7Grp.add(lakeLeft, lakeLeftRim, lakeRight, lakeRightRim, linkCanal);

    // Left Lake Island: Par Pranav Temple + Rotating Golden 5-Veda & Gayatri Altar!
    const parIsland = new THREE.Mesh(new THREE.CylinderGeometry(11.5, 13.0, 1.4, 32), marbleMat);
    parIsland.position.set(-18, -84.1, 0);
    const parPav = makeMultiDomePalace(11.5, 6.0, 11.5, 0xfbbf24, 0xfde047);
    parPav.position.set(-18, -83.4, 0);
    avy7Grp.add(parIsland, parPav);

    // Rotating Golden 5-Veda & Gayatri Altar hovering gracefully inside/above the Par Pranav courtyard!
    const vedaAltar = new THREE.Group();
    vedaAltar.position.set(-18, -82.4, 0);
    for (let v = 0; v < 5; v++) {
      const a = (v / 5) * Math.PI * 2;
      const tablet = new THREE.Mesh(new THREE.BoxGeometry(1.15, 2.2, 0.28), goldMat);
      tablet.position.set(Math.cos(a) * 8.4, 1.4, Math.sin(a) * 8.4);
      tablet.rotation.y = -a + Math.PI / 2;
      const tip = new THREE.Mesh(new THREE.SphereGeometry(0.32, 8, 6), lampGlowMat);
      tip.position.set(Math.cos(a) * 8.4, 2.75, Math.sin(a) * 8.4);
      vedaAltar.add(tablet, tip);
    }
    const gayatriRing = new THREE.Mesh(new THREE.TorusGeometry(8.4, 0.22, 8, 40), goldMat);
    gayatriRing.rotation.x = Math.PI / 2;
    gayatriRing.position.y = 0.25;
    vedaAltar.add(gayatriRing);
    avy7Grp.add(vedaAltar);
    animatedSpins.push({ obj: vedaAltar, axis: 'y', speed: 0.34 });

    // Right Lake Island: Apar Pranav — Rohini Shakti Rose-Gold Temple & Kshar Portal
    const aparIsland = new THREE.Mesh(new THREE.CylinderGeometry(11.5, 13.0, 1.4, 32), marbleMat);
    aparIsland.position.set(18, -84.1, 0);
    const rohiniLotus = makeDetailedLotus(3.2);
    rohiniLotus.position.set(18, -83.35, 0);
    const aparPav = makeMultiDomePalace(11.2, 6.0, 11.2, 0xf472b6, 0xf9a8d4);
    aparPav.position.set(18, -83.1, 0);
    const portalRing = new THREE.Mesh(
      new THREE.TorusGeometry(9.6, 0.28, 8, 36),
      new THREE.MeshStandardMaterial({ color: 0xf472b6, emissive: 0xdb2777, emissiveIntensity: 0.72 })
    );
    portalRing.rotation.x = Math.PI / 2;
    portalRing.position.set(18, -83.25, 0);
    avy7Grp.add(aparIsland, rohiniLotus, aparPav, portalRing);
    animatedPulses.push({ obj: portalRing, baseScale: 1.0, amp: 0.08, speed: 2.3, phase: 0.5 });

    // Blooming Pink Lotuses floating on both Twin Pranav Lakes
    addLotuses(avy7Grp, -84.42, 18, 12, 42, 808, (x, z) => {
      const inLeft = Math.hypot(x + 18, z) < 23 && Math.hypot(x + 18, z) > 13.5;
      const inRight = Math.hypot(x - 18, z) < 23 && Math.hypot(x - 18, z) > 13.5;
      return !(inLeft || inRight);
    });
    registerLayer(10, tag(avy7Grp, 'akshar-avyakrit'));

    // =========================================================================
    // LIVING NOOR-MOTE & CELESTIAL LANTERN SWIRLS ACROSS EVERY AKSHAR LAYER
    // =========================================================================
    const aksharLayerY = [100, 74, 48, 28, 12, -4, -20, -36, -52, -68, -84];
    const aksharSwirlCols = [0xfef08a, 0x7dd3fc, 0xfde047, 0xf472b6, 0x34d399, 0x38bdf8, 0xfbbf24, 0xc084fc, 0x2dd4bf, 0x93c5fd, 0xfde68a];
    orderedLayers.forEach((entry, i) => {
      const ly = aksharLayerY[i] != null ? aksharLayerY[i] : 0;
      const col = aksharSwirlCols[i % aksharSwirlCols.length];
      const count = 48;
      const geo = new THREE.BufferGeometry();
      const pos = new Float32Array(count * 3);
      const seeds = [];
      for (let k = 0; k < count; k++) {
        const a = (k / count) * Math.PI * 2 + seeded(i * 100 + k) * 0.4;
        const r = 12 + seeded(i * 73 + k * 5.3) * 32;
        const baseH = ly + 2.5 + seeded(i * 31 + k * 7.1) * 9.5;
        const spd = (k % 2 === 0 ? 1 : -1) * (0.14 + seeded(k * 9.1) * 0.16);
        const bob = seeded(k * 13.7) * Math.PI * 2;
        seeds.push({ a, r, baseH, spd, bob });
        pos[k * 3] = Math.cos(a) * r;
        pos[k * 3 + 1] = baseH;
        pos[k * 3 + 2] = Math.sin(a) * r;
      }
      geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      const pts = new THREE.Points(
        geo,
        new THREE.PointsMaterial({ color: col, size: 1.25, transparent: true, opacity: 0.82, depthWrite: false, blending: THREE.AdditiveBlending })
      );
      pts.userData.skipClick = true;
      entry.grp.add(pts);
      animatedParticles.push({ layerGrp: entry.grp, geo, seeds, type: 'fireflies' });
    });

    // =========================================================================
    // PRESIDING DIVINE ENTITIES ACROSS ALL 12 AKSHAR PURUSH LAYERS
    // (Zero blank realms & ZERO roof-piercing or floor-clipping!)
    // =========================================================================
    function makeAksharStele(url, width, height, opts) {
      const o = opts || {};
      const grp = new THREE.Group();
      const tilt = new THREE.Group();
      tilt.rotation.x = o.withArch === false ? -0.06 : -0.16;
      grp.add(tilt);
      const tex = new THREE.TextureLoader().load(url);
      tex.encoding = THREE.sRGBEncoding;
      tex.anisotropy = 4;
      const pad = o.withArch === false ? 0.45 : 0.85;
      const slab = new THREE.Mesh(new THREE.BoxGeometry(width + pad, height + pad, 0.42), goldMat);
      slab.position.set(0, height * 0.5 + pad * 0.5, -0.24);
      const art = new THREE.Mesh(
        new THREE.PlaneGeometry(width, height),
        new THREE.MeshStandardMaterial({ map: tex, roughness: 0.44, metalness: 0.08 })
      );
      art.position.set(0, height * 0.5 + pad * 0.5, 0.02);
      tilt.add(slab, art);
      if (o.withArch !== false) {
        const archR = (width + pad) * 0.52;
        const arch = new THREE.Mesh(new THREE.TorusGeometry(archR, 0.24, 8, 28, Math.PI), goldMat);
        arch.position.set(0, height + pad * 0.6, -0.14);
        const kalash = new THREE.Mesh(new THREE.ConeGeometry(0.38, 1.25, 8), goldMat);
        kalash.position.set(0, height + pad * 0.6 + archR + 0.60, -0.14);
        tilt.add(arch, kalash);
      }
      return grp;
    }

    function makeGrazingCow(scale, facingY) {
      const s = scale || 1.0;
      const cg = new THREE.Group();
      cg.rotation.y = facingY || 0;
      const body = new THREE.Mesh(new THREE.SphereGeometry(0.95 * s, 14, 10), whiteElephantMat);
      body.scale.set(0.75, 0.72, 1.48); body.position.y = 1.35 * s;
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.42 * s, 12, 10), whiteElephantMat);
      head.scale.set(0.85, 0.85, 1.35); head.position.set(0, 1.55 * s, 1.45 * s);
      [-1, 1].forEach((side) => {
        const horn = new THREE.Mesh(new THREE.ConeGeometry(0.06 * s, 0.42 * s, 6), goldMat);
        horn.rotation.z = -side * 0.65; horn.position.set(side * 0.30 * s, 1.92 * s, 1.32 * s);
        cg.add(horn);
      });
      [[-0.42, 0.75], [0.42, 0.75], [-0.42, -0.75], [0.42, -0.75]].forEach(([lx, lz]) => {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.12 * s, 0.10 * s, 1.15 * s, 8), whiteElephantMat);
        leg.position.set(lx * s, 0.58 * s, lz * s);
        cg.add(leg);
      });
      cg.add(body, head);
      return cg;
    }

    // Pad I (Sat-Swaroop): Seated cleanly on BOTH Mahakaran & Turiyatit Simhasans beneath the twin domes (zero roof poke!)
    const satSwaroopMaha = makeAksharStele('./avatars/vishnu.jpg', 4.2, 4.4, { withArch: false });
    satSwaroopMaha.position.set(0, 102.4, 1.8);
    const satSwaroopTuri = makeAksharStele('./avatars/vishnu.jpg', 3.9, 4.1, { withArch: false });
    satSwaroopTuri.position.set(0, 118.2, -14.2);
    satGrp.add(satSwaroopMaha, satSwaroopTuri);

    // Pad II (Keval Brahma — Buddhi): NO Head Entity portrait per Sir ruling (2026-12-30);
    // represented by crystalline mirror-floor & prism light dome above; Anand Yogmaya remains in right arch.
    const kevalYogmaya = makeAksharStele('./avatars/lakshmi.jpg', 4.4, 5.2, { withArch: false });
    kevalYogmaya.position.set(3.8, 78.8, -14.2);
    kevalGrp.add(kevalYogmaya);

    // Pad III.1 (Sabalik Lake — Chitta): NO Head Entity portrait per Sir ruling (2026-12-30);
    // represented by concentric golden memory-ripples & pearl-gold lotus aura over the emerald lake.

    // Pad III.2 (Akhand Raas): Verified 19th-Century Jaipur Raas Lila Painting elevated cleanly atop the central dais!
    const akhandRaasShrine = makeAksharStele('./avatars/raas_lila_jaipur.jpg', 9.2, 12.2);
    akhandRaasShrine.position.set(0, 37.6, -1.5);
    sab2Grp.add(akhandRaasShrine);

    // Pad III.3 (Braj Lila): Raas/Braj Lila Shrine on open meadow + 4 Grazing Cows standing cleanly on grass (y=21.2)!
    const brajShrine = makeAksharStele('./avatars/raas_lila_jaipur.jpg', 8.4, 11.2);
    brajShrine.position.set(0, 21.2, 4.5);
    sab3Grp.add(brajShrine);
    [[-18, 2, 0.6], [18, 2, -0.8], [-32, -8, 1.2], [32, -4, -1.4]].forEach(([cx, cz, ry]) => {
      const cow = makeGrazingCow(1.35, ry);
      cow.position.set(cx, 21.2, cz);
      sab3Grp.add(cow);
    });

    // Pad III.4 (Chidananda Lahari & Shivakalyani Shakti): Both seated cleanly with zero roof/octahedron clash!
    const chidLord = makeAksharStele('./avatars/vishnu.jpg', 4.4, 4.6, { withArch: false });
    chidLord.position.set(-6, 11.6, -0.2);
    const shivKalyani = makeAksharStele('./avatars/parvati.jpg', 5.6, 6.8, { withArch: false });
    shivKalyani.position.set(27, 9.2, 6);
    sab4Grp.add(chidLord, shivKalyani);

    // Pad IV.1-2 (Avyakrit Raas Valley & Goloka): Raas Lila Shrine atop courtyard + 2 Grazing Cows on meadow!
    const avyRaasShrine = makeAksharStele('./avatars/raas_lila_jaipur.jpg', 8.8, 11.8);
    avyRaasShrine.position.set(0, -6.3, 4.0);
    avy1Grp.add(avyRaasShrine);
    [[-26, 10, 0.5], [26, 10, -0.7]].forEach(([cx, cz, ry]) => {
      const cow = makeGrazingCow(1.25, ry);
      cow.position.set(cx, -6.8, cz);
      avy1Grp.add(cow);
    });

    // Pad IV.3 (4 Island Palaces): Presiding Chaturbhuj Vishnu cleanly inside each island palace!
    [[-34, 0], [-11, 16], [11, 16], [34, 0]].forEach(([ix, iz]) => {
      const islLord = makeAksharStele('./avatars/vishnu.jpg', 4.0, 4.6, { withArch: false });
      islLord.position.set(ix, -17.4, iz);
      avy3Grp.add(islLord);
    });

    // Pad IV.4 (Sumangala Shakti): Seated cleanly beneath the twin domes of Sumangala Pavilion!
    const sumangalaEntity = makeAksharStele('./avatars/lakshmi.jpg', 5.0, 5.6, { withArch: false });
    sumangalaEntity.position.set(0, -33.6, -2.2);
    avy4Grp.add(sumangalaEntity);

    // Pad IV.5 (7 Voids + 5 Shaktis · 7th Bahisht Maharshis): Carved lotus sanctuary dais beneath the 7-band rainbow arch!
    const avy5Island = new THREE.Mesh(new THREE.CylinderGeometry(8.2, 9.4, 1.2, 28), marbleMat);
    avy5Island.position.set(0, -52.2, 0);
    const avy5Trim = new THREE.Mesh(new THREE.TorusGeometry(8.4, 0.28, 8, 32), goldMat);
    avy5Trim.rotation.x = Math.PI / 2; avy5Trim.position.set(0, -51.6, 0);
    const avy5Maharshi = makeAksharStele('./avatars/tap_rishis.jpg', 7.4, 9.0);
    avy5Maharshi.position.set(0, -51.6, 0);
    avy5Grp.add(avy5Island, avy5Trim, avy5Maharshi);

    // Pad IV.6 (Kaal-Niranjan): Cleanly positioned on the alpine meadow between sanctuary & medallions!
    const kaalEntity = makeAksharStele('./avatars/shiva.jpg', 8.4, 10.4);
    kaalEntity.position.set(0, -68.8, 2.5);
    avy6Grp.add(kaalEntity);

    // Pad IV.7 (Par Pranav & Apar Pranav): Goddess Gayatri & Rohini Shakti cleanly inside their island temples!
    const gayatriEntity = makeAksharStele('./avatars/saraswati.jpg', 4.2, 4.6, { withArch: false });
    gayatriEntity.position.set(-18, -81.8, 0);
    const rohiniEntity = makeAksharStele('./avatars/parvati.jpg', 4.2, 4.6, { withArch: false });
    rohiniEntity.position.set(18, -81.5, 0);
    avy7Grp.add(gayatriEntity, rohiniEntity);

    // =========================================================================
    // 3. MULTIVERSE VERTICAL EXPANSION (45–50u Cosmic Spacing) & SOLO ISOLATION
    // =========================================================================
    const AKSHAR_Y_SHIFT = {
      0: 160, 1: 136, 2: 112, 3: 82, 4: 52, 5: 21,
      5.5: -10, 6: -41, 7: -70, 8: -106, 9: -140, 10: -176
    };
    orderedLayers.forEach((l) => {
      const dy = AKSHAR_Y_SHIFT[l.idx] || 0;
      l.grp.position.y += dy;
    });
    spine.scale.y = 2.6;
    spine.position.y = 0;

    const expandedAkZones = AKSHAR_ZONES.map((z) => {
      if (z.sliceIdx >= 90) {
        return { ...z, cam: { tx: 0, ty: 0, tz: 0, r: 580, theta: 0.34, phi: 1.08 } };
      }
      const dy = AKSHAR_Y_SHIFT[z.sliceIdx] || 0;
      return { ...z, cam: { ...z.cam, tx: 0, tz: 0, ty: z.cam.ty + dy } };
    });
    const expandedAkLabels = AKSHAR_LABELS.map((lb) => {
      const dy = AKSHAR_Y_SHIFT[lb.sliceIdx] || 0;
      return { ...lb, pos: [lb.pos[0], lb.pos[1] + dy, lb.pos[2]] };
    });

    // Gossamer-Light Chatushpad Vibhuti Cosmic Veil Shells enclosing Akshar Purush in Full Stack mode
    const aksharShellMeshes = [];
    const aksharShellDefs = [
      { r: 84,  col: 0x38bdf8 },
      { r: 90,  col: 0x93c5fd },
      { r: 96,  col: 0xfde68a },
      { r: 102, col: 0xc084fc },
      { r: 108, col: 0xe2e8f0 }
    ];
    aksharShellDefs.forEach((sd, i) => {
      const sh = new THREE.Mesh(
        new THREE.SphereGeometry(sd.r, 30, 18, Math.PI * 0.85, Math.PI * 1.30),
        new THREE.MeshBasicMaterial({
          color: sd.col,
          wireframe: i % 2 === 0,
          transparent: true,
          opacity: i % 2 === 0 ? 0.038 : 0.022,
          side: THREE.DoubleSide,
          depthWrite: false
        })
      );
      sh.scale.set(1.06, 3.05, 0.92);
      sh.position.y = 4;
      sh.userData.skipClick = true;
      root.add(sh);
      aksharShellMeshes.push(sh);

      const frameRing = new THREE.Mesh(
        new THREE.TorusGeometry(sd.r * 0.98, 0.22, 8, 72),
        new THREE.MeshBasicMaterial({ color: sd.col, transparent: true, opacity: 0.16, depthWrite: false })
      );
      frameRing.scale.set(1.06, 3.05, 1.0);
      frameRing.position.set(0, 4, -4);
      frameRing.userData.skipClick = true;
      root.add(frameRing);
      aksharShellMeshes.push(frameRing);
    });

    let activeSliceIdx = 99;
    function setSlice(sliceIdx) {
      activeSliceIdx = sliceIdx;
      const showAll = sliceIdx >= 90;
      spine.visible = showAll;
      aksharShellMeshes.forEach((m) => { m.visible = showAll; });
      orderedLayers.forEach((l) => {
        // Solo-isolate the selected Akshar layer so no neighboring layers bleed in!
        l.grp.visible = showAll ? true : (l.idx === sliceIdx);
      });
    }

    return {
      root,
      zones: expandedAkZones,
      labels: expandedAkLabels,
      clickableMeshes: clickable,
      setSlice,
      getActiveSlice: () => activeSliceIdx,
      animate(t, stepOpt) {
        const dt = (typeof stepOpt === 'number' && stepOpt > 0)
          ? Math.min(0.05, stepOpt)
          : (prevAnimT !== null ? Math.min(0.05, Math.max(0.001, (t - prevAnimT) / 2.5)) : 0.016);
        prevAnimT = t;
        // Flowing Water & Waterfall Caustics
        waterTex.offset.x = (t * 0.032) % 1;
        waterTex.offset.y = (t * 0.022) % 1;
        emeraldWaterTex.offset.x = (t * 0.024) % 1;
        emeraldWaterTex.offset.y = (t * 0.014) % 1;
        waterfallTex.offset.y = (t * 0.42) % 1;

        // Natural-Habitat Living Animal Locomotion (Elephants 4-leg gait stroll + Peacocks strut & courtship tail-fan!)
        for (let i = 0; i < animatedAnimals.length; i++) {
          const an = animatedAnimals[i];
          if (!an.basePos && an.root) {
            an.basePos = an.root.position.clone();
          }
          if (an.kind === 'elephant' && an.basePos) {
            if (an.glb && an.glb.loaded) {
              const eCycle = (t * 0.065 + an.ph) % 1;
              const isGrazing = eCycle > 0.72;
              if (!isGrazing) {
                an.walkAngle += dt * 0.65;
                const rx = 3.6, rz = 2.6;
                const nx = an.basePos.x + Math.cos(an.walkAngle) * rx;
                const nz = an.basePos.z + Math.sin(an.walkAngle) * rz;
                const dx = -Math.sin(an.walkAngle) * rx, dz = Math.cos(an.walkAngle) * rz;
                an.root.position.set(nx, an.basePos.y, nz);
                an.root.rotation.y = Math.atan2(dx, dz);
                an.glb.playClip('walk', 1.0);
              } else {
                an.glb.playClip('graze_trunk', 1.0);
              }
              if (an.glb.mixer) an.glb.mixer.update(dt);
            } else {
              // Smooth oval habitat promenade stroll (tightened rx/rz so elephants stay strictly on open grass!)
              const ang = t * 0.26 + an.ph;
              const rx = 3.6, rz = 2.6;
              const nx = an.basePos.x + Math.cos(ang) * rx;
              const nz = an.basePos.z + Math.sin(ang) * rz;
              const dx = -Math.sin(ang) * rx, dz = Math.cos(ang) * rz;
              an.root.position.set(nx, an.basePos.y, nz);
              an.root.rotation.y = Math.atan2(dx, dz);
              // Diagonal 4-leg walking gait + subtle lumbering shoulder roll
              const gait = t * 2.4 + an.ph;
              an.legs.forEach((lg) => { lg.pivot.rotation.x = Math.sin(gait + lg.phase) * 0.28; });
              an.bodyRoot.rotation.z = Math.sin(gait) * 0.045;
              an.bodyRoot.position.y = 0.05 + Math.abs(Math.sin(gait)) * 0.14;
              an.tailPivot.rotation.z = Math.sin(t * 3.1 + an.ph) * 0.26;
              an.trunkPivot.rotation.x = Math.sin(t * 1.5 + an.ph) * 0.12;
              an.ears.forEach((er) => {
                er.pivot.rotation.y = -er.side * (0.48 + Math.sin(t * 2.1 + an.ph) * 0.18);
              });
            }
          } else if (an.kind === 'peacock' && an.basePos) {
            // Alternating proud strutting walk & courtship tail-fan shimmer pause!
            const cycle = (t * 0.18 + an.ph) % 1;
            const isDisplaying = cycle > 0.65;
            if (an.glb && an.glb.loaded) {
              if (!isDisplaying) {
                an.walkAngle += dt * 0.85;
                const rx = 4.2, rz = 3.0;
                const nx = an.basePos.x + Math.cos(an.walkAngle) * rx;
                const nz = an.basePos.z + Math.sin(an.walkAngle) * rz;
                const dx = -Math.sin(an.walkAngle) * rx, dz = Math.cos(an.walkAngle) * rz;
                an.root.position.set(nx, an.basePos.y, nz);
                an.root.rotation.y = Math.atan2(dx, dz);
                an.glb.playClip('walk', 1.05);
              } else {
                an.glb.playClip('fan_display', 1.0);
              }
              if (an.glb.mixer) an.glb.mixer.update(dt);
            } else if (!isDisplaying) {
              const ang = t * 0.34 + an.ph;
              const rx = 4.2, rz = 3.0;
              const nx = an.basePos.x + Math.cos(ang) * rx;
              const nz = an.basePos.z + Math.sin(ang) * rz;
              const dx = -Math.sin(ang) * rx, dz = Math.cos(ang) * rz;
              an.root.position.set(nx, an.basePos.y, nz);
              an.root.rotation.y = Math.atan2(dx, dz);
              const step = t * 5.2 + an.ph;
              an.pLegs.forEach((lg) => { lg.pivot.rotation.x = Math.sin(step + lg.phase) * 0.38; });
              an.headG.position.z = 1.16 + Math.sin(step * 2) * 0.08; // Classic bird head-bob!
              an.tailFan.scale.set(0.86, 0.90, 1);
              an.tailFan.rotation.x = -0.25;
            } else {
              // Proud courtship tail-fan display + feather rattle shimmer!
              an.pLegs.forEach((lg) => { lg.pivot.rotation.x *= 0.85; });
              an.tailFan.scale.set(1.12, 1.08, 1);
              an.tailFan.rotation.x = 0.05 + Math.sin(t * 18.0 + an.ph) * 0.045;
              an.tailFan.rotation.z = Math.sin(t * 14.0 + an.ph) * 0.03;
              an.headG.rotation.y = Math.sin(t * 2.4 + an.ph) * 0.38;
            }
          }
        }

        // Bobbing 3D Lotuses & Medallions
        for (let i = 0; i < animatedFloats.length; i++) {
          const f = animatedFloats[i];
          f.obj.position.y = f.baseY + Math.sin(t * 1.85 + f.phase) * 0.16;
          if (f.spin) f.obj.rotation.y += 0.002;
        }

        // Rotating Rings, Lanterns, Shrines, Energy Towers, Medallions & 5-Veda Altar
        for (let i = 0; i < animatedSpins.length; i++) {
          const sp = animatedSpins[i];
          sp.obj.rotation[sp.axis] = t * sp.speed;
        }

        // Pulsing Sanctuary Aura Halos & Orbiting 5 Shakti Lotus Shrines
        for (let i = 0; i < animatedPulses.length; i++) {
          const p = animatedPulses[i];
          const s = p.baseScale + Math.sin(t * p.speed + p.phase) * p.amp;
          p.obj.scale.set(s, s, s);
          if (p.mat) p.mat.opacity = 0.62 + Math.sin(t * p.speed + p.phase) * 0.24;
          if (p.orbitArc) {
            const ang = p.orbitArc.baseAng + Math.sin(t * 0.75 + p.phase) * p.orbitArc.swing;
            p.obj.position.x = Math.cos(ang) * p.orbitArc.radius;
            p.obj.position.y = p.orbitArc.centerY + Math.sin(ang) * p.orbitArc.radius;
          }
        }

        // 7-Band Rainbow Arch Shimmer Wave
        if (avy5Grp.visible) {
          for (let i = 0; i < animatedRainbows.length; i++) {
            const rb = animatedRainbows[i];
            rb.mat.emissiveIntensity = 0.56 + Math.sin(t * 2.4 - rb.idx * 0.55) * 0.26;
          }
        }

        // Avyakrit (Manas) Slow-Drifting Moon-Silver Mist Rings (respects prefers-reduced-motion)
        const akReducedMotion = (typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
        if (!akReducedMotion && avy1Grp.visible) {
          for (let i = 0; i < manasMistRings.length; i++) {
            const mr = manasMistRings[i];
            mr.mesh.rotation.z = t * mr.speed;
            mr.mesh.position.y = mr.baseY + Math.sin(t * 0.9 + mr.phase) * 0.65;
            mr.mat.opacity = 0.18 + Math.sin(t * 1.1 + mr.phase) * 0.08;
          }
        }

        // Chidananda Lahari & Sabalik Chitta Concentric Ripples
        for (let i = 0; i < animatedWaves.length; i++) {
          const w = animatedWaves[i];
          if (!w.layerGrp.visible) continue;
          const prog = (t * 0.24 + w.phase) % 1;
          const sc = w.minScale + prog * (w.maxScale - w.minScale);
          w.mesh.scale.set(sc, sc, 1);
          w.mat.opacity = Math.sin(prog * Math.PI) * 0.72;
        }

        // Animated Multi-Tiered Marble Fountains (Parabolic Rising & Falling Water Droplet Jets!)
        for (let i = 0; i < animatedFountains.length; i++) {
          const f = animatedFountains[i];
          if (!f.layerGrp.visible) continue;
          const rProg = (t * 0.75) % 1;
          const rScale = 0.8 + rProg * 3.4;
          f.ripple.scale.set(rScale, rScale, 1);
          f.rippleMat.opacity = (1 - rProg) * 0.65;

          const drops = f.droplets;
          for (let d = 0; d < drops.length; d++) {
            const dr = drops[d];
            const u = (t * (dr.isCenter ? 1.1 : 0.82) + dr.offset) % 1;
            const r = u * dr.maxR;
            const parabola = 4 * u * (1 - u);
            const baseLerp = dr.startY + (dr.endY - dr.startY) * u;
            const py = baseLerp + parabola * (dr.peakY - Math.max(dr.startY, dr.endY));
            dr.mesh.position.set(Math.cos(dr.ang) * r, py, Math.sin(dr.ang) * r);
          }
        }

        // Animated Particle Systems (Waterfall Rising Mist Spray & Akhand Raas Swirling Fireflies)
        for (let i = 0; i < animatedParticles.length; i++) {
          const ps = animatedParticles[i];
          if (!ps.layerGrp.visible) continue;
          const attr = ps.geo.attributes.position;
          const arr = attr.array;
          const seeds = ps.seeds;
          if (ps.type === 'mist') {
            for (let k = 0; k < seeds.length; k++) {
              const sd = seeds[k];
              const u = (t * sd.speed + sd.phase) % 1;
              arr[k * 3] = sd.sx + Math.sin(t * 1.4 + k) * 0.85 * u;
              arr[k * 3 + 1] = 0.5 + u * 6.8;
              arr[k * 3 + 2] = sd.sz + u * 2.4;
            }
          } else if (ps.type === 'fireflies') {
            for (let k = 0; k < seeds.length; k++) {
              const sd = seeds[k];
              const ang = sd.a + t * sd.spd;
              arr[k * 3] = Math.cos(ang) * sd.r;
              arr[k * 3 + 1] = sd.baseH + Math.sin(t * 1.3 + sd.bob) * 1.8;
              arr[k * 3 + 2] = Math.sin(ang) * sd.r;
            }
          }
          attr.needsUpdate = true;
        }
      }
    };
  }

  global.ParamdhamAksharDetailed3D = {
    AKSHAR_ZONES,
    buildDetailedAksharRealm
  };
})(window);
