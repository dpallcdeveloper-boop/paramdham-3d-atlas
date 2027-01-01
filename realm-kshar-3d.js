/* ============================================================================
 * Ultra-Detailed Museum-Grade PBR 3D Realm: KSHAR PURUSH & 14 + 1 LOK BRAHMANDA
 * Built lazily on first "Enter Kshar 14+1" for silky 60fps LOD performance!
 * Grounded in Traditional Plate 4 (क्षरपुरुष) + virat-pat-3d-spec-v2.md:
 *   - Upper Apex (0): Radiant Mahavishnu (Moh-tattva / Hiranya Garbha), 4-Arch
 *     Chaturvyuha Gallery (Vasudev, Sankarshan, Pradyumna, Aniruddha), orbiting
 *     Anek Brahmand, Two-Bird Tree (Jiva/Atma), Inverted Sansar Vriksha (Gita 15/1),
 *     and 7-Band Animated Rainbow Arch (7 Voids + 5 Shaktis).
 *   - Concentric Coverings (cutaway-toggleable): Ashta Avaran (8 distinct colored
 *     shells) + Prakrit Pralay outer veil — auto-hidden when slicing any Lok.
 *   - 1. Satya Lok (Tripartite Sanctuary): Sculpted presiding BRAHMA (Brahmapuri),
 *     VISHNU with spinning Sudarshana Chakra (Vaikunth Dham), and MAHESH with
 *     crescent moon, golden Trishul & flowing Ganga (Shivpuri / Mount Kailash).
 *   - All 14 Individually Selectable, Sliceable, PBR-Textured & Live-Animated Lokas
 *     (Satya -> Tap -> Jan -> Mahar -> Svar -> Bhuvar -> Saptadweepa Bhu -> Atal ->
 *      Vital -> Sutal -> Talatal -> Mahatal -> Rasatal -> Jewel-Lit Patal)
 *   - +1 Foundation Realm (15): Sheshshayi Narayan reclining on coiled Sheshnag
 *     beneath a 5-hooded golden canopy over the animated cosmic ocean!
 * ============================================================================ */
(function (global) {
  'use strict';

  const KSHAR_ZONES = [
    { id: 'ks-all',        sliceIdx: 99, hi: 'क्षरपुरुष — संपूर्ण ब्रह्माण्ड (Full Stack)', en: 'Full Kshar Purush Brahmanda', cam: { tx: 0, ty: -10, tz: 0, r: 365, theta: 0.30, phi: 1.06 } },
    { id: 'ks-apex',       sliceIdx: 0,  hi: '0. क्षरपुरुष शीर्ष — महाविष्णु, चतुर्व्यूह व संसार वृक्ष', en: 'Apex: Mahavishnu, 4-Arch Chaturvyuha & Sansar Vriksha', cam: { tx: 0, ty: 110, tz: 4, r: 128, theta: 0.18, phi: 0.80 } },
    { id: 'ks-1-satya',    sliceIdx: 1,  hi: '1. सत्य लोक — ब्रह्मा-सरस्वती · विष्णु-लक्ष्मी · शिव-पार्वती (त्रिविध धाम)', en: '1. Satya Lok (3 Unified Trimurti Sanctuaries · 3D Sculpted Couples)', cam: { tx: 0, ty: 56, tz: 0, r: 120, theta: 0.14, phi: 0.82 } },
    { id: 'ks-2-tap',      sliceIdx: 2,  hi: '2. तप लोक — तपस्वी आश्रम व प्रज्वलित यज्ञवेदी', en: '2. Tap Lok (Himalayan Hermitages & Sacred Yajna Fires)', cam: { tx: 0, ty: 37, tz: 0, r: 102, theta: 0.26, phi: 0.76 } },
    { id: 'ks-3-jan',      sliceIdx: 3,  hi: '3. जन लोक — सनकादि ऋषि व ज्ञान मंडप', en: '3. Jan Lok (Sanakadi Marble Pavilions & Wisdom Orbs)', cam: { tx: 0, ty: 25, tz: 0, r: 108, theta: 0.28, phi: 0.76 } },
    { id: 'ks-4-mahar',    sliceIdx: 4,  hi: '4. महर् लोक — धर्मराज सभा व धर्मतुला', en: '4. Mahar Lok (Dharmaraj Court & Scales of Dharma)', cam: { tx: 0, ty: 13, tz: 0, r: 114, theta: 0.26, phi: 0.76 } },
    { id: 'ks-5-svar',     sliceIdx: 5,  hi: '5. स्वर् लोक — इन्द्रपुरी, कल्पवृक्ष व नैमित्तिक प्रलय', en: '5. Svar Lok (Indrapuri Palace, Clouds & Kalpavriksha)', cam: { tx: 0, ty: 2, tz: 0, r: 122, theta: 0.24, phi: 0.76 } },
    { id: 'ks-6-bhuvar',   sliceIdx: 6,  hi: '6. भुवर् लोक — पितृगण व तारामय नभमंडल', en: '6. Bhuvar Lok (Mist-Veiled Pitrs & Ancestor Wisps)', cam: { tx: 0, ty: -10, tz: 0, r: 126, theta: 0.30, phi: 0.75 } },
    { id: 'ks-7-bhu',      sliceIdx: 7,  hi: '7. पृथ्वी / भू लोक — हमारा ब्रह्माण्ड व कर्मभूमि', en: '7. Pruthvi / Bhu Lok (Mortal Universe & Karma-Bhumi)', cam: { tx: 0, ty: -12, tz: 0, r: 158, theta: 0.28, phi: 0.86 } },
    { id: 'ks-8-atal',     sliceIdx: 8,  hi: '8. अतल लोक — बलासुर का माया-प्रासाद व रत्न-सरोवर', en: '8. Atal (Balasura Jeweled Maya Citadel & Elixir Fountains)', cam: { tx: 0, ty: -36, tz: 0, r: 128, theta: 0.28, phi: 0.76 } },
    { id: 'ks-9-vital',    sliceIdx: 9,  hi: '9. वितल लोक — हाटकेश्वर महादेव व स्वर्ण हाटकी नदी', en: '9. Vital (Hatakeshwar Temple & Golden Hataki River)', cam: { tx: 0, ty: -47, tz: 0, r: 120, theta: 0.24, phi: 0.76 } },
    { id: 'ks-10-sutal',   sliceIdx: 10, hi: '10. सुतल लोक — राजा बलि का हरित उद्यान व स्वर्ण प्रासाद', en: '10. Sutal (King Bali’s Verdant Garden Palace & Fountains)', cam: { tx: 0, ty: -58, tz: 0, r: 114, theta: 0.24, phi: 0.76 } },
    { id: 'ks-11-talatal', sliceIdx: 11, hi: '11. तलातल लोक — मयासुर के दुर्ग व माया-चक्र', en: '11. Talatal (Mayasura Fortresses & Arcane Illusion Rings)', cam: { tx: 0, ty: -69, tz: 0, r: 108, theta: 0.28, phi: 0.76 } },
    { id: 'ks-12-mahatal', sliceIdx: 12, hi: '12. महातल लोक — कद्रु नागों की हरित कंदराएँ', en: '12. Mahatal (Kadru’s Nagas & Emerald Serpent Arches)', cam: { tx: 0, ty: -80, tz: 0, r: 100, theta: 0.26, phi: 0.76 } },
    { id: 'ks-13-rasatal', sliceIdx: 13, hi: '13. रसातल लोक — निवातकवच व दैत्यों के शैल-दुर्ग', en: '13. Rasatal (Red-Sandstone Daitya Citadels & Torches)', cam: { tx: 0, ty: -91, tz: 0, r: 94, theta: 0.28, phi: 0.76 } },
    { id: 'ks-14-patal',   sliceIdx: 14, hi: '14. पाताल लोक — वासुकी, शंख व कुलिक का रत्नजटित नागलोक', en: '14. Patal (Jewel-Lit Crystalline Nagalok & Gem Spires)', cam: { tx: 0, ty: -102, tz: 0, r: 88, theta: 0.24, phi: 0.76 } },
    { id: 'ks-15-narayan', sliceIdx: 15, hi: '+1 आधार — शेषशायी नारायण (पाताल के नीचे क्षीरसागर)', en: '+1 Base: Sheshshayi Narayan on Coiled Sheshnag Ocean', cam: { tx: 0, ty: -120, tz: 0, r: 88, theta: 0.22, phi: 0.80 } }
  ];

  const KSHAR_LABELS = [
    // Slice 0: Apex
    { sliceIdx: 0,  text: 'Moh-tattva / Hiranya Garbha → Mahavishnu', pos: [0, 134, -14], color: '#fef08a' },
    { sliceIdx: 0,  text: 'Chaturvyuha (Vasudev · Sankarshan · Pradyumna · Aniruddha)', pos: [0, 120, 8], color: '#38bdf8' },
    { sliceIdx: 0,  text: 'Anek Brahmand & Two-Bird Tree (Jiva / Atma)', pos: [-43, 126, 12], color: '#7dd3fc' },
    { sliceIdx: 0,  text: 'Inverted Sansar Vriksha (Gita 15/1)', pos: [43, 132, 10], color: '#4ade80' },
    { sliceIdx: 0,  text: '7-Band Rainbow Arch (7 Voids · 5 Shaktis)', pos: [0, 144, 0], color: '#f472b6' },
    // Slice 1: 1. Satya Lok — 3 Unified 120° Trimurti Couple Sanctuaries
    { sliceIdx: 1,  text: 'ब्रह्मा व सरस्वती · Brahmapuri (Creation · Saffron-Gold)', pos: [-30, 72, 0], color: '#fbbf24' },
    { sliceIdx: 1,  text: 'विष्णु व महालक्ष्मी · Vaikunth Dham (Preservation · Royal Sapphire)', pos: [15, 72, -26], color: '#38bdf8' },
    { sliceIdx: 1,  text: 'शिव (महेश) व पार्वती · Mount Kailash / Shivpuri (Dissolution · Silver-Ice)', pos: [15, 72, 26], color: '#e2e8f0' },
    // Slice 2..6: Upper Lokas
    { sliceIdx: 2,  text: '2. Tap Lok · Tapasvi Hermitages & Sacred Yajna Altars', pos: [0, 44, 0], color: '#fb923c' },
    { sliceIdx: 3,  text: '3. Jan Lok · Sanakadi Marble Pavilions & Wisdom Orbs', pos: [0, 33, 0], color: '#7dd3fc' },
    { sliceIdx: 4,  text: '4. Mahar Lok · Dharmaraj Court & Scales of Dharma', pos: [0, 23, 0], color: '#fde047' },
    { sliceIdx: 5,  text: '5. Svar Lok · Indrapuri, Kalpavriksha & Naimittik Pralay', pos: [0, 11, 0], color: '#fbbf24' },
    { sliceIdx: 6,  text: '6. Bhuvar Lok · Pitrs & Starry Ancestor Light-Wisps', pos: [0, -3, 0], color: '#cbd5e1' },
    // Slice 7: 7. Pruthvi / Bhu Lok — Single clean label covering our entire mortal universe
    { sliceIdx: 7,  text: '7. पृथ्वी लोक · Pruthvi / Bhu Lok (Mortal Universe & Karma-Bhumi)', pos: [0, 6, 0], color: '#38bdf8' },
    // Slice 8..14: Lower 7 Lokas
    { sliceIdx: 8,  text: '8. Atal · Balasura Jeweled Maya Citadel & Elixir Fountains', pos: [0, -28, 0], color: '#ec4899' },
    { sliceIdx: 9,  text: '9. Vital · Hatakeshwar Mahadev & Golden Hataki River', pos: [0, -39, 0], color: '#fbbf24' },
    { sliceIdx: 10, text: '10. Sutal · King Bali’s Verdant Garden Palace & Fountains', pos: [0, -50, 0], color: '#4ade80' },
    { sliceIdx: 11, text: '11. Talatal · Mayasura Citadels & Arcane Illusion Rings', pos: [0, -60, 0], color: '#38bdf8' },
    { sliceIdx: 12, text: '12. Mahatal · Kadru’s Nagas & Undulating Serpent Arches', pos: [0, -72, 0], color: '#2dd4bf' },
    { sliceIdx: 13, text: '13. Rasatal · Nivatakavachas & Daitya Cavern Citadels', pos: [0, -83, 0], color: '#fb7185' },
    { sliceIdx: 14, text: '14. Patal · Jewel-Lit Nagalok (Vasuki · Shankha · Kulika)', pos: [0, -94, 0], color: '#c084fc' },
    // Slice 15: +1 Base
    { sliceIdx: 15, text: '+1 Base · Sheshshayi Narayan on Coiled Sheshnag (from Sankarshan)', pos: [0, -110, 0], color: '#38bdf8' }
  ];

  function seeded(s) {
    const x = Math.sin(s * 127.1 + 311.7) * 43758.5453;
    return x - Math.floor(x);
  }

  function makeTex(THREE, size, repX, repY, fn) {
    const c = document.createElement('canvas');
    c.width = size; c.height = size;
    fn(c.getContext('2d'), size);
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(repX, repY);
    t.anisotropy = 4;
    return t;
  }

  function buildDetailedKsharRealm(THREE) {
    const root = new THREE.Group();
    root.name = 'DetailedKsharRealm';

    const clickable = [];
    const shellMeshes = [];
    const orderedLayers = [];
    const layerAnimators = []; // { idx, fn(time, step) }
    const sculptedHalos = [];
    const glbMixers = [];
    const waterShaders = [];
    const articulatedAnimals = [];
    const _sharedGltfLoader = typeof THREE.GLTFLoader === 'function' ? new THREE.GLTFLoader() : null;

    // Reusable config-driven articulated 3D animal spawner (backed by src/scene/animals/ -> animal-system-3d.js)
    // Hard rule: ZERO flat 2D billboard animal bodies; feet snapped flush to y = getTerrainHeight(x, z).
    // Supports both (species, parentGrp, x, z, rotY, getTerrainHeight, opts) and (parentGrp, species, x, z, rotY, scale, getTerrainHeight, opts).
    function spawnArticulatedAnimal(a0, a1, a2, a3, a4, a5, a6, a7) {
      const api = window.ParamdhamAnimals;
      if (!api) return null;
      let species, parentGrp, x, z, rotY, getTerrainHeight, opts;
      if (typeof a0 === 'string') {
        species = a0; parentGrp = a1; x = a2; z = a3; rotY = a4; getTerrainHeight = a5; opts = a6 || {};
      } else {
        parentGrp = a0; species = a1; x = a2; z = a3; rotY = a4;
        getTerrainHeight = a6;
        opts = Object.assign({ scale: a5 }, a7 || {});
      }
      const terrainFn = typeof getTerrainHeight === 'function' ? getTerrainHeight : () => Number(getTerrainHeight || 0);
      const rig = api.loadAnimalAsset(THREE, species, Object.assign({
        gltfLoader: _sharedGltfLoader,
        probeGlb: false
      }, opts));
      rig.root.position.set(x, terrainFn(x, z), z);
      rig.root.rotation.y = rotY || 0;
      parentGrp.add(rig.root);
      const state = api.createAnimalAnimatorState(x, z, rotY || 0, terrainFn, articulatedAnimals.length * 1.73 + 0.4);
      articulatedAnimals.push({ rig, state });
      return rig;
    }

    // Custom GLSL Sacred Water Shader (animated multi-octave ripples, Fresnel sky/gold reflection, caustic web & specular glints — zero external deps!)
    function makeSacredWaterShaderMaterial(opts) {
      const o = opts || {};
      const mat = new THREE.ShaderMaterial({
        uniforms: {
          uTime: { value: 0 },
          uDeepColor: { value: new THREE.Color(o.deepColor != null ? o.deepColor : 0x062c54) },
          uShallowColor: { value: new THREE.Color(o.shallowColor != null ? o.shallowColor : 0x0ea5e9) },
          uHighlightColor: { value: new THREE.Color(o.highlightColor != null ? o.highlightColor : 0xe0f2fe) },
          uSpeed: { value: o.speed != null ? o.speed : 1.0 },
          uScale: { value: o.scale != null ? o.scale : 0.35 },
          uOpacity: { value: o.opacity != null ? o.opacity : 0.96 }
        },
        vertexShader: [
          'varying vec3 vWorldPos;',
          'varying vec3 vWorldNormal;',
          'varying vec2 vUv;',
          'void main() {',
          '  vUv = uv;',
          '  vec4 wp = modelMatrix * vec4(position, 1.0);',
          '  vWorldPos = wp.xyz;',
          '  vWorldNormal = normalize((modelMatrix * vec4(normal, 0.0)).xyz);',
          '  gl_Position = projectionMatrix * viewMatrix * wp;',
          '}'
        ].join('\n'),
        fragmentShader: [
          'uniform float uTime;',
          'uniform vec3 uDeepColor;',
          'uniform vec3 uShallowColor;',
          'uniform vec3 uHighlightColor;',
          'uniform float uSpeed;',
          'uniform float uScale;',
          'uniform float uOpacity;',
          'varying vec3 vWorldPos;',
          'varying vec3 vWorldNormal;',
          'varying vec2 vUv;',
          'void main() {',
          '  float t = uTime * uSpeed;',
          '  vec2 p = vWorldPos.xz * uScale;',
          '  float w1 = sin(p.x * 1.9 + t * 1.35) * cos(p.y * 1.7 - t * 1.1);',
          '  float w2 = sin((p.x + p.y) * 2.6 - t * 1.75) * 0.5;',
          '  float w3 = cos(length(p) * 3.2 - t * 2.1) * 0.35;',
          '  float caustic = smoothstep(0.25, 1.15, abs(w1 + w2 + w3));',
          '  vec3 n = normalize(vWorldNormal + vec3((w1 + w2) * 0.14, 0.0, (w2 - w3) * 0.14));',
          '  vec3 viewDir = normalize(cameraPosition - vWorldPos);',
          '  float ndv = clamp(dot(n, viewDir), 0.0, 0.999);',
          '  float fresnel = pow(max(1.0 - ndv, 0.001), 2.8);',
          '  vec3 lightDir = normalize(vec3(0.45, 0.82, 0.36));',
          '  vec3 halfDir = normalize(lightDir + viewDir);',
          '  float spec = pow(max(dot(n, halfDir), 0.001), 42.0);',
          '  vec3 col = mix(uDeepColor, uShallowColor, clamp(0.32 + caustic * 0.42 + fresnel * 0.48, 0.0, 1.0));',
          '  col += uHighlightColor * (spec * 0.72 + fresnel * 0.24 + caustic * 0.10);',
          '  gl_FragColor = vec4(col, uOpacity);',
          '}'
        ].join('\n'),
        transparent: true,
        side: THREE.DoubleSide
      });
      waterShaders.push(mat);
      return mat;
    }

    function tag(obj, landmarkId) {
      obj.traverse((c) => {
        if (c.isMesh && !c.userData.noHit) {
          c.userData.cosmosLandmarkId = landmarkId;
          clickable.push(c);
        }
      });
      return obj;
    }

    function registerAnim(idx, fn) {
      layerAnimators.push({ idx, fn });
    }

    // =========================================================================
    // PROCEDURAL HIGH-RES PBR TEXTURES
    // =========================================================================
    const marbleTex = makeTex(THREE, 512, 3, 3, (ctx, s) => {
      ctx.fillStyle = '#f8f5ef';
      ctx.fillRect(0, 0, s, s);
      // Subtle courtyard tile grid
      ctx.strokeStyle = 'rgba(180,165,140,0.16)';
      ctx.lineWidth = 1;
      for (let g = 0; g <= s; g += 64) {
        ctx.beginPath(); ctx.moveTo(g, 0); ctx.lineTo(g, s); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(0, g); ctx.lineTo(s, g); ctx.stroke();
      }
      // Organic marble veining
      for (let i = 0; i < 48; i++) {
        ctx.strokeStyle = i % 5 === 0 ? 'rgba(212,175,55,0.14)' : `rgba(148,163,184,${0.08 + seeded(i) * 0.14})`;
        ctx.lineWidth = 0.8 + seeded(i + 9) * 1.4;
        ctx.beginPath();
        let x = seeded(i * 3) * s, y = 0;
        ctx.moveTo(x, y);
        for (let k = 1; k <= 6; k++) {
          x += (seeded(i * 11 + k) - 0.5) * 48;
          ctx.lineTo(x, (k / 6) * s);
        }
        ctx.stroke();
      }
    });

    const goldTex = makeTex(THREE, 256, 2, 2, (ctx, s) => {
      const g = ctx.createLinearGradient(0, 0, s, s);
      g.addColorStop(0, '#fef08a'); g.addColorStop(0.45, '#d4af37'); g.addColorStop(0.8, '#b45309'); g.addColorStop(1, '#fbbf24');
      ctx.fillStyle = g; ctx.fillRect(0, 0, s, s);
      for (let i = 0; i < 900; i++) {
        ctx.fillStyle = i % 2 ? 'rgba(255,251,235,0.18)' : 'rgba(120,53,15,0.12)';
        ctx.fillRect(seeded(i * 2.1) * s, seeded(i * 5.3) * s, 3, 3);
      }
      ctx.strokeStyle = 'rgba(255,248,210,0.22)';
      ctx.lineWidth = 2;
      for (let y = 16; y < s; y += 32) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(s, y); ctx.stroke();
      }
    });

    const sapphireTex = makeTex(THREE, 256, 3, 3, (ctx, s) => {
      const g = ctx.createLinearGradient(0, 0, s, s);
      g.addColorStop(0, '#1e3a8a'); g.addColorStop(0.5, '#1d4ed8'); g.addColorStop(1, '#172554');
      ctx.fillStyle = g; ctx.fillRect(0, 0, s, s);
      ctx.strokeStyle = 'rgba(251,191,36,0.25)';
      ctx.lineWidth = 1.4;
      for (let i = 0; i <= s; i += 32) {
        ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, s); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(s, i); ctx.stroke();
      }
      for (let i = 0; i < 300; i++) {
        ctx.fillStyle = 'rgba(186,230,253,0.18)';
        ctx.fillRect(seeded(i * 4.7) * s, seeded(i * 9.1) * s, 2.5, 2.5);
      }
    });

    const snowRockTex = makeTex(THREE, 256, 3, 2, (ctx, s) => {
      const g = ctx.createLinearGradient(0, 0, 0, s);
      g.addColorStop(0, '#f8fafc'); g.addColorStop(0.45, '#cbd5e1'); g.addColorStop(1, '#475569');
      ctx.fillStyle = g; ctx.fillRect(0, 0, s, s);
      for (let i = 0; i < 120; i++) {
        ctx.fillStyle = i % 3 === 0 ? 'rgba(255,255,255,0.45)' : 'rgba(51,65,85,0.28)';
        ctx.fillRect(seeded(i * 3.3) * s, seeded(i * 7.1) * s, 18 + seeded(i) * 24, 4 + seeded(i + 4) * 5);
      }
    });

    const stoneAshramTex = makeTex(THREE, 256, 4, 4, (ctx, s) => {
      ctx.fillStyle = '#c8a97e'; ctx.fillRect(0, 0, s, s);
      for (let i = 0; i < 800; i++) {
        ctx.fillStyle = ['#b8956a', '#d8be98', '#9a7b52', '#e5d4b7'][i % 4];
        ctx.globalAlpha = 0.42;
        ctx.fillRect(seeded(i * 2.3) * s, seeded(i * 6.7) * s, 8, 5);
      }
      ctx.globalAlpha = 1;
    });

    const dharmarajFloorTex = makeTex(THREE, 512, 1, 1, (ctx, s) => {
      const cx = s / 2, cy = s / 2;
      ctx.fillStyle = '#1e293b'; ctx.fillRect(0, 0, s, s);
      const rg = ctx.createRadialGradient(cx, cy, 12, cx, cy, s * 0.5);
      rg.addColorStop(0, '#475569'); rg.addColorStop(0.55, '#334155'); rg.addColorStop(1, '#1e293b');
      ctx.fillStyle = rg; ctx.fillRect(0, 0, s, s);
      ctx.strokeStyle = 'rgba(251,191,36,0.45)'; ctx.lineWidth = 2;
      for (let r = 44; r < s * 0.48; r += 46) {
        ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
      }
      for (let k = 0; k < 16; k++) {
        const a = (k / 16) * Math.PI * 2;
        ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(a) * 250, cy + Math.sin(a) * 250); ctx.stroke();
      }
    });

    const starMistTex = makeTex(THREE, 512, 1, 1, (ctx, s) => {
      const cx = s / 2, cy = s / 2;
      const g = ctx.createRadialGradient(cx, cy, 10, cx, cy, s * 0.5);
      g.addColorStop(0, '#334155'); g.addColorStop(0.55, '#1e293b'); g.addColorStop(1, '#0f172a');
      ctx.fillStyle = g; ctx.fillRect(0, 0, s, s);
      for (let i = 0; i < 420; i++) {
        const r = 1 + seeded(i * 9) * 2.2;
        ctx.fillStyle = i % 4 === 0 ? 'rgba(186,230,253,0.85)' : 'rgba(241,245,249,0.55)';
        ctx.beginPath(); ctx.arc(seeded(i * 3.7) * s, seeded(i * 5.9) * s, r, 0, Math.PI * 2); ctx.fill();
      }
      for (let m = 0; m < 18; m++) {
        const mg = ctx.createRadialGradient(seeded(m * 11) * s, seeded(m * 17) * s, 4, seeded(m * 11) * s, seeded(m * 17) * s, 60);
        mg.addColorStop(0, 'rgba(148,163,184,0.16)'); mg.addColorStop(1, 'rgba(148,163,184,0)');
        ctx.fillStyle = mg; ctx.fillRect(0, 0, s, s);
      }
    });

    // High-Res 1024x1024 Saptadweepa Texture (7 Continents + 7 Distinct Oceans!)
    // Order inside-out: Jambu -> Lavana -> Plaksha -> Ikshu -> Shalmali -> Sura ->
    // Kusha -> Ghrita -> Krauncha -> Dadhi -> Shaka -> Ksheera -> Pushkara -> Swadujala
    const bhuSaptadweepaTex = makeTex(THREE, 1024, 1, 1, (ctx, s) => {
      const cx = s / 2, cy = s / 2;
      ctx.fillStyle = '#0369a1';
      ctx.fillRect(0, 0, s, s);
      const oceanCols = [
        '#0284c7', // 1. Lavana (Salt Blue)
        '#14b8a6', // 2. Ikshu (Sugarcane Teal)
        '#7c3aed', // 3. Sura (Wine Violet)
        '#f59e0b', // 4. Ghrita (Golden Ghee)
        '#fef3c7', // 5. Dadhi (Creamy Curd)
        '#f1f5f9', // 6. Ksheera (Pearl Milk)
        '#38bdf8'  // 7. Swadujala (Crystal Freshwater)
      ];
      const landCols = [
        '#15803d', // Jambu
        '#16a34a', // Plaksha
        '#228b3e', // Shalmali
        '#65a30d', // Kusha
        '#ca8a04', // Krauncha
        '#b45309', // Shaka
        '#d4af37'  // Pushkara
      ];
      for (let i = 6; i >= 0; i--) {
        const rOcean = ((i + 1) / 7) * 494;
        const rLand = rOcean - 32;
        // Ocean ring
        ctx.beginPath(); ctx.arc(cx, cy, rOcean, 0, Math.PI * 2);
        ctx.fillStyle = oceanCols[i]; ctx.fill();
        // Subtle wave arcs in each ocean
        ctx.strokeStyle = 'rgba(255,255,255,0.22)'; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.arc(cx, cy, rOcean - 14, 0, Math.PI * 2); ctx.stroke();

        // Continent ring with slightly organic coastlines
        ctx.beginPath();
        const segs = 128;
        for (let k = 0; k <= segs; k++) {
          const a = (k / segs) * Math.PI * 2;
          const wob = Math.sin(a * (7 + i * 2) + i) * 3.8 + Math.cos(a * (13 + i)) * 2.2;
          const rr = Math.max(20, rLand + wob);
          const x = cx + Math.cos(a) * rr;
          const y = cy + Math.sin(a) * rr;
          if (k === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.closePath();
        ctx.fillStyle = landCols[i]; ctx.fill();
        ctx.strokeStyle = 'rgba(254,243,199,0.42)'; ctx.lineWidth = 2; ctx.stroke();
      }
      // Central Jambudweepa fertile emerald basin + Golden Ilavrita-Varsha around Mt. Meru
      const jg = ctx.createRadialGradient(cx, cy, 10, cx, cy, 62);
      jg.addColorStop(0, '#fef08a'); jg.addColorStop(0.45, '#d4af37'); jg.addColorStop(1, '#15803d');
      ctx.beginPath(); ctx.arc(cx, cy, 56, 0, Math.PI * 2);
      ctx.fillStyle = jg; ctx.fill();
      // 4 Sacred Rivers radiating from Meru
      ctx.strokeStyle = 'rgba(125,211,252,0.85)'; ctx.lineWidth = 3.5;
      for (let d = 0; d < 4; d++) {
        const a = (d * Math.PI) / 2 + Math.PI / 4;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * 14, cy + Math.sin(a) * 14);
        ctx.lineTo(cx + Math.cos(a) * 62, cy + Math.sin(a) * 62);
        ctx.stroke();
      }
    });

    const lavaTex = makeTex(THREE, 512, 3, 3, (ctx, s) => {
      ctx.fillStyle = '#290707'; ctx.fillRect(0, 0, s, s);
      for (let i = 0; i < 650; i++) {
        ctx.fillStyle = i % 3 === 0 ? '#450a0a' : '#1c0a0a';
        ctx.fillRect(seeded(i * 2.7) * s, seeded(i * 6.1) * s, 14, 12);
      }
      for (let i = 0; i < 60; i++) {
        ctx.strokeStyle = i % 3 === 0 ? '#fbbf24' : (i % 2 ? '#f97316' : '#dc2626');
        ctx.lineWidth = 1.6 + seeded(i) * 2.4;
        ctx.beginPath();
        let x = seeded(i * 3) * s, y = seeded(i * 5) * s;
        ctx.moveTo(x, y);
        for (let k = 0; k < 4; k++) {
          x += (seeded(i * 7 + k) - 0.5) * 85;
          y += (seeded(i * 11 + k) - 0.5) * 85;
          ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
    });

    const vitalGoldTex = makeTex(THREE, 256, 3, 3, (ctx, s) => {
      const g = ctx.createLinearGradient(0, 0, s, s);
      g.addColorStop(0, '#92400e'); g.addColorStop(0.5, '#b45309'); g.addColorStop(1, '#78350f');
      ctx.fillStyle = g; ctx.fillRect(0, 0, s, s);
      ctx.strokeStyle = 'rgba(253,224,71,0.34)'; ctx.lineWidth = 1.5;
      for (let i = 0; i <= s; i += 32) {
        ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, s); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(s, i); ctx.stroke();
      }
    });

    const verdantTex = makeTex(THREE, 512, 4, 4, (ctx, s) => {
      ctx.fillStyle = '#14532d'; ctx.fillRect(0, 0, s, s);
      for (let i = 0; i < 1800; i++) {
        ctx.fillStyle = ['#166534', '#22c55e', '#15803d', '#4ade80', '#1e7b41'][i % 5];
        ctx.globalAlpha = 0.35;
        ctx.fillRect(seeded(i * 2.3) * s, seeded(i * 6.9) * s, 5, 5);
      }
      ctx.globalAlpha = 0.85;
      for (let f = 0; f < 65; f++) {
        ctx.fillStyle = ['#fbbf24', '#f472b6', '#fef08a', '#f9a8d4'][f % 4];
        ctx.beginPath(); ctx.arc(seeded(f * 13) * s, seeded(f * 19) * s, 2.5, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = 1;
    });

    const slateCopperTex = makeTex(THREE, 256, 4, 4, (ctx, s) => {
      ctx.fillStyle = '#1e293b'; ctx.fillRect(0, 0, s, s);
      for (let y = 0; y < s; y += 32) {
        for (let x = 0; x < s; x += 64) {
          ctx.fillStyle = ((x + y) / 32) % 2 === 0 ? '#334155' : '#263244';
          ctx.fillRect(x + 2, y + 2, 60, 28);
        }
      }
      ctx.strokeStyle = 'rgba(217,119,6,0.45)'; ctx.lineWidth = 2;
      ctx.strokeRect(4, 4, s - 8, s - 8);
    });

    const emeraldCavernTex = makeTex(THREE, 256, 3, 3, (ctx, s) => {
      ctx.fillStyle = '#064e3b'; ctx.fillRect(0, 0, s, s);
      for (let i = 0; i < 420; i++) {
        ctx.fillStyle = i % 3 === 0 ? '#0d9488' : '#065f46';
        ctx.globalAlpha = 0.38;
        ctx.fillRect(seeded(i * 3.1) * s, seeded(i * 7.7) * s, 10, 8);
      }
      ctx.globalAlpha = 0.65;
      for (let v = 0; v < 24; v++) {
        ctx.strokeStyle = '#2dd4bf'; ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(seeded(v * 5) * s, seeded(v * 8) * s);
        ctx.lineTo(seeded(v * 12) * s, seeded(v * 15) * s);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    });

    const redSandstoneTex = makeTex(THREE, 256, 4, 3, (ctx, s) => {
      ctx.fillStyle = '#7c2d12'; ctx.fillRect(0, 0, s, s);
      for (let y = 0; y < s; y += 8) {
        ctx.fillStyle = ['#9a3412', '#78350f', '#b45309', '#6c2410'][Math.floor(seeded(y) * 4)];
        ctx.fillRect(0, y, s, 6);
      }
      for (let i = 0; i < 240; i++) {
        ctx.fillStyle = 'rgba(45,15,5,0.28)';
        ctx.fillRect(seeded(i * 4) * s, seeded(i * 9) * s, 16, 4);
      }
    });

    const patalCrystalTex = makeTex(THREE, 512, 2, 2, (ctx, s) => {
      const g = ctx.createRadialGradient(s / 2, s / 2, 20, s / 2, s / 2, s * 0.55);
      g.addColorStop(0, '#312e81'); g.addColorStop(0.55, '#1e1b4b'); g.addColorStop(1, '#0f0c29');
      ctx.fillStyle = g; ctx.fillRect(0, 0, s, s);
      const jCols = ['#38bdf8', '#f472b6', '#a855f7', '#22c55e', '#fbbf24'];
      for (let i = 0; i < 95; i++) {
        ctx.fillStyle = jCols[i % jCols.length];
        ctx.globalAlpha = 0.55;
        ctx.beginPath();
        ctx.arc(seeded(i * 7.1) * s, seeded(i * 11.3) * s, 2 + seeded(i) * 3.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    });

    const oceanTex = makeTex(THREE, 512, 4, 4, (ctx, s) => {
      const g = ctx.createLinearGradient(0, 0, s, s);
      g.addColorStop(0, '#0c4a6e'); g.addColorStop(0.5, '#0284c7'); g.addColorStop(1, '#075985');
      ctx.fillStyle = g; ctx.fillRect(0, 0, s, s);
      ctx.strokeStyle = 'rgba(186,230,253,0.36)'; ctx.lineWidth = 2.2;
      for (let y = 12; y < s; y += 22) {
        ctx.beginPath();
        for (let x = 0; x <= s; x += 16) {
          const wy = y + Math.sin((x / s) * Math.PI * 4 + y) * 4;
          if (x === 0) ctx.moveTo(x, wy); else ctx.lineTo(x, wy);
        }
        ctx.stroke();
      }
    });

    const gangaTex = makeTex(THREE, 256, 1, 5, (ctx, s) => {
      const g = ctx.createLinearGradient(0, 0, s, 0);
      g.addColorStop(0, '#7dd3fc'); g.addColorStop(0.5, '#f0f9ff'); g.addColorStop(1, '#38bdf8');
      ctx.fillStyle = g; ctx.fillRect(0, 0, s, s);
      ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 3;
      for (let x = 20; x < s; x += 32) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + 8, s); ctx.stroke();
      }
    });

    const goldRiverTex = makeTex(THREE, 256, 1, 6, (ctx, s) => {
      const g = ctx.createLinearGradient(0, 0, s, 0);
      g.addColorStop(0, '#f59e0b'); g.addColorStop(0.5, '#fef08a'); g.addColorStop(1, '#d97706');
      ctx.fillStyle = g; ctx.fillRect(0, 0, s, s);
      ctx.strokeStyle = 'rgba(255,251,235,0.7)'; ctx.lineWidth = 2.5;
      for (let y = 14; y < s; y += 28) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(s, y + 6); ctx.stroke();
      }
    });

    // =========================================================================
    // SHARED PBR MATERIALS (Calibrated Albedo — Zero White-Out Under ACES!)
    // =========================================================================
    const marbleMat = new THREE.MeshStandardMaterial({ map: marbleTex, color: 0xa6b2c2, bumpMap: marbleTex, bumpScale: 0.2, roughness: 0.56, metalness: 0.14 });
    const goldMat = new THREE.MeshStandardMaterial({ map: goldTex, color: 0xd4ad42, emissive: 0x78350f, emissiveIntensity: 0.12, roughness: 0.26, metalness: 0.80 });
    const brightGoldMat = new THREE.MeshStandardMaterial({ color: 0xf0c954, emissive: 0xb45309, emissiveIntensity: 0.18, roughness: 0.22, metalness: 0.84 });
    const sapphireMat = new THREE.MeshStandardMaterial({ map: sapphireTex, roughness: 0.34, metalness: 0.32 });
    const snowMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, emissive: 0x38bdf8, emissiveIntensity: 0.03, roughness: 0.50, metalness: 0.06 });
    const snowRockMat = new THREE.MeshStandardMaterial({ map: snowRockTex, bumpMap: snowRockTex, bumpScale: 0.35, roughness: 0.76 });
    const oceanMat = new THREE.MeshStandardMaterial({ map: oceanTex, color: 0x2980b9, emissive: 0x0369a1, emissiveIntensity: 0.18, roughness: 0.16, metalness: 0.44 });
    const ksheeraOceanTex = new THREE.TextureLoader().load('./kshar-tex/k15_ksheera_sagar.jpg');
    ksheeraOceanTex.wrapS = THREE.RepeatWrapping;
    ksheeraOceanTex.wrapT = THREE.RepeatWrapping;
    ksheeraOceanTex.repeat.set(4, 4);
    ksheeraOceanTex.encoding = THREE.sRGBEncoding;
    const ksheeraMat = new THREE.MeshStandardMaterial({ map: ksheeraOceanTex, color: 0xbae6fd, emissive: 0x0284c7, emissiveIntensity: 0.16, roughness: 0.14, metalness: 0.30, transparent: true, opacity: 0.92 });
    const gangaMat = new THREE.MeshStandardMaterial({ map: gangaTex, color: 0xbae6fd, emissive: 0x38bdf8, emissiveIntensity: 0.28, roughness: 0.16, metalness: 0.18 });
    const goldRiverMat = new THREE.MeshStandardMaterial({ map: goldRiverTex, color: 0xeab308, emissive: 0xb45309, emissiveIntensity: 0.26, roughness: 0.22, metalness: 0.72 });
    const barkMat = new THREE.MeshStandardMaterial({ color: 0x5c3a21, roughness: 0.92 });
    const leafMat1 = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.72 });
    const leafMat2 = new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.68 });
    const copperMat = new THREE.MeshStandardMaterial({ color: 0xb45309, emissive: 0x7c2d12, emissiveIntensity: 0.18, roughness: 0.34, metalness: 0.76 });
    const darkSlateMat = new THREE.MeshStandardMaterial({ map: slateCopperTex, color: 0x475569, roughness: 0.62, metalness: 0.35 });
    const silverMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, emissive: 0x94a3b8, emissiveIntensity: 0.28, roughness: 0.2, metalness: 0.8 });
    const pinkLotusMat = new THREE.MeshStandardMaterial({ color: 0xf472b6, emissive: 0xdb2777, emissiveIntensity: 0.25, roughness: 0.35 });
    const goldLotusMat = new THREE.MeshStandardMaterial({ color: 0xfbbf24, emissive: 0xb45309, emissiveIntensity: 0.28, roughness: 0.28, metalness: 0.65 });

    // Shared Seamless 1024x1024 Procedural Arch PBR Maps (SH-13/14/15 — Zero Nano Banana!)
    const _archTexLoader = new THREE.TextureLoader();
    function loadArchTex(url, isColor, repX, repY) {
      const t = _archTexLoader.load(url);
      t.wrapS = THREE.RepeatWrapping;
      t.wrapT = THREE.RepeatWrapping;
      t.repeat.set(repX || 1, repY || 1);
      if (isColor) t.encoding = THREE.sRGBEncoding;
      return t;
    }
    const goldenDomeMap = loadArchTex('./shared-arch/golden_dome.jpg', true, 1, 1);
    const goldenDomeNrm = loadArchTex('./shared-arch/golden_dome_nrm.jpg', false, 1, 1);
    const lotusPedMap = loadArchTex('./shared-arch/lotus_pedestal.jpg', true, 2, 1);
    const lotusPedNrm = loadArchTex('./shared-arch/lotus_pedestal_nrm.jpg', false, 2, 1);
    const sacredWaterMap = loadArchTex('./shared-arch/sacred_water.jpg', true, 2, 2);

    const ornateGoldenDomeMat = new THREE.MeshStandardMaterial({
      map: goldenDomeMap, normalMap: goldenDomeNrm, normalScale: new THREE.Vector2(0.85, 0.85),
      color: 0xffffff, emissive: 0x78350f, emissiveIntensity: 0.14, roughness: 0.24, metalness: 0.78
    });
    const lotusDrumMat = new THREE.MeshStandardMaterial({
      map: lotusPedMap, normalMap: lotusPedNrm, normalScale: new THREE.Vector2(0.95, 0.95),
      color: 0xf8f4ec, roughness: 0.42, metalness: 0.18
    });
    const sharedSacredWaterMat = new THREE.MeshStandardMaterial({
      map: sacredWaterMap, color: 0xe0f2fe, emissive: 0x0369a1, emissiveIntensity: 0.20, roughness: 0.16, metalness: 0.36
    });
    // Reusable sculpted Indian lotus-onion Shikhara dome LatheGeometry profile (unit radius)
    const shikharaDomeGeo = new THREE.LatheGeometry([
      new THREE.Vector2(0.92, 0.00),
      new THREE.Vector2(1.02, 0.14),
      new THREE.Vector2(1.06, 0.32),
      new THREE.Vector2(0.98, 0.56),
      new THREE.Vector2(0.80, 0.78),
      new THREE.Vector2(0.55, 0.96),
      new THREE.Vector2(0.28, 1.09),
      new THREE.Vector2(0.12, 1.16),
      new THREE.Vector2(0.02, 1.18)
    ], 28);
    // Reusable sculpted curved lotus petal profile (unit height, gently cupped outward)
    const sculptedPetalGeo = new THREE.LatheGeometry([
      new THREE.Vector2(0.02, 0.00),
      new THREE.Vector2(0.26, 0.12),
      new THREE.Vector2(0.32, 0.32),
      new THREE.Vector2(0.24, 0.56),
      new THREE.Vector2(0.09, 0.76),
      new THREE.Vector2(0.005, 0.86)
    ], 10, 0, Math.PI);
    sculptedPetalGeo.rotateY(-Math.PI / 2);

    // =========================================================================
    // REALM LIGHTING (Full-Audit Calibrated Studio Lighting — Zero Overexposure!)
    // Individual realm localLights handle each isolated Lok without stacking!
    // =========================================================================
    const sunLight = new THREE.DirectionalLight(0xfffbeb, 0.40);
    sunLight.position.set(140, 210, 165);
    root.add(sunLight);
    const fillLight = new THREE.DirectionalLight(0x7dd3fc, 0.16);
    fillLight.position.set(-150, 40, -130);
    root.add(fillLight);

    // =========================================================================
    // REUSABLE SCULPTURAL & ARCHITECTURAL HELPERS (Three.js r128-safe)
    // =========================================================================
    function makeLotusPedestal(radius, petalCount, petalMat, baseMat) {
      const g = new THREE.Group();
      // Carved stepped marble plinth + embossed Padma-Peetha relief drum (SH-14 / ARCH-02)
      const plinth = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.94, radius * 1.06, radius * 0.18, 28), baseMat || marbleMat);
      plinth.position.y = radius * 0.09;
      const drum = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.84, radius * 0.90, radius * 0.28, 28), [lotusDrumMat, brightGoldMat, baseMat || marbleMat]);
      drum.position.y = radius * 0.30;
      g.add(plinth, drum);

      const n = Math.max(8, petalCount || 12);
      const pMat = petalMat || goldLotusMat;
      // Outer downward-flaring sculpted lotus petal tier
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2;
        const p = new THREE.Mesh(sculptedPetalGeo, pMat);
        p.scale.set(radius * 0.56, radius * 0.62, radius * 0.30);
        p.position.set(Math.cos(a) * radius * 0.72, radius * 0.32, Math.sin(a) * radius * 0.72);
        p.rotation.y = -a + Math.PI / 2;
        p.rotation.x = 1.05;
        g.add(p);
      }
      // Inner alternating upward-cupped gilded lotus petal tier
      for (let i = 0; i < n; i++) {
        const a = ((i + 0.5) / n) * Math.PI * 2;
        const p = new THREE.Mesh(sculptedPetalGeo, i % 2 === 0 ? brightGoldMat : pMat);
        p.scale.set(radius * 0.46, radius * 0.58, radius * 0.26);
        p.position.set(Math.cos(a) * radius * 0.60, radius * 0.32, Math.sin(a) * radius * 0.60);
        p.rotation.y = -a + Math.PI / 2;
        p.rotation.x = 0.58;
        g.add(p);
      }
      const collar = new THREE.Mesh(new THREE.TorusGeometry(radius * 0.62, radius * 0.055, 8, 28), brightGoldMat);
      collar.rotation.x = Math.PI / 2;
      collar.position.y = radius * 0.44;
      const cushion = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.60, radius * 0.66, radius * 0.16, 24), brightGoldMat);
      cushion.position.y = radius * 0.48;
      g.add(collar, cushion);
      return g;
    }

    // Traditional Indian Temple Mandap (Stepped Plinth, Fluted Columns, Curved Torana Arches, Chhajja Eaves & Amalaka-Kalasha Finial!)
    function makePavilion(w, h, d, roofMat, pillarMat, plinthMat) {
      const g = new THREE.Group();
      const step1 = new THREE.Mesh(new THREE.BoxGeometry(w + 1.0, 0.55, d + 1.0), plinthMat || marbleMat);
      step1.position.y = 0.28;
      const base = new THREE.Mesh(new THREE.BoxGeometry(w, 0.72, d), plinthMat || marbleMat);
      base.position.y = 0.90;
      const trim = new THREE.Mesh(new THREE.BoxGeometry(w + 0.36, 0.24, d + 0.36), goldMat);
      trim.position.y = 1.32;
      g.add(step1, base, trim);

      const px = w * 0.42, pz = d * 0.42;
      const colGeo = new THREE.CylinderGeometry(0.28, 0.36, h, 10);
      const capGeo = new THREE.CylinderGeometry(0.55, 0.32, 0.42, 10);
      const baseGeo = new THREE.CylinderGeometry(0.36, 0.50, 0.38, 10);
      [[-px, -pz], [px, -pz], [-px, pz], [px, pz]].forEach(([x, z]) => {
        const col = new THREE.Mesh(colGeo, pillarMat || goldMat);
        col.position.set(x, 1.44 + h / 2, z);
        const cap = new THREE.Mesh(capGeo, brightGoldMat);
        cap.position.set(x, 1.44 + h - 0.15, z);
        const cb = new THREE.Mesh(baseGeo, goldMat);
        cb.position.set(x, 1.62, z);
        g.add(col, cap, cb);
      });

      // Curved Golden Torana Arches spanning all 4 open sides
      const archR_X = Math.max(1.2, px * 0.85);
      const archR_Z = Math.max(1.2, pz * 0.85);
      [-pz, pz].forEach((z) => {
        const ar = new THREE.Mesh(new THREE.TorusGeometry(archR_X, 0.16, 8, 20, Math.PI), brightGoldMat);
        ar.position.set(0, 1.44 + h - archR_X * 0.45, z);
        g.add(ar);
      });
      [-px, px].forEach((x) => {
        const ar = new THREE.Mesh(new THREE.TorusGeometry(archR_Z, 0.16, 8, 20, Math.PI), brightGoldMat);
        ar.rotation.y = Math.PI / 2;
        ar.position.set(x, 1.44 + h - archR_Z * 0.45, 0);
        g.add(ar);
      });

      // Sloped projecting Chhajja eaves + carved lotus drum + sculpted ribbed Shikhara dome (SH-13 / ARCH-01)
      const eave = new THREE.Mesh(new THREE.CylinderGeometry(Math.max(w, d) * 0.66, Math.max(w, d) * 0.78, 0.55, 4), roofMat || ornateGoldenDomeMat);
      eave.rotation.y = Math.PI / 4;
      eave.position.y = 1.44 + h + 0.28;
      const drumR = Math.min(w, d) * 0.44;
      const drum = new THREE.Mesh(new THREE.CylinderGeometry(drumR, drumR * 1.08, 0.72, 24), [lotusDrumMat, brightGoldMat, goldMat]);
      drum.position.y = 1.44 + h + 0.85;
      const domeUseMat = (roofMat && roofMat !== goldMat && roofMat !== brightGoldMat)
        ? (() => {
            const tm = ornateGoldenDomeMat.clone();
            if (roofMat.color) tm.color.copy(roofMat.color).lerp(new THREE.Color(0xffffff), 0.25);
            if (roofMat.emissive) tm.emissive.copy(roofMat.emissive);
            return tm;
          })()
        : ornateGoldenDomeMat;
      const dome = new THREE.Mesh(shikharaDomeGeo, domeUseMat);
      dome.scale.set(drumR, drumR * 1.15, drumR);
      dome.position.y = 1.44 + h + 1.18;
      const amalakaY = 1.44 + h + 1.18 + drumR * 1.15 * 1.18;
      const amalaka = new THREE.Mesh(new THREE.TorusGeometry(drumR * 0.24, 0.20, 8, 18), brightGoldMat);
      amalaka.rotation.x = Math.PI / 2;
      amalaka.position.y = amalakaY;
      const finial = new THREE.Mesh(new THREE.ConeGeometry(0.36, 1.8, 10), brightGoldMat);
      finial.position.y = amalakaY + 0.95;
      g.add(eave, drum, dome, amalaka, finial);
      return g;
    }

    function makeFlameCluster(scale, outerCol, innerCol) {
      const g = new THREE.Group();
      const outMat = new THREE.MeshStandardMaterial({
        color: outerCol || 0xf97316, emissive: outerCol || 0xea580c, emissiveIntensity: 0.9,
        roughness: 0.2, transparent: true, opacity: 0.92
      });
      const inMat = new THREE.MeshStandardMaterial({
        color: innerCol || 0xfef08a, emissive: innerCol || 0xfde047, emissiveIntensity: 1.0, roughness: 0.1
      });
      const main = new THREE.Mesh(new THREE.ConeGeometry(0.85 * scale, 2.4 * scale, 8), outMat);
      main.position.y = 1.2 * scale;
      const core = new THREE.Mesh(new THREE.ConeGeometry(0.45 * scale, 1.55 * scale, 8), inMat);
      core.position.y = 0.85 * scale;
      const side1 = new THREE.Mesh(new THREE.ConeGeometry(0.42 * scale, 1.5 * scale, 7), outMat);
      side1.position.set(-0.38 * scale, 0.8 * scale, 0.18 * scale); side1.rotation.z = 0.24;
      const side2 = new THREE.Mesh(new THREE.ConeGeometry(0.42 * scale, 1.4 * scale, 7), outMat);
      side2.position.set(0.36 * scale, 0.75 * scale, -0.18 * scale); side2.rotation.z = -0.22;
      g.add(main, core, side1, side2);
      g.userData.noHit = true;
      return g;
    }

    function makeRisingParticles(count, spreadR, maxH, color, size, seedOffset) {
      const geo = new THREE.BufferGeometry();
      const pos = new Float32Array(count * 3);
      const meta = [];
      for (let i = 0; i < count; i++) {
        const a = seeded(seedOffset + i * 3.1) * Math.PI * 2;
        const rr = Math.sqrt(seeded(seedOffset + i * 5.7)) * spreadR;
        const ph = seeded(seedOffset + i * 9.3);
        const spd = 0.16 + seeded(seedOffset + i * 13.1) * 0.24;
        meta.push({ bx: Math.cos(a) * rr, bz: Math.sin(a) * rr, ph, spd, swirl: (i % 2 ? 1 : -1) * (0.4 + seeded(i) * 0.8) });
        pos[i * 3] = Math.cos(a) * rr;
        pos[i * 3 + 1] = ph * maxH;
        pos[i * 3 + 2] = Math.sin(a) * rr;
      }
      geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      const mat = new THREE.PointsMaterial({ color, size, transparent: true, opacity: 0.88, depthWrite: false });
      const pts = new THREE.Points(geo, mat);
      pts.userData.noHit = true;
      return {
        pts,
        update(time) {
          const arr = geo.attributes.position.array;
          for (let i = 0; i < count; i++) {
            const m = meta[i];
            const u = (time * m.spd + m.ph) % 1;
            arr[i * 3] = m.bx + Math.sin(time * 1.4 + i) * 0.75 * m.swirl;
            arr[i * 3 + 1] = u * maxH;
            arr[i * 3 + 2] = m.bz + Math.cos(time * 1.3 + i) * 0.75 * m.swirl;
          }
          geo.attributes.position.needsUpdate = true;
        }
      };
    }

    // Stylized Seated Sacred Figure Sculptor (Used for Brahma, Vishnu, Mahesh, Mahavishnu)
    function makeSeatedDeity(opts) {
      const g = new THREE.Group();
      const sc = opts.scale || 1;
      const skinMat = new THREE.MeshStandardMaterial({
        color: opts.skinColor, emissive: opts.skinEmissive || opts.skinColor,
        emissiveIntensity: opts.skinEmissiveInt != null ? opts.skinEmissiveInt : 0.18, roughness: 0.34, metalness: 0.12
      });
      const robeMat = new THREE.MeshStandardMaterial({
        color: opts.robeColor, emissive: opts.robeEmissive || opts.robeColor,
        emissiveIntensity: 0.2, roughness: 0.38, metalness: 0.28
      });

      // Crossed lotus-pose legs
      const legL = new THREE.Mesh(new THREE.CylinderGeometry(0.62 * sc, 0.68 * sc, 2.5 * sc, 10), robeMat);
      legL.rotation.z = Math.PI / 2 - 0.18; legL.rotation.y = 0.25;
      legL.position.set(-0.78 * sc, 0.55 * sc, 0.42 * sc);
      const legR = new THREE.Mesh(new THREE.CylinderGeometry(0.62 * sc, 0.68 * sc, 2.5 * sc, 10), robeMat);
      legR.rotation.z = -(Math.PI / 2 - 0.18); legR.rotation.y = -0.25;
      legR.position.set(0.78 * sc, 0.55 * sc, 0.42 * sc);
      const lap = new THREE.Mesh(new THREE.SphereGeometry(1.15 * sc, 14, 10), robeMat);
      lap.scale.set(1.25, 0.55, 0.95);
      lap.position.set(0, 0.58 * sc, 0.2 * sc);
      g.add(legL, legR, lap);

      // Sculpted torso + sacred garland / collar
      const torso = new THREE.Mesh(new THREE.CylinderGeometry(1.02 * sc, 0.78 * sc, 2.45 * sc, 14), skinMat);
      torso.position.y = 2.05 * sc;
      const chest = new THREE.Mesh(new THREE.SphereGeometry(1.06 * sc, 14, 12), skinMat);
      chest.scale.set(1.12, 0.85, 0.85);
      chest.position.y = 2.85 * sc;
      const sash = new THREE.Mesh(new THREE.TorusGeometry(0.88 * sc, 0.16 * sc, 8, 20), opts.garlandMat || brightGoldMat);
      sash.rotation.x = Math.PI / 2.2; sash.rotation.y = 0.45;
      sash.position.set(0, 2.3 * sc, 0.15 * sc);
      g.add(torso, chest, sash);

      // Neck + Head + Crisp Tilak & Eyes for clear readability
      const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.32 * sc, 0.38 * sc, 0.55 * sc, 10), skinMat);
      neck.position.y = 3.55 * sc;
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.72 * sc, 16, 14), skinMat);
      head.position.y = 4.25 * sc;
      const eyeMat = new THREE.MeshBasicMaterial({ color: 0x0f172a });
      const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.08 * sc, 8, 6), eyeMat);
      eyeL.position.set(-0.24 * sc, 4.30 * sc, 0.64 * sc);
      const eyeR = eyeL.clone(); eyeR.position.x = 0.24 * sc;
      const tilak = new THREE.Mesh(
        new THREE.BoxGeometry(0.11 * sc, 0.28 * sc, 0.08 * sc),
        new THREE.MeshBasicMaterial({ color: opts.tilakColor || 0xfde047 })
      );
      tilak.position.set(0, 4.46 * sc, 0.68 * sc);
      g.add(neck, head, eyeL, eyeR, tilak);

      // Optional 4-Arm or 2-Arm Sculpted Limbs
      const armGeo = new THREE.CylinderGeometry(0.24 * sc, 0.2 * sc, 1.85 * sc, 8);
      if (opts.fourArms) {
        // Upper raised arms
        const uL = new THREE.Mesh(armGeo, skinMat);
        uL.position.set(-1.55 * sc, 3.55 * sc, -0.1 * sc); uL.rotation.z = 0.62;
        const uR = new THREE.Mesh(armGeo, skinMat);
        uR.position.set(1.55 * sc, 3.55 * sc, -0.1 * sc); uR.rotation.z = -0.62;
        // Lower forward arms
        const lL = new THREE.Mesh(armGeo, skinMat);
        lL.position.set(-1.35 * sc, 2.15 * sc, 0.65 * sc); lL.rotation.z = 0.85; lL.rotation.x = 0.55;
        const lR = new THREE.Mesh(armGeo, skinMat);
        lR.position.set(1.35 * sc, 2.15 * sc, 0.65 * sc); lR.rotation.z = -0.85; lR.rotation.x = 0.55;
        g.add(uL, uR, lL, lR);
      } else {
        // Serene meditative arms resting toward lap
        const aL = new THREE.Mesh(armGeo, skinMat);
        aL.position.set(-1.22 * sc, 2.05 * sc, 0.35 * sc); aL.rotation.z = 0.45; aL.rotation.x = 0.35;
        const aR = new THREE.Mesh(armGeo, skinMat);
        aR.position.set(1.22 * sc, 2.05 * sc, 0.35 * sc); aR.rotation.z = -0.45; aR.rotation.x = 0.35;
        g.add(aL, aR);
      }

      // Radiant Halo / Prabhamandala behind head
      const haloMat = new THREE.MeshBasicMaterial({
        color: opts.haloColor || 0xfef08a, transparent: true, opacity: 0.42, side: THREE.DoubleSide, depthWrite: false
      });
      const halo = new THREE.Mesh(new THREE.RingGeometry(1.15 * sc, 2.15 * sc, 32), haloMat);
      halo.position.set(0, 4.25 * sc, -0.85 * sc);
      halo.userData.noHit = true;
      const haloRim = new THREE.Mesh(new THREE.TorusGeometry(2.1 * sc, 0.1 * sc, 8, 32), brightGoldMat);
      haloRim.position.set(0, 4.25 * sc, -0.85 * sc);
      g.add(halo, haloRim);

      return { grp: g, halo, haloMat, head };
    }

    // =========================================================================
    // 0. UPPER APEX (Y = +104): MAHAVISHNU, 4-ARCH CHATURVYUHA GALLERY,
    //    ANEK BRAHMAND, TWO-BIRD TREE, INVERTED SANSAR VRIKSHA & 7-BAND RAINBOW
    // =========================================================================
    const apexGrp = new THREE.Group();
    apexGrp.position.y = 104;

    const apexPlatform = new THREE.Mesh(new THREE.CylinderGeometry(58, 62, 3.0, 64), marbleMat);
    const apexDiscTex = new THREE.TextureLoader().load('./cosmic-tex/cos_kshar_apex.jpg');
    apexDiscTex.encoding = THREE.sRGBEncoding;
    const apexDiscMat = new THREE.MeshStandardMaterial({
      map: apexDiscTex,
      roughness: 0.34,
      metalness: 0.22,
      emissive: 0x1e3a8a,
      emissiveMap: apexDiscTex,
      emissiveIntensity: 0.22
    });
    const apexCosmicDisc = new THREE.Mesh(new THREE.CircleGeometry(57.8, 64), apexDiscMat);
    apexCosmicDisc.rotation.x = -Math.PI / 2;
    apexCosmicDisc.position.y = 1.54;
    const apexGoldRim = new THREE.Mesh(new THREE.TorusGeometry(59.2, 1.15, 12, 64), goldMat);
    apexGoldRim.rotation.x = Math.PI / 2; apexGoldRim.position.y = 1.5;
    apexGrp.add(apexPlatform, apexCosmicDisc, apexGoldRim);

    // 16 Gilded Lotus Balustrade Pillars around Apex Rim
    const apexBalGeo = new THREE.CylinderGeometry(0.45, 0.55, 3.4, 8);
    for (let b = 0; b < 16; b++) {
      const a = (b / 16) * Math.PI * 2;
      const post = new THREE.Mesh(apexBalGeo, goldMat);
      post.position.set(Math.cos(a) * 56.5, 3.1, Math.sin(a) * 56.5);
      apexGrp.add(post);
    }

    // Central Radiant Moh-tattva / Hiranya Garbha -> Mahavishnu Sanctuary (Classical Sculpted 3D Relief!)
    const mahaBase = makeLotusPedestal(11.5, 14, goldLotusMat, marbleMat);
    mahaBase.position.set(0, 1.5, -14);
    apexGrp.add(mahaBase);

    const mahaDeity3D = makeSculpted3DCADStatue('./avatars/mahavishnu.jpg', 15.6, 19.2, { volumetric: true, reliefDepth: 1.85, haloColor: 0xfef08a, backColor: 0xd4a437 });
    mahaDeity3D.grp.position.set(0, 5.0, -13.5);
    const mahaAuraMat = new THREE.MeshBasicMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0.14, depthWrite: false });
    const mahaAura = new THREE.Mesh(new THREE.SphereGeometry(12.2, 24, 18), mahaAuraMat);
    mahaAura.position.set(0, 13.5, -14);
    mahaAura.userData.noHit = true;
    apexGrp.add(mahaDeity3D.grp, mahaAura);

    // 4-Arched Golden Chaturvyuha Temple Gallery (Vasudev, Sankarshan, Pradyumna, Aniruddha · भा. 12/11/21)
    const chaturTex = new THREE.TextureLoader().load('./kshar-tex/k0_chaturvyuha.jpg');
    chaturTex.encoding = THREE.sRGBEncoding;
    const chaturWallMat = new THREE.MeshStandardMaterial({ map: chaturTex, roughness: 0.36, metalness: 0.24 });
    const chaturOrbs = [];
    const chaturCols = [0x38bdf8, 0xfbbf24, 0xf472b6, 0x93c5fd];
    [-21, -7, 7, 21].forEach((cx, i) => {
      const archGrp = new THREE.Group();
      archGrp.position.set(cx, 1.5, 7);
      const base = new THREE.Mesh(new THREE.BoxGeometry(11.4, 1.5, 9.2), marbleMat);
      base.position.y = 0.75;
      const trim = new THREE.Mesh(new THREE.BoxGeometry(11.8, 0.35, 9.6), goldMat);
      trim.position.y = 1.6;
      const backWall = new THREE.Mesh(new THREE.BoxGeometry(9.6, 8.4, 0.55), chaturWallMat);
      backWall.position.set(0, 5.8, -3.55);
      const pGeo = new THREE.CylinderGeometry(0.42, 0.52, 8.6, 8);
      [[-4.6, 3.6], [4.6, 3.6], [-4.6, -3.6], [4.6, -3.6]].forEach(([px, pz]) => {
        const pil = new THREE.Mesh(pGeo, goldMat);
        pil.position.set(px, 5.9, pz);
        archGrp.add(pil);
      });
      const frontArch = new THREE.Mesh(new THREE.TorusGeometry(4.4, 0.42, 8, 24, Math.PI), brightGoldMat);
      frontArch.position.set(0, 7.6, 3.6);
      const cornice = new THREE.Mesh(new THREE.BoxGeometry(11.8, 0.65, 9.6), goldMat);
      cornice.position.y = 10.4;
      const roof = new THREE.Mesh(new THREE.SphereGeometry(4.5, 18, 12, 0, Math.PI * 2, 0, Math.PI / 2), goldMat);
      roof.position.y = 10.6;
      const kalash = new THREE.Mesh(new THREE.ConeGeometry(0.6, 2.4, 8), brightGoldMat);
      kalash.position.y = 16.0;

      const orb = new THREE.Mesh(
        new THREE.OctahedronGeometry(2.1, 1),
        new THREE.MeshStandardMaterial({ color: chaturCols[i], emissive: chaturCols[i], emissiveIntensity: 0.58, roughness: 0.18, metalness: 0.35 })
      );
      orb.position.set(0, 5.4, 0);
      const orbRing = new THREE.Mesh(new THREE.TorusGeometry(2.8, 0.14, 8, 24), brightGoldMat);
      orbRing.position.set(0, 5.4, 0);
      chaturOrbs.push({ orb, ring: orbRing, phase: i * 1.4 });
      archGrp.add(base, trim, backWall, frontArch, cornice, roof, kalash, orb, orbRing);
      apexGrp.add(archGrp);
    });

    // Left: Anek Brahmand (Countless Orbiting Luminous Universes)
    const anekGrp = new THREE.Group();
    anekGrp.position.set(-43, 14, -4);
    const anekCore = new THREE.Mesh(new THREE.SphereGeometry(2.4, 16, 14), brightGoldMat);
    anekGrp.add(anekCore);
    for (let u = 0; u < 22; u++) {
      const a = (u / 22) * Math.PI * 2;
      const rr = 5.8 + (u % 4) * 3.4;
      const uCol = [0xfef08a, 0x7dd3fc, 0xf9a8d4, 0xa5f3fc][u % 4];
      const univ = new THREE.Mesh(
        new THREE.SphereGeometry(1.15 + (u % 3) * 0.42, 12, 10),
        new THREE.MeshStandardMaterial({ color: uCol, emissive: uCol, emissiveIntensity: 0.62, roughness: 0.22 })
      );
      univ.position.set(Math.cos(a) * rr, ((u % 5) - 2) * 3.0, Math.sin(a) * rr);
      if (u % 3 === 0) {
        const uRing = new THREE.Mesh(new THREE.TorusGeometry(2.2, 0.1, 6, 18), brightGoldMat);
        uRing.rotation.x = Math.PI / 2.4;
        univ.add(uRing);
      }
      anekGrp.add(univ);
    }
    apexGrp.add(anekGrp);

    // Front-Left: Two-Bird Tree (Jiva & Atma on Sacred Tree)
    const birdTree = new THREE.Group();
    birdTree.position.set(-40, 1.5, 22);
    const btBase = new THREE.Mesh(new THREE.CylinderGeometry(5.5, 6.2, 0.9, 18), marbleMat);
    btBase.position.y = 0.45;
    const btTrunk = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.5, 10.5, 10), barkMat);
    btTrunk.position.y = 5.6;
    const btCanopy1 = new THREE.Mesh(new THREE.DodecahedronGeometry(6.2, 1), leafMat1);
    btCanopy1.position.set(0, 12.2, 0);
    const btCanopy2 = new THREE.Mesh(new THREE.DodecahedronGeometry(4.2, 1), leafMat2);
    btCanopy2.position.set(-3.4, 11.2, 1.8);
    const btCanopy3 = new THREE.Mesh(new THREE.DodecahedronGeometry(4.0, 1), leafMat2);
    btCanopy3.position.set(3.4, 11.5, 1.6);

    function makeBird(col, emissiveCol) {
      const b = new THREE.Group();
      const bMat = new THREE.MeshStandardMaterial({ color: col, emissive: emissiveCol, emissiveIntensity: 0.62, roughness: 0.25 });
      const body = new THREE.Mesh(new THREE.SphereGeometry(1.05, 12, 10), bMat);
      body.scale.set(1.25, 0.85, 0.85);
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.62, 10, 10), bMat);
      head.position.set(0.95, 0.62, 0);
      const beak = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.65, 6), brightGoldMat);
      beak.rotation.z = -Math.PI / 2; beak.position.set(1.55, 0.6, 0);
      const tail = new THREE.Mesh(new THREE.ConeGeometry(0.42, 1.4, 6), bMat);
      tail.rotation.z = Math.PI / 2 + 0.35; tail.position.set(-1.35, 0.2, 0);
      b.add(body, head, beak, tail);
      return b;
    }
    // Atma bird (Golden witnessing above) & Jiva bird (Azure-gold tasting fruit below)
    const birdAtma = makeBird(0xfef08a, 0xf59e0b);
    birdAtma.position.set(-2.4, 15.8, 3.8);
    const birdJiva = makeBird(0x38bdf8, 0x0284c7);
    birdJiva.position.set(2.8, 12.6, 4.4);
    birdJiva.rotation.y = Math.PI;
    const fruitOrb = new THREE.Mesh(new THREE.SphereGeometry(0.55, 10, 10), new THREE.MeshStandardMaterial({ color: 0xf43f5e, emissive: 0xe11d48, emissiveIntensity: 0.5 }));
    fruitOrb.position.set(1.2, 12.1, 4.5);
    birdTree.add(btBase, btTrunk, btCanopy1, btCanopy2, btCanopy3, birdAtma, birdJiva, fruitOrb);
    apexGrp.add(birdTree);

    // Right: INVERTED SANSAR VRIKSHA (Gita 15/1 — Roots Upward, Foliage Downward!)
    const sansarTree = new THREE.Group();
    sansarTree.position.set(43, 18.5, 10);
    const svTrunk = new THREE.Mesh(new THREE.CylinderGeometry(1.7, 0.95, 11.5, 10), barkMat);
    // Upward spreading roots toward Paramatma
    const svRootHub = new THREE.Mesh(new THREE.ConeGeometry(4.6, 4.2, 9), barkMat);
    svRootHub.position.y = 6.8;
    for (let r = 0; r < 6; r++) {
      const a = (r / 6) * Math.PI * 2;
      const rootBranch = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.65, 6.2, 6), barkMat);
      rootBranch.position.set(Math.cos(a) * 3.4, 9.2, Math.sin(a) * 3.4);
      rootBranch.rotation.z = -Math.cos(a) * 0.68;
      rootBranch.rotation.x = Math.sin(a) * 0.68;
      sansarTree.add(rootBranch);
    }
    const svRootGlow = new THREE.Mesh(new THREE.SphereGeometry(2.2, 12, 10), brightGoldMat);
    svRootGlow.position.y = 10.6;
    // Downward cascading emerald foliage + aerial vines
    const svFoliage1 = new THREE.Mesh(new THREE.DodecahedronGeometry(6.8, 1), leafMat1);
    svFoliage1.position.y = -6.8;
    const svFoliage2 = new THREE.Mesh(new THREE.DodecahedronGeometry(4.8, 1), leafMat2);
    svFoliage2.position.set(-3.8, -8.2, 1.5);
    const svFoliage3 = new THREE.Mesh(new THREE.DodecahedronGeometry(4.8, 1), leafMat2);
    svFoliage3.position.set(3.8, -8.2, -1.2);
    sansarTree.add(svTrunk, svRootHub, svRootGlow, svFoliage1, svFoliage2, svFoliage3);
    apexGrp.add(sansarTree);

    // 7-Band Animated Rainbow Arch (7 Voids + 5 Shaktis) spanning over Brahmanda Crown
    const rCols = [0xef4444, 0xf97316, 0xeab308, 0x22c55e, 0x06b6d4, 0x3b82f6, 0x8b5cf6];
    const rainbowMats = [];
    rCols.forEach((col, i) => {
      const mat = new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 0.52, roughness: 0.22 });
      rainbowMats.push(mat);
      const arch = new THREE.Mesh(new THREE.TorusGeometry(62 + i * 1.95, 0.88, 10, 72, Math.PI), mat);
      arch.position.set(0, -34, 0);
      apexGrp.add(arch);
    });
    // 5 Luminous Shakti Medallions crowning the Rainbow Arch
    const shaktiOrbs = [];
    for (let s = 0; s < 5; s++) {
      const ang = Math.PI * (0.16 + s * 0.17);
      const rad = 76.5;
      const sh = new THREE.Mesh(
        new THREE.OctahedronGeometry(2.3, 1),
        new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: [0xf43f5e, 0xf97316, 0xfbbf24, 0xec4899, 0xa855f7][s], emissiveIntensity: 0.72, roughness: 0.2 })
      );
      sh.position.set(Math.cos(ang) * rad, -34 + Math.sin(ang) * rad, 0);
      apexGrp.add(sh);
      shaktiOrbs.push(sh);
    }

    registerAnim(0, (time, step) => {
      anekGrp.rotation.y += step * 0.26;
      sansarTree.rotation.z = Math.sin(time * 0.9) * 0.04;
      sansarTree.rotation.y = Math.sin(time * 0.45) * 0.12;
      birdAtma.position.y = 15.8 + Math.sin(time * 2.1) * 0.28;
      birdJiva.rotation.z = Math.sin(time * 4.2) * 0.16;
      birdJiva.position.y = 12.6 + Math.abs(Math.sin(time * 3.0)) * 0.35;
      mahaAura.scale.setScalar(1 + Math.sin(time * 1.8) * 0.045);
      mahaAuraMat.opacity = 0.14 + Math.sin(time * 1.8) * 0.05;
      chaturOrbs.forEach((c) => {
        c.orb.rotation.y += step * 0.9;
        c.orb.position.y = 5.4 + Math.sin(time * 2.2 + c.phase) * 0.45;
        c.ring.rotation.x = Math.sin(time * 1.1 + c.phase) * 0.6;
        c.ring.rotation.y -= step * 1.1;
      });
      rainbowMats.forEach((m, idx) => {
        m.emissiveIntensity = 0.44 + Math.sin(time * 2.4 - idx * 0.55) * 0.2;
      });
      shaktiOrbs.forEach((sh, idx) => {
        sh.rotation.y += step * 0.8;
        sh.scale.setScalar(1 + Math.sin(time * 2.6 + idx) * 0.12);
      });
    });

    orderedLayers.push({ idx: 0, grp: apexGrp });
    root.add(tag(apexGrp, 'kshar-purush'));

    // =========================================================================
    // CONCENTRIC COSMIC COVERINGS (Cutaway-toggleable Ashta Avaran + Prakrit Pralay)
    // Open across the +Z front so Full Stack view peers directly inside the egg!
    // =========================================================================
    const shellDefs = [
      { r: 78,  col: 0x92400e, name: 'Earth' },
      { r: 83,  col: 0x0284c7, name: 'Water' },
      { r: 88,  col: 0xf97316, name: 'Fire' },
      { r: 93,  col: 0x7dd3fc, name: 'Air' },
      { r: 98,  col: 0x4f46e5, name: 'Space' },
      { r: 103, col: 0xa855f7, name: 'Mind' },
      { r: 108, col: 0xe2e8f0, name: 'Intellect' },
      { r: 113, col: 0xd4af37, name: 'Ego' },
      { r: 121, col: 0x64748b, name: 'Prakrit Pralay' }
    ];
    shellDefs.forEach((sd, i) => {
      // phiStart 0.85*PI, phiLength 1.30*PI wraps +X -> -Z back -> -X, leaving +Z front cleanly open!
      // Gossamer-light translucent cosmic veil lines so inner Lokas shine cleanly!
      const sh = new THREE.Mesh(
        new THREE.SphereGeometry(sd.r, 32, 18, Math.PI * 0.85, Math.PI * 1.30),
        new THREE.MeshBasicMaterial({
          color: sd.col,
          wireframe: i % 2 === 0,
          transparent: true,
          opacity: i === 8 ? 0.045 : (i % 2 === 0 ? 0.036 : 0.022),
          side: THREE.DoubleSide,
          depthWrite: false
        })
      );
      sh.scale.set(0.98, 1.02, 0.88);
      sh.position.y = -30;
      sh.userData.noHit = true;
      root.add(sh);
      shellMeshes.push(sh);

      // Delicate translucent cutaway ring outlining the iconic Ashta Avaran layers
      const frameRing = new THREE.Mesh(
        new THREE.TorusGeometry(sd.r * 0.98, 0.24, 8, 72),
        new THREE.MeshBasicMaterial({ color: sd.col, transparent: true, opacity: i === 8 ? 0.14 : 0.18, depthWrite: false })
      );
      frameRing.scale.set(1.0, 1.04, 1.0);
      frameRing.position.set(0, -30, -4);
      frameRing.userData.noHit = true;
      root.add(frameRing);
      shellMeshes.push(frameRing);
    });

    // =========================================================================
    // TRUE 3D RELIEF-SCULPTED CAD ENGINE (Converts Classical Sacred Art into
    // Solid 3D Volumetric Relief Meshes with SDF Inflation + PBR Normal Maps +
    // Sculpted Closed Back-Shell + 3D Carved Prabhavali Arch — NO Flat Billboards!)
    // =========================================================================

    function makeSculpted3DCADStatue(url, width, height, opts) {
      const o = opts || {};
      const isVol = !!o.volumetric;
      // Volumetric 3D temple murti mode: deeper anatomical body/lotus volume with gentle head-taper to prevent facial warping!
      const reliefDepth = isVol ? (o.reliefDepth || 1.65) : 0.42;
      const haloColor = o.haloColor || 0xfde047;
      const tintColor = o.tintColor != null ? o.tintColor : 0xffffff;
      const backColor = o.backColor != null ? o.backColor : (isVol ? 0xd4a437 : 0xb48a3e);
      const segW = o.segW || (isVol ? 56 : 44);
      const segH = o.segH || (isVol ? 68 : 54);
      const cw = isVol ? 768 : 512;
      const ch = isVol ? 960 : 640;

      const grp = new THREE.Group();
      // Gentle upright temple murti posture (less tilt in volumetric mode so it reads as a true seated 3D statue)
      const steleTilt = new THREE.Group();
      steleTilt.rotation.x = isVol ? -0.07 : -0.19;
      grp.add(steleTilt);

      // Color & Normal canvases populated asynchronously on image load
      const colorCanvas = document.createElement('canvas');
      colorCanvas.width = cw; colorCanvas.height = ch;
      const colorTex = new THREE.CanvasTexture(colorCanvas);
      colorTex.encoding = THREE.sRGBEncoding;
      colorTex.anisotropy = 4;

      const backCanvas = isVol ? document.createElement('canvas') : null;
      if (backCanvas) { backCanvas.width = cw; backCanvas.height = ch; }
      const backTex = backCanvas ? new THREE.CanvasTexture(backCanvas) : colorTex;
      if (backCanvas) {
        backTex.encoding = THREE.sRGBEncoding;
        backTex.anisotropy = 4;
      }

      const normCanvas = document.createElement('canvas');
      normCanvas.width = 256; normCanvas.height = 320;
      const normCtx = normCanvas.getContext('2d');
      normCtx.fillStyle = '#8080ff';
      normCtx.fillRect(0, 0, 256, 320);
      const normTex = new THREE.CanvasTexture(normCanvas);

      // Subdivided sculpted front mesh & contoured ornate bronze-gold back-shell
      const frontGeo = new THREE.PlaneGeometry(width, height, segW, segH);
      const backGeo = new THREE.PlaneGeometry(width, height, segW, segH);

      const frontMat = new THREE.MeshStandardMaterial({
        map: colorTex,
        emissive: 0xfff5dc,
        emissiveMap: colorTex,
        emissiveIntensity: isVol ? 0.28 : 0.22,
        normalMap: normTex,
        normalScale: new THREE.Vector2(isVol ? 0.32 : 0.24, isVol ? 0.32 : 0.24),
        color: tintColor,
        roughness: isVol ? 0.34 : 0.42,
        metalness: isVol ? 0.14 : 0.12,
        transparent: true,
        alphaTest: 0.46,
        side: THREE.FrontSide
      });

      const backMat = new THREE.MeshStandardMaterial({
        map: backTex,
        normalMap: normTex,
        normalScale: new THREE.Vector2(isVol ? 0.42 : 0.30, isVol ? 0.42 : 0.30),
        color: isVol ? 0xeab308 : backColor,
        roughness: isVol ? 0.34 : 0.50,
        metalness: isVol ? 0.66 : 0.42,
        transparent: true,
        alphaTest: 0.46,
        side: THREE.BackSide
      });

      const livingBody = new THREE.Group();
      const frontMesh = new THREE.Mesh(frontGeo, frontMat);
      frontMesh.position.y = height * 0.5;
      const backMesh = new THREE.Mesh(backGeo, backMat);
      backMesh.position.y = height * 0.5;
      livingBody.add(frontMesh, backMesh);
      steleTilt.add(livingBody);

      // Solid 3D Carved Temple Prabhavali Stele (real front, bevelled sides & ornate back — no floating thin card!)
      if (o.withArch !== false) {
        const archR = width * 0.48;
        const baseH = height * 0.56;
        const steleShape = new THREE.Shape();
        steleShape.moveTo(-archR, 0);
        steleShape.lineTo(archR, 0);
        steleShape.lineTo(archR, baseH);
        steleShape.absarc(0, baseH, archR, 0, Math.PI, false);
        steleShape.lineTo(-archR, 0);
        const steleGeo = new THREE.ExtrudeGeometry(steleShape, {
          depth: 1.5,
          bevelEnabled: true,
          bevelThickness: 0.24,
          bevelSize: 0.22,
          bevelSegments: 3,
          curveSegments: 28
        });
        const steleMat = new THREE.MeshStandardMaterial({
          color: backColor,
          roughness: 0.42,
          metalness: 0.52
        });
        const steleSlab = new THREE.Mesh(steleGeo, steleMat);
        steleSlab.position.set(0, 0.05, -1.85);
        // Ornate carved golden mandala medallion on the rear face of the stele
        const backMedallion = new THREE.Mesh(new THREE.TorusGeometry(archR * 0.52, 0.22, 10, 28), brightGoldMat);
        backMedallion.position.set(0, baseH * 0.92, -2.08);
        const backLotusCore = new THREE.Mesh(new THREE.CylinderGeometry(archR * 0.26, archR * 0.34, 0.26, 16), brightGoldMat);
        backLotusCore.rotation.x = Math.PI / 2;
        backLotusCore.position.set(0, baseH * 0.92, -2.08);

        const prabhavali = new THREE.Mesh(
          new THREE.TorusGeometry(archR, 0.32, 10, 32, Math.PI),
          brightGoldMat
        );
        prabhavali.position.set(0, baseH, -0.22);
        const kalashTop = new THREE.Mesh(new THREE.ConeGeometry(0.45, 1.4, 8), brightGoldMat);
        kalashTop.position.set(0, baseH + archR + 0.65, -0.55);
        [-archR, archR].forEach((px) => {
          const sidePillar = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.34, baseH + 0.15, 10), goldMat);
          sidePillar.position.set(px, baseH * 0.5, -0.22);
          steleTilt.add(sidePillar);
        });
        steleTilt.add(steleSlab, backMedallion, backLotusCore, prabhavali, kalashTop);
      }

      const haloMat = new THREE.MeshBasicMaterial({
        color: haloColor, transparent: true, opacity: 0.24, side: THREE.DoubleSide, depthWrite: false
      });
      const halo = new THREE.Mesh(new THREE.RingGeometry(width * 0.24, width * 0.38, 32), haloMat);
      halo.position.set(0, height * 0.65, -0.38);
      halo.userData.noHit = true;
      steleTilt.add(halo);
      // Soft rising divine Tejas aura motes around each deity so they feel alive & radiant
      const moteGeo = new THREE.BufferGeometry();
      const moteCount = 8;
      const motePos = new Float32Array(moteCount * 3);
      for (let m = 0; m < moteCount; m++) {
        const ang = (m / moteCount) * Math.PI * 2;
        motePos[m * 3] = Math.cos(ang) * (width * 0.38);
        motePos[m * 3 + 1] = (m / moteCount) * height * 0.85 + height * 0.08;
        motePos[m * 3 + 2] = 0.6 + Math.sin(ang) * 0.65;
      }
      moteGeo.setAttribute('position', new THREE.BufferAttribute(motePos, 3));
      const moteMat = new THREE.PointsMaterial({
        color: haloColor, size: 0.48, transparent: true, opacity: 0.68, depthWrite: false, blending: THREE.AdditiveBlending
      });
      const auraMotes = new THREE.Points(moteGeo, moteMat);
      auraMotes.userData.noHit = true;
      steleTilt.add(auraMotes);
      sculptedHalos.push({ halo, haloMat, livingBody, frontMat, auraMotes, width, height });

      // True 360° 3D .glb statue auto-upgrade: drop ./models/<name>.glb to replace the 2.5D relief stele automatically!
      if (typeof THREE.GLTFLoader === 'function' && typeof url === 'string' && /\.jpe?g$|\.png$/i.test(url)) {
        const baseName = url.split('/').pop().replace(/\.[^.]+$/, '');
        const glbKey = `./models/${baseName}.glb`;
        const glbSrc = (window.__ATLAS_ASSETS__ && window.__ATLAS_ASSETS__[glbKey]) || glbKey;
        const loadGlbMesh = () => {
          const loader = new THREE.GLTFLoader();
          loader.load(glbSrc, (gltf) => {
            if (!gltf || !gltf.scene) return;
            const model = gltf.scene;
            const box = new THREE.Box3().setFromObject(model);
            const size = new THREE.Vector3();
            const center = new THREE.Vector3();
            box.getSize(size);
            box.getCenter(center);
            const maxDim = Math.max(0.001, size.y || size.x || size.z);
            const s = (height * 0.96) / maxDim;
            model.scale.setScalar(s);
            model.position.set(-center.x * s, -box.min.y * s, -center.z * s);
            if (gltf.animations && gltf.animations.length && typeof THREE.AnimationMixer === 'function') {
              const mixer = new THREE.AnimationMixer(model);
              mixer.clipAction(gltf.animations[0]).play();
              glbMixers.push(mixer);
            }
            grp.add(model);
            steleTilt.visible = false;
          }, undefined, () => {});
        };
        if (glbSrc.startsWith('data:')) {
          loadGlbMesh();
        } else if (typeof fetch === 'function') {
          fetch(glbSrc, { method: 'HEAD' }).then((r) => { if (r.ok) loadGlbMesh(); }).catch(() => {});
        }
      }

      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        // 1. Draw full-res color image & run BFS edge flood-fill alpha-keying
        const cctx = colorCanvas.getContext('2d');
        cctx.clearRect(0, 0, cw, ch);
        const sc = Math.min(cw / img.width, ch / img.height);
        const dw = img.width * sc, dh = img.height * sc;
        const dx = (cw - dw) * 0.5, dy = ch - dh;
        cctx.drawImage(img, dx, dy, dw, dh);
        const id = cctx.getImageData(0, 0, cw, ch);
        const d = id.data;
        const W = cw, H = ch, N = W * H;
        const visited = new Uint8Array(N);
        const queue = new Int32Array(N);
        let qh = 0, qt = 0;
        // Slightly higher dark-background threshold to strip dark halo/glow fringes cleanly
        const isDarkBg = (p) => {
          const i = p * 4;
          return d[i] + d[i + 1] + d[i + 2] < 64 && Math.max(d[i], d[i + 1], d[i + 2]) < 34;
        };
        for (let x = 0; x < W; x++) {
          const pTop = x, pBot = (H - 1) * W + x;
          if (!visited[pTop] && isDarkBg(pTop)) { visited[pTop] = 1; queue[qt++] = pTop; }
          if (!visited[pBot] && isDarkBg(pBot)) { visited[pBot] = 1; queue[qt++] = pBot; }
        }
        for (let y = 0; y < H; y++) {
          const pL = y * W, pR = y * W + (W - 1);
          if (!visited[pL] && isDarkBg(pL)) { visited[pL] = 1; queue[qt++] = pL; }
          if (!visited[pR] && isDarkBg(pR)) { visited[pR] = 1; queue[qt++] = pR; }
        }
        while (qh < qt) {
          const p = queue[qh++];
          d[p * 4 + 3] = 0;
          const x = p % W, y = (p - x) / W;
          if (x > 0) { const n = p - 1; if (!visited[n] && isDarkBg(n)) { visited[n] = 1; queue[qt++] = n; } }
          if (x < W - 1) { const n = p + 1; if (!visited[n] && isDarkBg(n)) { visited[n] = 1; queue[qt++] = n; } }
          if (y > 0) { const n = p - W; if (!visited[n] && isDarkBg(n)) { visited[n] = 1; queue[qt++] = n; } }
          if (y < H - 1) { const n = p + W; if (!visited[n] && isDarkBg(n)) { visited[n] = 1; queue[qt++] = n; } }
        }
        // 2-pass morphological edge cleanup to remove any stray dark halo fringe pixels
        for (let ep = 0; ep < 2; ep++) {
          const toClear = [];
          for (let y = 1; y < H - 1; y++) {
            for (let x = 1; x < W - 1; x++) {
              const p = y * W + x;
              if (d[p * 4 + 3] === 0) continue;
              if (d[(p - 1) * 4 + 3] === 0 || d[(p + 1) * 4 + 3] === 0 || d[(p - W) * 4 + 3] === 0 || d[(p + W) * 4 + 3] === 0) {
                const i = p * 4;
                const lum = d[i] + d[i + 1] + d[i + 2];
                if (lum < 120) toClear.push(p);
              }
            }
          }
          for (let k = 0; k < toClear.length; k++) d[toClear[k] * 4 + 3] = 0;
        }
        cctx.putImageData(id, 0, 0);
        colorTex.needsUpdate = true;

        // If volumetric mode, build an ornate brushed bronze-gold silhouette back-shell (no mirrored front face!)
        if (backCanvas) {
          const bctx = backCanvas.getContext('2d');
          const bid = bctx.createImageData(W, H);
          const bd = bid.data;
          for (let y = 0; y < H; y++) {
            const shade = 0.72 + 0.28 * Math.sin((y / H) * Math.PI);
            for (let x = 0; x < W; x++) {
              const idx = (y * W + x) * 4;
              const a = d[idx + 3];
              if (a === 0) { bd[idx + 3] = 0; continue; }
              const rib = 0.92 + 0.08 * Math.sin(x * 0.08 + y * 0.04);
              const luma = (0.299 * d[idx] + 0.587 * d[idx + 1] + 0.114 * d[idx + 2]) / 255;
              const v = shade * rib * (0.55 + 0.45 * luma);
              bd[idx]     = Math.min(255, Math.round(212 * v));
              bd[idx + 1] = Math.min(255, Math.round(168 * v));
              bd[idx + 2] = Math.min(255, Math.round(78 * v));
              bd[idx + 3] = a;
            }
          }
          bctx.putImageData(bid, 0, 0);
          backTex.needsUpdate = true;
        }

        // 2. Compute 2-Pass Chamfer Distance Transform (SDF) on 128x160 grid for Volumetric 3D CAD Inflation
        const GW = 128, GH = 160, GN = GW * GH;
        const dist = new Float32Array(GN);
        const lumGrid = new Float32Array(GN);
        const INF = 1e6;
        const stepX = W / GW, stepY = H / GH;
        for (let gy = 0; gy < GH; gy++) {
          const sy = Math.min(H - 1, Math.floor((gy + 0.5) * stepY));
          for (let gx = 0; gx < GW; gx++) {
            const sx = Math.min(W - 1, Math.floor((gx + 0.5) * stepX));
            const si = (sy * W + sx) * 4;
            const gi = gy * GW + gx;
            if (d[si + 3] > 35) {
              dist[gi] = INF;
              lumGrid[gi] = (0.299 * d[si] + 0.587 * d[si + 1] + 0.114 * d[si + 2]) / 255;
            } else {
              dist[gi] = 0;
              lumGrid[gi] = 0;
            }
          }
        }
        // Forward chamfer pass
        for (let y = 1; y < GH - 1; y++) {
          for (let x = 1; x < GW - 1; x++) {
            const i = y * GW + x;
            if (dist[i] === 0) continue;
            let v = dist[i];
            const n1 = dist[i - 1] + 1.0; if (n1 < v) v = n1;
            const n2 = dist[i - GW] + 1.0; if (n2 < v) v = n2;
            const n3 = dist[i - GW - 1] + 1.414; if (n3 < v) v = n3;
            const n4 = dist[i - GW + 1] + 1.414; if (n4 < v) v = n4;
            dist[i] = v;
          }
        }
        // Backward chamfer pass
        let maxD = 1;
        for (let y = GH - 2; y >= 1; y--) {
          for (let x = GW - 2; x >= 1; x--) {
            const i = y * GW + x;
            if (dist[i] === 0) continue;
            let v = dist[i];
            const n1 = dist[i + 1] + 1.0; if (n1 < v) v = n1;
            const n2 = dist[i + GW] + 1.0; if (n2 < v) v = n2;
            const n3 = dist[i + GW + 1] + 1.414; if (n3 < v) v = n3;
            const n4 = dist[i + GW - 1] + 1.414; if (n4 < v) v = n4;
            dist[i] = v;
            if (v < INF * 0.5 && v > maxD) maxD = v;
          }
        }

        // Pure smooth SDF bas-relief dome for geometry (NO brightness spikes that warp faces at 45° angles!)
        // Fine sculptural detail is carried cleanly by the PBR normal map!
        const domeField = new Float32Array(GN);
        const normalField = new Float32Array(GN);
        const capD = Math.max(8, Math.min(maxD, GW * 0.24));
        for (let i = 0; i < GN; i++) {
          if (dist[i] <= 0 || dist[i] > INF * 0.5) { domeField[i] = 0; normalField[i] = 0; continue; }
          const dn = Math.min(1.0, dist[i] / capD);
          const dome = Math.pow(dn, 0.55);
          domeField[i] = dome;
          normalField[i] = dome * 0.65 + lumGrid[i] * 0.35 * Math.min(1.0, dn * 2.0);
        }
        // 4-pass silky smooth blur on domeField so geometry never kinks or warps faces!
        const tmpH = new Float32Array(GN);
        for (let pass = 0; pass < 4; pass++) {
          for (let y = 1; y < GH - 1; y++) {
            for (let x = 1; x < GW - 1; x++) {
              const i = y * GW + x;
              if (dist[i] <= 0) { tmpH[i] = 0; continue; }
              tmpH[i] = (
                domeField[i] * 4 +
                domeField[i - 1] + domeField[i + 1] + domeField[i - GW] + domeField[i + GW]
              ) * 0.125;
            }
          }
          domeField.set(tmpH);
        }

        // 3. Displace vertices gently (+reliefDepth front, -reliefDepth*0.75 solid back) — crystal-clear from EVERY angle!
        const fPos = frontGeo.attributes.position;
        const bPos = backGeo.attributes.position;
        const uv = frontGeo.attributes.uv;
        for (let vi = 0; vi < fPos.count; vi++) {
          const u = uv.getX(vi);
          const v = 1.0 - uv.getY(vi);
          const gx = Math.max(0, Math.min(GW - 1, Math.round(u * (GW - 1))));
          const gy = Math.max(0, Math.min(GH - 1, Math.round(v * (GH - 1))));
          const hVal = domeField[gy * GW + gx];
          // In volumetric mode, gently taper relief near the head/faces (v < 0.38) so faces never distort at 45°–60° angles while torso & lotus have rich 3D depth!
          const headTaper = isVol ? (v < 0.34 ? 0.45 : (v < 0.46 ? 0.45 + ((v - 0.34) / 0.12) * 0.55 : 1.0)) : 1.0;
          fPos.setZ(vi, hVal * reliefDepth * headTaper);
          bPos.setZ(vi, -hVal * reliefDepth * (isVol ? 0.92 : 0.75) * headTaper);
        }
        fPos.needsUpdate = true;
        bPos.needsUpdate = true;
        frontGeo.computeVertexNormals();
        backGeo.computeVertexNormals();

        // 4. Synthesize Gentle Tangent-Space PBR Normal Map for crisp 3D sculptural shading
        const nImg = normCtx.createImageData(256, 320);
        const nd = nImg.data;
        const strength = 2.4;
        for (let ny = 0; ny < 320; ny++) {
          const gy = Math.min(GH - 2, Math.max(1, ny >> 1));
          for (let nx = 0; nx < 256; nx++) {
            const gx = Math.min(GW - 2, Math.max(1, nx >> 1));
            const i = gy * GW + gx;
            const dzdx = (normalField[i + 1] - normalField[i - 1]) * strength;
            const dzdy = (normalField[i + GW] - normalField[i - GW]) * strength;
            const invLen = 1 / Math.sqrt(dzdx * dzdx + dzdy * dzdy + 1);
            const oi = (ny * 256 + nx) * 4;
            nd[oi]     = Math.round(((-dzdx * invLen) * 0.5 + 0.5) * 255);
            nd[oi + 1] = Math.round(((dzdy * invLen) * 0.5 + 0.5) * 255);
            nd[oi + 2] = Math.round(((1 * invLen) * 0.5 + 0.5) * 255);
            nd[oi + 3] = 255;
          }
        }
        normCtx.putImageData(nImg, 0, 0);
        normTex.needsUpdate = true;
      };
      img.src = url;

      return { grp, halo, haloMat };
    }

    // Museum-Grade 3D Carved Golden Temple Stele for Verified Full-Background Classical Paintings
    // (e.g., Raja Ravi Varma's King Mahabali & Lord Vamana in 10. Sutal Lok — zero distortion from any angle!)
    function makeFramedSacredPainting(url, width, height, opts) {
      const o = opts || {};
      const grp = new THREE.Group();
      const tilt = new THREE.Group();
      tilt.rotation.x = -0.18;
      grp.add(tilt);

      const tex = new THREE.TextureLoader().load(url);
      tex.encoding = THREE.sRGBEncoding;
      tex.anisotropy = 4;

      // Solid sculpted golden-bronze stele backing slab
      const slab = new THREE.Mesh(
        new THREE.BoxGeometry(width + 1.1, height + 1.1, 0.72),
        goldMat
      );
      slab.position.set(0, height * 0.5 + 0.55, -0.38);

      // Recessed classical oil painting canvas face
      const artMesh = new THREE.Mesh(
        new THREE.PlaneGeometry(width, height),
        new THREE.MeshStandardMaterial({ map: tex, roughness: 0.44, metalness: 0.08 })
      );
      artMesh.position.set(0, height * 0.5 + 0.55, 0.02);

      // Ornate carved golden temple arch & Kalasha pinnacle crowning the stele
      const archR = (width + 1.1) * 0.52;
      const arch = new THREE.Mesh(new THREE.TorusGeometry(archR, 0.30, 10, 32, Math.PI), brightGoldMat);
      arch.position.set(0, height + 0.65, -0.18);
      const kalash = new THREE.Mesh(new THREE.ConeGeometry(0.48, 1.55, 10), brightGoldMat);
      kalash.position.set(0, height + 0.65 + archR + 0.72, -0.18);

      tilt.add(slab, artMesh, arch, kalash);
      return { grp };
    }

    // =========================================================================
    // 1. SATYA LOK (Y = +46, R = 54) — 3 UNIFIED 120° TRIMURTI SECTORS
    //    Each Lord & Consort sit TOGETHER side-by-side in the SAME unified-color
    //    sector, rendered as True 3D Sculpted CAD Relief Statues (360° orbitable!)
    // =========================================================================
    const satyaGrp = new THREE.Group();
    satyaGrp.position.y = 46;

    // Helper: crisp circular pie-slice floor wedge in XZ
    function makePieWedge(rIn, rOut, degStart, degEnd, mat, yTop) {
      const a0 = (degStart * Math.PI) / 180;
      const a1 = (degEnd * Math.PI) / 180;
      const shape = new THREE.Shape();
      const segs = 28;
      for (let i = 0; i <= segs; i++) {
        const a = a0 + ((a1 - a0) * i) / segs;
        const x = Math.cos(a) * rOut, y = -Math.sin(a) * rOut;
        if (i === 0) shape.moveTo(x, y); else shape.lineTo(x, y);
      }
      for (let i = segs; i >= 0; i--) {
        const a = a0 + ((a1 - a0) * i) / segs;
        shape.lineTo(Math.cos(a) * rIn, -Math.sin(a) * rIn);
      }
      shape.closePath();
      const mesh = new THREE.Mesh(new THREE.ShapeGeometry(shape), mat);
      mesh.rotation.x = -Math.PI / 2;
      mesh.position.y = yTop;
      return mesh;
    }

    const SATYA_R = 54;
    const satyaFloorMat = new THREE.MeshStandardMaterial({
      color: 0x111827, emissive: 0x0b1120, emissiveIntensity: 0.24, roughness: 0.44, metalness: 0.34
    });
    const satyaBase = new THREE.Mesh(new THREE.CylinderGeometry(SATYA_R, SATYA_R - 1.5, 3.0, 72), [goldMat, satyaFloorMat, satyaFloorMat]);
    const satyaDiscTex = new THREE.TextureLoader().load('./cosmic-tex/cos_lok01_satya.jpg');
    satyaDiscTex.encoding = THREE.sRGBEncoding;
    const satyaDiscMat = new THREE.MeshStandardMaterial({
      map: satyaDiscTex,
      roughness: 0.36,
      metalness: 0.22,
      emissive: 0x1e293b,
      emissiveMap: satyaDiscTex,
      emissiveIntensity: 0.2
    });
    const satyaCosmicDisc = new THREE.Mesh(new THREE.CircleGeometry(SATYA_R - 0.4, 72), satyaDiscMat);
    satyaCosmicDisc.rotation.x = -Math.PI / 2;
    satyaCosmicDisc.rotation.z = -Math.PI / 6;
    satyaCosmicDisc.position.y = 1.64;
    const satyaRim = new THREE.Mesh(new THREE.TorusGeometry(SATYA_R + 0.6, 1.05, 12, 72), goldMat);
    satyaRim.rotation.x = Math.PI / 2; satyaRim.position.y = 1.5;
    satyaGrp.add(satyaBase, satyaCosmicDisc, satyaRim);

    // 3 UNIFIED 120° Trimurti Sectors (Lord & Consort share the exact same sector & color palette!)
    const unifiedWedges = [
      { a0: 120, a1: 240, col: 0x7c2d12, em: 0x451a03, rough: 0.46 }, // 1. Brahmapuri (Saffron-Gold · Brahma & Saraswati)
      { a0: 240, a1: 360, col: 0x1e3a8a, em: 0x172554, rough: 0.32 }, // 2. Vaikunth Dham (Royal Sapphire · Vishnu & Lakshmi)
      { a0: 0,   a1: 120, col: 0x1e293b, em: 0x0f172a, rough: 0.56 }  // 3. Shivpuri / Kailash (Silver-Ice Slate · Shiva & Parvati)
    ];
    unifiedWedges.forEach((w) => {
      const wm = new THREE.MeshStandardMaterial({
        color: w.col, emissive: w.em, emissiveIntensity: 0.28, roughness: w.rough, metalness: 0.24
      });
      satyaGrp.add(makePieWedge(8.2, SATYA_R - 1.4, w.a0 + 0.9, w.a1 - 0.9, wm, 1.58));
    });

    // 3 Bold Golden 120° Trimurti Boundary Dividers (0°, 120°, 240°)
    [0, 120, 240].forEach((deg) => {
      const a = (deg * Math.PI) / 180;
      const bar = new THREE.Mesh(new THREE.BoxGeometry(SATYA_R - 9.0, 0.9, 1.25), brightGoldMat);
      bar.position.set(Math.cos(a) * (SATYA_R * 0.5 + 3.8), 1.98, Math.sin(a) * (SATYA_R * 0.5 + 3.8));
      bar.rotation.y = -a;
      satyaGrp.add(bar);
    });

    // Central Cosmic Trimurti Lotus Axis Medallion (r = 8.2)
    const centerNexus = makeLotusPedestal(7.6, 12, goldLotusMat, sapphireMat);
    centerNexus.position.set(0, 1.5, 0);
    const nexusCore = new THREE.Mesh(new THREE.OctahedronGeometry(2.1, 1), brightGoldMat);
    nexusCore.position.set(0, 6.2, 0);
    satyaGrp.add(centerNexus, nexusCore);

    function radialPos(deg, r) {
      const a = (deg * Math.PI) / 180;
      return [Math.cos(a) * r, Math.sin(a) * r];
    }

    function makeHamsaPillar(px, pz, rotY) {
      const pGrp = new THREE.Group();
      pGrp.position.set(px, 1.1, pz);
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.52, 5.4, 10), marbleMat);
      col.position.y = 2.7;
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 0.5, 0.5, 10), goldMat);
      cap.position.y = 5.55;
      const swan = new THREE.Group();
      swan.position.y = 6.25; swan.rotation.y = rotY;
      const sBody = new THREE.Mesh(new THREE.SphereGeometry(0.66, 12, 10), snowMat);
      sBody.scale.set(0.85, 0.72, 1.35);
      const sNeck = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.2, 0.95, 8), snowMat);
      sNeck.position.set(0, 0.65, 0.6); sNeck.rotation.x = 0.22;
      const sHead = new THREE.Mesh(new THREE.SphereGeometry(0.25, 10, 10), snowMat);
      sHead.position.set(0, 1.12, 0.72);
      const sBeak = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.34, 6), brightGoldMat);
      sBeak.rotation.x = Math.PI / 2; sBeak.position.set(0, 1.1, 1.0);
      swan.add(sBody, sNeck, sHead, sBeak);
      pGrp.add(col, cap, swan);
      return pGrp;
    }

    // -------------------------------------------------------------------------
    // SECTOR 1 (120° WEST: 120° → 240°, Saffron-Gold) — BRAHMA & SARASWATI TOGETHER
    // -------------------------------------------------------------------------
    const [bx, bz] = radialPos(180, 31);
    const brahmaSec = new THREE.Group();
    brahmaSec.position.set(bx, 1.6, bz);
    brahmaSec.rotation.y = Math.PI / 4; // Angle toward front-center viewer so both front faces & 3D relief depth shine!

    const bDais = new THREE.Mesh(new THREE.CylinderGeometry(12.4, 13.4, 1.6, 32), goldMat);
    bDais.position.y = 0.8;
    const bPalaceTex = new THREE.TextureLoader().load('./kshar-tex/k1_brahmapuri.jpg');
    bPalaceTex.encoding = THREE.sRGBEncoding;
    bPalaceTex.wrapS = THREE.RepeatWrapping; bPalaceTex.repeat.set(2, 1);
    const bTempleBack = new THREE.Mesh(new THREE.BoxGeometry(26.0, 12.5, 3.2), new THREE.MeshStandardMaterial({ map: bPalaceTex, roughness: 0.4, metalness: 0.18 }));
    bTempleBack.position.set(0, 7.6, -6.4);
    const bDomeCenter = new THREE.Mesh(new THREE.SphereGeometry(6.4, 22, 14, 0, Math.PI * 2, 0, Math.PI / 2), brightGoldMat);
    bDomeCenter.position.set(0, 13.8, -6.4);
    const bShikhara = new THREE.Mesh(new THREE.ConeGeometry(2.2, 6.2, 10), brightGoldMat);
    bShikhara.position.set(0, 22.8, -6.4);

    // Side-by-side twin lotus thrones for Brahma (Left) & Saraswati (Right)
    const bLotus = makeLotusPedestal(6.4, 12, goldLotusMat, marbleMat);
    bLotus.position.set(-5.8, 1.6, 0.8);
    const sLotus = makeLotusPedestal(5.6, 12, goldLotusMat, marbleMat);
    sLotus.position.set(5.8, 1.6, 0.8);

    const brahma3D = makeSculpted3DCADStatue('./avatars/brahma.jpg', 12.6, 15.6, { volumetric: true, reliefDepth: 1.75, haloColor: 0xfde047, backColor: 0xd4a437 });
    brahma3D.grp.position.set(-5.8, 3.3, 1.2);
    const saras3D = makeSculpted3DCADStatue('./avatars/saraswati.jpg', 11.2, 14.0, { volumetric: true, reliefDepth: 1.65, haloColor: 0xfef08a, backColor: 0xd4a437 });
    saras3D.grp.position.set(5.8, 3.2, 1.2);

    // Photorealistic Animated 3D Fauna Helper (Pure-black alpha-keying + subtle 3D curved volume, zero blob primitives!)
    function makePhotorealisticFauna(url, width, height) {
      const g = new THREE.Group();
      const canvas = document.createElement('canvas');
      canvas.width = 512; canvas.height = 512;
      const tex = new THREE.CanvasTexture(canvas);
      tex.encoding = THREE.sRGBEncoding;
      tex.anisotropy = 4;
      const buildShellGeo = (signZ) => {
        const geo = new THREE.PlaneGeometry(width, height, 14, 14);
        const pos = geo.attributes.position;
        for (let i = 0; i < pos.count; i++) {
          const u = pos.getX(i) / (width * 0.5);
          const v = pos.getY(i) / (height * 0.5);
          pos.setZ(i, signZ * Math.max(0, 1 - (u * u * 0.65 + v * v * 0.55)) * 0.55);
        }
        geo.computeVertexNormals();
        return geo;
      };
      const frontMat = new THREE.MeshStandardMaterial({
        map: tex, roughness: 0.40, metalness: 0.08, transparent: true, alphaTest: 0.42, side: THREE.FrontSide
      });
      const backMat = new THREE.MeshStandardMaterial({
        map: tex, roughness: 0.44, metalness: 0.08, transparent: true, alphaTest: 0.42, side: THREE.BackSide
      });
      const shellGrp = new THREE.Group();
      const frontMesh = new THREE.Mesh(buildShellGeo(1), frontMat);
      frontMesh.position.y = height * 0.48;
      const backMesh = new THREE.Mesh(buildShellGeo(-1), backMat);
      backMesh.position.y = height * 0.48;
      shellGrp.add(frontMesh, backMesh);
      g.add(shellGrp);

      // Auto-upgrade to true 360° .glb animal mesh if ./models/<name>.glb is present
      if (typeof THREE.GLTFLoader === 'function' && typeof url === 'string') {
        const baseName = url.split('/').pop().replace(/\.[^.]+$/, '');
        const glbKey = `./models/${baseName}.glb`;
        const glbSrc = (window.__ATLAS_ASSETS__ && window.__ATLAS_ASSETS__[glbKey]) || glbKey;
        const loadGlbFauna = () => {
          new THREE.GLTFLoader().load(glbSrc, (gltf) => {
            if (!gltf || !gltf.scene) return;
            const model = gltf.scene;
            const box = new THREE.Box3().setFromObject(model);
            const size = new THREE.Vector3(), center = new THREE.Vector3();
            box.getSize(size); box.getCenter(center);
            const s = (height * 0.85) / Math.max(0.001, size.y || size.x || size.z);
            model.scale.setScalar(s);
            model.position.set(-center.x * s, -box.min.y * s, -center.z * s);
            g.add(model);
            shellGrp.visible = false;
          }, undefined, () => {});
        };
        if (glbSrc.startsWith('data:')) loadGlbFauna();
        else if (typeof fetch === 'function') fetch(glbSrc, { method: 'HEAD' }).then((r) => { if (r.ok) loadGlbFauna(); }).catch(() => {});
      }

      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        const ctx = canvas.getContext('2d');
        ctx.clearRect(0, 0, 512, 512);
        const sc = Math.min(512 / img.width, 512 / img.height);
        const dw = img.width * sc, dh = img.height * sc;
        ctx.drawImage(img, (512 - dw) * 0.5, 512 - dh, dw, dh);
        const id = ctx.getImageData(0, 0, 512, 512);
        const d = id.data;
        for (let i = 0; i < d.length; i += 4) {
          const sum = d[i] + d[i + 1] + d[i + 2];
          const mx = Math.max(d[i], d[i + 1], d[i + 2]);
          if (sum < 42 && mx < 22) d[i + 3] = 0;
          else if (sum < 82 && mx < 40) d[i + 3] = Math.round(((sum - 42) / 40) * 255);
        }
        ctx.putImageData(id, 0, 0);
        tex.needsUpdate = true;
      };
      img.src = url;
      return g;
    }

    // 360° Volumetric 3-Plane Star-Crossed Photorealistic Sacred Tree (full lush canopy from every angle, zero flat card!)
    const crossTreeCache = new Map();
    function getCrossTreeTex(url) {
      if (crossTreeCache.has(url)) return crossTreeCache.get(url);
      const canvas = document.createElement('canvas');
      canvas.width = 512; canvas.height = 682;
      const tex = new THREE.CanvasTexture(canvas);
      tex.encoding = THREE.sRGBEncoding;
      tex.anisotropy = 4;
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        const ctx = canvas.getContext('2d');
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        const sc = Math.min(canvas.width / img.width, canvas.height / img.height);
        const dw = img.width * sc, dh = img.height * sc;
        ctx.drawImage(img, (canvas.width - dw) * 0.5, canvas.height - dh, dw, dh);
        const id = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const d = id.data;
        for (let i = 0; i < d.length; i += 4) {
          const sum = d[i] + d[i + 1] + d[i + 2];
          const mx = Math.max(d[i], d[i + 1], d[i + 2]);
          if (sum < 36 && mx < 18) d[i + 3] = 0;
          else if (sum < 72 && mx < 34) d[i + 3] = Math.round(((sum - 36) / 36) * 255);
        }
        ctx.putImageData(id, 0, 0);
        tex.needsUpdate = true;
      };
      img.src = url;
      crossTreeCache.set(url, tex);
      return tex;
    }

    function makePhotorealisticCrossTree(url, width, height) {
      const g = new THREE.Group();
      const tex = getCrossTreeTex(url);
      const mat = new THREE.MeshStandardMaterial({
        map: tex,
        emissive: 0xd9f99d,
        emissiveMap: tex,
        emissiveIntensity: 0.16,
        roughness: 0.55,
        metalness: 0.04,
        transparent: true,
        alphaTest: 0.42,
        side: THREE.DoubleSide
      });
      const geo = new THREE.PlaneGeometry(width, height);
      [0, Math.PI / 3, (2 * Math.PI) / 3].forEach((ang) => {
        const p = new THREE.Mesh(geo, mat);
        p.position.y = height * 0.47;
        p.rotation.y = ang;
        g.add(p);
      });
      return g;
    }

    // True 360° 3D Sculpted Ivory-Pearl Hamsa Swan (graceful S-curved TubeGeometry neck, layered folded wings, pearl necklace & auto .glb override!)
    function makeSculpted3DSwan(scale) {
      const sc = scale || 1.0;
      const g = new THREE.Group();
      const swanMeshGrp = new THREE.Group();
      const featherMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.34, metalness: 0.06 });
      const wingMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.38, metalness: 0.08 });
      const beakMat = new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.32, metalness: 0.1 });
      const maskMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.45 });

      // Smooth teardrop floating body (sits gracefully in water)
      const bodyPts = [
        new THREE.Vector2(0.0, -0.05),
        new THREE.Vector2(0.62, 0.08),
        new THREE.Vector2(0.86, 0.38),
        new THREE.Vector2(0.76, 0.72),
        new THREE.Vector2(0.42, 0.92),
        new THREE.Vector2(0.0, 0.96)
      ];
      const bodyGeo = new THREE.LatheGeometry(bodyPts, 24);
      const body = new THREE.Mesh(bodyGeo, featherMat);
      body.scale.set(0.95, 0.95, 1.52);
      swanMeshGrp.add(body);

      // Sculpted upturned tail plumage (rear = -Z)
      const tail = new THREE.Mesh(new THREE.ConeGeometry(0.46, 1.25, 12), wingMat);
      tail.rotation.x = -Math.PI * 0.36;
      tail.scale.set(0.85, 1.0, 0.45);
      tail.position.set(0, 0.62, -1.25);
      swanMeshGrp.add(tail);

      // Layered 3D arched folded wings (left & right)
      const wings = [];
      [-1, 1].forEach((side) => {
        const wingGrp = new THREE.Group();
        wingGrp.position.set(side * 0.56, 0.64, -0.08);
        const outerWing = new THREE.Mesh(new THREE.SphereGeometry(0.72, 18, 12), wingMat);
        outerWing.scale.set(0.32, 0.68, 1.48);
        outerWing.rotation.set(0.18, side * 0.14, side * -0.22);
        const upperPlume = new THREE.Mesh(new THREE.SphereGeometry(0.54, 14, 10), featherMat);
        upperPlume.scale.set(0.28, 0.52, 1.25);
        upperPlume.position.set(side * 0.08, 0.24, -0.22);
        upperPlume.rotation.set(0.28, side * 0.12, side * -0.18);
        wingGrp.add(outerWing, upperPlume);
        swanMeshGrp.add(wingGrp);
        wings.push({ grp: wingGrp, side });
      });

      // Graceful S-curved 3D neck (CatmullRomCurve3 + TubeGeometry) & Head
      const neckGrp = new THREE.Group();
      neckGrp.position.set(0, 0.56, 0.88);
      const neckCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0.0, 0.0),
        new THREE.Vector3(0, 0.45, 0.24),
        new THREE.Vector3(0, 1.05, 0.12),
        new THREE.Vector3(0, 1.46, 0.34)
      ]);
      const neckGeo = new THREE.TubeGeometry(neckCurve, 22, 0.155, 12, false);
      const neck = new THREE.Mesh(neckGeo, featherMat);
      neckGrp.add(neck);

      // Delicate golden-pearl necklace around lower neck
      const pearlRing = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.032, 8, 18), brightGoldMat);
      pearlRing.rotation.x = Math.PI * 0.42;
      pearlRing.position.set(0, 0.22, 0.14);
      neckGrp.add(pearlRing);

      // Sculpted Head, Eyes & Orange-Black Swan Beak
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.24, 16, 12), featherMat);
      head.scale.set(0.86, 0.88, 1.18);
      head.position.set(0, 1.50, 0.44);
      const lore = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), maskMat);
      lore.scale.set(0.85, 0.72, 1.1);
      lore.position.set(0, 1.48, 0.64);
      const beak = new THREE.Mesh(new THREE.ConeGeometry(0.10, 0.36, 10), beakMat);
      beak.rotation.x = Math.PI * 0.56;
      beak.position.set(0, 1.44, 0.80);
      [-1, 1].forEach((side) => {
        const eye = new THREE.Mesh(new THREE.SphereGeometry(0.036, 8, 8), maskMat);
        eye.position.set(side * 0.16, 1.53, 0.56);
        neckGrp.add(eye);
      });
      neckGrp.add(head, lore, beak);
      swanMeshGrp.add(neckGrp);

      swanMeshGrp.scale.setScalar(sc);
      g.add(swanMeshGrp);

      // Optional true .glb override if ./models/hamsa_swan.glb is provided
      const glbState = {
        loaded: false,
        mixer: null,
        clips: {},
        activeName: null,
        activeAction: null,
        playClip(name, speed) {
          if (!this.mixer) return;
          const clip = this.clips[name] || this.clips.swim || this.clips[Object.keys(this.clips)[0]];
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
      if (typeof THREE.GLTFLoader === 'function') {
        const glbKey = './models/hamsa_swan.glb';
        const glbSrc = (window.__ATLAS_ASSETS__ && window.__ATLAS_ASSETS__[glbKey]) || glbKey;
        const loadGlbSwan = () => {
          const loader = _sharedGltfLoader || new THREE.GLTFLoader();
          loader.load(glbSrc, (gltf) => {
            if (!gltf || !gltf.scene) return;
            const model = gltf.scene;
            model.traverse((obj) => {
              if (obj.isMesh && obj.material) {
                const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
                mats.forEach((m) => {
                  if (m.map) m.map.encoding = THREE.sRGBEncoding;
                  if (m.emissiveMap) m.emissiveMap.encoding = THREE.sRGBEncoding;
                  m.needsUpdate = true;
                });
              }
            });
            // Rotate Blender +Y forward -> Three.js +Z forward along swim tangent
            model.rotation.y = Math.PI;
            model.updateMatrixWorld(true);
            const box = new THREE.Box3().setFromObject(model);
            const size = new THREE.Vector3();
            box.getSize(size);
            const s = (2.25 * sc) / Math.max(0.001, size.y || size.x || size.z);
            model.scale.setScalar(s);
            model.updateMatrixWorld(true);
            const gBox = new THREE.Box3().setFromObject(model);
            const gCenter = new THREE.Vector3();
            gBox.getCenter(gCenter);
            model.position.set(-gCenter.x, -gBox.min.y, -gCenter.z);
            g.add(model);
            swanMeshGrp.visible = false;
            if (gltf.animations && gltf.animations.length > 0) {
              glbState.mixer = new THREE.AnimationMixer(model);
              gltf.animations.forEach((c) => { glbState.clips[c.name] = c; });
              glbState.playClip('swim', 1.0);
            }
            glbState.loaded = true;
          }, undefined, () => {});
        };
        if (typeof glbSrc === 'string' && glbSrc.startsWith('data:')) loadGlbSwan();
        else if (typeof fetch === 'function' && !String(window.location && window.location.protocol).startsWith('file')) {
          fetch(glbSrc, { method: 'HEAD' }).then((r) => { if (r.ok) loadGlbSwan(); }).catch(() => {});
        }
      }

      return { grp: g, neckGrp, wings, glb: glbState };
    }

    // True 3D Sculpted Ivory-Pearl Hamsa Swan grounded in Brahmapuri's open sacred pond (100% clear of bDais!)
    const POND_Z = 19.2;
    const POND_R = 5.2;
    const hamsaPond = new THREE.Group();
    hamsaPond.position.set(0, 0.25, POND_Z);
    const pondWaterMat = makeSacredWaterShaderMaterial({
      deepColor: 0x07416b,
      shallowColor: 0x22d3ee,
      highlightColor: 0xfef9c3,
      speed: 0.9,
      scale: 0.55,
      opacity: 0.95
    });
    const pondWater = new THREE.Mesh(
      new THREE.CylinderGeometry(POND_R, POND_R + 0.25, 0.35, 36),
      pondWaterMat
    );
    const pondRim = new THREE.Mesh(new THREE.TorusGeometry(POND_R + 0.15, 0.30, 10, 48), goldMat);
    pondRim.rotation.x = Math.PI / 2;
    pondRim.position.y = 0.22;
    hamsaPond.add(pondWater, pondRim);

    const hamsaGlide = new THREE.Group();
    const hamsaSwan3D = makeSculpted3DSwan(0.95);
    const hamsaBird = hamsaSwan3D.grp;
    hamsaBird.position.y = -0.05; // Keel sits naturally inside the water surface
    const hamsaShadow = new THREE.Mesh(
      new THREE.CircleGeometry(1.25, 24),
      new THREE.MeshBasicMaterial({ color: 0x0c4a6e, transparent: true, opacity: 0.42, depthWrite: false })
    );
    hamsaShadow.rotation.x = -Math.PI / 2;
    hamsaShadow.position.y = 0.02;
    const hamsaRipple = new THREE.Mesh(
      new THREE.RingGeometry(1.18, 1.68, 28),
      new THREE.MeshBasicMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.46, side: THREE.DoubleSide, depthWrite: false })
    );
    hamsaRipple.rotation.x = -Math.PI / 2;
    hamsaRipple.position.y = 0.04;
    const hamsaOuterRipple = new THREE.Mesh(
      new THREE.RingGeometry(1.85, 2.15, 28),
      new THREE.MeshBasicMaterial({ color: 0xbae6fd, transparent: true, opacity: 0.26, side: THREE.DoubleSide, depthWrite: false })
    );
    hamsaOuterRipple.rotation.x = -Math.PI / 2;
    hamsaOuterRipple.position.y = 0.03;
    hamsaGlide.add(hamsaBird, hamsaShadow, hamsaRipple, hamsaOuterRipple);
    hamsaGlide.position.set(0, 0.44, POND_Z);

    brahmaSec.add(
      bDais, bTempleBack, bDomeCenter, bShikhara, bLotus, sLotus, brahma3D.grp, saras3D.grp,
      hamsaPond, hamsaGlide,
      makeHamsaPillar(-12.2, 5.2, 0.3), makeHamsaPillar(12.2, 5.2, -0.3),
      makeHamsaPillar(-12.6, -4.8, 0.8), makeHamsaPillar(12.6, -4.8, -0.8)
    );
    satyaGrp.add(brahmaSec);

    // -------------------------------------------------------------------------
    // SECTOR 2 (120° NORTH-EAST: 240° → 360°, Royal Sapphire) — VISHNU & LAKSHMI TOGETHER
    // -------------------------------------------------------------------------
    const [vx, vz] = radialPos(300, 31);
    const vishnuSec = new THREE.Group();
    vishnuSec.position.set(vx, 1.6, vz);
    vishnuSec.rotation.y = -Math.PI / 6; // Face cleanly toward the center/front viewer!

    const vDais = new THREE.Mesh(new THREE.CylinderGeometry(14.5, 16.0, 1.6, 32), sapphireMat);
    vDais.position.y = 0.8;
    const vPalaceTex = new THREE.TextureLoader().load('./kshar-tex/k1_vaikunth.jpg');
    vPalaceTex.encoding = THREE.sRGBEncoding;
    vPalaceTex.wrapS = THREE.RepeatWrapping; vPalaceTex.repeat.set(2, 1);
    const vPalaceBack = new THREE.Mesh(new THREE.BoxGeometry(26.5, 12.2, 3.6), new THREE.MeshStandardMaterial({ map: vPalaceTex, roughness: 0.34, metalness: 0.24 }));
    vPalaceBack.position.set(0, 7.4, -6.8);
    const vCenterDome = new THREE.Mesh(new THREE.SphereGeometry(6.4, 22, 14, 0, Math.PI * 2, 0, Math.PI / 2), goldMat);
    vCenterDome.position.set(0, 13.5, -6.8);
    const vCenterFinial = new THREE.Mesh(new THREE.ConeGeometry(0.75, 3.6, 8), brightGoldMat);
    vCenterFinial.position.set(0, 21.4, -6.8);
    const garudaArch = new THREE.Mesh(new THREE.TorusGeometry(12.8, 0.65, 10, 36, Math.PI), brightGoldMat);
    garudaArch.position.set(0, 7.6, -4.2);

    const vLotus = makeLotusPedestal(6.4, 12, pinkLotusMat, sapphireMat);
    vLotus.position.set(-5.8, 1.6, 0.8);
    const lLotus = makeLotusPedestal(5.6, 12, pinkLotusMat, sapphireMat);
    lLotus.position.set(5.8, 1.6, 0.8);

    const vishnu3D = makeSculpted3DCADStatue('./avatars/vishnu.jpg', 12.8, 15.8, { volumetric: true, reliefDepth: 1.75, haloColor: 0x38bdf8, backColor: 0xd4a437 });
    vishnu3D.grp.position.set(-5.8, 3.3, 1.2);
    const lakshmi3D = makeSculpted3DCADStatue('./avatars/lakshmi.jpg', 11.2, 14.0, { volumetric: true, reliefDepth: 1.65, haloColor: 0x7dd3fc, backColor: 0xd4a437 });
    lakshmi3D.grp.position.set(5.8, 3.2, 1.2);

    const sudarshanaGrp = new THREE.Group();
    sudarshanaGrp.position.set(-12.2, 14.2, 1.8);
    const chRing = new THREE.Mesh(new THREE.TorusGeometry(2.1, 0.24, 8, 28), brightGoldMat);
    const chCore = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.6, 0.26, 12), brightGoldMat);
    chCore.rotation.x = Math.PI / 2;
    sudarshanaGrp.add(chRing, chCore);
    for (let sp = 0; sp < 12; sp++) {
      const a = (sp / 12) * Math.PI * 2;
      const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.0, 0.12), brightGoldMat);
      spoke.position.set(Math.cos(a) * 1.0, Math.sin(a) * 1.0, 0); spoke.rotation.z = a - Math.PI / 2;
      const tooth = new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.8, 4), brightGoldMat);
      tooth.position.set(Math.cos(a) * 2.45, Math.sin(a) * 2.45, 0); tooth.rotation.z = a - Math.PI / 2;
      sudarshanaGrp.add(spoke, tooth);
    }

    // Matching Lush 360° Kalpa-Vriksha / Kadamba Sacred Trees flanking Vaikunth
    [[-14.5, 4.0], [14.5, 4.0]].forEach(([tx, tz]) => {
      const tr = makePhotorealisticCrossTree('./fauna-flora/kalpa_kadamba_tree.jpg', 8.6, 11.4);
      tr.position.set(tx, 0.2, tz);
      vishnuSec.add(tr);
    });
    vishnuSec.add(vDais, vPalaceBack, vCenterDome, vCenterFinial, garudaArch, vLotus, lLotus, vishnu3D.grp, lakshmi3D.grp, sudarshanaGrp);
    satyaGrp.add(vishnuSec);

    // -------------------------------------------------------------------------
    // SECTOR 3 (120° SOUTH-EAST: 0° → 120°, Silver-Ice Slate) — SHIVA & PARVATI TOGETHER
    // -------------------------------------------------------------------------
    const [kx, kz] = radialPos(60, 31);
    const shivaSec = new THREE.Group();
    shivaSec.position.set(kx, 1.6, kz);
    shivaSec.rotation.y = -Math.PI / 5; // Mount Kailash rises cleanly behind Shiva & Parvati with zero foreground occlusion!

    const kailashTex = new THREE.TextureLoader().load('./kshar-tex/k1_kailash.jpg');
    kailashTex.encoding = THREE.sRGBEncoding;
    kailashTex.wrapS = THREE.RepeatWrapping; kailashTex.wrapT = THREE.RepeatWrapping; kailashTex.repeat.set(2, 1.5);
    const kailashCliffMat = new THREE.MeshStandardMaterial({ map: kailashTex, color: 0xcbd5e1, roughness: 0.72, metalness: 0.14 });
    const kailashPeak = new THREE.Mesh(new THREE.ConeGeometry(12.5, 22.0, 8), kailashCliffMat);
    kailashPeak.position.set(0, 11.0, -7.8);
    const kailashSnowCap = new THREE.Mesh(new THREE.ConeGeometry(6.0, 9.5, 8), snowMat);
    kailashSnowCap.position.set(0, 17.5, -7.8);
    const kailashRidgeL = new THREE.Mesh(new THREE.ConeGeometry(7.2, 13.0, 6), kailashCliffMat);
    kailashRidgeL.position.set(-11.2, 6.5, -4.5);
    const kailashRidgeR = new THREE.Mesh(new THREE.ConeGeometry(7.2, 13.0, 6), kailashCliffMat);
    kailashRidgeR.position.set(11.2, 6.5, -4.5);

    const medDais = new THREE.Mesh(new THREE.CylinderGeometry(14.0, 15.8, 2.0, 18), kailashCliffMat);
    medDais.position.set(0, 1.0, 0.5);
    const pLotus = makeLotusPedestal(5.4, 12, snowMat, kailashCliffMat);
    pLotus.position.set(5.8, 1.9, 1.0);

    const shiva3D = makeSculpted3DCADStatue('./avatars/shiva.jpg', 12.8, 15.8, { volumetric: true, reliefDepth: 1.75, haloColor: 0x93c5fd, backColor: 0x94a3b8 });
    shiva3D.grp.position.set(-5.6, 2.0, 1.2);
    const parvati3D = makeSculpted3DCADStatue('./avatars/parvati.jpg', 11.2, 14.0, { volumetric: true, reliefDepth: 1.65, haloColor: 0xcbd5e1, backColor: 0xd4a437 });
    parvati3D.grp.position.set(5.8, 3.3, 1.2);

    const trishulGrp = new THREE.Group();
    trishulGrp.position.set(-13.2, 0.5, 3.6);
    const tShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 14.0, 10), brightGoldMat);
    tShaft.position.y = 7.0;
    const tCenterProng = new THREE.Mesh(new THREE.ConeGeometry(0.38, 3.4, 8), brightGoldMat);
    tCenterProng.position.y = 15.3;
    const tCurve = new THREE.Mesh(new THREE.TorusGeometry(1.5, 0.22, 8, 20, Math.PI), brightGoldMat);
    tCurve.rotation.z = Math.PI; tCurve.position.y = 14.1;
    const tProngL = new THREE.Mesh(new THREE.ConeGeometry(0.28, 1.9, 6), brightGoldMat);
    tProngL.position.set(-1.5, 14.8, 0); tProngL.rotation.z = 0.22;
    const tProngR = new THREE.Mesh(new THREE.ConeGeometry(0.28, 1.9, 6), brightGoldMat);
    tProngR.position.set(1.5, 14.8, 0); tProngR.rotation.z = -0.22;
    const damaru1 = new THREE.Mesh(new THREE.ConeGeometry(0.48, 0.75, 8), copperMat);
    damaru1.rotation.z = Math.PI / 2; damaru1.position.set(0.38, 11.7, 0.2);
    const damaru2 = new THREE.Mesh(new THREE.ConeGeometry(0.48, 0.75, 8), copperMat);
    damaru2.rotation.z = -Math.PI / 2; damaru2.position.set(-0.38, 11.7, 0.2);
    trishulGrp.add(tShaft, tCenterProng, tCurve, tProngL, tProngR, damaru1, damaru2);

    const gangaCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-2.0, 17.0, -5.8),
      new THREE.Vector3(-5.5, 11.5, -2.5),
      new THREE.Vector3(-9.2, 6.2, 2.5),
      new THREE.Vector3(-11.5, 2.2, 7.6),
      new THREE.Vector3(-10.0, 0.4, 12.2)
    ]);
    const gangaStream = new THREE.Mesh(new THREE.TubeGeometry(gangaCurve, 28, 0.65, 10, false), gangaMat);
    const gangaMist = makeRisingParticles(26, 3.2, 4.6, 0xe0f2fe, 1.15, 101);
    gangaMist.pts.position.set(-10.0, 0.6, 12.2);

    // Articulated 3D Sacred Nandi Bull resting cleanly ON TOP of Kailash medDais (y = 2.0, zero rock clipping)
    spawnArticulatedAnimal('nandi', shivaSec, 5.4, 8.8, -0.35, () => 2.0, { scale: 1.15, patrolRadius: 0 });

    shivaSec.add(
      kailashPeak, kailashSnowCap, kailashRidgeL, kailashRidgeR, medDais, pLotus,
      shiva3D.grp, parvati3D.grp, trishulGrp, gangaStream, gangaMist.pts
    );
    satyaGrp.add(shivaSec);

    let swanSwimTime = 0;
    registerAnim(1, (time, step) => {
      nexusCore.rotation.y += step * 0.65;
      sudarshanaGrp.rotation.z -= step * 3.8;
      gangaTex.offset.y = -(time * 0.65) % 1;
      gangaMist.update(time);
      // Organic meandering 3D Hamsa swan glide strictly inside Brahmapuri's open pond (radius <= 2.75 << POND_R 5.2, zero dais collision!)
      const swanPosAt = (tt) => {
        const st = tt * 0.24 + Math.sin(tt * 0.17) * 0.4;
        let lx = Math.sin(st * 1.13) * 1.85 + Math.cos(st * 0.57 + 1.1) * 0.85;
        let lz = Math.cos(st * 0.89) * 1.75 + Math.sin(st * 1.47 + 0.5) * 0.80;
        const dist = Math.hypot(lx, lz);
        if (dist > 2.75) { lx *= 2.75 / dist; lz *= 2.75 / dist; }
        return [lx, POND_Z + lz];
      };
      if (hamsaSwan3D.glb && hamsaSwan3D.glb.loaded) {
        const cycleT = time % 12.0;
        const isDipping = cycleT > 8.6;
        hamsaSwan3D.glb.playClip(isDipping ? 'dip_head' : 'swim', 1.0);
        if (hamsaSwan3D.glb.mixer) hamsaSwan3D.glb.mixer.update(step);
        swanSwimTime += isDipping ? step * 0.08 : step;
        const [hx, hz] = swanPosAt(swanSwimTime);
        const [hx2, hz2] = swanPosAt(swanSwimTime + 0.04);
        hamsaGlide.position.set(hx, 0.44, hz);
        hamsaBird.position.y = 0.0 + Math.sin(time * 2.1) * 0.025;
        hamsaGlide.rotation.y = Math.atan2(hx2 - hx, hz2 - hz);
      } else {
        const [hx, hz] = swanPosAt(time);
        const [hx2, hz2] = swanPosAt(time + 0.04);
        hamsaGlide.position.set(hx, 0.44, hz);
        hamsaBird.position.y = -0.05 + Math.sin(time * 2.1) * 0.03;
        hamsaGlide.rotation.y = Math.atan2(hx2 - hx, hz2 - hz);
        hamsaSwan3D.neckGrp.rotation.x = Math.sin(time * 0.95) * 0.12;
        hamsaSwan3D.neckGrp.rotation.y = Math.sin(time * 0.55) * 0.18;
        hamsaSwan3D.wings.forEach((w) => {
          w.grp.rotation.z = w.side * (-0.04 + Math.sin(time * 1.6) * 0.04);
        });
      }
      const rPulse = 1 + ((time * 0.35) % 1) * 0.35;
      hamsaOuterRipple.scale.setScalar(rPulse);
      hamsaOuterRipple.material.opacity = 0.28 * (1 - ((time * 0.35) % 1));
    });

    orderedLayers.push({ idx: 1, grp: satyaGrp });
    root.add(tag(satyaGrp, 'lok-satya'));

    // =========================================================================
    // 2. TAP LOK (Y = +34, R = 50) — HIMALAYAN HERMITAGES & FLICKERING YAJNA FIRES
    // =========================================================================
    const tapGrp = new THREE.Group();
    tapGrp.position.y = 34;
    const tapMat = new THREE.MeshStandardMaterial({ map: stoneAshramTex, color: 0x7d6245, roughness: 0.84 });
    const tapDisc = new THREE.Mesh(new THREE.CylinderGeometry(50, 48.5, 2.8, 60), [goldMat, tapMat, marbleMat]);
    const tapRim = new THREE.Mesh(new THREE.TorusGeometry(50.5, 0.65, 8, 60), goldMat);
    tapRim.rotation.x = Math.PI / 2; tapRim.position.y = 1.4;
    // Terraced stepped Himalayan stone hill tiers
    const tapTier1 = new THREE.Mesh(new THREE.CylinderGeometry(36, 39, 1.4, 36), tapMat);
    tapTier1.position.y = 2.0;
    const tapTier2 = new THREE.Mesh(new THREE.CylinderGeometry(20, 22, 1.2, 24), new THREE.MeshStandardMaterial({ map: stoneAshramTex, color: 0x5c4632, roughness: 0.82 }));
    tapTier2.position.y = 3.2;
    tapGrp.add(tapDisc, tapRim, tapTier1, tapTier2);

    // Central Grand Yajna Fire-Altar (Havan Kund) + 4 Cardinal Fire-Altars
    const tapFlames = [];
    const kundCoords = [[0, 3.8, 6.5, 1.45], [-16, 2.7, 0, 1.15], [16, 2.7, 0, 1.15], [0, 2.7, -16, 1.15], [0, 2.7, 16, 1.15]];
    kundCoords.forEach(([kx, ky, kz, sc], idx) => {
      const kund = new THREE.Mesh(new THREE.BoxGeometry(3.8 * sc, 1.3 * sc, 3.8 * sc), copperMat);
      kund.position.set(kx, ky + 0.65 * sc, kz);
      const fl = makeFlameCluster(sc * 1.45, 0xf97316, 0xfef08a);
      fl.position.set(kx, ky + 1.25 * sc, kz);
      tapFlames.push({ fl, baseSc: 1, ph: idx * 1.3 });
      tapGrp.add(kund, fl);
    });

    // 3D Sculpted CAD Tapasvi Rishi enthroned behind the Central Yajna Altar
    const tapLotus = makeLotusPedestal(6.8, 12, goldLotusMat, tapMat);
    tapLotus.position.set(0, 3.8, -4.5);
    const tapRishi3D = makeSculpted3DCADStatue('./avatars/tap_rishis.jpg', 13.4, 15.6, { volumetric: true, reliefDepth: 1.7, haloColor: 0xfb923c, backColor: 0xd4a437 });
    tapRishi3D.grp.position.set(0, 5.4, -4.5);
    tapGrp.add(tapLotus, tapRishi3D.grp);

    // 6 Terraced Himalayan Stone Hermitages (Kutiyas) + Pine Groves
    const hutRoofMat = new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.85 });
    for (let h = 0; h < 6; h++) {
      const a = (h / 6) * Math.PI * 2 + 0.25;
      const hx = Math.cos(a) * 32, hz = Math.sin(a) * 32;
      const hut = new THREE.Group();
      hut.position.set(hx, 2.6, hz);
      const wall = new THREE.Mesh(new THREE.CylinderGeometry(3.4, 3.8, 3.8, 10), tapMat);
      wall.position.y = 1.9;
      const roof = new THREE.Mesh(new THREE.ConeGeometry(4.6, 3.8, 10), hutRoofMat);
      roof.position.y = 5.4;
      hut.add(wall, roof);
      tapGrp.add(hut);

      const batPipal = makePhotorealisticCrossTree('./fauna-flora/bat_pipal_trees.jpg', 9.2, 12.2);
      batPipal.position.set(Math.cos(a + 0.45) * 41, 1.45, Math.sin(a + 0.45) * 41);
      tapGrp.add(batPipal);
    }
    // 2 Articulated 3D Spotted Forest Deer (Mriga) on Tap Lok hermitage terrace (feet flush at y = 2.6, clear of huts & pillars!)
    [[26, 20, -0.6], [-24, 22, 0.7]].forEach(([dx, dz, rotY]) => {
      spawnArticulatedAnimal('deer', tapGrp, dx, dz, rotY, () => 2.6, { scale: 1.18, patrolRadius: 2.6 });
    });
    // 10 Traditional Indian Brass Temple Deepa-Stambhas (Carved Tiered Oil-Lamp Pillars) encircling the Yajna Altar
    const tapDeepaCircle = [];
    for (let r = 0; r < 10; r++) {
      const a = (r / 10) * Math.PI * 2;
      const rr = 22;
      const stambha = new THREE.Group();
      stambha.position.set(Math.cos(a) * rr, 2.7, Math.sin(a) * rr);
      const base = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.45, 0.45, 12), copperMat);
      base.position.y = 0.22;
      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.34, 2.8, 10), brightGoldMat);
      shaft.position.y = 1.8;
      const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.35, 0.42, 12), brightGoldMat);
      bowl.position.y = 3.25;
      const flame = makeFlameCluster(0.55, 0xf97316, 0xfef08a);
      flame.position.y = 3.45;
      stambha.add(base, shaft, bowl, flame);
      tapDeepaCircle.push({ flame, ph: r * 0.7 });
      tapGrp.add(stambha);
    }
    const mantraHelix = new THREE.Group();
    const mantraOrbs = [];
    for (let m = 0; m < 16; m++) {
      const mo = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.65, 0),
        new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xf97316, emissiveIntensity: 0.9 })
      );
      mantraHelix.add(mo);
      mantraOrbs.push({ mo, ph: m / 16 });
    }
    tapGrp.add(mantraHelix);

    const tapEmbers = makeRisingParticles(90, 28, 16, 0xfdba74, 1.35, 202);
    tapEmbers.pts.position.y = 4.2;
    tapGrp.add(tapEmbers.pts);

    registerAnim(2, (time, step) => {
      tapFlames.forEach((f) => {
        const pulse = 0.86 + Math.sin(time * 9.5 + f.ph) * 0.16 + Math.cos(time * 15.2 + f.ph) * 0.08;
        f.fl.scale.set(0.95 + Math.sin(time * 7 + f.ph) * 0.08, pulse, 0.95 + Math.cos(time * 8 + f.ph) * 0.08);
        f.fl.rotation.y = Math.sin(time * 4 + f.ph) * 0.35;
      });
      tapDeepaCircle.forEach((dc) => {
        const pulse = 0.85 + Math.sin(time * 8.5 + dc.ph) * 0.18;
        dc.flame.scale.set(1, pulse, 1);
      });
      mantraOrbs.forEach((m) => {
        const u = (time * 0.18 + m.ph) % 1;
        const ang = u * Math.PI * 6;
        const rad = 5.5 + (1 - u) * 7.5;
        m.mo.position.set(Math.cos(ang) * rad, 5.2 + u * 15.0, 6.5 + Math.sin(ang) * rad);
        m.mo.rotation.y += step * 2.2;
      });
      tapEmbers.update(time);
    });

    orderedLayers.push({ idx: 2, grp: tapGrp });
    root.add(tag(tapGrp, 'lok-tap'));

    // =========================================================================
    // 3. JAN LOK (Y = +22, R = 53) — SANAKADI MARBLE PAVILIONS & WISDOM ORBS
    // =========================================================================
    const janGrp = new THREE.Group();
    janGrp.position.y = 22;
    const janMat = new THREE.MeshStandardMaterial({ map: marbleTex, color: 0x3b607a, roughness: 0.46, metalness: 0.18 });
    const janDisc = new THREE.Mesh(new THREE.CylinderGeometry(53, 51.5, 2.8, 60), [goldMat, janMat, marbleMat]);
    const janRim = new THREE.Mesh(new THREE.TorusGeometry(53.5, 0.65, 8, 60), goldMat);
    janRim.rotation.x = Math.PI / 2; janRim.position.y = 1.4;
    janGrp.add(janDisc, janRim);

    // Central Grand Sanakadi Knowledge Dais + 3D Sculpted Four Kumars (Sanaka, Sanandana, Sanatana, Sanatkumara)
    const janDais = makeLotusPedestal(8.8, 14, snowMat, marbleMat);
    janDais.position.set(0, 1.4, -2);
    const sanakadi3D = makeSculpted3DCADStatue('./avatars/sanakadi.jpg', 18.0, 13.6, { volumetric: true, reliefDepth: 1.55, haloColor: 0x7dd3fc, backColor: 0xd4a437 });
    sanakadi3D.grp.position.set(0, 3.6, -2);
    janGrp.add(janDais, sanakadi3D.grp);
    for (let p = 0; p < 4; p++) {
      const a = (p * Math.PI) / 2 + Math.PI / 4;
      const pav = makePavilion(8.2, 4.8, 8.2, goldMat, marbleMat, marbleMat);
      pav.position.set(Math.cos(a) * 28, 1.4, Math.sin(a) * 28);
      janGrp.add(pav);
      // Reflecting pool between center and each pavilion
      const pool = new THREE.Mesh(new THREE.CylinderGeometry(4.2, 4.4, 0.35, 20), ksheeraMat);
      pool.position.set(Math.cos(a) * 16, 1.55, Math.sin(a) * 16);
      janGrp.add(pool);
    }

    // Gently Orbiting Golden Wisdom Orbs
    const wisdomOrbit = new THREE.Group();
    wisdomOrbit.position.y = 8.6;
    const wisdomOrbs = [];
    for (let w = 0; w < 12; w++) {
      const a = (w / 12) * Math.PI * 2;
      const rr = w % 2 === 0 ? 18 : 34;
      const orb = new THREE.Mesh(
        new THREE.SphereGeometry(1.15, 14, 12),
        new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xf59e0b, emissiveIntensity: 0.78, roughness: 0.14 })
      );
      orb.position.set(Math.cos(a) * rr, 0, Math.sin(a) * rr);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(1.75, 0.1, 6, 20), brightGoldMat);
      ring.rotation.x = Math.PI / 2.6;
      orb.add(ring);
      wisdomOrbs.push({ orb, phase: w * 0.75 });
      wisdomOrbit.add(orb);
    }
    janGrp.add(wisdomOrbit);

    // Floating Vedic Palm-Leaf Scrolls & Gliding Luminous Lotus Boats around Jan Lok
    const janScrollOrbit = new THREE.Group();
    janScrollOrbit.position.y = 5.4;
    const janScrolls = [];
    const scrollMat = new THREE.MeshStandardMaterial({ color: 0xfef9c3, emissive: 0xf59e0b, emissiveIntensity: 0.48, roughness: 0.3 });
    for (let sc = 0; sc < 12; sc++) {
      const a = (sc / 12) * Math.PI * 2;
      const sg = new THREE.Group();
      sg.position.set(Math.cos(a) * 23, 0, Math.sin(a) * 23);
      sg.rotation.y = -a;
      const page = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.18, 1.2), scrollMat);
      const rollL = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 1.35, 8), brightGoldMat);
      rollL.rotation.x = Math.PI / 2; rollL.position.x = -1.1;
      const rollR = rollL.clone(); rollR.position.x = 1.1;
      sg.add(page, rollL, rollR);
      janScrolls.push({ sg, ph: sc * 0.6 });
      janScrollOrbit.add(sg);
    }
    const janMotes = makeRisingParticles(75, 42, 16, 0x7dd3fc, 1.15, 303);
    janMotes.pts.position.y = 2.0;
    janGrp.add(janScrollOrbit, janMotes.pts);

    registerAnim(3, (time, step) => {
      wisdomOrbit.rotation.y += step * 0.36;
      janScrollOrbit.rotation.y -= step * 0.24;
      wisdomOrbs.forEach((w) => {
        w.orb.position.y = Math.sin(time * 2.0 + w.phase) * 1.45;
      });
      janScrolls.forEach((s) => {
        s.sg.position.y = Math.sin(time * 2.2 + s.ph) * 1.1;
        s.sg.rotation.z = Math.sin(time * 1.5 + s.ph) * 0.18;
      });
      janMotes.update(time);
    });

    orderedLayers.push({ idx: 3, grp: janGrp });
    root.add(tag(janGrp, 'lok-jan'));

    // =========================================================================
    // 4. MAHAR LOK (Y = +10, R = 57) — DHARMARAJ COURT & SCALES OF DHARMA BEACON
    // =========================================================================
    const maharGrp = new THREE.Group();
    maharGrp.position.y = 10;
    const maharMat = new THREE.MeshStandardMaterial({ map: dharmarajFloorTex, roughness: 0.38, metalness: 0.25 });
    const maharDisc = new THREE.Mesh(new THREE.CylinderGeometry(57, 55.5, 2.8, 64), [goldMat, maharMat, marbleMat]);
    const maharRim = new THREE.Mesh(new THREE.TorusGeometry(57.5, 0.72, 10, 64), goldMat);
    maharRim.rotation.x = Math.PI / 2; maharRim.position.y = 1.4;
    maharGrp.add(maharDisc, maharRim);

    // Grand Pillared Celestial Court Colonnade
    const courtDais = new THREE.Mesh(new THREE.CylinderGeometry(14, 15.5, 1.6, 24), marbleMat);
    courtDais.position.y = 2.2;
    maharGrp.add(courtDais);
    for (let c = 0; c < 12; c++) {
      const a = (c / 12) * Math.PI * 2;
      const pil = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.85, 7.8, 10), marbleMat);
      pil.position.set(Math.cos(a) * 26, 5.3, Math.sin(a) * 26);
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 0.8, 0.7, 10), goldMat);
      cap.position.set(Math.cos(a) * 26, 9.4, Math.sin(a) * 26);
      maharGrp.add(pil, cap);
    }

    // 3D Sculpted Maharshi Bhrigu & Dharmaraj presiding behind the Scales of Dharma
    const maharLotus = makeLotusPedestal(7.6, 12, goldLotusMat, marbleMat);
    maharLotus.position.set(0, 3.0, -7.2);
    const dharmaraj3D = makeSculpted3DCADStatue('./avatars/dharmaraj_bhrigu.jpg', 14.2, 16.4, { volumetric: true, reliefDepth: 1.7, haloColor: 0xfde047, backColor: 0xd4a437 });
    dharmaraj3D.grp.position.set(0, 4.8, -7.2);
    maharGrp.add(maharLotus, dharmaraj3D.grp);

    // 2 Articulated 3D Spotted Forest Deer (Chital) on Mahar Lok outer terrace (feet flush at y = 1.4, clear of r=26 colonnade)
    [[34, 16, -0.65], [-34, 18, 0.72]].forEach(([dx, dz, rotY]) => {
      spawnArticulatedAnimal('deer', maharGrp, dx, dz, rotY, () => 1.4, { scale: 1.22, patrolRadius: 2.8 });
    });

    // Glowing Scales of Dharma Beacon at Front Center
    const dharmaPillar = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 1.15, 10.5, 12), brightGoldMat);
    dharmaPillar.position.set(0, 8.2, 7.2);
    const dharmaBeacon = new THREE.Mesh(
      new THREE.OctahedronGeometry(1.65, 0),
      new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xfacc15, emissiveIntensity: 0.9, roughness: 0.15 })
    );
    dharmaBeacon.position.set(0, 14.5, 7.2);
    const scaleBeamGrp = new THREE.Group();
    scaleBeamGrp.position.set(0, 11.8, 7.2);
    const beamBar = new THREE.Mesh(new THREE.BoxGeometry(11.6, 0.45, 0.45), brightGoldMat);
    scaleBeamGrp.add(beamBar);
    [-5.4, 5.4].forEach((sx, idx) => {
      const chain = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 3.6, 6), goldMat);
      chain.position.set(sx, -1.8, 0);
      const pan = new THREE.Mesh(
        new THREE.CylinderGeometry(1.8, 0.75, 0.8, 16),
        new THREE.MeshStandardMaterial({ color: idx === 0 ? 0x38bdf8 : 0xfbbf24, emissive: idx === 0 ? 0x0284c7 : 0xd97706, emissiveIntensity: 0.65, metalness: 0.5 })
      );
      pan.position.set(sx, -3.7, 0);
      scaleBeamGrp.add(chain, pan);
    });
    maharGrp.add(dharmaPillar, dharmaBeacon, scaleBeamGrp);

    // Orbiting Guardian Pillars (Gana Sentinels)
    const guardianRing = new THREE.Group();
    guardianRing.position.y = 1.4;
    for (let g = 0; g < 8; g++) {
      const a = (g / 8) * Math.PI * 2;
      const ob = new THREE.Group();
      ob.position.set(Math.cos(a) * 42, 0, Math.sin(a) * 42);
      const shaft = new THREE.Mesh(new THREE.BoxGeometry(2.2, 6.4, 2.2), sapphireMat);
      shaft.position.y = 3.2;
      const tip = new THREE.Mesh(new THREE.OctahedronGeometry(1.35, 0), brightGoldMat);
      tip.position.y = 7.4;
      ob.add(shaft, tip);
      guardianRing.add(ob);
    }
    maharGrp.add(guardianRing);

    // Animated Procession of 12 Traditional Golden Indian Aarti Diya Lamps orbiting the Court of Dharma
    const dharmaProcession = new THREE.Group();
    dharmaProcession.position.y = 3.2;
    const dharmaDiyas = [];
    for (let lb = 0; lb < 12; lb++) {
      const a = (lb / 12) * Math.PI * 2;
      const bg = new THREE.Group();
      bg.position.set(Math.cos(a) * 34, 0, Math.sin(a) * 34);
      bg.rotation.y = -a;
      const tray = new THREE.Mesh(new THREE.CylinderGeometry(1.35, 0.85, 0.42, 14), brightGoldMat);
      const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.35, 0.55, 12), copperMat);
      bowl.position.y = 0.48;
      const flame = makeFlameCluster(0.65, 0xf59e0b, 0xfef08a);
      flame.position.y = 0.75;
      bg.add(tray, bowl, flame);
      dharmaDiyas.push({ bg, flame, ph: lb * 0.55 });
      dharmaProcession.add(bg);
    }
    const maharRays = makeRisingParticles(70, 44, 15, 0xfde047, 1.15, 404);
    maharRays.pts.position.y = 2.0;
    maharGrp.add(dharmaProcession, maharRays.pts);

    registerAnim(4, (time, step) => {
      scaleBeamGrp.rotation.z = Math.sin(time * 1.4) * 0.14;
      dharmaBeacon.rotation.y += step * 1.4;
      dharmaBeacon.scale.setScalar(1 + Math.sin(time * 2.8) * 0.12);
      guardianRing.rotation.y += step * 0.18;
      dharmaProcession.rotation.y -= step * 0.25;
      dharmaDiyas.forEach((b) => {
        b.bg.position.y = Math.sin(time * 2.4 + b.ph) * 0.45;
        b.flame.scale.set(1, 0.88 + Math.sin(time * 9.0 + b.ph) * 0.16, 1);
      });
      maharRays.update(time);
    });

    orderedLayers.push({ idx: 4, grp: maharGrp });
    root.add(tag(maharGrp, 'lok-mahar'));

    // =========================================================================
    // 5. SVAR LOK — INDRAPURI (Y = -2, R = 61): GOLDEN PALACE, DRIFTING CLOUDS,
    //    GLOWING KALPAVRIKSHA & NAIMITTIK PRALAY WATER-WAVE RIM
    // =========================================================================
    const svarGrp = new THREE.Group();
    svarGrp.position.y = -2;
    const svarDisc = new THREE.Mesh(
      new THREE.CylinderGeometry(57, 55.5, 2.8, 64),
      [goldMat, new THREE.MeshStandardMaterial({ map: marbleTex, color: 0x8f7244, roughness: 0.46, metalness: 0.22 }), marbleMat]
    );
    // Naimittik Pralay Water-Wave Rim surrounding Indrapuri!
    const pralayWaveRim = new THREE.Mesh(new THREE.TorusGeometry(60.5, 2.8, 14, 72), oceanMat);
    pralayWaveRim.rotation.x = Math.PI / 2; pralayWaveRim.position.y = 0.6;
    const svarGoldRim = new THREE.Mesh(new THREE.TorusGeometry(57.2, 0.75, 10, 64), brightGoldMat);
    svarGoldRim.rotation.x = Math.PI / 2; svarGoldRim.position.y = 1.5;
    svarGrp.add(svarDisc, pralayWaveRim, svarGoldRim);

    // Grand Golden Palace of Indra (Amaravati) + 3D Sculpted Lord Indra on Airavata
    const indraMain = makePavilion(16, 7.6, 14, brightGoldMat, goldMat, marbleMat);
    indraMain.position.set(0, 1.4, -15);
    const indraWingL = makePavilion(9.5, 5.4, 9.5, goldMat, goldMat, marbleMat);
    indraWingL.position.set(-18, 1.4, -10);
    const indraWingR = makePavilion(9.5, 5.4, 9.5, goldMat, goldMat, marbleMat);
    indraWingR.position.set(18, 1.4, -10);
    const indraLotus = makeLotusPedestal(8.2, 12, goldLotusMat, marbleMat);
    indraLotus.position.set(-2, 1.4, 3);
    const indra3D = makeSculpted3DCADStatue('./avatars/indra_airavata.jpg', 14.6, 17.4, { volumetric: true, reliefDepth: 1.75, haloColor: 0xfbbf24, backColor: 0xd4a437 });
    indra3D.grp.position.set(-2, 3.5, 3);
    svarGrp.add(indraMain, indraWingL, indraWingR, indraLotus, indra3D.grp);

    // Articulated 3D Four-Tusked White Elephant Airavata (Chaturdanta) grounded cleanly on Svar Lok court (y = 1.4)
    spawnArticulatedAnimal('airavata', svarGrp, -15.5, 8.5, 0.42, () => 1.4, { scale: 1.18, patrolRadius: 2.0, useGlb: true, probeGlb: true });

    // Glowing Kalpavriksha Wish-Fulfilling Celestial Tree!
    const kalpaGrp = new THREE.Group();
    kalpaGrp.position.set(18, 1.4, 16);
    const kalpaTree = makePhotorealisticCrossTree('./fauna-flora/kalpa_kadamba_tree.jpg', 12.6, 16.5);
    const kalpaAuraMat = new THREE.MeshBasicMaterial({ color: 0xfde047, transparent: true, opacity: 0.16, depthWrite: false });
    const kalpaAura = new THREE.Mesh(new THREE.SphereGeometry(6.8, 18, 14), kalpaAuraMat);
    kalpaAura.position.y = 7.6;
    kalpaAura.userData.noHit = true;
    kalpaGrp.add(kalpaTree, kalpaAura);
    svarGrp.add(kalpaGrp);

    // 2 Articulated 3D Indian Peacocks grounded on Svar Lok Nandana-Vana floor (y = 1.4)
    [[26, 22, -0.55], [-23, 19, 0.6]].forEach(([px, pz, rotY]) => {
      spawnArticulatedAnimal('peacock', svarGrp, px, pz, rotY, () => 1.4, { scale: 1.25, patrolRadius: 3.0, useGlb: true, probeGlb: true });
    });

    // Outer Heavenly Pavilions
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * Math.PI * 2 + 0.5;
      const p = makePavilion(6.5, 4.0, 6.5, goldMat, marbleMat, marbleMat);
      p.position.set(Math.cos(a) * 41, 1.4, Math.sin(a) * 41);
      svarGrp.add(p);
    }

    // Drifting Animated Celestial Clouds
    const cloudOrbit = new THREE.Group();
    cloudOrbit.position.y = 8.4;
    const cloudMat = new THREE.MeshStandardMaterial({ color: 0xfffbeb, emissive: 0xfde68a, emissiveIntensity: 0.22, transparent: true, opacity: 0.82, roughness: 0.65 });
    const clouds = [];
    for (let c = 0; c < 12; c++) {
      const a = (c / 12) * Math.PI * 2;
      const rr = 34 + (c % 3) * 10;
      const cl = new THREE.Group();
      cl.position.set(Math.cos(a) * rr, (c % 2) * 2.2, Math.sin(a) * rr);
      [[0, 0, 0, 2.4], [-2.1, -0.3, 0.4, 1.8], [2.2, -0.2, -0.3, 1.7], [0.4, 0.6, 1.1, 1.5]].forEach(([cx, cy, cz, r]) => {
        const pf = new THREE.Mesh(new THREE.SphereGeometry(r, 10, 8), cloudMat);
        pf.position.set(cx, cy, cz);
        pf.userData.noHit = true;
        cl.add(pf);
      });
      clouds.push({ cl, ph: c * 0.8 });
      cloudOrbit.add(cl);
    }
    svarGrp.add(cloudOrbit);

    // 3 Sculpted Flying Golden Pushpaka Vimanas (Curved Boat-Prow Chariots, 4 Pillars, Shikhara Canopy & Luminous Wings!)
    const vimanaFleet = new THREE.Group();
    vimanaFleet.position.y = 14.5;
    const vimanas = [];
    for (let v = 0; v < 3; v++) {
      const vg = new THREE.Group();
      // Curved golden boat-shaped celestial chariot hull
      const hull = new THREE.Mesh(new THREE.SphereGeometry(2.4, 16, 12, 0, Math.PI * 2, Math.PI * 0.45, Math.PI * 0.55), brightGoldMat);
      hull.scale.set(0.82, 0.58, 1.55);
      const prow = new THREE.Mesh(new THREE.ConeGeometry(0.65, 2.2, 8), brightGoldMat);
      prow.rotation.x = Math.PI * 0.35; prow.position.set(0, 0.45, 3.4);
      // 4 delicate golden pillars + tiered temple shikhara canopy
      [[-1.1, -1.2], [1.1, -1.2], [-1.1, 1.2], [1.1, 1.2]].forEach(([px, pz]) => {
        const pil = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 1.8, 6), goldMat);
        pil.position.set(px, 0.9, pz);
        vg.add(pil);
      });
      const canopy = new THREE.Mesh(new THREE.ConeGeometry(1.95, 2.2, 8), goldMat);
      canopy.position.y = 2.6;
      // Twin swept radiant golden wings
      [-1, 1].forEach((side) => {
        const wing = new THREE.Mesh(new THREE.ConeGeometry(0.85, 3.4, 6), brightGoldMat);
        wing.scale.set(0.28, 1.0, 0.72);
        wing.rotation.z = side * Math.PI * 0.46;
        wing.position.set(side * 2.8, 0.25, -0.3);
        vg.add(wing);
      });
      const glow = new THREE.Mesh(new THREE.RingGeometry(2.0, 2.9, 18), new THREE.MeshBasicMaterial({ color: 0xfef08a, transparent: true, opacity: 0.45, side: THREE.DoubleSide }));
      glow.rotation.x = Math.PI / 2; glow.position.y = -1.15;
      vg.add(hull, prow, canopy, glow);
      vimanas.push({ vg, r: 26 + v * 9, spd: 0.42 - v * 0.08, ph: v * 2.1 });
      vimanaFleet.add(vg);
    }
    // 8 Sacred Golden Purnakumbha (Vedic Temple Kalashas with Mango Leaves & Coconut Crown) orbiting Kalpavriksha
    const kalashaRing = new THREE.Group();
    kalashaRing.position.set(18, 2.6, 16);
    const kalashas = [];
    for (let ap = 0; ap < 8; ap++) {
      const a = (ap / 8) * Math.PI * 2;
      const kg = new THREE.Group();
      kg.position.set(Math.cos(a) * 10.5, 0, Math.sin(a) * 10.5);
      const pot = new THREE.Mesh(new THREE.SphereGeometry(0.95, 14, 12), brightGoldMat);
      pot.scale.set(1.0, 0.92, 1.0); pot.position.y = 0.95;
      const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.55, 0.45, 12), brightGoldMat);
      neck.position.y = 1.85;
      const lip = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.08, 6, 14), brightGoldMat);
      lip.rotation.x = Math.PI / 2; lip.position.y = 2.08;
      const coconut = new THREE.Mesh(new THREE.SphereGeometry(0.42, 10, 8), copperMat);
      coconut.position.y = 2.38;
      for (let lf = 0; lf < 5; lf++) {
        const la = (lf / 5) * Math.PI * 2;
        const leaf = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.72, 5), leafMat2);
        leaf.position.set(Math.cos(la) * 0.48, 2.15, Math.sin(la) * 0.48);
        leaf.rotation.z = -Math.cos(la) * 0.65; leaf.rotation.x = Math.sin(la) * 0.65;
        kg.add(leaf);
      }
      kg.add(pot, neck, lip, coconut);
      kalashas.push({ kg, ph: ap * 0.8 });
      kalashaRing.add(kg);
    }
    const parijataPetals = makeRisingParticles(95, 52, 18, 0xfef08a, 1.25, 505);
    parijataPetals.pts.position.y = 2.5;
    svarGrp.add(vimanaFleet, kalashaRing, parijataPetals.pts);

    registerAnim(5, (time, step) => {
      cloudOrbit.rotation.y += step * 0.14;
      clouds.forEach((c) => { c.cl.position.y = 0.8 + Math.sin(time * 1.3 + c.ph) * 0.9; });
      pralayWaveRim.position.y = 0.6 + Math.sin(time * 2.0) * 0.42;
      kalpaAura.scale.setScalar(1 + Math.sin(time * 2.2) * 0.08);
      kalpaAuraMat.opacity = 0.14 + Math.sin(time * 2.2) * 0.06;
      vimanas.forEach((vm) => {
        const ang = time * vm.spd + vm.ph;
        vm.vg.position.set(Math.cos(ang) * vm.r, Math.sin(time * 1.8 + vm.ph) * 2.2, Math.sin(ang) * vm.r);
        vm.vg.rotation.y = -ang;
      });
      kalashaRing.rotation.y += step * 0.42;
      kalashas.forEach((ap) => {
        ap.kg.position.y = Math.sin(time * 2.8 + ap.ph) * 0.55;
        ap.kg.rotation.y += step * 0.9;
      });
      parijataPetals.update(time);
    });

    orderedLayers.push({ idx: 5, grp: svarGrp });
    root.add(tag(svarGrp, 'lok-svar'));

    // =========================================================================
    // 6. BHUVAR LOK (Y = -13, R = 64) — MIST-VEILED PITRS & ANCESTOR LIGHT-WISPS
    // =========================================================================
    const bhuvarGrp = new THREE.Group();
    bhuvarGrp.position.y = -13;
    const bhuvarFloorMat = new THREE.MeshStandardMaterial({ map: starMistTex, emissive: 0x0f172a, emissiveIntensity: 0.16, roughness: 0.56 });
    const bhuvarDisc = new THREE.Mesh(new THREE.CylinderGeometry(64, 62.5, 2.6, 64), [silverMat, bhuvarFloorMat, marbleMat]);
    const bhuvarMistRing = new THREE.Mesh(
      new THREE.TorusGeometry(64.5, 1.6, 10, 64),
      new THREE.MeshBasicMaterial({ color: 0x94a3b8, transparent: true, opacity: 0.36, depthWrite: false })
    );
    bhuvarMistRing.rotation.x = Math.PI / 2; bhuvarMistRing.position.y = 1.4;
    bhuvarMistRing.userData.noHit = true;
    bhuvarGrp.add(bhuvarDisc, bhuvarMistRing);

    // Pitru-Loka Crescent Memorial Sanctuaries + 3D Sculpted Surya Narayana & Pitr-Devatas
    const bhuvarLotus = makeLotusPedestal(8.0, 12, goldLotusMat, silverMat);
    bhuvarLotus.position.set(0, 1.4, 0);
    const pitrSurya3D = makeSculpted3DCADStatue('./avatars/pitr_surya.jpg', 15.0, 16.0, { volumetric: true, reliefDepth: 1.75, haloColor: 0xfde68a, backColor: 0xd4a437 });
    pitrSurya3D.grp.position.set(0, 3.4, 0);
    bhuvarGrp.add(bhuvarLotus, pitrSurya3D.grp);
    for (let m = 0; m < 6; m++) {
      const a = (m / 6) * Math.PI * 2;
      const arch = new THREE.Mesh(new THREE.TorusGeometry(4.2, 0.45, 8, 22, Math.PI), silverMat);
      arch.position.set(Math.cos(a) * 32, 1.4, Math.sin(a) * 32);
      arch.rotation.y = -a + Math.PI / 2;
      bhuvarGrp.add(arch);
    }

    // Floating Luminous Ancestor Light-Wisps
    const wispGrp = new THREE.Group();
    wispGrp.position.y = 2.4;
    const wisps = [];
    const wispGeo = new THREE.SphereGeometry(0.85, 10, 8);
    const wispHaloGeo = new THREE.SphereGeometry(1.85, 10, 8);
    for (let w = 0; w < 24; w++) {
      const a = (w / 24) * Math.PI * 2 + seeded(w) * 0.4;
      const rr = 8 + seeded(w * 7.3) * 46;
      const wCol = w % 2 === 0 ? 0xbae6fd : 0xfef3c7;
      const core = new THREE.Mesh(wispGeo, new THREE.MeshStandardMaterial({ color: wCol, emissive: wCol, emissiveIntensity: 0.9 }));
      const halo = new THREE.Mesh(wispHaloGeo, new THREE.MeshBasicMaterial({ color: wCol, transparent: true, opacity: 0.22, depthWrite: false }));
      halo.userData.noHit = true;
      const holder = new THREE.Group();
      holder.position.set(Math.cos(a) * rr, 1.5 + seeded(w * 3.1) * 5.0, Math.sin(a) * rr);
      holder.add(core, halo);
      wisps.push({ holder, baseY: holder.position.y, ph: w * 0.9 });
      wispGrp.add(holder);
    }
    // Orbiting Sculpted Ekachakra Surya Ratha (7-Horse Solar Chariot) & Chandra Ratha (3-Horse Lunar Chariot)
    function makeSpokedWheel(radius, spokeCount, mat) {
      const wg = new THREE.Group();
      const rim = new THREE.Mesh(new THREE.TorusGeometry(radius, radius * 0.09, 8, 28), mat);
      const hub = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.22, radius * 0.22, radius * 0.28, 12), mat);
      hub.rotation.x = Math.PI / 2;
      wg.add(rim, hub);
      const spGeo = new THREE.BoxGeometry(radius * 0.08, radius * 1.92, radius * 0.08);
      for (let k = 0; k < spokeCount / 2; k++) {
        const sp = new THREE.Mesh(spGeo, mat);
        sp.rotation.z = (k / (spokeCount / 2)) * Math.PI;
        wg.add(sp);
      }
      return wg;
    }
    function makeCelestialSteed(coatMat, accentMat) {
      const h = new THREE.Group();
      const body = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.72, 1.85), coatMat);
      body.position.set(0, 1.15, 0);
      const neck = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.98, 0.56), coatMat);
      neck.position.set(0, 1.72, 0.85);
      neck.rotation.x = -0.45;
      const head = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.36, 0.76), coatMat);
      head.position.set(0, 2.08, 1.24);
      head.rotation.x = 0.28;
      const mane = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.78, 0.22), accentMat);
      mane.position.set(0, 1.84, 0.62);
      mane.rotation.x = -0.42;
      const tail = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.95, 6), accentMat);
      tail.position.set(0, 1.05, -1.16);
      tail.rotation.x = 0.85;
      h.add(body, neck, head, mane, tail);
      const legGeo = new THREE.BoxGeometry(0.18, 0.92, 0.18);
      const legs = [];
      [[-0.24, 0.64], [0.24, 0.64], [-0.24, -0.64], [0.24, -0.64]].forEach(([lx, lz]) => {
        const pivot = new THREE.Group();
        pivot.position.set(lx, 0.86, lz);
        const leg = new THREE.Mesh(legGeo, coatMat);
        leg.position.y = -0.44;
        pivot.add(leg);
        h.add(pivot);
        legs.push(pivot);
      });
      return { grp: h, legs };
    }

    function buildRathaChariot(opts) {
      const grp = new THREE.Group();
      const s = opts.scale || 1.0;
      const frameMat = opts.frameMat;
      const trimMat = opts.trimMat;
      const canopyMat = opts.canopyMat;
      // Curved golden/silver boat chassis + raised prow
      const base = new THREE.Mesh(new THREE.BoxGeometry(4.2 * s, 0.75 * s, 5.2 * s), frameMat);
      base.position.y = 1.65 * s;
      const prow = new THREE.Mesh(new THREE.ConeGeometry(2.2 * s, 2.2 * s, 4), trimMat);
      prow.rotation.x = Math.PI / 2;
      prow.rotation.y = Math.PI / 4;
      prow.scale.set(1.0, 1.0, 0.42);
      prow.position.set(0, 1.75 * s, 3.2 * s);
      grp.add(base, prow);
      // Side rails & 4 canopy pillars
      [-1.95 * s, 1.95 * s].forEach((rx) => {
        const rail = new THREE.Mesh(new THREE.BoxGeometry(0.24 * s, 0.95 * s, 4.8 * s), trimMat);
        rail.position.set(rx, 2.45 * s, 0);
        grp.add(rail);
      });
      [[-1.6 * s, -1.6 * s], [1.6 * s, -1.6 * s], [-1.6 * s, 1.2 * s], [1.6 * s, 1.2 * s]].forEach(([px, pz]) => {
        const col = new THREE.Mesh(new THREE.CylinderGeometry(0.16 * s, 0.20 * s, 3.2 * s, 8), trimMat);
        col.position.set(px, 3.6 * s, pz);
        grp.add(col);
      });
      // Sculpted Shikhara canopy + kalash
      const roof = new THREE.Mesh(shikharaDomeGeo, canopyMat);
      roof.scale.set(2.2 * s, 1.85 * s, 2.2 * s);
      roof.position.set(0, 5.1 * s, -0.2 * s);
      const kal = new THREE.Mesh(new THREE.ConeGeometry(0.28 * s, 1.2 * s, 8), trimMat);
      kal.position.set(0, 7.6 * s, -0.2 * s);
      // Glowing celestial halo behind seat
      const halo = new THREE.Mesh(new THREE.TorusGeometry(2.3 * s, 0.22 * s, 10, 36), opts.haloMat);
      halo.position.set(0, 4.2 * s, -1.9 * s);
      const core = new THREE.Mesh(new THREE.SphereGeometry(1.05 * s, 16, 12), opts.haloMat);
      core.position.set(0, 3.4 * s, -0.6 * s);
      // Aruna / Sarathi charioteer silhouette
      const driver = new THREE.Mesh(new THREE.CylinderGeometry(0.32 * s, 0.42 * s, 1.65 * s, 8), opts.driverMat);
      driver.position.set(0, 2.8 * s, 1.15 * s);
      const dHead = new THREE.Mesh(new THREE.SphereGeometry(0.30 * s, 10, 8), opts.driverMat);
      dHead.position.set(0, 3.85 * s, 1.15 * s);
      grp.add(roof, kal, halo, core, driver, dHead);

      // Spoked wheel(s)
      const wheels = [];
      if (opts.singleWheel) {
        const w = makeSpokedWheel(2.35 * s, 12, trimMat);
        w.rotation.y = Math.PI / 2;
        w.position.set(0, 1.75 * s, -0.1 * s);
        grp.add(w);
        wheels.push(w);
      } else {
        [-2.25 * s, 2.25 * s].forEach((wx) => {
          const w = makeSpokedWheel(1.55 * s, 8, trimMat);
          w.rotation.y = Math.PI / 2;
          w.position.set(wx, 1.55 * s, -0.2 * s);
          grp.add(w);
          wheels.push(w);
        });
      }

      // Harnessed steeds fanned out in front (+Z forward)
      const steeds = [];
      const count = opts.steedCount || 7;
      const spread = (count - 1) * 0.92 * s;
      const beam = new THREE.Mesh(new THREE.BoxGeometry(spread + 0.6 * s, 0.16 * s, 0.2 * s), trimMat);
      beam.position.set(0, 1.55 * s, 4.9 * s);
      grp.add(beam);
      for (let i = 0; i < count; i++) {
        const fx = count === 1 ? 0 : (i / (count - 1) - 0.5) * spread;
        const st = makeCelestialSteed(opts.steedMat, trimMat);
        const arcZ = 6.2 * s + Math.cos((i / Math.max(1, count - 1) - 0.5) * Math.PI) * 0.9 * s;
        st.grp.scale.setScalar(0.95 * s);
        st.grp.position.set(fx, 0.0, arcZ);
        grp.add(st.grp);
        steeds.push({ ...st, ph: i * 0.82 });
        // Golden rein connecting chariot beam to steed collar
        const rein = new THREE.Mesh(new THREE.CylinderGeometry(0.04 * s, 0.04 * s, 3.6 * s, 4), trimMat);
        rein.rotation.x = Math.PI / 2;
        rein.position.set(fx * 0.65, 2.25 * s, 3.9 * s);
        grp.add(rein);
      }
      return { grp, wheels, steeds, halo };
    }

    const sunSteedMat = new THREE.MeshStandardMaterial({ color: 0xfffbeb, emissive: 0xfde68a, emissiveIntensity: 0.28, roughness: 0.35 });
    const sunHaloMat = new THREE.MeshStandardMaterial({ color: 0xfde047, emissive: 0xf59e0b, emissiveIntensity: 0.95, roughness: 0.15 });
    const moonSteedMat = new THREE.MeshStandardMaterial({ color: 0xf0f9ff, emissive: 0xbae6fd, emissiveIntensity: 0.28, roughness: 0.32 });
    const moonHaloMat = new THREE.MeshStandardMaterial({ color: 0xe0f2fe, emissive: 0x7dd3fc, emissiveIntensity: 0.85, roughness: 0.15 });
    const crimsonVelvetMat = new THREE.MeshStandardMaterial({ color: 0x991b1b, emissive: 0x450a0a, emissiveIntensity: 0.18, roughness: 0.55 });

    const sunRatha = buildRathaChariot({
      scale: 0.82, singleWheel: true, steedCount: 7,
      frameMat: goldMat, trimMat: brightGoldMat, canopyMat: ornateGoldenDomeMat,
      haloMat: sunHaloMat, driverMat: crimsonVelvetMat, steedMat: sunSteedMat
    });
    const moonRatha = buildRathaChariot({
      scale: 0.72, singleWheel: false, steedCount: 3,
      frameMat: silverMat, trimMat: silverMat, canopyMat: silverMat,
      haloMat: moonHaloMat, driverMat: marbleMat, steedMat: moonSteedMat
    });
    const constellationRing = new THREE.Mesh(new THREE.TorusGeometry(46, 0.25, 8, 64), new THREE.MeshBasicMaterial({ color: 0xbae6fd, transparent: true, opacity: 0.45 }));
    constellationRing.rotation.x = Math.PI / 2; constellationRing.position.y = 9.5;
    bhuvarGrp.add(sunRatha.grp, moonRatha.grp, constellationRing);

    const bhuvarDust = makeRisingParticles(90, 56, 12, 0xe2e8f0, 1.1, 606);
    bhuvarDust.pts.position.y = 1.6;
    bhuvarGrp.add(wispGrp, bhuvarDust.pts);

    function animateRatha(ratha, time, step, ang, radius, yBase) {
      ratha.grp.position.set(Math.cos(ang) * radius, yBase, Math.sin(ang) * radius);
      // Tangent heading along counter-clockwise circle so steeds (+Z local) advance head-first!
      ratha.grp.rotation.y = -ang;
      ratha.wheels.forEach((w) => { w.rotation.x += step * 2.4; });
      ratha.halo.rotation.z += step * 0.7;
      ratha.steeds.forEach((st) => {
        st.legs[0].rotation.x = Math.sin(time * 6.5 + st.ph) * 0.55;
        st.legs[1].rotation.x = Math.sin(time * 6.5 + st.ph + Math.PI) * 0.55;
        st.legs[2].rotation.x = Math.sin(time * 6.5 + st.ph + Math.PI * 0.6) * 0.50;
        st.legs[3].rotation.x = Math.sin(time * 6.5 + st.ph + Math.PI * 1.6) * 0.50;
        st.grp.position.y = Math.abs(Math.sin(time * 6.5 + st.ph)) * 0.28;
      });
    }

    registerAnim(6, (time, step) => {
      wispGrp.rotation.y += step * 0.16;
      wisps.forEach((w) => {
        w.holder.position.y = w.baseY + Math.sin(time * 1.7 + w.ph) * 1.25;
      });
      animateRatha(sunRatha, time, step, time * 0.42, 46, 8.2 + Math.sin(time * 1.2) * 0.9);
      animateRatha(moonRatha, time, step, time * 0.42 + Math.PI, 46, 8.2 + Math.cos(time * 1.2) * 0.9);
      constellationRing.rotation.z += step * 0.15;
      bhuvarDust.update(time);
    });

    orderedLayers.push({ idx: 6, grp: bhuvarGrp });
    root.add(tag(bhuvarGrp, 'lok-bhuvar'));

    // =========================================================================
    // 7. PRUTHVI / BHU LOK (Y = -25, R = 70) — OUR SOLAR SYSTEM, EARTH, MOON,
    //    ALL 8 PLANETS (JUPITER, SATURN RINGS, ETC.) & MILKY WAY UNIVERSE
    //    (Framed inside the Champagne-Gold Saptadweepa Rim)
    // =========================================================================
    const bhuGrp = new THREE.Group();
    bhuGrp.position.y = -25;

    const champagneGoldMat = new THREE.MeshStandardMaterial({
      map: goldTex, color: 0xd4af37, emissive: 0x78350f, emissiveIntensity: 0.16, roughness: 0.28, metalness: 0.78
    });
    const deepSpaceDiscMat = new THREE.MeshStandardMaterial({
      color: 0x050914, emissive: 0x030712, emissiveIntensity: 0.22, roughness: 0.85, metalness: 0.15
    });
    const bhuDisc = new THREE.Mesh(
      new THREE.CylinderGeometry(70, 68, 3.6, 72),
      [champagneGoldMat, deepSpaceDiscMat, champagneGoldMat]
    );
    const bhuOuterHalo = new THREE.Mesh(new THREE.TorusGeometry(72.2, 1.35, 12, 72), champagneGoldMat);
    bhuOuterHalo.rotation.x = Math.PI / 2;
    bhuGrp.add(bhuDisc, bhuOuterHalo);

    function makePlanetTex(kind) {
      const c = document.createElement('canvas');
      c.width = 512; c.height = 256;
      const ctx = c.getContext('2d');
      if (kind === 'sun') {
        const g = ctx.createLinearGradient(0, 0, 0, 256);
        g.addColorStop(0, '#fef08a'); g.addColorStop(0.5, '#f97316'); g.addColorStop(1, '#fde047');
        ctx.fillStyle = g; ctx.fillRect(0, 0, 512, 256);
        for (let i = 0; i < 220; i++) {
          ctx.fillStyle = i % 2 ? 'rgba(255,251,235,0.35)' : 'rgba(220,38,38,0.28)';
          ctx.beginPath();
          ctx.arc(seeded(i * 3.1) * 512, seeded(i * 7.3) * 256, 6 + seeded(i * 2.1) * 24, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (kind === 'earth') {
        const og = ctx.createLinearGradient(0, 0, 0, 256);
        og.addColorStop(0, '#e0f2fe'); og.addColorStop(0.09, '#0369a1');
        og.addColorStop(0.5, '#075985'); og.addColorStop(0.91, '#0369a1'); og.addColorStop(1, '#f8fafc');
        ctx.fillStyle = og; ctx.fillRect(0, 0, 512, 256);
        const blobs = [
          [110, 88, 42, 34, '#228b3e'], [140, 148, 28, 38, '#16a34a'],
          [265, 92, 58, 38, '#15803d'], [255, 138, 34, 42, '#ca8a04'],
          [340, 102, 64, 34, '#166534'], [385, 168, 30, 22, '#b45309']
        ];
        blobs.forEach(([x, y, rx, ry, col]) => {
          ctx.fillStyle = col;
          ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0.25, 0, Math.PI * 2); ctx.fill();
        });
        for (let i = 0; i < 95; i++) {
          ctx.fillStyle = 'rgba(255,255,255,0.42)';
          ctx.beginPath();
          ctx.ellipse(seeded(i * 5.7) * 512, 24 + seeded(i * 9.1) * 208, 12 + seeded(i * 2.3) * 32, 4 + seeded(i * 4.1) * 9, 0.1, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (kind === 'moon') {
        ctx.fillStyle = '#cbd5e1'; ctx.fillRect(0, 0, 512, 256);
        for (let i = 0; i < 120; i++) {
          ctx.fillStyle = i % 3 === 0 ? 'rgba(71,85,105,0.42)' : 'rgba(148,163,184,0.35)';
          ctx.beginPath();
          ctx.arc(seeded(i * 4.7) * 512, seeded(i * 8.9) * 256, 3 + seeded(i * 1.9) * 16, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (kind === 'jupiter') {
        const bands = ['#d97706', '#fef3c7', '#b45309', '#fed7aa', '#9a3412', '#fde68a', '#c2410c', '#fff7ed', '#b45309', '#fed7aa'];
        bands.forEach((b, idx) => {
          ctx.fillStyle = b;
          ctx.fillRect(0, (idx / bands.length) * 256, 512, 256 / bands.length + 2);
        });
        ctx.fillStyle = '#dc2626';
        ctx.beginPath(); ctx.ellipse(310, 152, 34, 20, 0.08, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#fed7aa'; ctx.lineWidth = 4; ctx.stroke();
      } else if (kind === 'saturn') {
        const bands = ['#fde68a', '#d4af37', '#fef3c7', '#b45309', '#fde68a', '#e5c158', '#d97706', '#fef9c3'];
        bands.forEach((b, idx) => {
          ctx.fillStyle = b;
          ctx.fillRect(0, (idx / bands.length) * 256, 512, 256 / bands.length + 2);
        });
      } else if (kind === 'mars') {
        ctx.fillStyle = '#b91c1c'; ctx.fillRect(0, 0, 512, 256);
        for (let i = 0; i < 80; i++) {
          ctx.fillStyle = i % 2 ? 'rgba(234,88,12,0.45)' : 'rgba(124,45,18,0.45)';
          ctx.beginPath(); ctx.ellipse(seeded(i * 3.3) * 512, seeded(i * 6.7) * 256, 18, 10, 0.2, 0, Math.PI * 2); ctx.fill();
        }
        ctx.fillStyle = '#f8fafc'; ctx.fillRect(0, 0, 512, 16); ctx.fillRect(0, 240, 512, 16);
      } else if (kind === 'neptune') {
        const g = ctx.createLinearGradient(0, 0, 0, 256);
        g.addColorStop(0, '#1d4ed8'); g.addColorStop(0.5, '#0284c7'); g.addColorStop(1, '#1e3a8a');
        ctx.fillStyle = g; ctx.fillRect(0, 0, 512, 256);
        ctx.fillStyle = 'rgba(186,230,253,0.38)'; ctx.fillRect(0, 96, 512, 14); ctx.fillRect(0, 154, 512, 10);
      } else if (kind === 'uranus') {
        const g = ctx.createLinearGradient(0, 0, 0, 256);
        g.addColorStop(0, '#67e8f9'); g.addColorStop(0.5, '#22d3ee'); g.addColorStop(1, '#0891b2');
        ctx.fillStyle = g; ctx.fillRect(0, 0, 512, 256);
      } else {
        ctx.fillStyle = kind === 'venus' ? '#d97706' : '#94a3b8';
        ctx.fillRect(0, 0, 512, 256);
        for (let i = 0; i < 60; i++) {
          ctx.fillStyle = kind === 'venus' ? 'rgba(254,240,138,0.35)' : 'rgba(71,85,105,0.4)';
          ctx.beginPath(); ctx.arc(seeded(i * 2.9) * 512, seeded(i * 5.1) * 256, 8 + seeded(i * 1.7) * 14, 0, Math.PI * 2); ctx.fill();
        }
      }
      const t = new THREE.CanvasTexture(c);
      t.anisotropy = 4;
      return t;
    }

    // Reusable 3D Spiral Galaxy Builder (Milky Way, Andromeda, Whirlpool, Triangulum, Sombrero & Deep-Space Clusters)
    function makeSpiralGalaxy(opts) {
      const g = new THREE.Group();
      const count = opts.count || 600;
      const radius = opts.radius || 22;
      const arms = opts.arms || 4;
      const spinFactor = opts.spin || 0.16;
      const seedOff = opts.seed || 1;
      const c0 = new THREE.Color(opts.coreCol || 0xfef08a);
      const c1 = new THREE.Color(opts.armCol1 || 0x38bdf8);
      const c2 = new THREE.Color(opts.armCol2 || 0xc084fc);
      const pos = new Float32Array(count * 3);
      const col = new Float32Array(count * 3);
      for (let i = 0; i < count; i++) {
        const arm = i % arms;
        const t = Math.pow(seeded(seedOff + i * 3.7), 0.78);
        const dist = 1.2 + t * radius;
        const ang = dist * spinFactor + (arm * Math.PI * 2) / arms + (seeded(seedOff + i * 9.3) - 0.5) * (0.45 + t * 0.45);
        pos[i * 3] = Math.cos(ang) * dist;
        pos[i * 3 + 1] = (seeded(seedOff + i * 5.1) - 0.5) * (3.2 * (1 - t * 0.75));
        pos[i * 3 + 2] = Math.sin(ang) * dist;
        const cc = t < 0.25 ? c0 : (arm % 2 === 0 ? c1 : c2);
        col[i * 3] = cc.r; col[i * 3 + 1] = cc.g; col[i * 3 + 2] = cc.b;
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
      const pts = new THREE.Points(
        geo,
        new THREE.PointsMaterial({ size: opts.ptSize || 1.35, vertexColors: true, transparent: true, opacity: 0.9, depthWrite: false, blending: THREE.AdditiveBlending })
      );
      const coreGlow = new THREE.Mesh(
        new THREE.SphereGeometry(radius * 0.13, 14, 12),
        new THREE.MeshBasicMaterial({ color: opts.coreCol || 0xfef08a, transparent: true, opacity: 0.42, depthWrite: false, blending: THREE.AdditiveBlending })
      );
      coreGlow.userData.noHit = true;
      g.add(pts, coreGlow);
      return { grp: g, pts, speed: opts.speed || 0.08 };
    }

    // 1. Milky Way Galaxy (Centered around our Solar System!)
    const universeGalaxies = [];
    const milkyWay = makeSpiralGalaxy({ count: 950, radius: 34, arms: 4, spin: 0.12, coreCol: 0xfef08a, armCol1: 0x38bdf8, armCol2: 0x93c5fd, ptSize: 1.4, speed: 0.045, seed: 10 });
    milkyWay.grp.position.set(0, 6.5, 0);
    bhuGrp.add(milkyWay.grp);
    universeGalaxies.push(milkyWay);

    // 2. Andromeda Galaxy (M31 — Grand Tilted Violet-Gold Spiral)
    const andromeda = makeSpiralGalaxy({ count: 760, radius: 24, arms: 3, spin: 0.17, coreCol: 0xfde68a, armCol1: 0xc084fc, armCol2: 0x818cf8, ptSize: 1.35, speed: -0.06, seed: 210 });
    andromeda.grp.position.set(36, 15, -26);
    andromeda.grp.rotation.set(0.46, 0.2, -0.28);
    bhuGrp.add(andromeda.grp);
    universeGalaxies.push(andromeda);

    // 3. Whirlpool Galaxy (M51 — Sapphire & Magenta Twin-Arm Spiral)
    const whirlpool = makeSpiralGalaxy({ count: 560, radius: 18, arms: 2, spin: 0.24, coreCol: 0xfef08a, armCol1: 0xf472b6, armCol2: 0x38bdf8, ptSize: 1.3, speed: 0.09, seed: 420 });
    whirlpool.grp.position.set(-38, 17, -26);
    whirlpool.grp.rotation.set(-0.34, 0.4, 0.22);
    bhuGrp.add(whirlpool.grp);
    universeGalaxies.push(whirlpool);

    // 4. Triangulum Galaxy (M33 — Cyan-Pearl Spiral)
    const triangulum = makeSpiralGalaxy({ count: 480, radius: 16, arms: 3, spin: 0.19, coreCol: 0xe0f2fe, armCol1: 0x22d3ee, armCol2: 0x60a5fa, ptSize: 1.25, speed: 0.075, seed: 630 });
    triangulum.grp.position.set(40, 11, 28);
    triangulum.grp.rotation.set(0.28, -0.3, 0.35);
    bhuGrp.add(triangulum.grp);
    universeGalaxies.push(triangulum);

    // 5. Sombrero Galaxy (M104 — Edge-On Golden Luminous Halo Disc)
    const sombrero = makeSpiralGalaxy({ count: 460, radius: 16, arms: 2, spin: 0.22, coreCol: 0xfef3c7, armCol1: 0xfbbf24, armCol2: 0xfde68a, ptSize: 1.25, speed: -0.08, seed: 840 });
    sombrero.grp.position.set(-40, 13, 30);
    sombrero.grp.rotation.set(1.18, 0.35, -0.25);
    bhuGrp.add(sombrero.grp);
    universeGalaxies.push(sombrero);

    // 6. Deep-Space Nebula Clouds & 10 Distant Mini-Galaxies + Cosmic Web Filaments
    const nebulaSpecs = [
      { pos: [20, 9, -46], r: 9.5, col: 0x6366f1 },
      { pos: [-22, 11, -48], r: 8.5, col: 0xec4899 },
      { pos: [52, 8, 2], r: 9.0, col: 0x06b6d4 },
      { pos: [-52, 10, 4], r: 8.8, col: 0x8b5cf6 },
      { pos: [4, 8, 50], r: 10.0, col: 0x3b82f6 }
    ];
    nebulaSpecs.forEach((nb, idx) => {
      const cloud = new THREE.Mesh(
        new THREE.SphereGeometry(nb.r, 14, 12),
        new THREE.MeshBasicMaterial({ color: nb.col, transparent: true, opacity: 0.10, depthWrite: false, blending: THREE.AdditiveBlending })
      );
      cloud.scale.set(1.4, 0.45, 1.2);
      cloud.position.set(nb.pos[0], nb.pos[1], nb.pos[2]);
      cloud.userData.noHit = true;
      bhuGrp.add(cloud);

      const miniGal = makeSpiralGalaxy({ count: 160, radius: 7.5, arms: 2, spin: 0.28, coreCol: 0xfef08a, armCol1: nb.col, armCol2: 0xe0f2fe, ptSize: 1.0, speed: (idx % 2 ? 0.1 : -0.1), seed: 1000 + idx * 91 });
      miniGal.grp.position.set(nb.pos[0], nb.pos[1], nb.pos[2]);
      miniGal.grp.rotation.set(0.5 + idx * 0.25, idx * 0.7, -0.3);
      bhuGrp.add(miniGal.grp);
      universeGalaxies.push(miniGal);
    });

    // Subtle Cosmic Web Filaments linking the Local Group Galaxies
    const webPts = [
      [0, 6.5, 0], [36, 15, -26],
      [0, 6.5, 0], [-38, 17, -26],
      [0, 6.5, 0], [40, 11, 28],
      [0, 6.5, 0], [-40, 13, 30],
      [36, 15, -26], [20, 9, -46],
      [-38, 17, -26], [-22, 11, -48]
    ];
    const webPos = new Float32Array(webPts.length * 3);
    webPts.forEach((p, i) => { webPos[i * 3] = p[0]; webPos[i * 3 + 1] = p[1]; webPos[i * 3 + 2] = p[2]; });
    const webGeo = new THREE.BufferGeometry();
    webGeo.setAttribute('position', new THREE.BufferAttribute(webPos, 3));
    const cosmicWeb = new THREE.LineSegments(
      webGeo,
      new THREE.LineBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.16, depthWrite: false })
    );
    bhuGrp.add(cosmicWeb);

    // Classical Saptadweepa & Golden Mount Meru Mandala Disc (K7-HEAD, Nano Banana 1024px) beneath the Solar System
    const saptadweepaTex = new THREE.TextureLoader().load('./kshar-tex/k7_pruthvi_earth.jpg');
    saptadweepaTex.encoding = THREE.sRGBEncoding;
    const saptadweepaDisc = new THREE.Mesh(
      new THREE.CircleGeometry(34, 64),
      new THREE.MeshStandardMaterial({
        map: saptadweepaTex,
        emissive: 0x1e293b,
        emissiveIntensity: 0.14,
        roughness: 0.55,
        metalness: 0.18,
        polygonOffset: true,
        polygonOffsetFactor: -1
      })
    );
    saptadweepaDisc.rotation.x = -Math.PI / 2;
    saptadweepaDisc.position.y = 2.0;
    const saptadweepaRim = new THREE.Mesh(new THREE.TorusGeometry(34.3, 0.45, 8, 64), brightGoldMat);
    saptadweepaRim.rotation.x = Math.PI / 2;
    saptadweepaRim.position.y = 2.1;
    bhuGrp.add(saptadweepaDisc, saptadweepaRim);

    // Our Solar System nestled cleanly at the luminous heart of the Milky Way!
    const solarSystemGrp = new THREE.Group();
    solarSystemGrp.position.y = 13.5;
    solarSystemGrp.scale.setScalar(0.52);
    bhuGrp.add(solarSystemGrp);

    const sunMesh = new THREE.Mesh(
      new THREE.SphereGeometry(6.8, 32, 24),
      new THREE.MeshBasicMaterial({ map: makePlanetTex('sun') })
    );
    const sunCorona = new THREE.Mesh(
      new THREE.SphereGeometry(8.8, 24, 18),
      new THREE.MeshBasicMaterial({ color: 0xf59e0b, transparent: true, opacity: 0.22, depthWrite: false, blending: THREE.AdditiveBlending })
    );
    sunCorona.userData.noHit = true;
    const solarLight = new THREE.PointLight(0xfff7ed, 1.35, 160);
    solarSystemGrp.add(sunMesh, sunCorona, solarLight);

    const planetDefs = [
      { id: 'mercury', r: 1.15, dist: 12.5, spd: 0.95, ph: 0.4,  tex: 'mercury' },
      { id: 'venus',   r: 1.85, dist: 17.5, spd: 0.68, ph: 2.1,  tex: 'venus' },
      { id: 'earth',   r: 3.35, dist: 25.0, spd: 0.46, ph: 0.0,  tex: 'earth', hasMoon: true },
      { id: 'mars',    r: 2.05, dist: 32.5, spd: 0.36, ph: 4.1,  tex: 'mars' },
      { id: 'jupiter', r: 5.5,  dist: 43.5, spd: 0.22, ph: 2.55, tex: 'jupiter' },
      { id: 'saturn',  r: 4.5,  dist: 54.5, spd: 0.16, ph: 5.5,  tex: 'saturn', hasRings: true },
      { id: 'uranus',  r: 2.7,  dist: 62.5, spd: 0.11, ph: 1.4,  tex: 'uranus' },
      { id: 'neptune', r: 2.6,  dist: 68.5, spd: 0.08, ph: 3.6,  tex: 'neptune' }
    ];
    const solarPlanets = [];
    let earthMoonPivot = null;

    planetDefs.forEach((p) => {
      const orbitRing = new THREE.Mesh(
        new THREE.TorusGeometry(p.dist, 0.16, 6, 84),
        new THREE.MeshBasicMaterial({ color: p.id === 'earth' ? 0x38bdf8 : 0x64748b, transparent: true, opacity: p.id === 'earth' ? 0.55 : 0.28 })
      );
      orbitRing.rotation.x = Math.PI / 2;
      orbitRing.userData.noHit = true;
      solarSystemGrp.add(orbitRing);

      const pivot = new THREE.Group();
      pivot.rotation.y = p.ph;
      const mesh = new THREE.Mesh(
        new THREE.SphereGeometry(p.r, 28, 22),
        new THREE.MeshStandardMaterial({ map: makePlanetTex(p.tex), roughness: 0.58, metalness: 0.08 })
      );
      mesh.position.set(p.dist, 0, 0);
      pivot.add(mesh);

      if (p.hasMoon) {
        const atmo = new THREE.Mesh(
          new THREE.SphereGeometry(p.r * 1.12, 24, 18),
          new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.18, depthWrite: false, blending: THREE.AdditiveBlending })
        );
        atmo.userData.noHit = true;
        mesh.add(atmo);
        earthMoonPivot = new THREE.Group();
        const moonMesh = new THREE.Mesh(
          new THREE.SphereGeometry(1.0, 18, 14),
          new THREE.MeshStandardMaterial({ map: makePlanetTex('moon'), roughness: 0.82 })
        );
        moonMesh.position.set(5.6, 0.8, 0);
        earthMoonPivot.add(moonMesh);
        mesh.add(earthMoonPivot);
      }

      if (p.hasRings) {
        const ringGeo = new THREE.RingGeometry(p.r * 1.32, p.r * 2.28, 48);
        const rc = document.createElement('canvas'); rc.width = 256; rc.height = 32;
        const rctx = rc.getContext('2d');
        const rg = rctx.createLinearGradient(0, 0, 256, 0);
        rg.addColorStop(0, 'rgba(212,175,55,0.1)'); rg.addColorStop(0.25, 'rgba(253,230,138,0.85)');
        rg.addColorStop(0.58, 'rgba(180,83,9,0.75)'); rg.addColorStop(0.64, 'rgba(0,0,0,0.08)');
        rg.addColorStop(0.75, 'rgba(254,243,199,0.82)'); rg.addColorStop(1, 'rgba(212,175,55,0.05)');
        rctx.fillStyle = rg; rctx.fillRect(0, 0, 256, 32);
        const satRing = new THREE.Mesh(
          ringGeo,
          new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(rc), transparent: true, opacity: 0.88, side: THREE.DoubleSide })
        );
        satRing.rotation.x = Math.PI / 2 - 0.45;
        mesh.add(satRing);
      }

      solarSystemGrp.add(pivot);
      solarPlanets.push({ pivot, mesh, spd: p.spd });
    });

    const astPos = new Float32Array(200 * 3);
    for (let i = 0; i < 200; i++) {
      const a = (i / 200) * Math.PI * 2 + seeded(i * 4.1) * 0.2;
      const r = 36.2 + seeded(i * 7.7) * 3.6;
      astPos[i * 3] = Math.cos(a) * r;
      astPos[i * 3 + 1] = (seeded(i * 2.3) - 0.5) * 1.8;
      astPos[i * 3 + 2] = Math.sin(a) * r;
    }
    const astGeo = new THREE.BufferGeometry();
    astGeo.setAttribute('position', new THREE.BufferAttribute(astPos, 3));
    const asteroidBelt = new THREE.Points(astGeo, new THREE.PointsMaterial({ color: 0x94a3b8, size: 0.9, transparent: true, opacity: 0.8 }));
    solarSystemGrp.add(asteroidBelt);

    registerAnim(7, (time, step) => {
      sunMesh.rotation.y += step * 0.25;
      sunCorona.scale.setScalar(1 + Math.sin(time * 2.4) * 0.045);
      universeGalaxies.forEach((g) => { g.pts.rotation.y += step * g.speed; });
      asteroidBelt.rotation.y += step * 0.09;
      solarPlanets.forEach((sp) => {
        sp.pivot.rotation.y += step * sp.spd * 0.45;
        sp.mesh.rotation.y += step * 0.65;
      });
      if (earthMoonPivot) earthMoonPivot.rotation.y += step * 1.4;
    });

    orderedLayers.push({ idx: 7, grp: bhuGrp });
    root.add(tag(bhuGrp, 'lok-bhu'));

    // =========================================================================
    // 8. ATAL (Y = -39, R = 64) — BALASURA JEWELED MAYA CITADEL (BILA-SVARGA)
    // =========================================================================
    const atalGrp = new THREE.Group();
    atalGrp.position.y = -39;
    const atalMosaicTex = makeTex(THREE, 512, 4, 4, (ctx, s) => {
      // Royal Bila-svarga Obsidian-Ruby & Inlaid Gold Palatial Mosaic (ZERO volcanic lava!)
      ctx.fillStyle = '#1f0814';
      ctx.fillRect(0, 0, s, s);
      const cells = 4, step = s / cells;
      for (let r = 0; r < cells; r++) {
        for (let c = 0; c < cells; c++) {
          const x = c * step, y = r * step;
          ctx.fillStyle = (r + c) % 2 === 0 ? '#2d0a1e' : '#3d0c24';
          ctx.fillRect(x + 3, y + 3, step - 6, step - 6);
          ctx.strokeStyle = 'rgba(212, 175, 55, 0.55)';
          ctx.lineWidth = 2;
          ctx.strokeRect(x + 4, y + 4, step - 8, step - 8);
          ctx.beginPath();
          ctx.moveTo(x + step * 0.5, y + 12);
          ctx.lineTo(x + step - 12, y + step * 0.5);
          ctx.lineTo(x + step * 0.5, y + step - 12);
          ctx.lineTo(x + 12, y + step * 0.5);
          ctx.closePath();
          ctx.fillStyle = 'rgba(190, 24, 93, 0.35)';
          ctx.fill();
          ctx.strokeStyle = 'rgba(245, 198, 72, 0.65)';
          ctx.lineWidth = 1.5;
          ctx.stroke();
        }
      }
    });
    // Procedural Stand-In PBR Texture Loader (THREE.sRGBEncoding + RepeatWrapping)
    function loadStandinTileTex(path, rx, ry, isColor) {
      const t = new THREE.TextureLoader().load(path);
      t.wrapS = THREE.RepeatWrapping;
      t.wrapT = THREE.RepeatWrapping;
      t.repeat.set(rx, ry);
      if (isColor) t.encoding = THREE.sRGBEncoding;
      return t;
    }
    const atalCitadelTex = loadStandinTileTex('./kshar-tex/k8_atal_citadel.jpg', 3, 2, true);
    const atalCitadelNrm = loadStandinTileTex('./kshar-tex/k8_atal_citadel_nrm.jpg', 3, 2, false);
    const basaltMat = new THREE.MeshStandardMaterial({
      map: atalCitadelTex,
      normalMap: atalCitadelNrm,
      normalScale: new THREE.Vector2(0.75, 0.75),
      color: 0xffffff,
      roughness: 0.42,
      metalness: 0.36
    });
    const atalFloorTex = loadStandinTileTex('./kshar-tex/k8_atal_citadel.jpg', 6, 6, true);
    const atalFloorMat = new THREE.MeshStandardMaterial({ map: atalFloorTex, emissive: 0x4c0519, emissiveIntensity: 0.22, roughness: 0.34, metalness: 0.38 });
    const atalDisc = new THREE.Mesh(new THREE.CylinderGeometry(64, 62, 3.0, 60), [basaltMat, atalFloorMat, basaltMat]);
    atalGrp.add(atalDisc);

    // Authentic Indian Dharmic Sacred Temple Emblem Shrine Builder (ZERO primitive toy humanoids!)
    // - 'simhasan'  (8. Atal): Carved Obsidian & Gold Sovereign Simhasan Throne, Royal Chatra Umbrella & Sapphire Maya-Chintamani Jewel
    // - 'sriyantra' (11. Talatal): Sacred 3D Stepped Pyramidal Golden Meru Sri-Yantra on Carved Lotus Pedestal with Brass Kuthuvilakku Lamps
    // - 'astravedi' (13. Rasatal): Carved Red-Sandstone & Gold Kshatriya Astra-Vedi (Sacred Gada Mace, Embossed Dhal Shield & Temple Torana)
    function makeDharmicEmblemShrine(kind, scale) {
      const s = scale || 1.0;
      const g = new THREE.Group();
      const gemMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.85, roughness: 0.12, metalness: 0.35 });
      const silkMat = new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.52, metalness: 0.16, side: THREE.DoubleSide });

      // Stepped Carved Lotus Temple Plinth (universal Indian temple architecture)
      const step1 = new THREE.Mesh(new THREE.CylinderGeometry(5.2 * s, 5.8 * s, 0.65 * s, 24), darkSlateMat);
      step1.position.y = 0.32 * s;
      const step2 = new THREE.Mesh(new THREE.CylinderGeometry(4.2 * s, 4.7 * s, 0.75 * s, 24), goldMat);
      step2.position.y = 1.02 * s;
      g.add(step1, step2);
      for (let lp = 0; lp < 16; lp++) {
        const la = (lp / 16) * Math.PI * 2;
        const pet = new THREE.Mesh(new THREE.ConeGeometry(0.58 * s, 1.25 * s, 6), brightGoldMat);
        pet.scale.set(1.0, 0.9, 0.36);
        pet.position.set(Math.cos(la) * 4.05 * s, 1.38 * s, Math.sin(la) * 4.05 * s);
        pet.rotation.z = -Math.cos(la) * 0.68; pet.rotation.x = Math.sin(la) * 0.68;
        g.add(pet);
      }

      // Flanking Traditional Brass Kuthuvilakku Temple Oil Lamps
      [-4.6, 4.6].forEach((lx) => {
        const lBase = new THREE.Mesh(new THREE.CylinderGeometry(0.55 * s, 0.78 * s, 0.35 * s, 10), brightGoldMat);
        lBase.position.set(lx * s, 0.18 * s, 2.2 * s);
        const lShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.14 * s, 0.22 * s, 2.6 * s, 8), brightGoldMat);
        lShaft.position.set(lx * s, 1.55 * s, 2.2 * s);
        const lBowl = new THREE.Mesh(new THREE.CylinderGeometry(0.68 * s, 0.22 * s, 0.35 * s, 10), brightGoldMat);
        lBowl.position.set(lx * s, 2.95 * s, 2.2 * s);
        const lFlame = makeFlameCluster(0.45 * s, 0xf97316, 0xfef08a);
        lFlame.position.set(lx * s, 3.15 * s, 2.2 * s);
        g.add(lBase, lShaft, lBowl, lFlame);
      });

      if (kind === 'sriyantra') {
        // Authentic 3D Stepped Pyramidal Golden Meru Sri-Yantra (Sacred Geometry Emblem of Mayasura's Architecture!)
        const bhupura = new THREE.Mesh(new THREE.BoxGeometry(5.6 * s, 0.45 * s, 5.6 * s), copperMat);
        bhupura.position.y = 1.62 * s;
        // 4 Cardinal T-shaped Bhupura sacred temple gates
        [[0, 3.0], [0, -3.0], [3.0, 0], [-3.0, 0]].forEach(([gx, gz]) => {
          const gate = new THREE.Mesh(new THREE.BoxGeometry(1.5 * s, 0.45 * s, 0.85 * s), brightGoldMat);
          gate.position.set(gx * s, 1.62 * s, gz * s);
          if (Math.abs(gx) > 0) gate.rotation.y = Math.PI / 2;
          g.add(gate);
        });
        g.add(bhupura);
        // 4 Ascending Interlocking Golden Yantra Pyramid Tiers (Shodashadala -> Ashtadala -> Navavarana -> Bindu)
        const tiers = [
          { r: 2.65, h: 0.65, y: 2.15, sides: 16, mat: goldMat },
          { r: 2.15, h: 0.72, y: 2.82, sides: 8,  mat: brightGoldMat },
          { r: 1.55, h: 0.82, y: 3.55, sides: 6,  mat: copperMat },
          { r: 0.95, h: 0.95, y: 4.38, sides: 3,  mat: brightGoldMat }
        ];
        tiers.forEach((tr, ti) => {
          const m = new THREE.Mesh(new THREE.CylinderGeometry(tr.r * 0.76 * s, tr.r * s, tr.h * s, tr.sides), tr.mat);
          m.position.y = tr.y * s; m.rotation.y = ti * 0.52;
          g.add(m);
        });
        // Luminous Cyan-Gold Bindu Crystal hovering at the apex of the Meru Sri-Yantra
        const binduGrp = new THREE.Group();
        binduGrp.position.y = 5.65 * s;
        const bindu = new THREE.Mesh(new THREE.OctahedronGeometry(0.68 * s, 1), gemMat);
        const halo1 = new THREE.Mesh(new THREE.TorusGeometry(1.25 * s, 0.08 * s, 8, 28), brightGoldMat);
        const halo2 = new THREE.Mesh(new THREE.TorusGeometry(1.65 * s, 0.06 * s, 8, 28), gemMat);
        halo2.rotation.x = Math.PI / 2;
        binduGrp.add(bindu, halo1, halo2);
        g.add(binduGrp);
        g.userData.animProp = binduGrp;
      } else if (kind === 'simhasan') {
        // Authentic Indian Royal Simhasan (Carved Lion-Throne with Crimson Velvet Cushion, Royal Gold Chatra Umbrella & Chintamani Jewel)
        const seat = new THREE.Mesh(new THREE.BoxGeometry(4.4 * s, 0.85 * s, 3.2 * s), brightGoldMat);
        seat.position.set(0, 1.82 * s, 0);
        const cush = new THREE.Mesh(new THREE.BoxGeometry(3.8 * s, 0.42 * s, 2.7 * s), silkMat);
        cush.position.set(0, 2.42 * s, 0.1 * s);
        const back = new THREE.Mesh(new THREE.BoxGeometry(4.2 * s, 4.4 * s, 0.48 * s), silkMat);
        back.position.set(0, 4.4 * s, -1.35 * s);
        const arch = new THREE.Mesh(new THREE.TorusGeometry(2.25 * s, 0.24 * s, 10, 28, Math.PI), brightGoldMat);
        arch.position.set(0, 6.5 * s, -1.35 * s);
        const chatraPole = new THREE.Mesh(new THREE.CylinderGeometry(0.14 * s, 0.18 * s, 8.8 * s, 8), brightGoldMat);
        chatraPole.position.set(0, 5.8 * s, -1.6 * s);
        const chatra = new THREE.Mesh(new THREE.ConeGeometry(2.85 * s, 1.35 * s, 16), brightGoldMat);
        chatra.position.set(0, 10.4 * s, -0.6 * s);
        const jewel = new THREE.Mesh(new THREE.OctahedronGeometry(1.15 * s, 1), gemMat);
        jewel.position.set(0, 4.2 * s, 0.15 * s);
        g.add(seat, cush, back, arch, chatraPole, chatra, jewel);
        g.userData.animProp = jewel;
      } else {
        // Authentic Indian Kshatriya Astra-Vedi (Carved Temple Torana Arch enshrining a Fluted Golden Gada Mace & Embossed Dhal Shield)
        [-2.8, 2.8].forEach((px) => {
          const pil = new THREE.Mesh(new THREE.CylinderGeometry(0.24 * s, 0.30 * s, 6.4 * s, 10), brightGoldMat);
          pil.position.set(px * s, 4.5 * s, -0.8 * s);
          g.add(pil);
        });
        const torana = new THREE.Mesh(new THREE.TorusGeometry(2.85 * s, 0.26 * s, 10, 28, Math.PI), brightGoldMat);
        torana.position.set(0, 7.6 * s, -0.8 * s);
        const kalash = new THREE.Mesh(new THREE.ConeGeometry(0.45 * s, 1.35 * s, 10), brightGoldMat);
        kalash.position.set(0, 11.1 * s, -0.8 * s);
        // Monumental Upright Fluted Golden Gada (Traditional Indian War-Mace) + Embossed Crimson Dhal Shield
        const gadaHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.20 * s, 0.26 * s, 5.6 * s, 10), brightGoldMat);
        gadaHandle.position.set(0, 4.4 * s, 0.4 * s);
        const gadaHead = new THREE.Mesh(new THREE.SphereGeometry(1.35 * s, 18, 14), brightGoldMat);
        gadaHead.position.set(0, 7.4 * s, 0.4 * s);
        const gadaTip = new THREE.Mesh(new THREE.ConeGeometry(0.48 * s, 1.2 * s, 10), brightGoldMat);
        gadaTip.position.set(0, 9.1 * s, 0.4 * s);
        const shield = new THREE.Mesh(new THREE.CylinderGeometry(1.85 * s, 1.85 * s, 0.28 * s, 24), silkMat);
        shield.rotation.x = Math.PI / 2; shield.position.set(0, 3.6 * s, 1.25 * s);
        const shieldRim = new THREE.Mesh(new THREE.TorusGeometry(1.85 * s, 0.14 * s, 8, 28), brightGoldMat);
        shieldRim.position.set(0, 3.6 * s, 1.32 * s);
        g.add(torana, kalash, gadaHandle, gadaHead, gadaTip, shield, shieldRim);
      }
      return g;
    }

    // Balasura Obsidian-Crimson Citadel + Authentic Pahari Classical Painting of Asura Sovereign Enthroned!
    const balaKeep = new THREE.Mesh(new THREE.CylinderGeometry(9.2, 11.4, 6.8, 8), basaltMat);
    balaKeep.position.set(0, 4.8, -8.5);
    const balaSpire = new THREE.Mesh(new THREE.ConeGeometry(7.0, 5.6, 8), new THREE.MeshStandardMaterial({ color: 0x6b0f2a, emissive: 0xbe185d, emissiveIntensity: 0.38, roughness: 0.24, metalness: 0.52 }));
    balaSpire.position.set(0, 11.0, -8.5);
    const balaOrb = new THREE.Mesh(new THREE.OctahedronGeometry(2.8, 1), new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.85, roughness: 0.12, metalness: 0.3 }));
    balaOrb.position.set(0, 16.5, -8.5);
    const balaRing = new THREE.Mesh(new THREE.TorusGeometry(4.6, 0.28, 8, 32), brightGoldMat);
    balaRing.position.set(0, 16.5, -8.5); balaRing.rotation.x = Math.PI / 3;
    const balasuraLotus = makeLotusPedestal(7.6, 12, goldLotusMat, basaltMat);
    balasuraLotus.position.set(0, 1.6, 9.5);
    const balasuraShrine = makeSculpted3DCADStatue('./avatars/atal_asura_king.jpg', 13.8, 16.8, { volumetric: true, reliefDepth: 1.75, haloColor: 0xec4899, backColor: 0xd4a437 });
    balasuraShrine.grp.position.set(0, 3.4, 9.5);
    atalGrp.add(balaKeep, balaSpire, balaOrb, balaRing, balasuraLotus, balasuraShrine.grp);

    // Authentic Bila-svarga Subterranean Heaven of Balasura (Bhagavata Purana 5.24 — ZERO volcanoes/lava!):
    // 6 Jeweled Crimson-Obsidian & Gold Maya-Chhatri Illusion Pavilions + Inlaid Gold-Ruby Promenades + 3 GLSL Elixir Fountains!
    const rubyCrystalMat = new THREE.MeshStandardMaterial({ color: 0xe11d48, emissive: 0xbe123c, emissiveIntensity: 0.85, roughness: 0.15, metalness: 0.45 });
    const amethystMat = new THREE.MeshStandardMaterial({ color: 0xa855f7, emissive: 0x7e22ce, emissiveIntensity: 0.68, roughness: 0.18, metalness: 0.4 });
    const atalPromenadeMat = new THREE.MeshStandardMaterial({ color: 0x881337, emissive: 0x4c0519, emissiveIntensity: 0.35, roughness: 0.28, metalness: 0.55 });
    const atalCrystals = [];
    for (let v = 0; v < 6; v++) {
      const a = (v / 6) * Math.PI * 2;
      // Inlaid Gold-Ruby Courtyard Promenade radiating from Balasura's palace
      const walk = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.22, 32), atalPromenadeMat);
      walk.position.set(Math.cos(a) * 28, 1.54, Math.sin(a) * 28);
      walk.rotation.y = -a + Math.PI / 2;
      const walkTrim = new THREE.Mesh(new THREE.BoxGeometry(2.75, 0.12, 32), goldMat);
      walkTrim.position.set(Math.cos(a) * 28, 1.48, Math.sin(a) * 28);
      walkTrim.rotation.y = -a + Math.PI / 2;

      // Jeweled Maya-Chhatri Illusion Pavilion crowned with glowing Ruby-Amethyst Mani Crystal
      const chhatri = makePavilion(7.4, 5.2, 7.4, v % 2 === 0 ? rubyCrystalMat : amethystMat, goldMat, basaltMat);
      chhatri.position.set(Math.cos(a) * 38, 1.5, Math.sin(a) * 38);
      const mani = new THREE.Mesh(new THREE.OctahedronGeometry(1.85, 0), v % 2 === 0 ? rubyCrystalMat : amethystMat);
      mani.position.set(Math.cos(a) * 38, 13.6, Math.sin(a) * 38);
      atalCrystals.push({ mani, ph: v * 1.1 });
      atalGrp.add(walk, walkTrim, chhatri, mani);
    }

    // 3 Opulent Hataka Golden-Crimson Elixir Fountains (GLSL Water Shader)
    const atalElixirMat = makeSacredWaterShaderMaterial({
      deepColor: 0x6b0f2a,
      shallowColor: 0xf59e0b,
      highlightColor: 0xfef08a,
      speed: 1.05,
      scale: 0.42,
      opacity: 0.96
    });
    for (let f = 0; f < 3; f++) {
      const fa = (f / 3) * Math.PI * 2 + Math.PI / 6;
      const fx = Math.cos(fa) * 25, fz = Math.sin(fa) * 25;
      const fBasin = new THREE.Mesh(new THREE.CylinderGeometry(4.4, 4.9, 1.0, 20), basaltMat);
      fBasin.position.set(fx, 2.0, fz);
      const fRim = new THREE.Mesh(new THREE.TorusGeometry(4.5, 0.24, 8, 28), brightGoldMat);
      fRim.rotation.x = Math.PI / 2; fRim.position.set(fx, 2.52, fz);
      const fPool = new THREE.Mesh(new THREE.CylinderGeometry(4.0, 4.0, 0.25, 24), atalElixirMat);
      fPool.position.set(fx, 2.42, fz);
      atalGrp.add(fBasin, fRim, fPool);
    }

    // Orbiting Mystic Maya Prisms (Balasura's 96 Mystic Illusion Powers — Royal Ruby, Amethyst & Gold)
    const mayaOrbsGrp = new THREE.Group();
    mayaOrbsGrp.position.y = 11.5;
    const mayaOrbs = [];
    for (let mo = 0; mo < 12; mo++) {
      const a = (mo / 12) * Math.PI * 2;
      const orb = new THREE.Mesh(
        new THREE.OctahedronGeometry(1.35, 1),
        mo % 3 === 0 ? rubyCrystalMat : (mo % 3 === 1 ? amethystMat : brightGoldMat)
      );
      orb.position.set(Math.cos(a) * 22, 0, Math.sin(a) * 22);
      mayaOrbs.push({ orb, ph: mo * 0.65 });
      mayaOrbsGrp.add(orb);
    }
    const atalShimmer = makeRisingParticles(95, 50, 17, 0xfda4af, 1.35, 808);
    atalShimmer.pts.position.y = 2.0;
    atalGrp.add(mayaOrbsGrp, atalShimmer.pts);

    registerAnim(8, (time, step) => {
      rubyCrystalMat.emissiveIntensity = 0.72 + Math.sin(time * 2.4) * 0.22;
      atalFloorMat.emissiveIntensity = 0.28 + Math.sin(time * 1.8) * 0.10;
      balaOrb.rotation.y += step * 1.6;
      balaRing.rotation.z -= step * 1.2;
      atalCrystals.forEach((c) => {
        c.mani.rotation.y += step * 1.3;
        c.mani.position.y = 13.6 + Math.sin(time * 2.0 + c.ph) * 0.65;
      });
      mayaOrbsGrp.rotation.y += step * 0.42;
      mayaOrbs.forEach((m) => { m.orb.position.y = Math.sin(time * 2.4 + m.ph) * 2.2; m.orb.rotation.y += step * 1.8; });
      atalShimmer.update(time);
    });

    orderedLayers.push({ idx: 8, grp: atalGrp });
    root.add(tag(atalGrp, 'lok-atal'));

    // =========================================================================
    // 9. VITAL (Y = -50, R = 60) — HATAKESHWAR MAHADEV TEMPLE & GOLDEN HATAKI RIVER
    // =========================================================================
    const vitalGrp = new THREE.Group();
    vitalGrp.position.y = -50;
    const vitalHatakiTex = loadStandinTileTex('./kshar-tex/k9_hataki_river.jpg', 4, 4, true);
    const vitalDisc = new THREE.Mesh(
      new THREE.CylinderGeometry(60, 58, 2.8, 60),
      [goldMat, new THREE.MeshStandardMaterial({ map: vitalHatakiTex, emissive: 0x78350f, emissiveIntensity: 0.16, roughness: 0.38, metalness: 0.54 }), goldMat]
    );
    const vitalRim = new THREE.Mesh(new THREE.TorusGeometry(60.5, 0.7, 10, 60), brightGoldMat);
    vitalRim.rotation.x = Math.PI / 2; vitalRim.position.y = 1.4;
    vitalGrp.add(vitalDisc, vitalRim);

    // Radiant Golden Hatakeshwar Shivling Open-Front Sanctum
    const vSanctumPlinth = new THREE.Mesh(new THREE.CylinderGeometry(11, 12.2, 1.5, 16), goldMat);
    vSanctumPlinth.position.y = 2.15;
    // Spatial Clearance Guard: prevents procedural trees, spires & torches from clipping fountains, pools, or shrines
    function isClearOf(x, z, obstacles) {
      for (let i = 0; i < obstacles.length; i++) {
        const o = obstacles[i];
        if (Math.hypot(x - o[0], z - o[1]) < o[2]) return false;
      }
      return true;
    }

    // 4 Corner Golden Pillars + Canopy Ring (widened to r=10.2 so Mahadev & Bhavani sit cleanly inside!)
    for (let p = 0; p < 4; p++) {
      const a = (p * Math.PI) / 2 + Math.PI / 4;
      const pil = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.65, 8.2, 10), brightGoldMat);
      pil.position.set(Math.cos(a) * 10.4, 6.8, Math.sin(a) * 10.4);
      vitalGrp.add(pil);
    }
    const yoniBase = new THREE.Mesh(new THREE.CylinderGeometry(4.2, 4.8, 1.2, 24), goldMat);
    yoniBase.position.y = 3.5;
    const shivLingBody = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 2.25, 4.4, 24), brightGoldMat);
    shivLingBody.position.y = 6.2;
    const shivLingTop = new THREE.Mesh(new THREE.SphereGeometry(2.1, 24, 16), brightGoldMat);
    shivLingTop.position.y = 8.4;
    const lingAuraMat = new THREE.MeshBasicMaterial({ color: 0xfef08a, transparent: true, opacity: 0.2, depthWrite: false });
    const lingAura = new THREE.Mesh(new THREE.SphereGeometry(6.2, 20, 14), lingAuraMat);
    lingAura.position.y = 6.8;
    lingAura.userData.noHit = true;
    vitalGrp.add(vSanctumPlinth, yoniBase, shivLingBody, shivLingTop, lingAura);

    // Gold-Tinted 3D Sculpted Hatakeshwar Mahadev & Goddess Bhavani presiding behind the Golden Shivling
    const hataShiva3D = makeSculpted3DCADStatue('./avatars/shiva.jpg', 11.4, 14.0, { volumetric: true, reliefDepth: 1.65, haloColor: 0xfde047, tintColor: 0xfef08a, backColor: 0xd4a437 });
    hataShiva3D.grp.position.set(-5.2, 2.7, -4.8);
    const hataBhavani3D = makeSculpted3DCADStatue('./avatars/parvati.jpg', 10.2, 12.6, { volumetric: true, reliefDepth: 1.55, haloColor: 0xfbbf24, tintColor: 0xfef3c7, backColor: 0xd4a437 });
    hataBhavani3D.grp.position.set(5.2, 2.7, -4.8);
    vitalGrp.add(hataShiva3D.grp, hataBhavani3D.grp);

    // Articulated 3D Sacred Nandi Bull reverently facing Hatakeshwar Shivling (feet flush at y = 1.4)
    spawnArticulatedAnimal('nandi', vitalGrp, 0, 15.2, 0.18, () => 1.4, { scale: 1.12, patrolRadius: 0 });

    // 4 Flanking Hatakeshwar Temple Shikharas (placed at r=35, completely clear of the golden Hataki River!)
    for (let t = 0; t < 4; t++) {
      const a = (t * Math.PI) / 2 + Math.PI / 4;
      const sh = makePavilion(8.5, 5.2, 8.5, brightGoldMat, goldMat, goldMat);
      sh.position.set(Math.cos(a) * 35, 1.4, Math.sin(a) * 35);
      vitalGrp.add(sh);
    }

    // Animated Flowing Golden Hataki River winding cleanly between the central sanctum & all 4 shikharas!
    const hatakiCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-52, 1.85, -4),
      new THREE.Vector3(-34, 1.85, -6),
      new THREE.Vector3(-18, 1.85, 12),
      new THREE.Vector3(0, 1.85, 22),
      new THREE.Vector3(20, 1.85, 12),
      new THREE.Vector3(36, 1.85, -4),
      new THREE.Vector3(52, 1.85, -6)
    ]);
    const hatakiShaderMat = makeSacredWaterShaderMaterial({
      deepColor: 0x92400e,
      shallowColor: 0xf59e0b,
      highlightColor: 0xfef08a,
      speed: 1.25,
      scale: 0.28,
      opacity: 0.97
    });
    const hatakiRiver = new THREE.Mesh(new THREE.TubeGeometry(hatakiCurve, 56, 2.8, 10, false), hatakiShaderMat);
    hatakiRiver.scale.set(1, 0.22, 1);
    hatakiRiver.position.y = 1.4;
    vitalGrp.add(hatakiRiver);

    // 3 Golden Celestial Boats gliding along the Molten-Gold Hataki River + Rising Gold Sparkles
    const hatakiBoats = [];
    for (let hb = 0; hb < 3; hb++) {
      const boat = new THREE.Group();
      const hull = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 0.7, 3.6, 8), brightGoldMat);
      hull.rotation.x = Math.PI / 2;
      const lantern = new THREE.Mesh(new THREE.SphereGeometry(0.65, 10, 8), new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xfacc15, emissiveIntensity: 1.0 }));
      lantern.position.y = 1.2;
      boat.add(hull, lantern);
      hatakiBoats.push({ boat, offset: hb / 3 });
      vitalGrp.add(boat);
    }
    const vitalSparkles = makeRisingParticles(85, 48, 15, 0xfde047, 1.3, 909);
    vitalSparkles.pts.position.y = 2.0;
    vitalGrp.add(vitalSparkles.pts);

    registerAnim(9, (time) => {
      goldRiverTex.offset.y = -(time * 0.55) % 1;
      lingAura.scale.setScalar(1 + Math.sin(time * 2.2) * 0.08);
      lingAuraMat.opacity = 0.16 + Math.sin(time * 2.2) * 0.07;
      hatakiBoats.forEach((b) => {
        const u = (time * 0.075 + b.offset) % 1;
        const pos = hatakiCurve.getPointAt(u);
        const tan = hatakiCurve.getTangentAt(u);
        b.boat.position.set(pos.x, 2.3 + Math.sin(time * 3 + b.offset * 6) * 0.18, pos.z);
        b.boat.rotation.y = Math.atan2(tan.x, tan.z);
      });
      vitalSparkles.update(time);
    });

    orderedLayers.push({ idx: 9, grp: vitalGrp });
    root.add(tag(vitalGrp, 'lok-vital'));

    // =========================================================================
    // 10. SUTAL (Y = -61, R = 56) — KING BALI'S VERDANT GARDEN PALACE & FOUNTAINS
    // =========================================================================
    const sutalGrp = new THREE.Group();
    sutalGrp.position.y = -61;
    const sutalDisc = new THREE.Mesh(
      new THREE.CylinderGeometry(56, 54.5, 3.0, 60),
      [marbleMat, new THREE.MeshStandardMaterial({ map: verdantTex, roughness: 0.78 }), marbleMat]
    );
    const sutalRim = new THREE.Mesh(new THREE.TorusGeometry(56.5, 0.65, 10, 60), goldMat);
    sutalRim.rotation.x = Math.PI / 2; sutalRim.position.y = 1.5;
    sutalGrp.add(sutalDisc, sutalRim);

    // Grand Golden Palace of King Bali + 3D CAD Vamana Royal Umbrella Gate
    const baliMain = makePavilion(15, 7.2, 13, brightGoldMat, goldMat, marbleMat);
    baliMain.position.set(0, 1.5, -10);
    const baliHallL = makePavilion(7.5, 4.6, 7.5, goldMat, marbleMat, marbleMat);
    baliHallL.position.set(-14.5, 1.5, -8);
    const baliHallR = makePavilion(7.5, 4.6, 7.5, goldMat, marbleMat, marbleMat);
    baliHallR.position.set(14.5, 1.5, -8);
    const vamanaGate = new THREE.Mesh(new THREE.TorusGeometry(9.6, 0.55, 10, 32, Math.PI), brightGoldMat);
    vamanaGate.position.set(0, 4.5, 0.0);
    const vamanaChatra = new THREE.Mesh(new THREE.ConeGeometry(4.4, 2.2, 16), brightGoldMat);
    vamanaChatra.position.set(0, 22.8, 0.0);
    const vamanaPole = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.30, 21.0, 8), goldMat);
    vamanaPole.position.set(0, 11.5, 0.0);
    // Verified Raja Ravi Varma Classical Painting of King Mahabali & Lord Vamana cleanly in front with ZERO occlusion!
    const baliLotus = makeLotusPedestal(7.6, 12, goldLotusMat, marbleMat);
    baliLotus.position.set(0, 1.5, 9.6);
    const baliShrine3D = makeSculpted3DCADStatue('./avatars/king_bali_vamana.jpg', 15.6, 15.6, { volumetric: true, reliefDepth: 1.7, haloColor: 0xfde047, backColor: 0xd4a437 });
    baliShrine3D.grp.position.set(0, 3.2, 9.6);
    sutalGrp.add(baliMain, baliHallL, baliHallR, vamanaGate, vamanaChatra, vamanaPole, baliLotus, baliShrine3D.grp);

    // 4 Animated Pulsing Garden Fountain Jets + Expanding Ripples
    const sutalFountains = [];
    const fCoords = [[-22, 18], [22, 18], [-26, -18], [26, -18]];
    fCoords.forEach(([fx, fz], idx) => {
      const basin = new THREE.Mesh(new THREE.CylinderGeometry(5.0, 5.4, 0.9, 12), marbleMat);
      basin.position.set(fx, 1.95, fz);
      const water = new THREE.Mesh(new THREE.CylinderGeometry(4.4, 4.4, 0.35, 16), ksheeraMat);
      water.position.set(fx, 2.35, fz);
      const jet = new THREE.Mesh(
        new THREE.CylinderGeometry(0.32, 0.9, 5.4, 10),
        new THREE.MeshStandardMaterial({ color: 0xe0f2fe, emissive: 0x38bdf8, emissiveIntensity: 0.55, transparent: true, opacity: 0.8 })
      );
      jet.position.set(fx, 5.1, fz);
      const ripMat = new THREE.MeshBasicMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.5, side: THREE.DoubleSide, depthWrite: false });
      const rip = new THREE.Mesh(new THREE.RingGeometry(1.1, 1.45, 24), ripMat);
      rip.rotation.x = -Math.PI / 2; rip.position.set(fx, 2.6, fz);
      rip.userData.noHit = true;
      sutalFountains.push({ jet, rip, ripMat, ph: idx * 0.25 });
      sutalGrp.add(basin, water, jet, rip);
    });

    // 14 Lush Fine-Leaf Garden Trees — strictly guarded against ALL 4 fountains, palace halls & King Bali shrine!
    const sutalObstacles = [
      ...fCoords.map(([fx, fz]) => [fx, fz, 11.2]),
      [0, -10, 14.5], [-14.5, -8, 9.5], [14.5, -8, 9.5], [0, 9.6, 12.5]
    ];
    for (let t = 0; t < 16; t++) {
      const a = (t / 16) * Math.PI * 2 + 0.12;
      let rr = 43 + (t % 2) * 5.5;
      let tx = Math.cos(a) * rr, tz = Math.sin(a) * rr;
      if (!isClearOf(tx, tz, sutalObstacles)) {
        rr = 49.5;
        tx = Math.cos(a) * rr; tz = Math.sin(a) * rr;
        if (!isClearOf(tx, tz, sutalObstacles)) continue;
      }
      const treeUrl = t % 2 === 0 ? './fauna-flora/kalpa_kadamba_tree.jpg' : './fauna-flora/bat_pipal_trees.jpg';
      const sc = 0.92 + (t % 3) * 0.14;
      const tr = makePhotorealisticCrossTree(treeUrl, 8.8 * sc, 11.6 * sc);
      tr.position.set(tx, 1.52, tz);
      sutalGrp.add(tr);
    }

    // Photorealistic Botanical Meadow Grass (SH-09) & Sacred Lotus/Flower Clusters (SH-10) across Sutal Gardens
    for (let fl = 0; fl < 18; fl++) {
      const a = (fl / 18) * Math.PI * 2 + 0.25;
      const rr = fl % 3 === 0 ? 27.5 : (fl % 2 === 0 ? 36.5 : 41.0);
      const fx = Math.cos(a) * rr, fz = Math.sin(a) * rr;
      if (!isClearOf(fx, fz, sutalObstacles)) continue;
      const isFlower = fl % 2 === 1;
      const flUrl = isFlower ? './fauna-flora/sacred_flowers.jpg' : './fauna-flora/celestial_grass.jpg';
      const fMesh = makePhotorealisticCrossTree(flUrl, isFlower ? 3.8 : 4.2, isFlower ? 3.2 : 3.0);
      fMesh.position.set(fx, 1.51, fz);
      sutalGrp.add(fMesh);
    }

    // 2 Articulated 3D Indian Peacocks grounded on Sutal Lok emerald garden floor (feet flush at y = 1.5, clear of fountains & shrine)
    [[14, 24, -0.45], [-14, 24, 0.45]].forEach(([px, pz, rotY]) => {
      spawnArticulatedAnimal('peacock', sutalGrp, px, pz, rotY, () => 1.5, { scale: 1.25, patrolRadius: 3.2, useGlb: true, probeGlb: true });
    });

    // Orbiting Golden Butterflies & Protective Sudarshana Halo above King Bali's Gate
    const sutalHalo = new THREE.Mesh(new THREE.TorusGeometry(5.6, 0.28, 8, 32), brightGoldMat);
    sutalHalo.position.set(0, 23.2, 0.0); sutalHalo.rotation.x = Math.PI / 2;
    const sutalPetals = makeRisingParticles(95, 48, 15, 0xf472b6, 1.25, 1010);
    sutalPetals.pts.position.y = 2.5;
    sutalGrp.add(sutalHalo, sutalPetals.pts);

    registerAnim(10, (time, step) => {
      sutalHalo.rotation.z += step * 1.4;
      sutalFountains.forEach((f) => {
        const jScale = 0.8 + Math.sin(time * 3.6 + f.ph * 6) * 0.22;
        f.jet.scale.set(1, jScale, 1);
        f.jet.position.y = 2.4 + 2.7 * jScale;
        const u = (time * 0.45 + f.ph) % 1;
        const rs = 0.65 + u * 2.1;
        f.rip.scale.set(rs, rs, 1);
        f.ripMat.opacity = (1 - u) * 0.55;
      });
      sutalPetals.update(time);
    });

    orderedLayers.push({ idx: 10, grp: sutalGrp });
    root.add(tag(sutalGrp, 'lok-sutal'));

    // =========================================================================
    // 11. TALATAL (Y = -72, R = 52) — ARCHITECT MAYASURA'S MAYA SABHA CITADEL
    //     Mirror-Obsidian Sri-Yantra Floor, 3-Tiered Arched Bronze-Obsidian Palace,
    //     6 Carved Octagonal Chhatri Watchtowers & Rotating Astrolabe Rings!
    // =========================================================================
    const talatalGrp = new THREE.Group();
    talatalGrp.position.y = -72;

    // Mirror-Obsidian & Burnished-Gold Sri-Yantra Sacred Geometry Floor Texture
    const mayaFloorTex = makeTex(THREE, 512, 1, 1, (ctx, s) => {
      const cx = s / 2, cy = s / 2;
      const g = ctx.createRadialGradient(cx, cy, 18, cx, cy, s * 0.52);
      g.addColorStop(0, '#0f172a'); g.addColorStop(0.45, '#1e293b'); g.addColorStop(0.85, '#0f172a'); g.addColorStop(1, '#020617');
      ctx.fillStyle = g; ctx.fillRect(0, 0, s, s);
      // Concentric gold & cyan illusion-geometry rings
      [48, 92, 138, 184, 224, 244].forEach((r, idx) => {
        ctx.strokeStyle = idx % 2 === 0 ? 'rgba(212,175,55,0.52)' : 'rgba(56,189,248,0.34)';
        ctx.lineWidth = idx === 4 ? 3.0 : 1.6;
        ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
      });
      // 12 radial temple floor spokes + interlocking sacred Sri-Yantra star polygons
      ctx.strokeStyle = 'rgba(212,175,55,0.38)'; ctx.lineWidth = 1.5;
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * 48, cy + Math.sin(a) * 48);
        ctx.lineTo(cx + Math.cos(a) * 244, cy + Math.sin(a) * 244); ctx.stroke();
      }
      for (let p = 0; p < 2; p++) {
        ctx.strokeStyle = p === 0 ? 'rgba(245,158,11,0.55)' : 'rgba(56,189,248,0.45)';
        ctx.lineWidth = 2.0;
        ctx.beginPath();
        for (let k = 0; k <= 6; k++) {
          const a = (k / 6) * Math.PI * 2 + p * (Math.PI / 6);
          const px = cx + Math.cos(a) * 184, py = cy + Math.sin(a) * 184;
          if (k === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        }
        ctx.stroke();
      }
    });
    const mayaObsidianMat = new THREE.MeshStandardMaterial({ map: mayaFloorTex, roughness: 0.24, metalness: 0.44 });
    const mayaGlassMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.55, roughness: 0.14, metalness: 0.35, transparent: true, opacity: 0.84 });

    const talDisc = new THREE.Mesh(new THREE.CylinderGeometry(52, 50.5, 3.0, 64), [copperMat, mayaObsidianMat, darkSlateMat]);
    const talRim = new THREE.Mesh(new THREE.TorusGeometry(52.4, 0.85, 12, 64), brightGoldMat);
    talRim.rotation.x = Math.PI / 2; talRim.position.y = 1.5;
    talatalGrp.add(talDisc, talRim);

    // 6 Inlaid Mirror-Turquoise Illusion Water Channels radiating from Maya Sabha to the 6 Chhatri Watchtowers
    for (let ch = 0; ch < 6; ch++) {
      const a = (ch / 6) * Math.PI * 2;
      const canal = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.16, 22), mayaGlassMat);
      canal.position.set(Math.cos(a) * 21.5, 1.54, Math.sin(a) * 21.5);
      canal.rotation.y = -a + Math.PI / 2;
      talatalGrp.add(canal);
    }

    // Grand 3-Tiered Carved Indo-Dravidian Maya Sabha Citadel (at z = -7.5)
    const mayaCitadel = new THREE.Group();
    mayaCitadel.position.set(0, 1.5, -7.5);
    // Tier 1: Stepped Octagonal Carved Plinth + 8 Fluted Copper-Gold Columns + 8 Curved Torana Arches + Cyan Illusion Sanctum
    const mPlinth1 = new THREE.Mesh(new THREE.CylinderGeometry(14.5, 16.2, 1.4, 16), darkSlateMat);
    mPlinth1.position.y = 0.7;
    const mPlinthTrim = new THREE.Mesh(new THREE.TorusGeometry(14.7, 0.26, 8, 32), brightGoldMat);
    mPlinthTrim.rotation.x = Math.PI / 2; mPlinthTrim.position.y = 1.4;
    const mCore1 = new THREE.Mesh(new THREE.CylinderGeometry(9.8, 10.6, 5.4, 16), darkSlateMat);
    mCore1.position.y = 4.1;
    const mGlassBand1 = new THREE.Mesh(new THREE.CylinderGeometry(10.05, 10.2, 1.8, 16), mayaGlassMat);
    mGlassBand1.position.y = 4.2;
    const mCornice1 = new THREE.Mesh(new THREE.CylinderGeometry(14.8, 13.6, 0.75, 16), copperMat);
    mCornice1.position.y = 7.1;
    mayaCitadel.add(mPlinth1, mPlinthTrim, mCore1, mGlassBand1, mCornice1);
    for (let c = 0; c < 8; c++) {
      const a = (c / 8) * Math.PI * 2;
      const px = Math.cos(a) * 12.8, pz = Math.sin(a) * 12.8;
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.46, 5.4, 10), brightGoldMat);
      col.position.set(px, 4.1, pz);
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.40, 0.42, 10), copperMat);
      cap.position.set(px, 6.65, pz);
      // Curved Torana arch spanning between neighboring columns
      const midA = a + Math.PI / 8;
      const arch = new THREE.Mesh(new THREE.TorusGeometry(2.45, 0.18, 8, 18, Math.PI), brightGoldMat);
      arch.position.set(Math.cos(midA) * 12.2, 5.15, Math.sin(midA) * 12.2);
      arch.rotation.y = -midA + Math.PI / 2;
      // Corner pinnacle finial on cornice
      const kuta = new THREE.Mesh(new THREE.ConeGeometry(0.55, 1.8, 8), brightGoldMat);
      kuta.position.set(px, 8.35, pz);
      mayaCitadel.add(col, cap, arch, kuta);
    }
    // Tier 2: Upper Darbar Gallery + Ribbed Burnished-Copper Lotus Dome + Amalaka-Kalasha Finial
    const mTier2 = new THREE.Mesh(new THREE.CylinderGeometry(8.6, 9.6, 4.2, 16), copperMat);
    mTier2.position.y = 9.5;
    const mGlassBand2 = new THREE.Mesh(new THREE.CylinderGeometry(8.85, 9.0, 1.2, 16), mayaGlassMat);
    mGlassBand2.position.y = 9.6;
    const mDome = new THREE.Mesh(new THREE.SphereGeometry(7.8, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.52), copperMat);
    mDome.scale.set(1.0, 0.92, 1.0); mDome.position.y = 11.4;
    // 8 Carved vertical golden ribs climbing the dome
    for (let r = 0; r < 8; r++) {
      const rib = new THREE.Mesh(new THREE.TorusGeometry(7.85, 0.14, 6, 20, Math.PI * 0.5), brightGoldMat);
      rib.rotation.y = (r / 8) * Math.PI * 2;
      rib.position.y = 11.4;
      mayaCitadel.add(rib);
    }
    const mAmalaka = new THREE.Mesh(new THREE.TorusGeometry(1.85, 0.35, 8, 18), brightGoldMat);
    mAmalaka.rotation.x = Math.PI / 2; mAmalaka.position.y = 18.6;
    const mFinial = new THREE.Mesh(new THREE.ConeGeometry(0.65, 2.4, 10), brightGoldMat);
    mFinial.position.y = 20.1;
    // Stepped Ceremonial Front Staircase descending toward Architect Mayasura
    for (let st = 0; st < 4; st++) {
      const step = new THREE.Mesh(new THREE.BoxGeometry(7.4 - st * 0.5, 0.36, 1.3), darkSlateMat);
      step.position.set(0, 0.18 + (3 - st) * 0.34, 14.5 + st * 1.15);
      mayaCitadel.add(step);
    }
    mayaCitadel.add(mTier2, mGlassBand2, mDome, mAmalaka, mFinial);

    // 3-Axis Rotating Golden-Cyan Cosmic Astrolabe crowning Maya Sabha!
    const mayaCore = new THREE.Group();
    mayaCore.position.set(0, 24.4, -7.5);
    const mcRing1 = new THREE.Mesh(new THREE.TorusGeometry(3.2, 0.16, 8, 32), brightGoldMat);
    const mcRing2 = new THREE.Mesh(new THREE.TorusGeometry(2.4, 0.14, 8, 28), mayaGlassMat);
    mcRing2.rotation.y = Math.PI / 2;
    const mcGem = new THREE.Mesh(new THREE.OctahedronGeometry(1.25, 1), mayaGlassMat);
    mayaCore.add(mcRing1, mcRing2, mcGem);

    // Authentic Carved Golden Meru Sri-Yantra Pedestal + LACMA Temple Relief of Lord Shiva Tripurantaka & Mayasura's Three Cities!
    const mayasuraEntity = makeDharmicEmblemShrine('sriyantra', 1.12);
    mayasuraEntity.position.set(0, 1.6, 17.5);
    const talatalStele = makeSculpted3DCADStatue('./avatars/talatal_tripurantaka_maya.jpg', 14.8, 15.6, { volumetric: true, reliefDepth: 1.7, haloColor: 0x38bdf8, backColor: 0xd4a437 });
    talatalStele.grp.position.set(0, 3.2, 11.2);
    talatalGrp.add(mayaCitadel, mayaCore, mayasuraEntity, talatalStele.grp);

    // 6 Carved Octagonal Copper-and-Obsidian Chhatri Watchtower Pavilions (ZERO 1990s blocky boxes!)
    for (let f = 0; f < 6; f++) {
      const a = (f / 6) * Math.PI * 2;
      const chhatri = makePavilion(6.8, 5.2, 6.8, copperMat, brightGoldMat, darkSlateMat);
      chhatri.position.set(Math.cos(a) * 34.5, 1.5, Math.sin(a) * 34.5);
      const crystal = new THREE.Mesh(new THREE.OctahedronGeometry(1.15, 1), mayaGlassMat);
      crystal.position.set(Math.cos(a) * 34.5, 5.4, Math.sin(a) * 34.5);
      talatalGrp.add(chhatri, crystal);
    }

    // Counter-Rotating Delicate Sacred-Geometry Astrolabe Rings elevated cleanly ABOVE the Sri-Yantra shrine!
    const arcaneRings = [];
    const arDefs = [
      { r: 21.5, y: 17.5, col: 0x38bdf8, spd: 0.55, tilt: 0.14 },
      { r: 27.5, y: 15.5, col: 0xf59e0b, spd: -0.40, tilt: -0.12 },
      { r: 33.5, y: 13.5, col: 0xc084fc, spd: 0.28, tilt: 0.09 }
    ];
    arDefs.forEach((d) => {
      const rg = new THREE.Group();
      rg.position.set(0, d.y, -7.5);
      rg.rotation.x = d.tilt;
      const mat = new THREE.MeshStandardMaterial({ color: d.col, emissive: d.col, emissiveIntensity: 0.72, roughness: 0.2 });
      const torus = new THREE.Mesh(new THREE.TorusGeometry(d.r, 0.22, 8, 64), mat);
      torus.rotation.x = Math.PI / 2;
      rg.add(torus);
      for (let g = 0; g < 8; g++) {
        const a = (g / 8) * Math.PI * 2;
        const glyph = new THREE.Mesh(new THREE.OctahedronGeometry(0.65, 1), mat);
        glyph.position.set(Math.cos(a) * d.r, 0, Math.sin(a) * d.r);
        rg.add(glyph);
      }
      arcaneRings.push({ rg, spd: d.spd });
      talatalGrp.add(rg);
    });

    // 6 Floating Arcane Crystal Obelisks orbiting Mayasura's Fortress + Rising Cyan Illusion Motes
    const mayaDrones = new THREE.Group();
    mayaDrones.position.y = 14.5;
    for (let d = 0; d < 6; d++) {
      const a = (d / 6) * Math.PI * 2;
      const mon = new THREE.Mesh(new THREE.OctahedronGeometry(1.45, 1), mayaGlassMat);
      mon.scale.set(0.65, 1.75, 0.65);
      mon.position.set(Math.cos(a) * 41, (d % 2) * 2.2, Math.sin(a) * 41);
      mayaDrones.add(mon);
    }
    const talSparks = makeRisingParticles(80, 44, 16, 0x38bdf8, 1.15, 1111);
    talSparks.pts.position.y = 2.5;
    talatalGrp.add(mayaDrones, talSparks.pts);

    registerAnim(11, (time, step) => {
      mayaCore.rotation.y += step * 1.1;
      mcRing1.rotation.x += step * 0.7;
      mcRing2.rotation.z -= step * 0.85;
      mayaCore.position.y = 24.4 + Math.sin(time * 2.2) * 0.55;
      if (mayasuraEntity.userData.animProp) {
        mayasuraEntity.userData.animProp.rotation.y += step * 1.4;
        mayasuraEntity.userData.animProp.rotation.x = Math.sin(time * 1.2) * 0.35;
      }
      arcaneRings.forEach((a) => { a.rg.rotation.y += step * a.spd; });
      mayaDrones.rotation.y -= step * 0.32;
      talSparks.update(time);
    });

    orderedLayers.push({ idx: 11, grp: talatalGrp });
    root.add(tag(talatalGrp, 'lok-talatal'));

    // =========================================================================
    // PHOTOREALISTIC 3D SCULPTED KING COBRA (NAGA) CAD ENGINE
    // (Diamond-scale PBR textures, coiled scaly serpent body, organic flared
    //  ExtrudeGeometry cobra hood, projecting cobra head, glowing eyes, curved
    //  white fangs, flickering forked crimson tongue & Nagamani crown jewel!)
    // =========================================================================
    function makeNagaScaleTex(baseHex, darkHex, accentHex) {
      return makeTex(THREE, 256, 4, 8, (ctx, s) => {
        ctx.fillStyle = darkHex; ctx.fillRect(0, 0, s, s);
        const rows = 16, cols = 12;
        const cw = s / cols, ch = s / rows;
        for (let r = 0; r < rows + 1; r++) {
          for (let c = -1; c < cols + 1; c++) {
            const cx = (c + (r % 2) * 0.5) * cw;
            const cy = r * ch;
            ctx.beginPath();
            ctx.moveTo(cx, cy - ch * 0.55);
            ctx.lineTo(cx + cw * 0.48, cy);
            ctx.lineTo(cx, cy + ch * 0.55);
            ctx.lineTo(cx - cw * 0.48, cy);
            ctx.closePath();
            ctx.fillStyle = (r + c) % 4 === 0 ? accentHex : baseHex;
            ctx.fill();
            ctx.strokeStyle = darkHex; ctx.lineWidth = 1.4; ctx.stroke();
          }
        }
      });
    }

    // Real Nano Banana Photorealistic King Cobra PBR Textures (REV-07a Takshaka -> 3D Sculpted Cobras!)
    const nagaLoader = new THREE.TextureLoader();
    const realNagaScaleTex = nagaLoader.load('./fauna-flora/naga_scales_takshaka.jpg', (t) => {
      t.encoding = THREE.sRGBEncoding;
      t.wrapS = t.wrapT = THREE.RepeatWrapping;
      t.repeat.set(3, 8);
      t.needsUpdate = true;
    });
    realNagaScaleTex.wrapS = realNagaScaleTex.wrapT = THREE.RepeatWrapping;
    realNagaScaleTex.repeat.set(3, 8);

    const realNagaThroatTex = nagaLoader.load('./fauna-flora/naga_throat_takshaka.jpg', (t) => {
      t.encoding = THREE.sRGBEncoding;
      t.wrapS = t.wrapT = THREE.RepeatWrapping;
      t.repeat.set(1, 2);
      t.needsUpdate = true;
    });
    realNagaThroatTex.wrapS = realNagaThroatTex.wrapT = THREE.RepeatWrapping;
    realNagaThroatTex.repeat.set(1, 2);

    const emeraldNagaMat = new THREE.MeshStandardMaterial({ color: 0xffffff, map: realNagaScaleTex, bumpMap: realNagaScaleTex, bumpScale: 0.28, roughness: 0.28, metalness: 0.32 });
    const sapphireNagaMat = new THREE.MeshStandardMaterial({ color: 0x60a5fa, map: realNagaScaleTex, bumpMap: realNagaScaleTex, bumpScale: 0.28, roughness: 0.26, metalness: 0.42 });
    const silverNagaMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, map: realNagaScaleTex, bumpMap: realNagaScaleTex, bumpScale: 0.24, roughness: 0.26, metalness: 0.48 });
    const obsidianNagaMat = new THREE.MeshStandardMaterial({ color: 0x475569, map: realNagaScaleTex, bumpMap: realNagaScaleTex, bumpScale: 0.30, roughness: 0.22, metalness: 0.56 });
    const copperNagaMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, map: realNagaScaleTex, bumpMap: realNagaScaleTex, bumpScale: 0.28, roughness: 0.28, metalness: 0.44 });
    const rubyNagaMat = new THREE.MeshStandardMaterial({ color: 0xfb7185, map: realNagaScaleTex, bumpMap: realNagaScaleTex, bumpScale: 0.28, roughness: 0.26, metalness: 0.40 });
    const goldenNagaMat = new THREE.MeshStandardMaterial({ color: 0xfde047, map: realNagaScaleTex, bumpMap: realNagaScaleTex, bumpScale: 0.26, roughness: 0.24, metalness: 0.52 });
    const cobraBellyMat = new THREE.MeshStandardMaterial({ color: 0xffffff, map: realNagaThroatTex, bumpMap: realNagaThroatTex, bumpScale: 0.20, roughness: 0.40, metalness: 0.16 });
    const cobraEyeMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xf59e0b, emissiveIntensity: 0.95, roughness: 0.1 });
    const cobraTongueMat = new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xdc2626, emissiveIntensity: 0.55, roughness: 0.3 });
    const cobraFangMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.2 });

    // Organic Flared King Cobra Hood Shape (ExtrudeGeometry — unmistakable cobra silhouette!)
    const cobraHoodShape = new THREE.Shape();
    cobraHoodShape.moveTo(0, -1.35);
    cobraHoodShape.bezierCurveTo(0.85, -1.15, 1.85, -0.35, 1.92, 0.55);
    cobraHoodShape.bezierCurveTo(1.98, 1.45, 1.05, 2.25, 0, 2.38);
    cobraHoodShape.bezierCurveTo(-1.05, 2.25, -1.98, 1.45, -1.92, 0.55);
    cobraHoodShape.bezierCurveTo(-1.85, -0.35, -0.85, -1.15, 0, -1.35);
    const cobraHoodGeo = new THREE.ExtrudeGeometry(cobraHoodShape, {
      depth: 0.38, bevelEnabled: true, bevelThickness: 0.18, bevelSize: 0.16, bevelSegments: 4
    });
    cobraHoodGeo.center();

    function makeCobraHoodAndHead(scale, skinMat, gemCol) {
      const s = scale || 1.0;
      const g = new THREE.Group();

      // Flared sculpted cobra hood
      const hood = new THREE.Mesh(cobraHoodGeo, skinMat);
      hood.scale.set(s, s, s);
      hood.rotation.x = 0.22;
      g.add(hood);

      // Ribbed golden ventral belly throat on the front of the flared hood
      const throat = new THREE.Mesh(new THREE.SphereGeometry(1.18 * s, 14, 12), cobraBellyMat);
      throat.scale.set(0.88, 1.25, 0.28);
      throat.position.set(0, -0.15 * s, 0.26 * s);
      throat.rotation.x = 0.22;
      g.add(throat);

      // Sculpted forward-projecting cobra head arching out from the crown of the hood
      const headG = new THREE.Group();
      headG.position.set(0, 1.15 * s, 0.72 * s);
      const upperJaw = new THREE.Mesh(new THREE.SphereGeometry(0.76 * s, 14, 12), skinMat);
      upperJaw.scale.set(0.95, 0.58, 1.65);
      const snout = new THREE.Mesh(new THREE.SphereGeometry(0.46 * s, 12, 10), skinMat);
      snout.scale.set(0.95, 0.55, 1.35);
      snout.position.set(0, -0.05 * s, 0.88 * s);
      const lowerJaw = new THREE.Mesh(new THREE.SphereGeometry(0.54 * s, 12, 10), cobraBellyMat);
      lowerJaw.scale.set(0.82, 0.34, 1.38);
      lowerJaw.position.set(0, -0.34 * s, 0.42 * s);
      lowerJaw.rotation.x = 0.18;
      headG.add(upperJaw, snout, lowerJaw);

      // Glowing golden-amber reptilian eyes + brow ridges + twin curved white fangs
      [-1, 1].forEach((side) => {
        const eye = new THREE.Mesh(new THREE.SphereGeometry(0.16 * s, 10, 8), cobraEyeMat);
        eye.position.set(side * 0.52 * s, 0.16 * s, 0.58 * s);
        const brow = new THREE.Mesh(new THREE.BoxGeometry(0.26 * s, 0.12 * s, 0.45 * s), skinMat);
        brow.position.set(side * 0.50 * s, 0.30 * s, 0.52 * s);
        const fang = new THREE.Mesh(new THREE.ConeGeometry(0.065 * s, 0.36 * s, 6), cobraFangMat);
        fang.rotation.x = Math.PI;
        fang.position.set(side * 0.24 * s, -0.26 * s, 0.98 * s);
        headG.add(eye, brow, fang);
      });

      // Flickering forked crimson tongue protruding between fangs
      const tongueG = new THREE.Group();
      tongueG.position.set(0, -0.20 * s, 1.28 * s);
      const tStem = new THREE.Mesh(new THREE.CylinderGeometry(0.03 * s, 0.04 * s, 0.65 * s, 6), cobraTongueMat);
      tStem.rotation.x = Math.PI / 2; tStem.position.z = 0.28 * s;
      [-1, 1].forEach((side) => {
        const fork = new THREE.Mesh(new THREE.ConeGeometry(0.03 * s, 0.34 * s, 5), cobraTongueMat);
        fork.rotation.x = Math.PI / 2; fork.rotation.z = -side * 0.45;
        fork.position.set(side * 0.12 * s, 0, 0.72 * s);
        tongueG.add(fork);
      });
      tongueG.add(tStem);
      headG.add(tongueG);

      // Luminous Nagamani (Cobra Forehead Jewel) set in a golden lotus bezel
      const bezel = new THREE.Mesh(new THREE.TorusGeometry(0.32 * s, 0.08 * s, 8, 16), brightGoldMat);
      bezel.rotation.x = Math.PI / 2.2;
      bezel.position.set(0, 0.48 * s, 0.36 * s);
      const mani = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.34 * s, 1),
        new THREE.MeshStandardMaterial({ color: gemCol || 0x5eead4, emissive: gemCol || 0x14b8a6, emissiveIntensity: 0.95, roughness: 0.1 })
      );
      mani.position.set(0, 0.56 * s, 0.38 * s);
      headG.add(bezel, mani);

      g.add(headG);
      return { grp: g, tongueG };
    }

    // Complete Coiled & Rearing 3D King Cobra (Spiral Scaly Coils + Distinct Cobra Postures + Flared Hood & Head)
    function makeCoiledKingCobra(opts) {
      const s = opts.scale || 1.0;
      const skinMat = opts.skinMat || emeraldNagaMat;
      const gemCol = opts.gemCol || 0x5eead4;
      const posture = opts.posture || 'rearing'; // 'rearing' | 'strike' | 'sway' | 'twin'
      const g = new THREE.Group();

      // 2.5-turn coiled serpent body resting on ground
      const coilPts = [];
      const turns = posture === 'strike' ? 1.85 : 2.3;
      const coilSegs = 28;
      for (let i = 0; i <= coilSegs; i++) {
        const u = i / coilSegs;
        const ang = u * Math.PI * 2 * turns;
        const rad = (3.4 - u * 1.9) * s;
        const y = (0.55 + u * 2.15) * s;
        coilPts.push(new THREE.Vector3(Math.cos(ang) * rad, y, Math.sin(ang) * rad));
      }
      const coilCurve = new THREE.CatmullRomCurve3(coilPts);
      const coilMesh = new THREE.Mesh(new THREE.TubeGeometry(coilCurve, 44, 0.74 * s, 12, false), skinMat);
      g.add(coilMesh);

      // Tapered resting tail tip extending organically from outer coil
      const tailTip = new THREE.Mesh(new THREE.ConeGeometry(0.66 * s, 3.0 * s, 10), skinMat);
      tailTip.rotation.z = -Math.PI / 2;
      tailTip.position.set(4.5 * s, 0.45 * s, 0.2 * s);
      g.add(tailTip);

      // Separate articulated upper-neck pivot so the entire rearing torso sways like a living cobra!
      const neckPivot = new THREE.Group();
      neckPivot.position.set(0, 2.55 * s, 0);
      g.add(neckPivot);

      const neckPts = posture === 'strike'
        ? [
            new THREE.Vector3(0, 0, 0),
            new THREE.Vector3(0.15 * s, 2.0 * s, -1.55 * s),
            new THREE.Vector3(0, 4.4 * s, -0.35 * s),
            new THREE.Vector3(0, 5.9 * s, 1.45 * s)
          ]
        : posture === 'sway'
        ? [
            new THREE.Vector3(0, 0, 0),
            new THREE.Vector3(-0.75 * s, 2.3 * s, -0.75 * s),
            new THREE.Vector3(0.65 * s, 4.8 * s, -0.15 * s),
            new THREE.Vector3(0, 6.9 * s, 0.75 * s)
          ]
        : [
            new THREE.Vector3(0, 0, 0),
            new THREE.Vector3(0.2 * s, 2.2 * s, -0.85 * s),
            new THREE.Vector3(0, 4.7 * s, -0.30 * s),
            new THREE.Vector3(0, 6.6 * s, 0.65 * s)
          ];

      const neckCurve = new THREE.CatmullRomCurve3(neckPts);
      const neckMesh = new THREE.Mesh(new THREE.TubeGeometry(neckCurve, 26, 0.64 * s, 11, false), skinMat);
      neckPivot.add(neckMesh);

      const topPt = neckPts[neckPts.length - 1];
      const headRig = makeCobraHoodAndHead((posture === 'strike' ? 1.24 : 1.15) * s, skinMat, gemCol);
      headRig.grp.position.set(topPt.x, topPt.y + 0.35 * s, topPt.z + 0.22 * s);
      if (posture === 'strike') headRig.grp.rotation.x = 0.24;
      neckPivot.add(headRig.grp);

      // Optional twin-hooded variant (e.g. Kaliya lineage)
      if (posture === 'twin') {
        [-1, 1].forEach((side) => {
          const sideCurve = new THREE.CatmullRomCurve3([
            new THREE.Vector3(0, 0.4 * s, -0.2 * s),
            new THREE.Vector3(side * 1.45 * s, 2.8 * s, -0.75 * s),
            new THREE.Vector3(side * 2.15 * s, 5.1 * s, 0.35 * s)
          ]);
          const sideNeck = new THREE.Mesh(new THREE.TubeGeometry(sideCurve, 18, 0.50 * s, 10, false), skinMat);
          const sideHead = makeCobraHoodAndHead(0.92 * s, skinMat, gemCol);
          sideHead.grp.position.set(side * 2.15 * s, 5.45 * s, 0.55 * s);
          sideHead.grp.rotation.y = side * 0.28;
          neckPivot.add(sideNeck, sideHead.grp);
        });
      }

      return { grp: g, neckPivot, headGrp: headRig.grp, tongueG: headRig.tongueG };
    }

    // =========================================================================
    // 12. MAHATAL (Y = -83, R = 48) — KADRU'S REAL 3D SCULPTED KING COBRAS (NAGAS)
    // =========================================================================
    const mahatalGrp = new THREE.Group();
    mahatalGrp.position.y = -83;
    const emeraldMat = new THREE.MeshStandardMaterial({ map: emeraldCavernTex, roughness: 0.56, metalness: 0.22 });
    const mahDisc = new THREE.Mesh(new THREE.CylinderGeometry(48, 46.5, 3.0, 56), [emeraldMat, emeraldMat, emeraldMat]);
    const mahRim = new THREE.Mesh(new THREE.TorusGeometry(48.4, 0.65, 8, 56), new THREE.MeshStandardMaterial({ color: 0x2dd4bf, emissive: 0x0f766e, emissiveIntensity: 0.45 }));
    mahRim.rotation.x = Math.PI / 2; mahRim.position.y = 1.5;
    mahatalGrp.add(mahDisc, mahRim);

    // Central Glowing GLSL Emerald Naga Sanctum Pool + Restored Head Entity (mahatal_naga_king.jpg) + Monumental 5-Hooded King Cobra Canopy!
    const nagaPool = new THREE.Mesh(
      new THREE.CylinderGeometry(13.8, 14.4, 0.45, 42),
      makeSacredWaterShaderMaterial({
        deepColor: 0x064e3b,
        shallowColor: 0x14b8a6,
        highlightColor: 0x99f6e4,
        speed: 0.9,
        scale: 0.34,
        opacity: 0.94
      })
    );
    nagaPool.position.y = 1.65;
    const nagaPoolRim = new THREE.Mesh(new THREE.TorusGeometry(14.1, 0.42, 8, 48), brightGoldMat);
    nagaPoolRim.rotation.x = Math.PI / 2;
    nagaPoolRim.position.y = 1.85;
    const nagaThrone = makeLotusPedestal(8.2, 12, brightGoldMat, emeraldMat);
    nagaThrone.position.y = 1.9;
    const mahatalNagaKing3D = makeSculpted3DCADStatue('./avatars/mahatal_naga_king.jpg', 12.6, 12.8, { volumetric: true, reliefDepth: 1.75, haloColor: 0x2dd4bf, backColor: 0xd4a437 });
    mahatalNagaKing3D.grp.position.set(0, 3.2, 8.4);
    mahatalGrp.add(nagaPool, nagaPoolRim, nagaThrone, mahatalNagaKing3D.grp);

    // Reusable `rigType: 'serpent'` 3D Articulated Nagas & Cobras (backed by src/scene/animals/buildSerpentRig.ts & serpentAnimator.ts!)
    // Centerpiece: Monumental 5-Hooded Sovereign Naga Takshaka perched cleanly on the central lotus throne arching ABOVE the Head Entity's crown!
    spawnArticulatedAnimal(mahatalGrp, 'naga_takshaka', 0, -0.4, 0, 1.48, () => 3.2, { probeGlb: false });

    // 6 Distinct Multi-Species Coiled & Rearing Serpent Guardians encircling Mahatal (grounded flush at y = 1.52 with soft contact shadows!)
    const mahatalSerpentPresets = [
      'naga_kaliya',     // 3-hooded obsidian-sapphire Naga
      'naga_kuhaka',     // Copper-gold strike-display King Cobra
      'naga_sushena',    // Pearl-jade celestial-frill Cobra
      'cobra_ruby',      // Crimson-ruby hooded Cobra
      'cobra_gold',      // Golden-amber strike-display Cobra
      'cobra_sapphire'   // Sapphire hooded Cobra
    ];
    for (let s = 0; s < 6; s++) {
      const a = (s / 6) * Math.PI * 2;
      const sx = Math.cos(a) * 28.5;
      const sz = Math.sin(a) * 28.5;
      spawnArticulatedAnimal(mahatalGrp, mahatalSerpentPresets[s], sx, sz, -a - Math.PI / 2, 1.18, () => 1.52, { probeGlb: false });

      const treeUrl = s % 2 === 0 ? './fauna-flora/kalpa_kadamba_tree.jpg' : './fauna-flora/bat_pipal_trees.jpg';
      const grove = makePhotorealisticCrossTree(treeUrl, s % 2 === 0 ? 9.2 : 9.6, s % 2 === 0 ? 12.0 : 12.6);
      grove.position.set(Math.cos(a + Math.PI / 6) * 37.5, 1.52, Math.sin(a + Math.PI / 6) * 37.5);
      mahatalGrp.add(grove);
    }

    // 2 Finned Aquatic Water Cobras (`finStyle: 'aquatic-ribbon'`) swimming in traveling head->tail sine waves around the emerald pool!
    spawnArticulatedAnimal(mahatalGrp, 'water_cobra', 0, 0, 0, 0.92, () => 1.72, { swimRadius: 15.8, probeGlb: false });
    spawnArticulatedAnimal(mahatalGrp, 'water_cobra', 0, 0, Math.PI, 0.86, () => 1.72, { swimRadius: 18.2, probeGlb: false });

    // Clean Mahatal atmosphere: removed boxy white particle squares (`mahatalSpores`) & floating spheres (`nagaSwimmers`)!
    const mahatalCobras = [];

    // Realistic King Cobra Chevron & Dorsal Scale Texture Generator (from cobra_anaconda.html spec!)
    function makeCobraChevronTex(baseHex, darkHex, chevronHex) {
      return makeTex(THREE, 256, 2, 10, (ctx, s) => {
        ctx.fillStyle = baseHex; ctx.fillRect(0, 0, s, s);
        // Pale gold/cream V-shaped King Cobra chevrons along spine
        ctx.fillStyle = chevronHex;
        for (let y = 0; y < s; y += 28) {
          ctx.beginPath();
          ctx.moveTo(s * 0.5, y);
          ctx.lineTo(0, y + 14);
          ctx.lineTo(0, y + 20);
          ctx.lineTo(s * 0.5, y + 6);
          ctx.lineTo(s, y + 20);
          ctx.lineTo(s, y + 14);
          ctx.closePath();
          ctx.fill();
        }
        // Overlapping diamond scale ridges
        ctx.strokeStyle = darkHex; ctx.lineWidth = 1.6;
        const step = 16;
        for (let y = 0; y < s + step; y += step) {
          for (let x = 0; x < s + step; x += step) {
            const ox = ((y / step) % 2) * (step * 0.5);
            ctx.beginPath();
            ctx.moveTo(x + ox, y - step * 0.5);
            ctx.lineTo(x + ox + step * 0.5, y);
            ctx.lineTo(x + ox, y + step * 0.5);
            ctx.lineTo(x + ox - step * 0.5, y);
            ctx.closePath();
            ctx.stroke();
          }
        }
      });
    }

    // Continuous 3D Inverse-Kinematics King Cobra / Anaconda Engine (ZERO disjointed sphere beads!)
    // Smooth continuous tubular BufferGeometry rebuilt along 34 IK spine nodes with dynamic hood-flare,
    // heavy Anaconda mid-body taper, velocity inertia, & periodic predatory lunge/strike!
    function makeContinuousIKSerpent3D(cfg) {
      const N = 34;
      const segLen = cfg.segLen || 0.58;
      const radialSegs = 8;
      const spine = [];
      for (let i = 0; i < N; i++) {
        const a0 = cfg.ph - i * 0.04;
        spine.push({
          x: Math.cos(a0) * cfg.rad,
          z: Math.sin(a0) * cfg.rad,
          y: cfg.baseY || 1.95,
          ang: a0 + Math.PI / 2
        });
      }

      // Pre-allocate continuous tubular BufferGeometry (N rings × (radialSegs + 1) vertices)
      const ringVerts = radialSegs + 1;
      const vertCount = N * ringVerts;
      const positions = new Float32Array(vertCount * 3);
      const uvs = new Float32Array(vertCount * 2);
      const indices = [];
      for (let i = 0; i < N; i++) {
        for (let j = 0; j <= radialSegs; j++) {
          const idx = i * ringVerts + j;
          uvs[idx * 2] = j / radialSegs;
          uvs[idx * 2 + 1] = i / (N - 1);
        }
      }
      for (let i = 0; i < N - 1; i++) {
        for (let j = 0; j < radialSegs; j++) {
          const a = i * ringVerts + j;
          const b = (i + 1) * ringVerts + j;
          const c = (i + 1) * ringVerts + (j + 1);
          const d = i * ringVerts + (j + 1);
          indices.push(a, b, d, b, c, d);
        }
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
      geo.setIndex(indices);

      const skinTex = makeCobraChevronTex(cfg.baseHex, cfg.darkHex, cfg.chevronHex);
      const skinMat = new THREE.MeshStandardMaterial({
        map: skinTex, bumpMap: skinTex, bumpScale: 0.16,
        roughness: 0.30, metalness: 0.34, side: THREE.DoubleSide
      });
      const bodyMesh = new THREE.Mesh(geo, skinMat);
      bodyMesh.frustumCulled = false;

      // Sculpted menacing King Cobra head (parietal plates, brow ridges, amber slit-pupil eyes & forked crimson tongue)
      const headGrp = new THREE.Group();
      const skull = new THREE.Mesh(new THREE.SphereGeometry(0.42 * cfg.bulk, 12, 10), skinMat);
      skull.scale.set(0.95, 0.56, 1.65);
      const snout = new THREE.Mesh(new THREE.SphereGeometry(0.26 * cfg.bulk, 10, 8), skinMat);
      snout.scale.set(0.92, 0.50, 1.35); snout.position.set(0, -0.04 * cfg.bulk, 0.52 * cfg.bulk);
      headGrp.add(skull, snout);
      const eyeIrisMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0xd97706, emissiveIntensity: 0.9, roughness: 0.12 });
      const pupilMat = new THREE.MeshBasicMaterial({ color: 0x050505 });
      [-1, 1].forEach((side) => {
        const eye = new THREE.Mesh(new THREE.SphereGeometry(0.11 * cfg.bulk, 8, 8), eyeIrisMat);
        eye.position.set(side * 0.28 * cfg.bulk, 0.10 * cfg.bulk, 0.32 * cfg.bulk);
        const slit = new THREE.Mesh(new THREE.BoxGeometry(0.03 * cfg.bulk, 0.16 * cfg.bulk, 0.06 * cfg.bulk), pupilMat);
        slit.position.set(side * 0.34 * cfg.bulk, 0.10 * cfg.bulk, 0.38 * cfg.bulk);
        const brow = new THREE.Mesh(new THREE.BoxGeometry(0.16 * cfg.bulk, 0.07 * cfg.bulk, 0.28 * cfg.bulk), skinMat);
        brow.position.set(side * 0.27 * cfg.bulk, 0.20 * cfg.bulk, 0.28 * cfg.bulk);
        headGrp.add(eye, slit, brow);
      });
      const tongueG = new THREE.Group();
      tongueG.position.set(0, -0.08 * cfg.bulk, 0.78 * cfg.bulk);
      const tStem = new THREE.Mesh(new THREE.CylinderGeometry(0.02 * cfg.bulk, 0.025 * cfg.bulk, 0.55 * cfg.bulk, 5), cobraTongueMat);
      tStem.rotation.x = Math.PI / 2; tStem.position.z = 0.26 * cfg.bulk;
      [-1, 1].forEach((side) => {
        const fork = new THREE.Mesh(new THREE.ConeGeometry(0.02 * cfg.bulk, 0.28 * cfg.bulk, 4), cobraTongueMat);
        fork.rotation.x = Math.PI / 2; fork.rotation.z = -side * 0.45;
        fork.position.set(side * 0.09 * cfg.bulk, 0, 0.60 * cfg.bulk);
        tongueG.add(fork);
      });
      tongueG.add(tStem);
      headGrp.add(tongueG);

      const grp = new THREE.Group();
      grp.add(bodyMesh, headGrp);
      mahatalGrp.add(grp);

      return {
        grp, geo, spine, headGrp, tongueG, N, segLen, radialSegs, ringVerts,
        velX: 0, velZ: 0, hoodFlare: 1.0, simTime: cfg.ph * 3.0,
        rad: cfg.rad, spd: cfg.spd, ph: cfg.ph, bulk: cfg.bulk,
        baseY: cfg.baseY || 1.95, mode: cfg.mode || 'stalk'
      };
    }

    // 4 Distinct Continuous-Mesh 3D King Cobras & Anacondas with Different Sizes, Species & Movement Styles!
    const ikSerpents = [
      // 1. Classic Olive-Gold King Cobra (stalking + periodic hood-flare predatory lunge!)
      makeContinuousIKSerpent3D({ baseHex: '#2d3319', darkHex: '#111409', chevronHex: 'rgba(218,195,130,0.42)', rad: 16.8, spd: 0.44, ph: 0.2, bulk: 1.15, segLen: 0.56, baseY: 1.92, mode: 'lunge' }),
      // 2. Giant Obsidian-Sapphire Anaconda-Naga (heavy thick-bodied muscular figure-8 coils!)
      makeContinuousIKSerpent3D({ baseHex: '#172554', darkHex: '#020617', chevronHex: 'rgba(56,189,248,0.34)',  rad: 21.5, spd: 0.28, ph: 2.1, bulk: 1.48, segLen: 0.68, baseY: 2.02, mode: 'anaconda' }),
      // 3. Agile Emerald-Gold Takshaka Scout (fast sinuous S-wave weaving!)
      makeContinuousIKSerpent3D({ baseHex: '#065f46', darkHex: '#022c22', chevronHex: 'rgba(110,231,183,0.40)', rad: 19.2, spd: 0.54, ph: 4.0, bulk: 0.92, segLen: 0.48, baseY: 1.88, mode: 'weave' }),
      // 4. Copper-Crimson Kuhaka Viper-Cobra (erratic darting & rapid tongue-flicking!)
      makeContinuousIKSerpent3D({ baseHex: '#7c2d12', darkHex: '#2c0a04', chevronHex: 'rgba(251,191,36,0.42)',  rad: 23.4, spd: 0.48, ph: 5.5, bulk: 1.05, segLen: 0.52, baseY: 1.94, mode: 'lunge' })
    ];

    registerAnim(12, (time, step) => {
      // Hypnotic King Cobra full rearing-neck S-weave, hood breathing flare, & burst forked-tongue flicks!
      mahatalCobras.forEach((cb) => {
        if (cb.neckPivot) {
          cb.neckPivot.rotation.z = Math.sin(time * 1.35 + cb.ph) * 0.11;
          cb.neckPivot.rotation.x = Math.sin(time * 1.85 + cb.ph * 0.7) * 0.08;
          cb.neckPivot.rotation.y = Math.sin(time * 0.85 + cb.ph) * 0.18;
        }
        cb.headGrp.position.y = cb.baseY + Math.sin(time * 2.2 + cb.ph) * 0.32;
        cb.headGrp.rotation.z = Math.sin(time * 1.5 + cb.ph) * 0.10;
        cb.headGrp.rotation.y = Math.sin(time * 0.9 + cb.ph) * 0.22;
        const flare = 1.0 + Math.sin(time * 2.4 + cb.ph) * 0.05;
        cb.headGrp.scale.set(flare, 1.0, 1.0);
        const burst = (time * 0.8 + cb.ph) % 1;
        cb.tongueG.scale.z = burst < 0.25 ? (0.4 + Math.abs(Math.sin(time * 24 + cb.ph)) * 1.2) : 0.15;
      });

      // Continuous 3D IK King Cobra & Anaconda Physics (inertia, sinusoidal slither, dynamic hood flare & periodic lunge!)
      ikSerpents.forEach((sn) => {
        const dtC = Math.min(step, 0.05);
        const strikeCycle = (time * 0.22 + sn.ph) % 1;
        const striking = sn.mode === 'lunge' && strikeCycle > 0.78;
        sn.simTime += dtC * (striking ? 11.5 : sn.mode === 'anaconda' ? 3.8 : 6.2);

        // Compute organic target waypoint on Mahatal floor (ring, weave, or figure-8)
        const orbitA = time * sn.spd + sn.ph;
        const radMod = sn.mode === 'anaconda'
          ? Math.sin(orbitA * 2.0) * 3.2
          : sn.mode === 'weave'
          ? Math.sin(orbitA * 3.0) * 2.8
          : Math.sin(orbitA * 1.5) * 1.8;
        const tx = Math.cos(orbitA) * (sn.rad + radMod);
        const tz = Math.sin(orbitA) * (sn.rad + radMod);

        const head = sn.spine[0];
        const dx = tx - head.x, dz = tz - head.z;
        const targetAng = Math.atan2(dz, dx);

        // Dynamic Cobra Hood Flare (expands wide during strike/lunge!)
        const desiredFlare = striking ? 1.55 : sn.mode === 'anaconda' ? 0.82 : 1.08;
        sn.hoodFlare += (desiredFlare - sn.hoodFlare) * 0.09;

        // Heavy momentum + sinusoidal lateral undulation steering
        const slitherAmp = striking ? 0.14 : sn.mode === 'anaconda' ? 0.58 : 0.42;
        const moveAng = targetAng + Math.sin(sn.simTime) * slitherAmp;
        const maxSpd = striking ? 15.0 : sn.mode === 'anaconda' ? 5.8 : 9.4;
        const accel = striking ? 0.28 : 0.12;
        sn.velX += (Math.cos(moveAng) * maxSpd - sn.velX) * accel;
        sn.velZ += (Math.sin(moveAng) * maxSpd - sn.velZ) * accel;

        head.x += sn.velX * dtC;
        head.z += sn.velZ * dtC;
        // Raise head & flared hood upward into rearing cobra posture during strike/stalk!
        head.y = sn.baseY + (striking ? 1.85 : sn.mode === 'anaconda' ? 0.45 : 0.95) + Math.sin(sn.simTime * 0.7) * 0.22;
        head.ang = Math.atan2(sn.velZ, sn.velX);

        // Inverse Kinematics spine propagation + muscular secondary wave
        for (let i = 1; i < sn.N; i++) {
          const prev = sn.spine[i - 1];
          const curr = sn.spine[i];
          let ang = Math.atan2(prev.z - curr.z, prev.x - curr.x);
          ang += Math.sin(sn.simTime - i * 0.34) * (sn.mode === 'anaconda' ? 0.055 : 0.04);
          curr.x = prev.x - Math.cos(ang) * sn.segLen;
          curr.z = prev.z - Math.sin(ang) * sn.segLen;
          // Smooth rearing slope from raised head/hood down to grounded muscular body
          const lift = i < 7 ? Math.pow(1 - i / 7, 1.5) * (head.y - sn.baseY) : 0;
          curr.y = sn.baseY + lift;
          curr.ang = ang;
        }

        // Rebuild continuous 3D tubular BufferGeometry with authentic King Cobra hood + Anaconda mid-body taper!
        const posArr = sn.geo.attributes.position.array;
        for (let i = 0; i < sn.N; i++) {
          const p = sn.spine[i];
          const b = sn.bulk;
          let rx, ry;
          if (i === 0) { rx = 0.24 * b; ry = 0.20 * b; }
          else if (i <= 2) { rx = 0.36 * b; ry = 0.28 * b; }
          else if (i >= 3 && i <= 8) {
            // Iconic flared horizontal King Cobra hood (wide laterally, flatter vertically!)
            const hp = (i - 3) / 5;
            const hc = Math.sin(hp * Math.PI);
            rx = (0.36 + hc * 0.78 * sn.hoodFlare) * b;
            ry = (0.30 + hc * 0.10) * b;
          } else {
            // Heavy muscular Anaconda mid-body tapering to a whip-thin tail
            const bt = (i - 8) / (sn.N - 8);
            const rBody = Math.max(0.06, (0.46 + Math.sin(bt * Math.PI * 0.82) * 0.24) * (1 - Math.pow(bt, 1.45))) * b;
            rx = rBody; ry = rBody * 0.84;
          }
          const perpX = -Math.sin(p.ang);
          const perpZ = Math.cos(p.ang);
          for (let j = 0; j <= sn.radialSegs; j++) {
            const theta = (j / sn.radialSegs) * Math.PI * 2;
            const ct = Math.cos(theta), st = Math.sin(theta);
            const vIdx = (i * sn.ringVerts + j) * 3;
            posArr[vIdx]     = p.x + perpX * (ct * rx);
            posArr[vIdx + 1] = p.y + st * ry;
            posArr[vIdx + 2] = p.z + perpZ * (ct * rx);
          }
        }
        sn.geo.attributes.position.needsUpdate = true;
        sn.geo.computeVertexNormals();

        // Position & orient sculpted cobra head + flicking forked crimson tongue at spine[0]
        sn.headGrp.position.set(head.x, head.y + 0.08 * sn.bulk, head.z);
        sn.headGrp.rotation.y = Math.atan2(sn.velX, sn.velZ);
        sn.headGrp.rotation.x = striking ? -0.18 : 0.08;
        const tBurst = (time * 1.1 + sn.ph) % 1;
        sn.tongueG.scale.z = (striking || tBurst < 0.28) ? (0.5 + Math.abs(Math.sin(time * 24 + sn.ph)) * 1.35) : 0.12;
      });
    });

    orderedLayers.push({ idx: 12, grp: mahatalGrp });
    root.add(tag(mahatalGrp, 'lok-mahatal'));

    // =========================================================================
    // 13. RASATAL (Y = -94, R = 44) — NIVATAKAVACHAS FORTIFIED CITADELS &
    //     HORSE-DRAWN MANNED DAITYA WAR-CHARIOTS
    // =========================================================================
    const rasatalGrp = new THREE.Group();
    rasatalGrp.position.y = -94;
    const rasFortTex = loadStandinTileTex('./kshar-tex/k13_rasatal_fort.jpg', 3, 2, true);
    const rasFortNrm = loadStandinTileTex('./kshar-tex/k13_rasatal_fort_nrm.jpg', 3, 2, false);
    const sandMat = new THREE.MeshStandardMaterial({
      map: rasFortTex,
      normalMap: rasFortNrm,
      normalScale: new THREE.Vector2(0.8, 0.8),
      roughness: 0.78,
      metalness: 0.12
    });
    const rasChariotTex = loadStandinTileTex('./kshar-tex/k13_war_chariot.jpg', 2, 1, true);
    const rasChariotNrm = loadStandinTileTex('./kshar-tex/k13_war_chariot_nrm.jpg', 2, 1, false);
    const chariotArmorMat = new THREE.MeshStandardMaterial({
      map: rasChariotTex,
      normalMap: rasChariotNrm,
      normalScale: new THREE.Vector2(0.85, 0.85),
      roughness: 0.34,
      metalness: 0.72,
      side: THREE.DoubleSide
    });
    const darkBronzeMat = new THREE.MeshStandardMaterial({ color: 0x3b2314, roughness: 0.36, metalness: 0.72 });
    const horseCoatMat = new THREE.MeshStandardMaterial({ color: 0x2a1a12, roughness: 0.52, metalness: 0.16 });
    const horseBayMat = new THREE.MeshStandardMaterial({ color: 0x5c2d16, roughness: 0.50, metalness: 0.14 });
    const armorMat = new THREE.MeshStandardMaterial({ color: 0x7c2d12, roughness: 0.32, metalness: 0.78 });
    const skinWarriorMat = new THREE.MeshStandardMaterial({ color: 0x9a5b3c, roughness: 0.58, metalness: 0.08 });
    const rasDisc = new THREE.Mesh(new THREE.CylinderGeometry(44, 42.5, 3.0, 56), [sandMat, sandMat, sandMat]);
    const rasRim = new THREE.Mesh(new THREE.TorusGeometry(44.3, 0.55, 8, 56), copperMat);
    rasRim.rotation.x = Math.PI / 2; rasRim.position.y = 1.5;
    rasatalGrp.add(rasDisc, rasRim);

    // Carved Stone Chariot Patrol Track Ring (r = 15.2..21.8)
    const patrolTrack = new THREE.Mesh(
      new THREE.RingGeometry(15.2, 21.8, 56),
      new THREE.MeshStandardMaterial({ color: 0x4a2518, roughness: 0.86, metalness: 0.08 })
    );
    patrolTrack.rotation.x = -Math.PI / 2;
    patrolTrack.position.y = 1.53;
    const trackOuterCurb = new THREE.Mesh(new THREE.TorusGeometry(21.8, 0.22, 6, 56), copperMat);
    trackOuterCurb.rotation.x = Math.PI / 2; trackOuterCurb.position.y = 1.62;
    const trackInnerCurb = new THREE.Mesh(new THREE.TorusGeometry(15.2, 0.22, 6, 48), copperMat);
    trackInnerCurb.rotation.x = Math.PI / 2; trackInnerCurb.position.y = 1.62;
    rasatalGrp.add(patrolTrack, trackOuterCurb, trackInnerCurb);

    // Central Fortified Red-Sandstone Daitya Stronghold (Stepped Keep + 4 Corner Watchtowers + Arched Gate + Merlons)
    const keepGrp = new THREE.Group();
    keepGrp.position.set(0, 1.5, -6);
    const keepPlinth = new THREE.Mesh(new THREE.BoxGeometry(15.6, 1.4, 15.6), darkBronzeMat);
    keepPlinth.position.y = 0.7;
    const daityaKeep = new THREE.Mesh(new THREE.BoxGeometry(13.8, 6.8, 13.8), sandMat);
    daityaKeep.position.y = 4.6;
    const daityaCrown = new THREE.Mesh(new THREE.BoxGeometry(14.8, 1.0, 14.8), copperMat);
    daityaCrown.position.y = 8.4;
    // Arched bronze fortress gate with warm forge-hearth glow on the front (+Z) wall
    const gateFrame = new THREE.Mesh(new THREE.BoxGeometry(4.8, 5.2, 0.9), darkBronzeMat);
    gateFrame.position.set(0, 3.6, 6.95);
    const gateGlow = new THREE.Mesh(
      new THREE.BoxGeometry(3.2, 4.0, 0.4),
      new THREE.MeshStandardMaterial({ color: 0xf97316, emissive: 0xea580c, emissiveIntensity: 0.9, roughness: 0.3 })
    );
    gateGlow.position.set(0, 3.2, 7.25);
    keepGrp.add(keepPlinth, daityaKeep, daityaCrown, gateFrame, gateGlow);
    // 4 Corner Turrets with copper domes + battlement merlons
    [[-6.8, -6.8], [6.8, -6.8], [-6.8, 6.8], [6.8, 6.8]].forEach(([tx, tz]) => {
      const turret = new THREE.Mesh(new THREE.CylinderGeometry(1.75, 2.0, 9.6, 10), sandMat);
      turret.position.set(tx, 4.8, tz);
      const tCap = new THREE.Mesh(new THREE.ConeGeometry(2.15, 2.8, 10), copperMat);
      tCap.position.set(tx, 10.9, tz);
      const tFinial = new THREE.Mesh(new THREE.SphereGeometry(0.42, 8, 8), brightGoldMat);
      tFinial.position.set(tx, 12.45, tz);
      keepGrp.add(turret, tCap, tFinial);
    });
    for (let m = -2; m <= 2; m++) {
      const merlonF = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.1, 0.7), sandMat);
      merlonF.position.set(m * 2.4, 9.4, 7.0);
      const merlonB = merlonF.clone(); merlonB.position.z = -7.0;
      keepGrp.add(merlonF, merlonB);
    }

    const daityaLotus = makeLotusPedestal(7.2, 12, goldLotusMat, sandMat);
    daityaLotus.position.set(0, 1.6, 8.8);
    const daityaShrine = makeSculpted3DCADStatue('./avatars/rasatal_daitya_warriors.jpg', 13.8, 16.8, { volumetric: true, reliefDepth: 1.75, haloColor: 0xea580c, backColor: 0xd4a437 });
    daityaShrine.grp.position.set(0, 3.2, 8.8);
    rasatalGrp.add(keepGrp, daityaLotus, daityaShrine.grp);

    // 5 Fortified Watch-Bastions (Crenellated Towers with Copper Domes & War Banners) + Craggy Cliffs
    const rasaTorches = [];
    const rasaBanners = [];
    const bannerMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, emissive: 0x991b1b, emissiveIntensity: 0.38, side: THREE.DoubleSide });
    const rasaObstacles = [[0, -6, 11.8], [0, 8.5, 7.4]];
    for (let r = 0; r < 5; r++) {
      const a = (r / 5) * Math.PI * 2;
      const cx = Math.cos(a) * 35.5, cz = Math.sin(a) * 35.5;
      const cragGrp = new THREE.Group();
      cragGrp.position.set(cx, 1.5, cz);
      const crag1 = new THREE.Mesh(new THREE.ConeGeometry(4.8, 9.6, 7), sandMat);
      crag1.position.y = 4.6;
      const crag2 = new THREE.Mesh(new THREE.ConeGeometry(3.1, 6.4, 6), sandMat);
      crag2.position.set(2.4, 3.1, 1.2);
      cragGrp.add(crag1, crag2);

      const bx = Math.cos(a + 0.42) * 27.6, bz = Math.sin(a + 0.42) * 27.6;
      const bastGrp = new THREE.Group();
      bastGrp.position.set(bx, 1.5, bz);
      bastGrp.rotation.y = -a - 0.42;
      const bBase = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 3.7, 5.8, 8), sandMat);
      bBase.position.y = 2.9;
      const bRim = new THREE.Mesh(new THREE.CylinderGeometry(3.6, 3.3, 0.85, 8), copperMat);
      bRim.position.y = 6.1;
      const bRoof = new THREE.Mesh(new THREE.ConeGeometry(2.6, 2.5, 8), darkBronzeMat);
      bRoof.position.y = 7.7;
      const bPole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.10, 3.2, 6), brightGoldMat);
      bPole.position.set(0, 10.2, 0);
      const bFlag = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 1.1), bannerMat);
      bFlag.position.set(1.0, 11.1, 0);
      bastGrp.add(bBase, bRim, bRoof, bPole, bFlag);
      rasaBanners.push({ mesh: bFlag, ph: r * 1.3 });

      rasatalGrp.add(cragGrp, bastGrp);
      rasaObstacles.push([cx, cz, 6.8], [bx, bz, 5.6]);
    }
    for (let r = 0; r < 5; r++) {
      const a = (r / 5) * Math.PI * 2;
      // Pair of flickering cavern torch braziers cleanly clear of chariots (r=18.4), bastions (r=27.6), crags & war-chief!
      [[13.4, 0.24], [32.2, -0.32]].forEach(([rr, da], j) => {
        const ta = a + da;
        const tx = Math.cos(ta) * rr, tz = Math.sin(ta) * rr;
        if (!isClearOf(tx, tz, rasaObstacles)) return;
        const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.68, 3.4, 8), copperMat);
        stand.position.set(tx, 3.1, tz);
        const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.45, 0.65, 10), darkBronzeMat);
        bowl.position.set(tx, 4.7, tz);
        const fl = makeFlameCluster(1.2, 0xf97316, 0xfef08a);
        fl.position.set(tx, 5.1, tz);
        rasaTorches.push({ fl, ph: r * 1.4 + j * 2.1 });
        rasatalGrp.add(stand, bowl, fl);
      });
    }

    // Helper: Sculpted 3D Galloping Armored War-Horse
    function makeWarHorse(coatMat) {
      const hGrp = new THREE.Group();
      // Muscular barrel torso + chest
      const torso = new THREE.Mesh(new THREE.SphereGeometry(0.76, 12, 10), coatMat);
      torso.scale.set(0.86, 0.92, 1.85);
      torso.position.set(0, 1.55, 0);
      // Crimson-gold war saddlecloth (jhul) draped over back
      const blanket = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.65, 1.35), bannerMat);
      blanket.position.set(0, 1.72, -0.05);
      // Arched muscular neck + sculpted head + golden chamfron armor plate + flowing mane
      const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.50, 1.28, 10), coatMat);
      neck.position.set(0, 2.25, 1.15);
      neck.rotation.x = 0.52;
      const head = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.48, 1.02), coatMat);
      head.position.set(0, 2.66, 1.72);
      head.rotation.x = 0.36;
      const chamfron = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.14, 0.88), brightGoldMat);
      chamfron.position.set(0, 2.86, 1.76);
      chamfron.rotation.x = 0.36;
      const mane = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.1, 0.34), darkBronzeMat);
      mane.position.set(0, 2.38, 0.88);
      mane.rotation.x = 0.52;
      // Flowing tail
      const tail = new THREE.Mesh(new THREE.ConeGeometry(0.22, 1.15, 7), darkBronzeMat);
      tail.position.set(0, 1.38, -1.42);
      tail.rotation.x = -0.62;
      hGrp.add(torso, blanket, neck, head, chamfron, mane, tail);

      // 4 Articulated Galloping Legs (pivoted at shoulder/hip)
      const legs = [];
      [[-0.42, 0.92, 0], [0.42, 0.92, 0.55], [-0.42, -0.88, Math.PI], [0.42, -0.88, Math.PI + 0.55]].forEach(([lx, lz, ph]) => {
        const legPivot = new THREE.Group();
        legPivot.position.set(lx, 1.35, lz);
        const legMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.10, 1.32, 7), coatMat);
        legMesh.position.y = -0.64;
        const hoof = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 0.18, 7), brightGoldMat);
        hoof.position.y = -1.28;
        legPivot.add(legMesh, hoof);
        hGrp.add(legPivot);
        legs.push({ pivot: legPivot, ph });
      });
      return { grp: hGrp, legs };
    }

    // Helper: Sculpted 3D Armored Nivata-Kavacha Warrior or Charioteer
    function makeDaityaWarrior(isCharioteer) {
      const wGrp = new THREE.Group();
      const lowerBody = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.50, 1.2, 9), armorMat);
      lowerBody.position.y = 0.6;
      const chest = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.42, 1.18, 10), armorMat);
      chest.position.y = 1.72;
      const chestPlate = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.82, 0.48), brightGoldMat);
      chestPlate.position.set(0, 1.78, 0.18);
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.36, 10, 8), skinWarriorMat);
      head.position.y = 2.65;
      const helm = new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.78, 8), brightGoldMat);
      helm.position.y = 3.08;
      wGrp.add(lowerBody, chest, chestPlate, head, helm);

      if (isCharioteer) {
        // Arms reaching forward to grip the golden reins
        [-0.48, 0.48].forEach((sx) => {
          const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.10, 0.95, 7), skinWarriorMat);
          arm.position.set(sx, 1.92, 0.48);
          arm.rotation.x = Math.PI / 2.2;
          wGrp.add(arm);
        });
      } else {
        // Warrior with raised gleaming war-spear/bow & embossed round shield!
        const rArm = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.11, 1.05, 7), skinWarriorMat);
        rArm.position.set(0.62, 2.22, 0.22);
        rArm.rotation.z = -0.45;
        const spearShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 4.4, 7), brightGoldMat);
        spearShaft.position.set(0.88, 2.85, 0.35);
        spearShaft.rotation.x = 0.22;
        const spearTip = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.75, 6), brightGoldMat);
        spearTip.position.set(0.88, 5.15, 0.82);
        spearTip.rotation.x = 0.22;
        const shield = new THREE.Mesh(new THREE.CylinderGeometry(0.82, 0.82, 0.14, 14), darkBronzeMat);
        shield.rotation.x = Math.PI / 2;
        shield.position.set(-0.72, 1.95, 0.52);
        const shieldBoss = new THREE.Mesh(new THREE.SphereGeometry(0.26, 8, 8), brightGoldMat);
        shieldBoss.position.set(-0.72, 1.95, 0.62);
        wGrp.add(rArm, spearShaft, spearTip, shield, shieldBoss);
      }
      return wGrp;
    }

    // Patrolling Ring of 4 Full Horse-Drawn Manned Daitya War-Chariots (clear paved ring r=18.4!)
    const warPatrol = new THREE.Group();
    warPatrol.position.y = 1.54;
    const chariotWheels = [];
    const chariotHorses = [];
    for (let wp = 0; wp < 4; wp++) {
      const a = (wp / 4) * Math.PI * 2;
      const ch = new THREE.Group();
      ch.position.set(Math.cos(a) * 18.4, 0, Math.sin(a) * 18.4);
      // Tangent heading along +Y rotation patrol so horses gallop head-first!
      ch.rotation.y = Math.PI - a;

      // Armored bronze & gold Ratha chariot floor, curved breastwork, & ornamental canopy
      const floor = new THREE.Mesh(new THREE.CylinderGeometry(1.75, 1.65, 0.32, 14), darkBronzeMat);
      floor.position.y = 1.25;
      const car = new THREE.Mesh(new THREE.CylinderGeometry(1.78, 1.48, 2.05, 14, 1, true, -Math.PI * 0.65, Math.PI * 1.3), chariotArmorMat);
      car.position.y = 2.3;
      const trimRim = new THREE.Mesh(new THREE.TorusGeometry(1.76, 0.12, 8, 20, Math.PI * 1.3), brightGoldMat);
      trimRim.rotation.x = Math.PI / 2; trimRim.rotation.z = -Math.PI * 0.65; trimRim.position.y = 3.32;
      // 4 slender canopy posts + domed crimson-gold Ratha umbrella (Chhatra)
      [[-1.2, 1.0], [1.2, 1.0], [-1.2, -1.0], [1.2, -1.0]].forEach(([px, pz]) => {
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.08, 3.6, 6), brightGoldMat);
        post.position.set(px, 3.1, pz);
        ch.add(post);
      });
      const canopy = new THREE.Mesh(new THREE.ConeGeometry(2.15, 1.35, 10), bannerMat);
      canopy.position.y = 5.45;
      const canopyFinial = new THREE.Mesh(new THREE.SphereGeometry(0.28, 8, 8), brightGoldMat);
      canopyFinial.position.y = 6.22;

      // Real 8-Spoked Spinning Golden Chariot Wheels + Axle
      const axle = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 4.4, 8), brightGoldMat);
      axle.rotation.z = Math.PI / 2; axle.position.y = 1.25;
      [-2.15, 2.15].forEach((wx) => {
        const wheelGrp = new THREE.Group();
        wheelGrp.position.set(wx, 1.25, 0);
        const rim = new THREE.Mesh(new THREE.TorusGeometry(1.25, 0.15, 8, 22), brightGoldMat);
        rim.rotation.y = Math.PI / 2;
        const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.42, 10), darkBronzeMat);
        hub.rotation.z = Math.PI / 2;
        wheelGrp.add(rim, hub);
        for (let sp = 0; sp < 4; sp++) {
          const spoke = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.38, 6), brightGoldMat);
          spoke.rotation.x = (sp / 4) * Math.PI;
          wheelGrp.add(spoke);
        }
        ch.add(wheelGrp);
        chariotWheels.push(wheelGrp);
      });

      // Charioteer (front) + Armored Nivata-Kavacha Warrior (standing behind with spear & shield)
      const driver = makeDaityaWarrior(true);
      driver.position.set(0, 1.35, 0.78);
      driver.scale.setScalar(0.86);
      const warrior = makeDaityaWarrior(false);
      warrior.position.set(0, 1.4, -0.35);
      warrior.scale.setScalar(0.95);

      // Harness Shafts, Cross-Yoke, Golden Reins & Twin Galloping War-Horses pulling in +Z
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 5.2, 7), copperMat);
      pole.rotation.x = Math.PI / 2;
      pole.position.set(0, 1.55, 3.6);
      const yoke = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 3.4, 7), brightGoldMat);
      yoke.rotation.z = Math.PI / 2;
      yoke.position.set(0, 2.25, 5.6);
      [-1.18, 1.18].forEach((hx, hi) => {
        const horse = makeWarHorse((wp + hi) % 2 === 0 ? horseCoatMat : horseBayMat);
        horse.grp.position.set(hx, 0, 4.9);
        ch.add(horse.grp);
        chariotHorses.push({ grp: horse.grp, legs: horse.legs, ph: wp * 1.7 + hi * 0.9 });
        // Golden rein connecting horse bridle back to charioteer's hands
        const rein = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 5.0, 5), brightGoldMat);
        rein.rotation.x = Math.PI / 2 - 0.08;
        rein.position.set(hx * 0.55, 2.85, 3.6);
        ch.add(rein);
      });

      // Fluttering Crimson War-Standard behind the canopy
      const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.10, 6.2, 6), brightGoldMat);
      mast.position.set(0, 4.5, -1.65);
      const flag = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 1.25), bannerMat);
      flag.position.set(0, 6.8, -2.75); flag.rotation.y = Math.PI / 2;
      rasaBanners.push({ mesh: flag, ph: wp * 1.9 });

      ch.add(floor, car, trimRim, canopy, canopyFinial, axle, driver, warrior, pole, yoke, mast, flag);
      warPatrol.add(ch);
    }

    // Giant Crossed Golden Gadas (Traditional Fluted War-Maces) centered cleanly atop the Daitya Stronghold!
    const gadaCrown = new THREE.Group();
    gadaCrown.position.set(0, 14.5, -6);
    [-0.55, 0.55].forEach((tilt) => {
      const gWrap = new THREE.Group();
      gWrap.rotation.z = tilt;
      const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.34, 8.2, 10), brightGoldMat);
      const maceHead = new THREE.Mesh(new THREE.SphereGeometry(1.75, 14, 12), brightGoldMat);
      maceHead.position.y = 4.2;
      const maceTip = new THREE.Mesh(new THREE.ConeGeometry(0.6, 1.5, 8), brightGoldMat);
      maceTip.position.y = 6.2;
      gWrap.add(handle, maceHead, maceTip);
      gadaCrown.add(gWrap);
    });
    const rasaSparks = makeRisingParticles(95, 38, 15, 0xfb7185, 1.35, 1313);
    rasaSparks.pts.position.y = 2.5;
    rasatalGrp.add(warPatrol, gadaCrown, rasaSparks.pts);

    registerAnim(13, (time, step) => {
      // Counter-clockwise patrol matches +Z forward horse direction!
      warPatrol.rotation.y += step * 0.34;
      chariotWheels.forEach((w) => { w.rotation.x += step * 4.8; });
      chariotHorses.forEach((h) => {
        h.grp.position.y = Math.abs(Math.sin(time * 7.5 + h.ph)) * 0.24;
        h.grp.rotation.x = Math.sin(time * 7.5 + h.ph) * 0.06;
        h.legs.forEach((l) => {
          l.pivot.rotation.x = Math.sin(time * 7.5 + h.ph + l.ph) * 0.58;
        });
      });
      rasaBanners.forEach((b) => {
        b.mesh.rotation.z = Math.sin(time * 5.2 + b.ph) * 0.12;
      });
      gadaCrown.rotation.y += step * 0.55;
      rasaTorches.forEach((t) => {
        const sc = 0.82 + Math.sin(time * 10.5 + t.ph) * 0.2 + Math.cos(time * 17.0 + t.ph) * 0.08;
        t.fl.scale.set(0.95, sc, 0.95);
        t.fl.rotation.y = Math.sin(time * 5 + t.ph) * 0.4;
      });
      rasaSparks.update(time);
    });

    orderedLayers.push({ idx: 13, grp: rasatalGrp });
    root.add(tag(rasatalGrp, 'lok-rasatal'));

    // =========================================================================
    // 14. PATAL (Y = -105, R = 40) — JEWEL-LIT CRYSTALLINE NAGALOK PALACE,
    //     TWINKLING MULTI-COLORED GEM SPIRES & GLOWING SUBTERRANEAN POOLS
    // =========================================================================
    const patalGrp = new THREE.Group();
    patalGrp.position.y = -105;
    const patalPalaceTex = loadStandinTileTex('./kshar-tex/k14_patal_palace.jpg', 4, 4, true);
    const patalPalaceNrm = loadStandinTileTex('./kshar-tex/k14_patal_palace_nrm.jpg', 4, 4, false);
    const patalFloorMat = new THREE.MeshStandardMaterial({ map: patalPalaceTex, normalMap: patalPalaceNrm, normalScale: new THREE.Vector2(0.75, 0.75), emissive: 0x312e81, emissiveIntensity: 0.32, roughness: 0.24, metalness: 0.45 });
    const patalDisc = new THREE.Mesh(new THREE.CylinderGeometry(40, 38.5, 3.2, 56), [goldMat, patalFloorMat, patalFloorMat]);
    const patalRim = new THREE.Mesh(new THREE.TorusGeometry(40.5, 0.72, 10, 56), brightGoldMat);
    patalRim.rotation.x = Math.PI / 2; patalRim.position.y = 1.6;
    patalGrp.add(patalDisc, patalRim);

    // Central Jewel-Lit Crystalline Palace of Vasuki + Monumental 7-Hooded Sapphire-Diamond King Cobra Vasuki!
    const pPalaceBase = new THREE.Mesh(new THREE.CylinderGeometry(11.5, 12.8, 1.8, 12), sapphireMat);
    pPalaceBase.position.y = 2.4;
    const pCrystalDome = new THREE.Mesh(
      new THREE.OctahedronGeometry(6.2, 1),
      new THREE.MeshStandardMaterial({ color: 0xa855f7, emissive: 0x7c3aed, emissiveIntensity: 0.45, roughness: 0.14, metalness: 0.4, transparent: true, opacity: 0.84 })
    );
    pCrystalDome.scale.set(1.05, 0.88, 1.05);
    pCrystalDome.position.y = 7.8;
    const pCrownSpire = new THREE.Mesh(new THREE.ConeGeometry(1.1, 4.2, 8), brightGoldMat);
    pCrownSpire.position.y = 14.5;
    patalGrp.add(pPalaceBase, pCrystalDome, pCrownSpire);

    // Reusable `rigType: 'serpent'` 7-Hooded Sapphire-Diamond Sovereign Vasuki arching cleanly ABOVE the Head Entity's crown!
    spawnArticulatedAnimal(patalGrp, 'naga_vasuki', 0, -0.6, 0, 1.46, () => 3.3, { probeGlb: false });

    // 4 Distinct Animated Coiled Serpent Guardians flanking Patal's glowing subterranean pools (flush at y = 1.62 with soft contact shadows!)
    const patalGuardians = ['naga_kaliya', 'naga_sushena', 'cobra_sapphire', 'cobra_gold'];
    for (let gc = 0; gc < 4; gc++) {
      const a = (gc * Math.PI) / 2;
      spawnArticulatedAnimal(patalGrp, patalGuardians[gc], Math.cos(a) * 24, Math.sin(a) * 24, -a - Math.PI / 2, 1.08, () => 1.62, { probeGlb: false });
    }

    // 2 Finned Aquatic Sapphire Water Cobras swimming in traveling head->tail sine waves around Vasuki's crystal palace!
    spawnArticulatedAnimal(patalGrp, 'water_cobra', 0, 0, 0.4, 0.88, () => 1.78, { swimRadius: 14.8, probeGlb: false });
    spawnArticulatedAnimal(patalGrp, 'water_cobra', 0, 0, 3.54, 0.84, () => 1.78, { swimRadius: 17.2, probeGlb: false });

    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * Math.PI * 2;
      const pil = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.55, 7.6, 8), brightGoldMat);
      pil.position.set(Math.cos(a) * 10.2, 6.8, Math.sin(a) * 10.2);
      patalGrp.add(pil);
    }
    const vasuki3D = makeSculpted3DCADStatue('./avatars/patal_vasuki.jpg', 12.6, 12.8, { volumetric: true, reliefDepth: 1.75, haloColor: 0x38bdf8, backColor: 0xd4a437 });
    vasuki3D.grp.position.set(0, 3.2, 8.6);
    patalGrp.add(vasuki3D.grp);

    // 4 Glowing Subterranean Jewel Pools (Animated Procedural Caustic Sapphire & Amethyst Water with Golden Rims!)
    function makeJewelPoolTex(deepHex, midHex, glowHex) {
      return makeTex(THREE, 256, 1, 1, (ctx, s) => {
        const g = ctx.createRadialGradient(s / 2, s / 2, s * 0.04, s / 2, s / 2, s * 0.5);
        g.addColorStop(0, glowHex); g.addColorStop(0.55, midHex); g.addColorStop(1, deepHex);
        ctx.fillStyle = g; ctx.fillRect(0, 0, s, s);
        ctx.strokeStyle = 'rgba(255,255,255,0.42)'; ctx.lineWidth = 2.2;
        for (let r = 18; r < s * 0.48; r += 22) {
          ctx.beginPath(); ctx.arc(s / 2, s / 2, r, 0, Math.PI * 2); ctx.stroke();
        }
        for (let i = 0; i < 24; i++) {
          const a = (i / 24) * Math.PI * 2;
          ctx.fillStyle = 'rgba(255,255,255,0.55)';
          ctx.beginPath();
          ctx.arc(s / 2 + Math.cos(a) * (35 + (i % 4) * 20), s / 2 + Math.sin(a) * (35 + (i % 4) * 20), 3.2, 0, Math.PI * 2);
          ctx.fill();
        }
      });
    }
    const patalSapphireTex = makeJewelPoolTex('#1e3a8a', '#0284c7', '#7dd3fc');
    const patalAmethystTex = makeJewelPoolTex('#581c87', '#db2777', '#f9a8d4');
    const patalSapphireWaterMat = new THREE.MeshStandardMaterial({
      map: patalSapphireTex, emissiveMap: patalSapphireTex, emissive: 0x38bdf8, emissiveIntensity: 0.72, roughness: 0.14, metalness: 0.28
    });
    const patalAmethystWaterMat = new THREE.MeshStandardMaterial({
      map: patalAmethystTex, emissiveMap: patalAmethystTex, emissive: 0xf472b6, emissiveIntensity: 0.72, roughness: 0.14, metalness: 0.28
    });
    const patalPools = [];
    for (let q = 0; q < 4; q++) {
      const a = (q * Math.PI) / 2 + Math.PI / 4;
      const px = Math.cos(a) * 21, pz = Math.sin(a) * 21;
      const pool = new THREE.Mesh(
        new THREE.CircleGeometry(5.25, 36),
        q % 2 === 0 ? patalSapphireWaterMat : patalAmethystWaterMat
      );
      pool.rotation.x = -Math.PI / 2;
      pool.position.set(px, 1.82, pz);
      const pRim = new THREE.Mesh(new THREE.TorusGeometry(5.35, 0.28, 8, 32), brightGoldMat);
      pRim.rotation.x = Math.PI / 2;
      pRim.position.set(px, 1.92, pz);
      patalPools.push(pool);
      patalGrp.add(pool, pRim);
    }

    // 18 Twinkling Multi-Colored Gem Spires — strictly clear of all 4 glowing pools & 4 guardian cobras!
    const patalObstacles = [];
    for (let q = 0; q < 4; q++) {
      const a = (q * Math.PI) / 2 + Math.PI / 4;
      patalObstacles.push([Math.cos(a) * 21, Math.sin(a) * 21, 8.2]);
    }
    for (let gc = 0; gc < 4; gc++) {
      const a = (gc * Math.PI) / 2;
      patalObstacles.push([Math.cos(a) * 24, Math.sin(a) * 24, 7.6]);
    }
    const gemCols = [0x38bdf8, 0xf472b6, 0x22c55e, 0xfbbf24, 0xc084fc, 0x2dd4bf];
    const patalGems = [];
    for (let g = 0; g < 18; g++) {
      const a = (g / 18) * Math.PI * 2;
      let rr = g % 2 === 0 ? 34.5 : 30.5;
      let gx = Math.cos(a) * rr, gz = Math.sin(a) * rr;
      if (!isClearOf(gx, gz, patalObstacles)) {
        rr = 35.5;
        gx = Math.cos(a) * rr; gz = Math.sin(a) * rr;
        if (!isClearOf(gx, gz, patalObstacles)) continue;
      }
      const col = gemCols[g % gemCols.length];
      const mat = new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 0.65, roughness: 0.1, metalness: 0.35 });
      const spire = new THREE.Mesh(new THREE.OctahedronGeometry(2.1 + (g % 3) * 0.45, 0), mat);
      spire.scale.set(0.72, 2.35, 0.72);
      spire.position.set(gx, 4.8 + (g % 3) * 0.9, gz);
      patalGems.push({ spire, mat, ph: g * 0.95 });
      patalGrp.add(spire);
    }

    // Gliding Faceted Subterranean Naga Jewel-Orbs (removed boxy floating particle squares around hoods!)
    const patalOrbs = new THREE.Group();
    patalOrbs.position.y = 4.6;
    for (let po = 0; po < 12; po++) {
      const a = (po / 12) * Math.PI * 2;
      const col = gemCols[po % gemCols.length];
      const orb = new THREE.Mesh(new THREE.OctahedronGeometry(0.85, 1), new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 0.95 }));
      orb.position.set(Math.cos(a) * 19.5, Math.sin(po) * 1.2, Math.sin(a) * 19.5);
      patalOrbs.add(orb);
    }
    patalGrp.add(patalOrbs);

    registerAnim(14, (time, step) => {
      pCrystalDome.rotation.y += step * 0.35;
      patalOrbs.rotation.y -= step * 0.52;
      patalPools.forEach((p, idx) => { p.rotation.z += step * (idx % 2 === 0 ? 0.24 : -0.24); });
      patalGems.forEach((g) => {
        g.mat.emissiveIntensity = 0.42 + Math.abs(Math.sin(time * 3.2 + g.ph)) * 0.68;
        g.spire.rotation.y += step * 0.55;
      });
    });

    orderedLayers.push({ idx: 14, grp: patalGrp });
    root.add(tag(patalGrp, 'lok-patal'));

    // =========================================================================
    // 15. +1 BASE REALM (Y = -126, R = 44): SHESHSHAYI NARAYAN ON COILED SHESHNAG
    //     DEEP-BLUE COSMIC OCEAN, 5-HOODED CANOPY, RECLINING NARAYAN & RIPPLES
    // =========================================================================
    const narGrp = new THREE.Group();
    narGrp.position.y = -126;

    const ksheeraOceanShaderMat = makeSacredWaterShaderMaterial({
      deepColor: 0x0c244a,
      shallowColor: 0x38bdf8,
      highlightColor: 0xf0f9ff,
      speed: 0.72,
      scale: 0.16,
      opacity: 0.98
    });
    const cosmicSea = new THREE.Mesh(new THREE.CylinderGeometry(44, 46, 2.8, 64), [goldMat, ksheeraOceanShaderMat, oceanMat]);
    const seaRim = new THREE.Mesh(new THREE.TorusGeometry(44.6, 1.0, 12, 64), goldMat);
    seaRim.rotation.x = Math.PI / 2; seaRim.position.y = 1.4;
    narGrp.add(cosmicSea, seaRim);

    // Gentle Expanding Water Ripple Rings on Cosmic Ocean
    const narRipples = [];
    for (let r = 0; r < 4; r++) {
      const rMat = new THREE.MeshBasicMaterial({ color: 0xbae6fd, transparent: true, opacity: 0.45, side: THREE.DoubleSide, depthWrite: false });
      const ring = new THREE.Mesh(new THREE.RingGeometry(15.5, 16.6, 48), rMat);
      ring.rotation.x = -Math.PI / 2; ring.position.y = 1.62;
      ring.userData.noHit = true;
      narRipples.push({ ring, mat: rMat, ph: r * 0.25 });
      narGrp.add(ring);
    }

    // Floating Buoyant Sheshnag + Reclining Narayan Assembly
    const sheshBedGrp = new THREE.Group();
    sheshBedGrp.position.y = 1.6;

    // Multi-tiered coiled golden-silver Sheshnag bed
    const coilSilverMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, emissive: 0x38bdf8, emissiveIntensity: 0.28, roughness: 0.22, metalness: 0.52 });
    const coil1 = new THREE.Mesh(new THREE.TorusGeometry(20.5, 3.1, 16, 64), coilSilverMat);
    coil1.rotation.x = Math.PI / 2; coil1.position.y = 2.6;
    const coil2 = new THREE.Mesh(new THREE.TorusGeometry(15.2, 2.7, 14, 56), goldMat);
    coil2.rotation.x = Math.PI / 2; coil2.position.y = 5.4;
    const coil3 = new THREE.Mesh(new THREE.TorusGeometry(9.8, 2.2, 12, 48), coilSilverMat);
    coil3.rotation.x = Math.PI / 2; coil3.position.y = 7.4;
    const coilCushion = new THREE.Mesh(new THREE.CylinderGeometry(11.5, 13.5, 2.4, 28), coilSilverMat);
    coilCushion.position.y = 6.6;
    sheshBedGrp.add(coil1, coil2, coil3, coilCushion);

    // Sculpted 7-Hooded Real King Cobra Sheshnag Canopy arching & gently swaying around Sheshshayi Narayan!
    const sheshHoods = [];
    for (let h = -3; h <= 3; h++) {
      const hGrp = new THREE.Group();
      const spreadX = h * 4.4;
      const spreadZ = -11.5 - Math.abs(h) * 0.6 + (Math.abs(h) === 3 ? 4.5 : 0);
      const hoodH = 24.4 - Math.abs(h) * 1.1;
      const neckCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(spreadX * 0.58, 6.2, -7.8 + (Math.abs(h) === 3 ? 3.2 : 0)),
        new THREE.Vector3(spreadX * 0.88, 14.8, spreadZ - 1.4),
        new THREE.Vector3(spreadX, hoodH, spreadZ + 2.2)
      ]);
      const neck = new THREE.Mesh(new THREE.TubeGeometry(neckCurve, 20, 0.92, 12, false), silverNagaMat);
      const sHead = makeCobraHoodAndHead(1.46 - Math.abs(h) * 0.06, silverNagaMat, 0x38bdf8);
      sHead.grp.position.set(spreadX, hoodH + 0.6, spreadZ + 2.6);
      sHead.grp.rotation.y = -h * 0.16;
      hGrp.add(neck, sHead.grp);
      sheshBedGrp.add(hGrp);
      sheshHoods.push({ grp: hGrp, head: sHead.grp, idx: h, baseRotY: -h * 0.16 });
    }

    const narAuraMat = new THREE.MeshBasicMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0.16, depthWrite: false });
    const narAura = new THREE.Mesh(new THREE.SphereGeometry(9.2, 22, 16), narAuraMat);
    narAura.scale.set(1.45, 0.72, 0.95);
    narAura.position.set(0, 12.2, -1.0);
    narAura.userData.noHit = true;

    // Classical Volumetric Sheshshayi Narayan (शेषशाई) enthroned on Sheshnag — sized for Narayan + Navel Lotus Brahma!
    const sheshStele = makeSculpted3DCADStatue('./avatars/sheshshayi_narayan.jpg', 22.4, 16.2, { volumetric: true, reliefDepth: 1.85, haloColor: 0x38bdf8, backColor: 0xd4a437, withArch: false });
    sheshStele.grp.position.set(0, 5.4, 3.2);
    sheshBedGrp.add(narAura, sheshStele.grp);
    narGrp.add(sheshBedGrp);

    registerAnim(15, (time, step) => {
      sheshBedGrp.position.y = 1.6 + Math.sin(time * 1.35) * 0.55;
      coil1.rotation.z += step * 0.12;
      sheshHoods.forEach((sh) => {
        sh.grp.rotation.z = Math.sin(time * 1.15 + sh.idx * 0.75) * 0.045;
        sh.head.rotation.y = sh.baseRotY + Math.sin(time * 0.85 + sh.idx * 0.9) * 0.11;
      });
      narAura.scale.set(1.45 + Math.sin(time * 1.9) * 0.08, 0.72 + Math.sin(time * 1.9) * 0.05, 0.95);
      narAuraMat.opacity = 0.15 + Math.sin(time * 1.9) * 0.06;
      narRipples.forEach((rp) => {
        const u = (time * 0.28 + rp.ph) % 1;
        const sc = 1.0 + u * 1.55;
        rp.ring.scale.set(sc, sc, 1);
        rp.mat.opacity = (1 - u) * 0.48;
      });
    });

    orderedLayers.push({ idx: 15, grp: narGrp });
    root.add(tag(narGrp, 'kshar-sheshshayi'));

    // =========================================================================
    // MULTIVERSE VERTICAL EXPANSION (48–80 units of open cosmic star-space
    // between every Lok so NO temples, Vimanas, or particles ever overlap!)
    // + SOLO-REALM ISOLATION when inspecting any individual Lok!
    // =========================================================================
    const KSHAR_Y_SHIFT = {
      0: 286, 1: 264, 2: 228, 3: 192, 4: 156, 5: 120, 6: 83, 7: 45,
      8: 0, 9: -37, 10: -74, 11: -111, 12: -148, 13: -185, 14: -222, 15: -260
    };
    orderedLayers.forEach((l) => {
      const dy = KSHAR_Y_SHIFT[l.idx] || 0;
      l.grp.position.y += dy;
      // Add a dedicated balanced local PointLight inside each isolated realm (calibrated, never overexposed)
      const localLight = new THREE.PointLight(0xfef3c7, 0.20, 170);
      localLight.position.set(0, 26, 20);
      l.grp.add(localLight);
    });
    // Stretch Ashta Avaran cosmic egg shells to gracefully enclose the expanded multiverse stack
    shellMeshes.forEach((m) => {
      m.position.y = 10;
      if (m.geometry && m.geometry.type === 'SphereGeometry') {
        m.scale.set(1.12, 3.55, 0.96);
      } else {
        m.scale.set(1.12, 3.55, 1.0);
      }
    });
    // Subtle luminous cosmic spine connecting the 14+1 multiverse realms in Full Stack mode
    const multiverseSpine = new THREE.Mesh(
      new THREE.CylinderGeometry(0.95, 0.95, 790, 12),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.22, depthWrite: false })
    );
    multiverseSpine.position.y = 4;
    multiverseSpine.userData.noHit = true;
    root.add(multiverseSpine);

    // Animated 3D Soul-Light Orb + Trailing Particle Ribbon for Karma Journey (Adho ↓ · Urdhva ↑ · Param ✦)
    let karmaBeamMode = 'off';
    const karmaBeamGrp = new THREE.Group();
    karmaBeamGrp.visible = false;
    const soulOrbMat = new THREE.MeshBasicMaterial({ color: 0xfef08a, transparent: true, opacity: 0.96 });
    const soulOrb = new THREE.Mesh(new THREE.SphereGeometry(5.5, 18, 14), soulOrbMat);
    const soulHaloMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.42, depthWrite: false, blending: THREE.AdditiveBlending });
    const soulHalo = new THREE.Mesh(new THREE.SphereGeometry(11.5, 18, 14), soulHaloMat);
    soulOrb.userData.noHit = true;
    soulHalo.userData.noHit = true;
    karmaBeamGrp.add(soulOrb, soulHalo);
    const trailCount = 36;
    const trailPos = new Float32Array(trailCount * 3);
    const trailGeo = new THREE.BufferGeometry();
    trailGeo.setAttribute('position', new THREE.BufferAttribute(trailPos, 3));
    const trailMat = new THREE.PointsMaterial({ color: 0xfef08a, size: 4.5, transparent: true, opacity: 0.85, depthWrite: false, blending: THREE.AdditiveBlending });
    const soulTrail = new THREE.Points(trailGeo, trailMat);
    soulTrail.userData.noHit = true;
    karmaBeamGrp.add(soulTrail);
    root.add(karmaBeamGrp);

    // Sync KSHAR_ZONES & KSHAR_LABELS to the expanded multiverse Y positions
    const expandedZones = KSHAR_ZONES.map((z) => {
      if (z.sliceIdx >= 90) {
        return { ...z, cam: { tx: 0, ty: 10, tz: 0, r: 740, theta: 0.30, phi: 1.14 } };
      }
      const dy = KSHAR_Y_SHIFT[z.sliceIdx] || 0;
      return { ...z, cam: { ...z.cam, ty: z.cam.ty + dy } };
    });
    const expandedLabels = KSHAR_LABELS.map((lb) => {
      const dy = KSHAR_Y_SHIFT[lb.sliceIdx] || 0;
      return { ...lb, pos: [lb.pos[0], lb.pos[1] + dy, lb.pos[2]] };
    });

    // =========================================================================
    // SLICE & SHELL VISIBILITY CONTROLLER (Solo-Multiverse Isolation!)
    // =========================================================================
    let activeSliceIdx = 99;
    let userWantsShells = true;
    const layerByIdx = new Map();
    orderedLayers.forEach((l) => layerByIdx.set(l.idx, l.grp));

    function setSlice(sliceIdx) {
      activeSliceIdx = sliceIdx;
      const showAll = sliceIdx >= 90;
      orderedLayers.forEach((l) => {
        // Solo-isolate the chosen realm so lower saucers never squish beneath it!
        l.grp.visible = showAll ? true : (l.idx === sliceIdx);
      });
      multiverseSpine.visible = showAll;
      // Auto-hide outer Ashta Avaran shells whenever viewing an individual Lok!
      shellMeshes.forEach((m) => { m.visible = showAll && userWantsShells; });
    }

    return {
      root,
      zones: expandedZones,
      labels: expandedLabels,
      clickableMeshes: clickable,
      setSlice,
      getActiveSlice: () => activeSliceIdx,
      setShellsVisible(on) {
        userWantsShells = on;
        shellMeshes.forEach((m) => { m.visible = on && activeSliceIdx >= 90; });
      },
      setKarmaBeam(mode) {
        karmaBeamMode = mode || 'off';
        karmaBeamGrp.visible = karmaBeamMode !== 'off';
        if (karmaBeamMode === 'adho') {
          soulOrbMat.color.setHex(0xfb7185); soulHaloMat.color.setHex(0xf97316); trailMat.color.setHex(0xfb923c);
        } else if (karmaBeamMode === 'urdhva') {
          soulOrbMat.color.setHex(0xfef08a); soulHaloMat.color.setHex(0xf59e0b); trailMat.color.setHex(0xfde047);
        } else if (karmaBeamMode === 'param') {
          soulOrbMat.color.setHex(0xffffff); soulHaloMat.color.setHex(0x38bdf8); trailMat.color.setHex(0x7dd3fc);
        }
      },
      animate(t, dt, cam) {
        const time = typeof t === 'number' ? t : 0;
        const step = (typeof dt === 'number' && dt > 0 && dt < 0.2) ? dt : 0.016;
        oceanTex.offset.x = (time * 0.032) % 1;
        oceanTex.offset.y = (time * 0.022) % 1;
        const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        for (let w = 0; w < waterShaders.length; w++) {
          waterShaders[w].uniforms.uTime.value = reducedMotion ? 0 : time;
        }
        if (karmaBeamGrp.visible) {
          // Pruthvi Lok expanded Y is ~20; animate Soul-Light physically traveling along the cosmic spine!
          const u = (time * 0.22) % 1;
          let yHead = 20;
          if (karmaBeamMode === 'adho') yHead = 20 - u * 360;
          else if (karmaBeamMode === 'urdhva') yHead = 20 + u * 290;
          else if (karmaBeamMode === 'param') yHead = 20 + u * 430;
          soulOrb.position.set(0, yHead, 0);
          soulHalo.position.set(0, yHead, 0);
          soulHalo.scale.setScalar(1 + Math.sin(time * 6) * 0.18);
          const arr = trailGeo.attributes.position.array;
          const dir = karmaBeamMode === 'adho' ? 1 : -1;
          for (let i = 0; i < trailCount; i++) {
            const frac = i / trailCount;
            const ang = time * 4.5 + i * 0.45;
            const rad = frac * 14;
            arr[i * 3] = Math.cos(ang) * rad;
            arr[i * 3 + 1] = yHead + dir * frac * 85;
            arr[i * 3 + 2] = Math.sin(ang) * rad;
          }
          trailGeo.attributes.position.needsUpdate = true;
        }
        // Advance any skeletal AnimationMixers on loaded rigged 3D .glb characters/animals
        for (let m = 0; m < glbMixers.length; m++) {
          glbMixers[m].update(step);
        }
        // Shared config-driven articulated 3D animal & serpent state-machine animator (idle, walk, turn, display)
        if (window.ParamdhamAnimals) {
          for (let a = 0; a < articulatedAnimals.length; a++) {
            const item = articulatedAnimals[a];
            if (item.rig && item.rig.config && item.rig.config.rigType === 'serpent' && window.ParamdhamAnimals.updateSerpentAnimator) {
              window.ParamdhamAnimals.updateSerpentAnimator(item.rig, step, item.state);
            } else {
              window.ParamdhamAnimals.updateAnimalAnimator(item.rig, step, item.state);
            }
          }
        }
        // Living Prana breath, warm Tejas inner glow & rising divine aura motes across ALL Kshar deities!
        for (let i = 0; i < sculptedHalos.length; i++) {
          const av = sculptedHalos[i];
          av.halo.rotation.z += step * (i % 2 === 0 ? 0.26 : -0.26);
          av.haloMat.opacity = 0.26 + Math.sin(time * 1.7 + i) * 0.09;
          if (av.livingBody) {
            const breath = Math.sin(time * 1.45 + i * 1.1);
            av.livingBody.scale.set(1 - breath * 0.005, 1 + breath * 0.015, 1);
            av.livingBody.rotation.z = Math.sin(time * 0.72 + i * 1.3) * 0.014;
          }
          if (av.frontMat) {
            av.frontMat.emissiveIntensity = 0.27 + Math.sin(time * 1.5 + i * 0.9) * 0.06;
          }
          if (av.auraMotes) {
            const arr = av.auraMotes.geometry.attributes.position.array;
            const cnt = arr.length / 3;
            for (let m = 0; m < cnt; m++) {
              const phase = ((time * 0.14 + m / cnt + i * 0.17) % 1);
              const ang = time * 0.45 + m * 1.1 + i;
              arr[m * 3] = Math.cos(ang) * (av.width * 0.36);
              arr[m * 3 + 1] = phase * av.height * 0.92 + av.height * 0.05;
              arr[m * 3 + 2] = 0.65 + Math.sin(ang) * 0.55;
            }
            av.auraMotes.geometry.attributes.position.needsUpdate = true;
          }
        }
        for (let i = 0; i < layerAnimators.length; i++) {
          const item = layerAnimators[i];
          const grp = layerByIdx.get(item.idx);
          if (grp && grp.visible) {
            item.fn(time, step, cam);
          }
        }
      }
    };
  }

  global.ParamdhamKsharDetailed3D = {
    KSHAR_ZONES,
    buildDetailedKsharRealm
  };
})(window);
