/**
 * Paramdham 3D Atlas — Reusable Config-Driven Articulated 3D Animal System
 * Browser runtime mirroring `src/scene/animals/` (Three.js r128+ compatible).
 *
 * Hard rules enforced:
 *  - NEVER renders an animal body, neck, or legs as a flat 2D plane/billboard.
 *  - Nano Banana 2D art is ONLY used as alpha-cutout feather textures on secondary
 *    curved 3D accent layers (e.g., 7 overlapping curved peacock tail-fan layers).
 *  - Every creature's feet sit flush at y = getTerrainHeight(x, z) with a feathered
 *    radial-gradient contact shadow disc (zero hard cutout shadow rings).
 */
(function (global) {
  'use strict';

  const PRESETS = {
    peacock: {
      species: 'peacock',
      scale: 1.0,
      palette: {
        primary: 0x0c4a8a,
        secondary: 0x0f766e,
        accent: 0x10b981,
        leg: 0x78716c,
        eye: 0x090d16,
        beakOrMuzzle: 0xd97706,
        crestOrHorn: 0x0f172a,
        emissive: 0x0369a1,
        emissiveIntensity: 0.22,
        roughness: 0.30,
        metalness: 0.42
      },
      bodyProportions: {
        torsoLength: 1.55,
        torsoRadius: 0.56,
        torsoHeight: 0.52,
        chestScale: 1.12,
        rumpScale: 0.88,
        neckLength: 1.28,
        neckRadius: 0.145,
        neckPitch: -0.18,
        headRadius: 0.22,
        headLength: 0.32,
        legLength: 1.22,
        legRadius: 0.055,
        stanceWidth: 0.44,
        tailLength: 2.95,
        shadowRadius: 1.45
      },
      neckSegments: 2,
      legCount: 2,
      gait: {
        walkSpeed: 1.35,
        strideFrequency: 3.0,
        strideAngle: 0.46,
        kneeFlexion: 0.62,
        ankleFlexion: 0.38,
        bodyBob: 0.075,
        turnSpeed: 1.65,
        patrolRadius: 3.2
      },
      hasWings: true,
      hasTailFan: true,
      textureMaps: {
        tailFanTexture: './fauna-flora/peacock.jpg',
        bodyPattern: 'iridescent'
      },
      ornaments: {
        headOrnament: 'peacock-crest',
        hasBeak: true,
        hasEars: false,
        tailFanLayers: 7,
        tailFanRadius: 3.05,
        tailFanArc: Math.PI * 1.14
      },
      glbTargetHeight: 4.35,
      glbPath: './models/peacock.glb'
    },

    deer: {
      species: 'deer',
      scale: 1.0,
      palette: {
        primary: 0xb4723c,
        secondary: 0x854d27,
        accent: 0xfef3c7,
        leg: 0x92582c,
        eye: 0x111827,
        beakOrMuzzle: 0x3b2416,
        crestOrHorn: 0xd6c7a9,
        emissive: 0x451a03,
        emissiveIntensity: 0.08,
        roughness: 0.62,
        metalness: 0.06
      },
      bodyProportions: {
        torsoLength: 2.15,
        torsoRadius: 0.54,
        torsoHeight: 0.56,
        chestScale: 1.02,
        rumpScale: 0.96,
        neckLength: 1.08,
        neckRadius: 0.19,
        neckPitch: -0.32,
        headRadius: 0.27,
        headLength: 0.48,
        legLength: 1.55,
        legRadius: 0.075,
        stanceWidth: 0.64,
        stanceLength: 1.48,
        tailLength: 0.55,
        tailRadius: 0.065,
        shadowRadius: 1.65
      },
      neckSegments: 2,
      legCount: 4,
      gait: {
        walkSpeed: 1.55,
        strideFrequency: 2.8,
        strideAngle: 0.42,
        kneeFlexion: 0.55,
        ankleFlexion: 0.32,
        bodyBob: 0.06,
        turnSpeed: 1.5,
        patrolRadius: 3.4
      },
      hasWings: false,
      hasTailFan: false,
      textureMaps: { bodyPattern: 'spotted' },
      ornaments: {
        headOrnament: 'antlers',
        hasBeak: false,
        hasEars: true,
        earStyle: 'pointed'
      },
      glbPath: './models/spotted_deer.glb'
    },

    nandi: {
      species: 'nandi',
      scale: 1.0,
      palette: {
        primary: 0xf1f5f9,
        secondary: 0xe2e8f0,
        accent: 0xd4af37,
        leg: 0xe2e8f0,
        eye: 0x0f172a,
        beakOrMuzzle: 0x94a3b8,
        crestOrHorn: 0xd4af37,
        emissive: 0x475569,
        emissiveIntensity: 0.14,
        roughness: 0.46,
        metalness: 0.12
      },
      bodyProportions: {
        torsoLength: 2.65,
        torsoRadius: 0.88,
        torsoHeight: 0.84,
        chestScale: 1.12,
        rumpScale: 0.94,
        neckLength: 0.92,
        neckRadius: 0.38,
        neckPitch: -0.15,
        headRadius: 0.44,
        headLength: 0.68,
        legLength: 1.38,
        legRadius: 0.13,
        stanceWidth: 1.05,
        stanceLength: 1.78,
        tailLength: 1.18,
        tailRadius: 0.065,
        shadowRadius: 2.15
      },
      neckSegments: 2,
      legCount: 4,
      gait: {
        walkSpeed: 0.95,
        strideFrequency: 1.9,
        strideAngle: 0.3,
        kneeFlexion: 0.42,
        ankleFlexion: 0.25,
        bodyBob: 0.04,
        turnSpeed: 0.95,
        patrolRadius: 0
      },
      hasWings: false,
      hasTailFan: false,
      textureMaps: { bodyPattern: 'sacred-caparison' },
      ornaments: {
        headOrnament: 'bull-horns',
        hasBeak: false,
        hasEars: true,
        earStyle: 'bovine',
        hasHump: true,
        hasSaddlecloth: true,
        saddleColor: 0x9f1239
      },
      glbPath: './models/nandi_bull.glb'
    },

    airavata: {
      species: 'airavata',
      scale: 1.0,
      palette: {
        primary: 0xf8fafc,
        secondary: 0xe2e8f0,
        accent: 0xf59e0b,
        leg: 0xf1f5f9,
        eye: 0x0f172a,
        beakOrMuzzle: 0xe2e8f0,
        crestOrHorn: 0xd4af37,
        emissive: 0x64748b,
        emissiveIntensity: 0.14,
        roughness: 0.48,
        metalness: 0.14
      },
      bodyProportions: {
        torsoLength: 3.35,
        torsoRadius: 1.28,
        torsoHeight: 1.24,
        chestScale: 1.08,
        rumpScale: 0.96,
        neckLength: 0.72,
        neckRadius: 0.62,
        neckPitch: 0.05,
        headRadius: 0.78,
        headLength: 0.88,
        legLength: 1.85,
        legRadius: 0.28,
        stanceWidth: 1.55,
        stanceLength: 2.15,
        tailLength: 1.25,
        tailRadius: 0.075,
        shadowRadius: 2.85
      },
      neckSegments: 2,
      legCount: 4,
      gait: {
        walkSpeed: 0.85,
        strideFrequency: 1.5,
        strideAngle: 0.24,
        kneeFlexion: 0.32,
        ankleFlexion: 0.18,
        bodyBob: 0.035,
        turnSpeed: 0.75,
        patrolRadius: 2.2
      },
      hasWings: false,
      hasTailFan: false,
      textureMaps: { bodyPattern: 'sacred-caparison' },
      ornaments: {
        headOrnament: 'elephant-tusks-4',
        hasBeak: false,
        hasEars: true,
        earStyle: 'elephant',
        hasTrunk: true,
        hasSaddlecloth: true,
        saddleColor: 0xb91c1c
      },
      glbPath: './models/airavata_elephant.glb'
    },
    cobra: {
      rigType: 'serpent',
      species: 'cobra',
      scale: 1.15,
      segmentCount: 24,
      length: 18.0,
      bodyRadius: 0.62,
      coilTurns: 2.25,
      coilRadius: 3.2,
      rearHeight: 6.4,
      headCount: 1,
      hoodWidth: 2.25,
      finStyle: 'dorsal-ridge',
      defaultBehavior: 'coil_idle',
      swimRadius: 0,
      waveSpeed: 2.4,
      waveFrequency: 0.65,
      scalePalette: {
        primary: 0x0f766e,
        secondary: 0x064e3b,
        accent: 0xd4a74a,
        belly: 0xe6c87a,
        hoodEdge: 0x134e4a,
        eye: 0xfacc15,
        tongue: 0xef4444,
        gem: 0x5eead4,
        finColor: 0x2dd4bf,
        roughnessMin: 0.34,
        roughnessMax: 0.68,
        metalness: 0.18,
        scaleTexture: './fauna-flora/naga_scales_takshaka.jpg',
        throatTexture: './fauna-flora/naga_throat_takshaka.jpg'
      },
      glbPath: './models/cobra.glb'
    },
    water_cobra: {
      rigType: 'serpent',
      species: 'water_cobra',
      scale: 0.92,
      segmentCount: 26,
      length: 13.5,
      bodyRadius: 0.44,
      coilTurns: 0,
      coilRadius: 0,
      rearHeight: 1.65,
      headCount: 1,
      hoodWidth: 1.85,
      finStyle: 'aquatic-ribbon',
      defaultBehavior: 'swim',
      swimRadius: 17.5,
      waveSpeed: 5.4,
      waveFrequency: 0.85,
      swimSpeed: 0.42,
      scalePalette: {
        primary: 0x0d9488,
        secondary: 0x064e3b,
        accent: 0x5eead4,
        belly: 0xd4b46a,
        hoodEdge: 0x115e59,
        eye: 0xfde047,
        tongue: 0xef4444,
        gem: 0x5eead4,
        finColor: 0x5eead4,
        roughnessMin: 0.24,
        roughnessMax: 0.56,
        metalness: 0.22,
        scaleTexture: './fauna-flora/naga_scales_takshaka.jpg',
        throatTexture: './fauna-flora/naga_throat_takshaka.jpg'
      },
      glbPath: './models/water_cobra.glb'
    },
    naga_takshaka: {
      rigType: 'serpent',
      species: 'naga_takshaka',
      scale: 1.32,
      segmentCount: 28,
      length: 26.0,
      bodyRadius: 0.92,
      coilTurns: 2.6,
      coilRadius: 5.2,
      rearHeight: 8.2,
      headCount: 5,
      hoodWidth: 2.35,
      finStyle: 'celestial-frill',
      defaultBehavior: 'coil_idle',
      swimRadius: 0,
      waveSpeed: 2.1,
      waveFrequency: 0.55,
      scalePalette: {
        primary: 0xffffff,
        secondary: 0x064e3b,
        accent: 0xd4a74a,
        belly: 0xf3dca0,
        hoodEdge: 0x065f46,
        eye: 0xfacc15,
        tongue: 0xef4444,
        gem: 0x5eead4,
        finColor: 0x2dd4bf,
        roughnessMin: 0.32,
        roughnessMax: 0.66,
        metalness: 0.22,
        scaleTexture: './fauna-flora/naga_scales_takshaka.jpg',
        throatTexture: './fauna-flora/naga_throat_takshaka.jpg'
      },
      glbPath: './models/naga_takshaka.glb'
    },
    naga_kaliya: {
      rigType: 'serpent',
      species: 'naga_kaliya',
      scale: 1.18,
      segmentCount: 24,
      length: 19.5,
      bodyRadius: 0.68,
      coilTurns: 2.3,
      coilRadius: 3.4,
      rearHeight: 6.6,
      headCount: 3,
      hoodWidth: 2.2,
      finStyle: 'dorsal-ridge',
      defaultBehavior: 'coil_idle',
      swimRadius: 0,
      waveSpeed: 2.3,
      waveFrequency: 0.62,
      scalePalette: {
        primary: 0x60a5fa,
        secondary: 0x0f172a,
        accent: 0x38bdf8,
        belly: 0xcbd5e1,
        hoodEdge: 0x1e3a8a,
        eye: 0x38bdf8,
        tongue: 0xef4444,
        gem: 0x38bdf8,
        finColor: 0x38bdf8,
        roughnessMin: 0.30,
        roughnessMax: 0.64,
        metalness: 0.28,
        scaleTexture: './fauna-flora/naga_scales_takshaka.jpg',
        throatTexture: './fauna-flora/naga_throat_takshaka.jpg'
      },
      glbPath: './models/naga_kaliya.glb'
    },
    naga_kuhaka: {
      rigType: 'serpent',
      species: 'naga_kuhaka',
      scale: 1.16,
      segmentCount: 22,
      length: 18.0,
      bodyRadius: 0.64,
      coilTurns: 2.1,
      coilRadius: 3.1,
      rearHeight: 6.5,
      headCount: 1,
      hoodWidth: 2.4,
      finStyle: 'dorsal-ridge',
      defaultBehavior: 'strike_display',
      swimRadius: 0,
      waveSpeed: 2.6,
      waveFrequency: 0.68,
      scalePalette: {
        primary: 0xf59e0b,
        secondary: 0x451a03,
        accent: 0xfde047,
        belly: 0xfef08a,
        hoodEdge: 0x92400e,
        eye: 0xfef08a,
        tongue: 0xef4444,
        gem: 0xf59e0b,
        finColor: 0xfbbf24,
        roughnessMin: 0.34,
        roughnessMax: 0.68,
        metalness: 0.24,
        scaleTexture: './fauna-flora/naga_scales_takshaka.jpg',
        throatTexture: './fauna-flora/naga_throat_takshaka.jpg'
      },
      glbPath: './models/naga_kuhaka.glb'
    },
    naga_sushena: {
      rigType: 'serpent',
      species: 'naga_sushena',
      scale: 1.18,
      segmentCount: 24,
      length: 18.5,
      bodyRadius: 0.62,
      coilTurns: 2.35,
      coilRadius: 3.25,
      rearHeight: 6.8,
      headCount: 1,
      hoodWidth: 2.2,
      finStyle: 'celestial-frill',
      defaultBehavior: 'coil_idle',
      swimRadius: 0,
      waveSpeed: 2.0,
      waveFrequency: 0.6,
      scalePalette: {
        primary: 0xe2e8f0,
        secondary: 0x334155,
        accent: 0x5eead4,
        belly: 0xf8fafc,
        hoodEdge: 0x475569,
        eye: 0xfacc15,
        tongue: 0xef4444,
        gem: 0x5eead4,
        finColor: 0x99f6e4,
        roughnessMin: 0.30,
        roughnessMax: 0.62,
        metalness: 0.26,
        scaleTexture: './fauna-flora/naga_scales_takshaka.jpg',
        throatTexture: './fauna-flora/naga_throat_takshaka.jpg'
      },
      glbPath: './models/naga_sushena.glb'
    },
    cobra_ruby: {
      rigType: 'serpent',
      species: 'cobra_ruby',
      scale: 1.16,
      segmentCount: 22,
      length: 18.0,
      bodyRadius: 0.64,
      coilTurns: 2.2,
      coilRadius: 3.15,
      rearHeight: 6.4,
      headCount: 1,
      hoodWidth: 2.3,
      finStyle: 'dorsal-ridge',
      defaultBehavior: 'coil_idle',
      swimRadius: 0,
      waveSpeed: 2.3,
      waveFrequency: 0.64,
      scalePalette: {
        primary: 0xfb7185,
        secondary: 0x4c0519,
        accent: 0xf43f5e,
        belly: 0xfecdd3,
        hoodEdge: 0x881337,
        eye: 0xfef08a,
        tongue: 0xef4444,
        gem: 0xfb7185,
        finColor: 0xfda4af,
        roughnessMin: 0.32,
        roughnessMax: 0.66,
        metalness: 0.22,
        scaleTexture: './fauna-flora/naga_scales_takshaka.jpg',
        throatTexture: './fauna-flora/naga_throat_takshaka.jpg'
      }
    },
    cobra_gold: {
      rigType: 'serpent',
      species: 'cobra_gold',
      scale: 1.2,
      segmentCount: 24,
      length: 18.8,
      bodyRadius: 0.66,
      coilTurns: 2.25,
      coilRadius: 3.25,
      rearHeight: 6.7,
      headCount: 1,
      hoodWidth: 2.35,
      finStyle: 'celestial-frill',
      defaultBehavior: 'strike_display',
      swimRadius: 0,
      waveSpeed: 2.4,
      waveFrequency: 0.64,
      scalePalette: {
        primary: 0xfde047,
        secondary: 0x422006,
        accent: 0xf59e0b,
        belly: 0xfef9c3,
        hoodEdge: 0x854d0e,
        eye: 0xfef08a,
        tongue: 0xef4444,
        gem: 0xfde047,
        finColor: 0xfde047,
        roughnessMin: 0.30,
        roughnessMax: 0.62,
        metalness: 0.30,
        scaleTexture: './fauna-flora/naga_scales_takshaka.jpg',
        throatTexture: './fauna-flora/naga_throat_takshaka.jpg'
      }
    },
    cobra_sapphire: {
      rigType: 'serpent',
      species: 'cobra_sapphire',
      scale: 1.15,
      segmentCount: 24,
      length: 18.2,
      bodyRadius: 0.62,
      coilTurns: 2.25,
      coilRadius: 3.2,
      rearHeight: 6.5,
      headCount: 1,
      hoodWidth: 2.25,
      finStyle: 'dorsal-ridge',
      defaultBehavior: 'coil_idle',
      swimRadius: 0,
      waveSpeed: 2.2,
      waveFrequency: 0.62,
      scalePalette: {
        primary: 0x38bdf8,
        secondary: 0x172554,
        accent: 0x60a5fa,
        belly: 0xe0f2fe,
        hoodEdge: 0x1e3a8a,
        eye: 0xfef08a,
        tongue: 0xef4444,
        gem: 0x60a5fa,
        finColor: 0x7dd3fc,
        roughnessMin: 0.30,
        roughnessMax: 0.64,
        metalness: 0.28,
        scaleTexture: './fauna-flora/naga_scales_takshaka.jpg',
        throatTexture: './fauna-flora/naga_throat_takshaka.jpg'
      }
    },
    naga_vasuki: {
      rigType: 'serpent',
      species: 'naga_vasuki',
      scale: 1.42,
      segmentCount: 28,
      length: 30.0,
      bodyRadius: 0.96,
      coilTurns: 2.7,
      coilRadius: 5.6,
      rearHeight: 8.8,
      headCount: 7,
      hoodWidth: 2.38,
      finStyle: 'celestial-frill',
      defaultBehavior: 'coil_idle',
      swimRadius: 0,
      waveSpeed: 1.9,
      waveFrequency: 0.52,
      scalePalette: {
        primary: 0x38bdf8,
        secondary: 0x172554,
        accent: 0xc084fc,
        belly: 0xe0f2fe,
        hoodEdge: 0x1e3a8a,
        eye: 0xfacc15,
        tongue: 0xef4444,
        gem: 0x38bdf8,
        finColor: 0x818cf8,
        roughnessMin: 0.28,
        roughnessMax: 0.62,
        metalness: 0.28,
        scaleTexture: './fauna-flora/naga_scales_takshaka.jpg',
        throatTexture: './fauna-flora/naga_throat_takshaka.jpg'
      },
      glbPath: './models/naga_vasuki.glb'
    }
  };

  let _softShadowTex = null;
  const _featherCutoutCache = new Map();
  const _coatTexCache = new Map();

  function createCapsuleGeometry(THREE, radius, length, capSegments, radialSegments) {
    const cs = capSegments || 6;
    const rs = radialSegments || 12;
    if (typeof THREE.CapsuleGeometry === 'function') {
      return new THREE.CapsuleGeometry(radius, length, cs, rs);
    }
    const halfLen = length * 0.5;
    const pts = [];
    for (let i = 0; i <= cs; i++) {
      const t = (i / cs) * (Math.PI * 0.5);
      pts.push(new THREE.Vector2(Math.sin(t) * radius, -halfLen - Math.cos(t) * radius));
    }
    for (let i = 0; i <= cs; i++) {
      const t = (i / cs) * (Math.PI * 0.5);
      pts.push(new THREE.Vector2(Math.cos(t) * radius, halfLen + Math.sin(t) * radius));
    }
    return new THREE.LatheGeometry(pts, rs);
  }

  function getSoftContactShadowTexture(THREE) {
    if (_softShadowTex) return _softShadowTex;
    const S = 128;
    const c = document.createElement('canvas');
    c.width = S;
    c.height = S;
    const ctx = c.getContext('2d');
    const grad = ctx.createRadialGradient(S * 0.5, S * 0.5, S * 0.04, S * 0.5, S * 0.5, S * 0.5);
    grad.addColorStop(0.0, 'rgba(6, 10, 20, 0.50)');
    grad.addColorStop(0.44, 'rgba(6, 10, 20, 0.26)');
    grad.addColorStop(0.76, 'rgba(6, 10, 20, 0.07)');
    grad.addColorStop(1.0, 'rgba(6, 10, 20, 0.0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, S, S);
    _softShadowTex = new THREE.CanvasTexture(c);
    return _softShadowTex;
  }

  function getFeatherFanCutoutTextures(THREE, url) {
    if (_featherCutoutCache.has(url)) return _featherCutoutCache.get(url);

    const src = (global.__ATLAS_ASSETS__ && global.__ATLAS_ASSETS__[url]) || url;
    // Start with a rich procedural peacock-ocellus fallback so there is never an unmapped frame
    const S = 512;
    const cCan = document.createElement('canvas'); cCan.width = S; cCan.height = S;
    const cCtx = cCan.getContext('2d');
    const aCan = document.createElement('canvas'); aCan.width = S; aCan.height = S;
    const aCtx = aCan.getContext('2d');

    cCtx.fillStyle = '#064e3b';
    cCtx.fillRect(0, 0, S, S);
    aCtx.fillStyle = '#000000';
    aCtx.fillRect(0, 0, S, S);
    for (let k = 0; k < 15; k++) {
      const ang = -Math.PI * 0.48 + (k / 14) * Math.PI * 0.96;
      const tipX = S * 0.5 + Math.sin(ang) * S * 0.44;
      const tipY = S * 0.96 - Math.cos(ang) * S * 0.88;
      cCtx.strokeStyle = '#10b981'; cCtx.lineWidth = 10;
      cCtx.beginPath(); cCtx.moveTo(S * 0.5, S * 0.96); cCtx.lineTo(tipX, tipY); cCtx.stroke();
      cCtx.fillStyle = '#f59e0b'; cCtx.beginPath(); cCtx.arc(tipX, tipY, 20, 0, Math.PI * 2); cCtx.fill();
      cCtx.fillStyle = '#0ea5e9'; cCtx.beginPath(); cCtx.arc(tipX, tipY, 12, 0, Math.PI * 2); cCtx.fill();
      cCtx.fillStyle = '#0f172a'; cCtx.beginPath(); cCtx.arc(tipX, tipY, 6, 0, Math.PI * 2); cCtx.fill();
      aCtx.strokeStyle = '#ffffff'; aCtx.lineWidth = 18;
      aCtx.beginPath(); aCtx.moveTo(S * 0.5, S * 0.96); aCtx.lineTo(tipX, tipY); aCtx.stroke();
      aCtx.fillStyle = '#ffffff'; aCtx.beginPath(); aCtx.arc(tipX, tipY, 24, 0, Math.PI * 2); aCtx.fill();
    }

    const colorTex = new THREE.CanvasTexture(cCan);
    const alphaTex = new THREE.CanvasTexture(aCan);
    colorTex.encoding = THREE.sRGBEncoding;

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = function () {
      cCtx.clearRect(0, 0, S, S);
      // Crop upper radial feather-fan crown of Nano Banana peacock art (strictly feathers, NEVER body/legs!)
      cCtx.drawImage(img, 0, 0, img.width, img.height * 0.68, 0, 0, S, S);
      const id = cCtx.getImageData(0, 0, S, S);
      const ad = aCtx.createImageData(S, S);
      const d = id.data;
      const o = ad.data;
      for (let y = 0; y < S; y++) {
        for (let x = 0; x < S; x++) {
          const idx = (y * S + x) * 4;
          const r = d[idx], g = d[idx + 1], b = d[idx + 2];
          const mx = Math.max(r, g, b);
          const u = (x / S - 0.5) * 2.0;
          const v = 1.0 - y / S;
          const rad = Math.sqrt(u * u + v * v);
          const bgKey = mx < 16 ? 0 : mx < 42 ? (mx - 16) / 26 : 1;
          const fanMask = rad < 0.98 && v > 0.04 ? Math.min(1, (0.98 - rad) * 8) : 0;
          const a = Math.round(bgKey * fanMask * 255);
          o[idx] = a; o[idx + 1] = a; o[idx + 2] = a; o[idx + 3] = 255;
        }
      }
      aCtx.putImageData(ad, 0, 0);
      colorTex.needsUpdate = true;
      alphaTex.needsUpdate = true;
    };
    img.src = src;

    const entry = { colorTex, alphaTex };
    _featherCutoutCache.set(url, entry);
    return entry;
  }

  function getProceduralCoatTexture(THREE, config) {
    const pat = config.textureMaps && config.textureMaps.bodyPattern;
    if (!pat || pat === 'solid') return null;
    const key = config.species + ':' + pat;
    if (_coatTexCache.has(key)) return _coatTexCache.get(key);

    const S = 256;
    const c = document.createElement('canvas'); c.width = S; c.height = S;
    const ctx = c.getContext('2d');
    const base = '#' + config.palette.primary.toString(16).padStart(6, '0');
    const sec = '#' + config.palette.secondary.toString(16).padStart(6, '0');
    const acc = '#' + config.palette.accent.toString(16).padStart(6, '0');
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, S, S);

    if (pat === 'spotted') {
      ctx.fillStyle = acc;
      for (let i = 0; i < 64; i++) {
        const px = (i * 73) % S;
        const py = ((i * 41) % (S * 0.72)) + S * 0.14;
        const rx = 4 + (i % 4);
        ctx.beginPath();
        ctx.ellipse(px, py, rx, rx * 0.72, 0.2, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (pat === 'iridescent') {
      for (let row = 0; row < 18; row++) {
        for (let col = 0; col < 14; col++) {
          const cx = (col + (row % 2) * 0.5) * (S / 14);
          const cy = row * (S / 18);
          ctx.fillStyle = (row + col) % 3 === 0 ? sec : acc;
          ctx.globalAlpha = 0.28;
          ctx.beginPath();
          ctx.arc(cx, cy, 8, 0, Math.PI);
          ctx.fill();
        }
      }
      ctx.globalAlpha = 1.0;
    }

    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    _coatTexCache.set(key, tex);
    return tex;
  }

  function createCurvedTailFanLayerGeo(THREE, radius, arcAngle, cupDepth) {
    const geo = new THREE.PlaneGeometry(1, 1, 18, 8);
    const pos = geo.attributes.position;
    const uv = geo.attributes.uv;
    for (let i = 0; i < pos.count; i++) {
      const u = uv.getX(i);
      const v = uv.getY(i);
      const ang = (u - 0.5) * arcAngle;
      const r = radius * (0.12 + v * 0.88);
      const x = Math.sin(ang) * r;
      const y = Math.cos(ang) * r;
      const z = -cupDepth * (v * v + (u - 0.5) * (u - 0.5) * 1.4);
      pos.setXYZ(i, x, y, z);
    }
    geo.computeVertexNormals();
    return geo;
  }

  function buildProceduralAnimal(THREE, config) {
    const s = config.scale || 1.0;
    const p = config.bodyProportions;
    const pal = config.palette;
    const orn = config.ornaments || {};

    const coatTex = getProceduralCoatTexture(THREE, config);
    const primaryMat = new THREE.MeshStandardMaterial({
      color: pal.primary,
      map: coatTex || null,
      emissive: pal.emissive !== undefined ? pal.emissive : pal.primary,
      emissiveIntensity: pal.emissiveIntensity !== undefined ? pal.emissiveIntensity : 0.14,
      roughness: pal.roughness !== undefined ? pal.roughness : 0.42,
      metalness: pal.metalness !== undefined ? pal.metalness : 0.16
    });
    const secondaryMat = new THREE.MeshStandardMaterial({
      color: pal.secondary,
      emissive: pal.secondary,
      emissiveIntensity: 0.12,
      roughness: 0.38,
      metalness: 0.22
    });
    const accentMat = new THREE.MeshStandardMaterial({
      color: pal.accent,
      emissive: pal.accent,
      emissiveIntensity: 0.18,
      roughness: 0.32,
      metalness: 0.28
    });
    const legMat = new THREE.MeshStandardMaterial({
      color: pal.leg !== undefined ? pal.leg : pal.secondary,
      roughness: 0.55,
      metalness: 0.10
    });
    const eyeMat = new THREE.MeshStandardMaterial({
      color: pal.eye !== undefined ? pal.eye : 0x090d16,
      roughness: 0.08,
      metalness: 0.65
    });
    const beakMat = new THREE.MeshStandardMaterial({
      color: pal.beakOrMuzzle !== undefined ? pal.beakOrMuzzle : 0xf59e0b,
      roughness: 0.35,
      metalness: 0.15
    });
    const hornMat = new THREE.MeshStandardMaterial({
      color: pal.crestOrHorn !== undefined ? pal.crestOrHorn : 0xd4af37,
      roughness: 0.30,
      metalness: 0.42
    });

    const root = new THREE.Group();
    root.name = 'animal_' + config.species + '_root';

    const shadowRad = (p.shadowRadius || Math.max(p.torsoLength, p.stanceWidth) * 0.78) * s;
    const contactShadow = new THREE.Mesh(
      new THREE.CircleGeometry(shadowRad, 24),
      new THREE.MeshBasicMaterial({
        map: getSoftContactShadowTexture(THREE),
        transparent: true,
        depthWrite: false
      })
    );
    contactShadow.rotation.x = -Math.PI / 2;
    contactShadow.position.y = 0.025;
    contactShadow.userData.noHit = true;
    root.add(contactShadow);

    const legLen = p.legLength * s;
    const upperLen = legLen * 0.44;
    const lowerLen = legLen * 0.42;
    const ankleLen = legLen * 0.14;
    const hipOffsetY = p.torsoRadius * 0.52 * s;
    const baseBodyY = upperLen + lowerLen + ankleLen + hipOffsetY * 0.25;

    const bodyPivot = new THREE.Group();
    bodyPivot.name = 'bodyPivot';
    bodyPivot.position.y = baseBodyY;
    root.add(bodyPivot);

    const tLen = p.torsoLength * s;
    const tRad = p.torsoRadius * s;
    const chestSc = p.chestScale || 1.05;
    const rumpSc = p.rumpScale || 0.92;
    const torsoPts = [
      new THREE.Vector2(0.001, -tLen * 0.52),
      new THREE.Vector2(tRad * 0.58 * rumpSc, -tLen * 0.44),
      new THREE.Vector2(tRad * 0.92 * rumpSc, -tLen * 0.24),
      new THREE.Vector2(tRad * 1.0, 0),
      new THREE.Vector2(tRad * 1.04 * chestSc, tLen * 0.26),
      new THREE.Vector2(tRad * 0.72 * chestSc, tLen * 0.45),
      new THREE.Vector2(0.001, tLen * 0.54)
    ];
    const torsoGeo = new THREE.LatheGeometry(torsoPts, 18);
    torsoGeo.rotateX(Math.PI / 2);
    const torsoMesh = new THREE.Mesh(torsoGeo, primaryMat);
    torsoMesh.scale.set(0.88, p.torsoHeight / p.torsoRadius, 1.0);
    bodyPivot.add(torsoMesh);

    if (orn.hasHump) {
      const hump = new THREE.Mesh(new THREE.SphereGeometry(tRad * 0.56, 14, 12), primaryMat);
      hump.scale.set(0.76, 1.05, 0.92);
      hump.position.set(0, p.torsoHeight * s * 0.85, tLen * 0.18);
      bodyPivot.add(hump);
    }
    if (orn.hasSaddlecloth) {
      const clothMat = new THREE.MeshStandardMaterial({
        color: orn.saddleColor || 0x9f1239,
        roughness: 0.48,
        metalness: 0.22
      });
      const cloth = new THREE.Mesh(
        new THREE.CylinderGeometry(tRad * 0.96, tRad * 1.02, tLen * 0.56, 14, 1, true, -Math.PI * 0.58, Math.PI * 1.16),
        clothMat
      );
      cloth.rotation.x = Math.PI / 2;
      cloth.position.set(0, p.torsoHeight * s * 0.12, -tLen * 0.04);
      const goldTrim = new THREE.Mesh(
        new THREE.TorusGeometry(tRad * 0.98, 0.045 * s, 6, 18, Math.PI * 1.16),
        hornMat
      );
      goldTrim.position.set(0, p.torsoHeight * s * 0.12, tLen * 0.24);
      goldTrim.rotation.z = -Math.PI * 0.08;
      bodyPivot.add(cloth, goldTrim);
    }

    // Neck & Head: neckBase -> neckMid -> headPivot
    const nLen = p.neckLength * s;
    const nRad = p.neckRadius * s;
    const neckBase = new THREE.Group();
    neckBase.name = 'neckBase';
    neckBase.position.set(0, p.torsoHeight * s * 0.32, tLen * 0.42);
    neckBase.rotation.x = p.neckPitch !== undefined ? p.neckPitch : -0.25;
    bodyPivot.add(neckBase);

    const lowerNeckCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(0, nLen * 0.28, nLen * 0.14),
      new THREE.Vector3(0, nLen * 0.54, nLen * 0.18)
    ]);
    neckBase.add(new THREE.Mesh(new THREE.TubeGeometry(lowerNeckCurve, 10, nRad * 1.08, 10, false), primaryMat));

    const neckMid = new THREE.Group();
    neckMid.name = 'neckMid';
    neckMid.position.set(0, nLen * 0.52, nLen * 0.18);
    neckBase.add(neckMid);

    const upperNeckCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(0, nLen * 0.26, nLen * 0.08),
      new THREE.Vector3(0, nLen * 0.48, nLen * 0.16)
    ]);
    neckMid.add(new THREE.Mesh(new THREE.TubeGeometry(upperNeckCurve, 10, nRad * 0.88, 10, false), primaryMat));

    const headPivot = new THREE.Group();
    headPivot.name = 'headPivot';
    headPivot.position.set(0, nLen * 0.48, nLen * 0.18);
    neckMid.add(headPivot);

    const hRad = p.headRadius * s;
    const hLen = (p.headLength || p.headRadius * 1.35) * s;
    const cranium = new THREE.Mesh(new THREE.SphereGeometry(hRad, 14, 12), primaryMat);
    cranium.scale.set(0.92, 0.92, hLen / hRad);
    cranium.position.set(0, 0, hLen * 0.28);
    headPivot.add(cranium);

    if (orn.hasBeak) {
      const beak = new THREE.Mesh(new THREE.ConeGeometry(hRad * 0.34, hRad * 1.15, 8), beakMat);
      beak.rotation.x = Math.PI * 0.54;
      beak.position.set(0, -hRad * 0.08, hLen * 1.15);
      headPivot.add(beak);
    } else {
      const muzzle = new THREE.Mesh(createCapsuleGeometry(THREE, hRad * 0.52, hRad * 0.65, 5, 10), beakMat);
      muzzle.rotation.x = Math.PI * 0.5;
      muzzle.position.set(0, -hRad * 0.18, hLen * 0.92);
      headPivot.add(muzzle);
    }

    const eyelids = [];
    [-1, 1].forEach(function (side) {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(hRad * 0.17, 10, 8), eyeMat);
      eye.position.set(side * hRad * 0.72, hRad * 0.18, hLen * 0.52);
      const lid = new THREE.Mesh(
        new THREE.SphereGeometry(hRad * 0.19, 8, 6, 0, Math.PI * 2, 0, Math.PI * 0.55),
        primaryMat
      );
      lid.position.copy(eye.position);
      lid.scale.set(1, 0.15, 1);
      headPivot.add(eye, lid);
      eyelids.push(lid);
    });

    const crestOrEars = [];
    const trunkSegments = [];

    if (orn.headOrnament === 'peacock-crest') {
      const crestGrp = new THREE.Group();
      crestGrp.position.set(0, hRad * 0.82, hLen * 0.25);
      [-0.24, 0, 0.24].forEach(function (tilt) {
        const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.014 * s, 0.018 * s, hRad * 1.15, 6), hornMat);
        stem.position.set(tilt * hRad * 0.6, hRad * 0.52, -0.05 * s);
        stem.rotation.z = -tilt;
        const tip = new THREE.Mesh(new THREE.SphereGeometry(hRad * 0.18, 8, 8), secondaryMat);
        tip.position.set(tilt * hRad * 1.1, hRad * 1.1, -0.05 * s);
        crestGrp.add(stem, tip);
      });
      headPivot.add(crestGrp);
      crestOrEars.push(crestGrp);
    } else if (orn.headOrnament === 'antlers') {
      [-1, 1].forEach(function (side) {
        const ant = new THREE.Group();
        ant.position.set(side * hRad * 0.42, hRad * 0.72, hLen * 0.18);
        const mainBeam = new THREE.Mesh(new THREE.CylinderGeometry(0.03 * s, 0.05 * s, hRad * 2.4, 6), hornMat);
        mainBeam.position.set(side * hRad * 0.42, hRad * 1.05, -hRad * 0.2);
        mainBeam.rotation.z = -side * 0.42;
        mainBeam.rotation.x = -0.25;
        const tine1 = new THREE.Mesh(new THREE.CylinderGeometry(0.02 * s, 0.035 * s, hRad * 1.1, 6), hornMat);
        tine1.position.set(side * hRad * 0.55, hRad * 1.25, hRad * 0.18);
        tine1.rotation.x = 0.55;
        const tine2 = new THREE.Mesh(new THREE.CylinderGeometry(0.02 * s, 0.03 * s, hRad * 0.95, 6), hornMat);
        tine2.position.set(side * hRad * 0.95, hRad * 1.85, -hRad * 0.12);
        tine2.rotation.z = -side * 0.75;
        ant.add(mainBeam, tine1, tine2);
        headPivot.add(ant);
      });
    } else if (orn.headOrnament === 'bull-horns') {
      [-1, 1].forEach(function (side) {
        const hCurve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(side * hRad * 0.5, hRad * 0.55, hLen * 0.12),
          new THREE.Vector3(side * hRad * 1.25, hRad * 0.85, hLen * 0.35),
          new THREE.Vector3(side * hRad * 1.05, hRad * 1.65, hLen * 0.52)
        ]);
        headPivot.add(new THREE.Mesh(new THREE.TubeGeometry(hCurve, 12, hRad * 0.15, 8, false), hornMat));
      });
    } else if (orn.headOrnament === 'elephant-tusks-4') {
      const ivoryMat = new THREE.MeshStandardMaterial({ color: 0xfffbeb, roughness: 0.24, metalness: 0.12 });
      [-1, 1].forEach(function (side) {
        [0.42, 0.76].forEach(function (lat, idx) {
          const tCurve = new THREE.CatmullRomCurve3([
            new THREE.Vector3(side * hRad * lat, -hRad * 0.26, hLen * 0.72),
            new THREE.Vector3(side * hRad * (lat + 0.18), -hRad * 0.42, hLen * 1.48 - idx * 0.12 * s),
            new THREE.Vector3(side * hRad * (lat + 0.12), hRad * 0.08, hLen * 2.02 - idx * 0.2 * s)
          ]);
          headPivot.add(new THREE.Mesh(new THREE.TubeGeometry(tCurve, 12, hRad * (0.11 - idx * 0.015), 8, false), ivoryMat));
        });
      });
      const netti = new THREE.Mesh(new THREE.ConeGeometry(hRad * 0.55, hRad * 1.1, 6), hornMat);
      netti.rotation.x = Math.PI + 0.28;
      netti.position.set(0, hRad * 0.35, hLen * 0.96);
      headPivot.add(netti);
    }

    if (orn.hasEars) {
      [-1, 1].forEach(function (side) {
        const earPivot = new THREE.Group();
        earPivot.position.set(side * hRad * 0.85, hRad * 0.38, hLen * 0.08);
        if (orn.earStyle === 'elephant') {
          const ear = new THREE.Mesh(new THREE.SphereGeometry(hRad * 0.98, 12, 10), primaryMat);
          ear.scale.set(0.22, 1.15, 0.95);
          ear.position.set(side * hRad * 0.42, -hRad * 0.25, -hRad * 0.22);
          earPivot.add(ear);
        } else {
          const ear = new THREE.Mesh(createCapsuleGeometry(THREE, hRad * 0.16, hRad * 0.55, 4, 8), primaryMat);
          ear.rotation.z = -side * (orn.earStyle === 'bovine' ? 1.15 : 0.45);
          ear.position.set(side * hRad * 0.3, hRad * 0.25, 0);
          earPivot.add(ear);
        }
        headPivot.add(earPivot);
        crestOrEars.push(earPivot);
      });
    }

    if (orn.hasTrunk) {
      let parentObj = headPivot;
      for (let ti = 0; ti < 3; ti++) {
        const segPivot = new THREE.Group();
        segPivot.position.set(0, ti === 0 ? -hRad * 0.18 : -hRad * 0.82, ti === 0 ? hLen * 0.96 : 0.08 * s);
        const rTop = hRad * (0.34 - ti * 0.06);
        const rBot = hRad * (0.28 - ti * 0.06);
        const segMesh = new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBot, hRad * 0.86, 10), primaryMat);
        segMesh.position.y = -hRad * 0.42;
        segPivot.add(segMesh);
        parentObj.add(segPivot);
        trunkSegments.push(segPivot);
        parentObj = segPivot;
      }
    }

    // Jointed Legs: leg[i]_hip -> leg[i]_knee -> leg[i]_ankle -> foot
    const legs = [];
    const lRad = p.legRadius * s;
    const stW = p.stanceWidth * s * 0.5;
    const stL = (p.stanceLength || p.torsoLength * 0.64) * s * 0.5;
    const legSpecs = config.legCount === 2
      ? [
          { name: 'leg0', side: -1, fb: 1, x: -stW, z: -tLen * 0.05, phase: 0 },
          { name: 'leg1', side: 1, fb: 1, x: stW, z: -tLen * 0.05, phase: Math.PI }
        ]
      : [
          { name: 'leg0', side: -1, fb: 1, x: -stW, z: stL, phase: 0 },
          { name: 'leg1', side: 1, fb: 1, x: stW, z: stL, phase: Math.PI },
          { name: 'leg2', side: -1, fb: -1, x: -stW, z: -stL, phase: Math.PI * 0.5 },
          { name: 'leg3', side: 1, fb: -1, x: stW, z: -stL, phase: Math.PI * 1.5 }
        ];

    for (let li = 0; li < legSpecs.length; li++) {
      const ls = legSpecs[li];
      const hip = new THREE.Group();
      hip.name = ls.name + '_hip';
      hip.position.set(ls.x, -hipOffsetY * 0.25, ls.z);
      bodyPivot.add(hip);

      const thigh = new THREE.Mesh(createCapsuleGeometry(THREE, lRad * 1.15, Math.max(0.05, upperLen - lRad), 5, 10), legMat);
      thigh.position.y = -upperLen * 0.5;
      hip.add(thigh);

      const knee = new THREE.Group();
      knee.name = ls.name + '_knee';
      knee.position.y = -upperLen;
      hip.add(knee);

      const shin = new THREE.Mesh(createCapsuleGeometry(THREE, lRad * 0.85, Math.max(0.05, lowerLen - lRad * 0.8), 5, 9), legMat);
      shin.position.y = -lowerLen * 0.5;
      knee.add(shin);

      const ankle = new THREE.Group();
      ankle.name = ls.name + '_ankle';
      ankle.position.y = -lowerLen;
      knee.add(ankle);

      const pastern = new THREE.Mesh(new THREE.CylinderGeometry(lRad * 0.72, lRad * 0.78, ankleLen, 8), legMat);
      pastern.position.y = -ankleLen * 0.5;
      ankle.add(pastern);

      const foot = new THREE.Group();
      foot.name = ls.name + '_foot';
      foot.position.y = -ankleLen;
      ankle.add(foot);

      if (config.legCount === 2) {
        [-0.42, 0, 0.42].forEach(function (toeAng) {
          const toe = new THREE.Mesh(new THREE.CylinderGeometry(lRad * 0.35, lRad * 0.22, lRad * 3.4, 6), legMat);
          toe.rotation.x = Math.PI / 2;
          toe.rotation.z = toeAng;
          toe.position.set(Math.sin(toeAng) * lRad * 1.1, lRad * 0.24, Math.cos(toeAng) * lRad * 1.4);
          foot.add(toe);
        });
      } else {
        const hoof = new THREE.Mesh(new THREE.CylinderGeometry(lRad * 0.92, lRad * 1.08, lRad * 1.1, 10), hornMat);
        hoof.position.y = lRad * 0.55;
        foot.add(hoof);
      }

      legs.push({ name: ls.name, side: ls.side, frontBack: ls.fb, phaseOffset: ls.phase, hip, knee, ankle, foot });
    }

    // Optional Wings
    let wingL = null;
    let wingR = null;
    if (config.hasWings) {
      [-1, 1].forEach(function (side) {
        const wPivot = new THREE.Group();
        wPivot.name = side < 0 ? 'wingL' : 'wingR';
        wPivot.position.set(side * tRad * 0.86, p.torsoHeight * s * 0.14, tLen * 0.08);
        const wingShell = new THREE.Mesh(new THREE.SphereGeometry(tRad * 0.82, 12, 10), secondaryMat);
        wingShell.scale.set(0.32, 0.72, 1.38);
        wingShell.position.set(side * tRad * 0.1, -tRad * 0.05, -tLen * 0.12);
        wPivot.add(wingShell);
        bodyPivot.add(wPivot);
        if (side < 0) wingL = wPivot;
        else wingR = wPivot;
      });
    }

    // Tail Pivot (7 curved overlapping 3D fan layers with Nano Banana feather accent OR segmented tube)
    const tailPivot = new THREE.Group();
    tailPivot.name = 'tailPivot';
    tailPivot.position.set(0, p.torsoHeight * s * 0.18, -tLen * 0.46);
    bodyPivot.add(tailPivot);

    const tailFanLayers = [];
    if (config.hasTailFan) {
      const layerCount = Math.max(5, Math.min(7, orn.tailFanLayers || 7));
      const fanRad = (orn.tailFanRadius || p.tailLength) * s;
      const fanArc = orn.tailFanArc || Math.PI * 1.12;
      const texUrl = config.textureMaps && config.textureMaps.tailFanTexture;
      const featherTex = texUrl ? getFeatherFanCutoutTextures(THREE, texUrl) : null;

      for (let li = 0; li < layerCount; li++) {
        const u = li / (layerCount - 1);
        const rLayer = fanRad * (0.58 + u * 0.46);
        const cup = 0.24 * s + u * 0.36 * s;
        const layerGeo = createCurvedTailFanLayerGeo(THREE, rLayer, fanArc * (0.86 + u * 0.18), cup);
        const layerMat = new THREE.MeshStandardMaterial({
          color: li % 2 === 0 ? pal.secondary : pal.accent,
          map: featherTex ? featherTex.colorTex : null,
          alphaMap: featherTex ? featherTex.alphaTex : null,
          emissive: pal.secondary,
          emissiveIntensity: 0.22 + (1 - u) * 0.12,
          transparent: Boolean(featherTex),
          alphaTest: featherTex ? 0.16 : 0,
          roughness: 0.34,
          metalness: 0.36,
          side: THREE.DoubleSide
        });
        const layerMesh = new THREE.Mesh(layerGeo, layerMat);
        layerMesh.position.set(0, 0.04 * s * li, -0.09 * s * li);
        layerMesh.rotation.x = -0.08 - u * 0.14;
        layerMesh.userData.baseRotX = layerMesh.rotation.x;
        layerMesh.userData.layerIndex = li;
        tailPivot.add(layerMesh);
        tailFanLayers.push(layerMesh);
      }
    } else {
      const tailCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0, 0),
        new THREE.Vector3(0, -p.tailLength * s * 0.36, -p.tailLength * s * 0.35),
        new THREE.Vector3(0, -p.tailLength * s * 0.85, -p.tailLength * s * 0.42)
      ]);
      tailPivot.add(new THREE.Mesh(new THREE.TubeGeometry(tailCurve, 10, (p.tailRadius || 0.08) * s, 8, false), primaryMat));
      const tailTuft = new THREE.Mesh(new THREE.ConeGeometry((p.tailRadius || 0.08) * 2.1 * s, 0.38 * s, 8), accentMat);
      tailTuft.rotation.x = Math.PI;
      tailTuft.position.set(0, -p.tailLength * s * 0.96, -p.tailLength * s * 0.42);
      tailPivot.add(tailTuft);
    }

    return {
      config,
      root,
      bodyPivot,
      neckBase,
      neckMid,
      headPivot,
      eyelids,
      crestOrEars,
      trunkSegments,
      legs,
      tailPivot,
      tailFanLayers,
      wingL,
      wingR,
      contactShadow,
      baseBodyY,
      glbMixer: null,
      isGlbLoaded: false
    };
  }

  function shortestAngleDiff(from, to) {
    let d = ((to - from + Math.PI) % (Math.PI * 2)) - Math.PI;
    if (d < -Math.PI) d += Math.PI * 2;
    return d;
  }

  function lerp(a, b, t) {
    return a + (b - a) * Math.min(1, Math.max(0, t));
  }

  function createAnimalAnimatorState(homeX, homeZ, initialYaw, getTerrainHeight, phaseSeed) {
    const seed = phaseSeed || 0;
    return {
      behavior: 'idle',
      time: 0,
      stateTimer: 0,
      stateDuration: 2.2 + Math.abs(Math.sin(seed * 3.1)) * 2.2,
      targetYaw: initialYaw || 0,
      homeX,
      homeZ,
      targetX: homeX,
      targetZ: homeZ,
      travelSpeed: 0,
      walkCycle: seed * 2.0,
      fanOpenAmount: 0.72,
      blinkTimer: 2.0 + (seed % 3),
      phaseSeed: seed,
      getTerrainHeight: getTerrainHeight || function () { return 0; }
    };
  }

  function playGlbClip(rig, clipName, timeScale) {
    if (!rig.glbMixer || !rig.glbClips) return;
    const clip = rig.glbClips[clipName] || rig.glbClips.idle || rig.glbDefaultClip;
    if (!clip) return;
    const ts = timeScale !== undefined ? timeScale : 1.0;
    if (rig.glbActiveClipName === clip.name && rig.glbActiveAction) {
      rig.glbActiveAction.timeScale = ts;
      return;
    }
    const nextAction = rig.glbMixer.clipAction(clip);
    if (rig.glbActiveAction && rig.glbActiveAction !== nextAction) {
      rig.glbActiveAction.fadeOut(0.22);
    }
    nextAction.reset().setLoop(THREE.LoopRepeat);
    nextAction.timeScale = ts;
    nextAction.fadeIn(0.22).play();
    rig.glbActiveAction = nextAction;
    rig.glbActiveClipName = clip.name;
  }

  function updateAnimalAnimator(rig, dt, state) {
    if (rig.rigType === 'serpent') {
      return updateSerpentAnimator(rig, dt, state);
    }
    const step = Math.min(dt, 0.05);
    state.time += step;
    state.stateTimer += step;

    if (rig.isGlbLoaded && rig.glbMixer) {
      rig.glbMixer.update(step);
    }

    const g = rig.config.gait;
    const patrolR = g.patrolRadius || 0;
    const t = state.time + state.phaseSeed;

    if (state.stateTimer >= state.stateDuration) {
      state.stateTimer = 0;
      const roll = Math.abs(Math.sin(t * 7.13 + state.phaseSeed * 11.7));
      if (patrolR > 0.25 && state.behavior === 'idle' && roll < 0.56) {
        const ang = (t * 1.9 + state.phaseSeed * 4.3) % (Math.PI * 2);
        const dist = patrolR * (0.4 + 0.6 * Math.abs(Math.cos(t * 3.7)));
        state.targetX = state.homeX + Math.cos(ang) * dist;
        state.targetZ = state.homeZ + Math.sin(ang) * dist;
        state.targetYaw = Math.atan2(state.targetX - rig.root.position.x, state.targetZ - rig.root.position.z);
        state.behavior = 'turn';
        state.stateDuration = 1.4;
      } else if (state.behavior === 'turn') {
        state.behavior = 'walk';
        state.stateDuration = 2.6 + roll * 2.2;
      } else if (state.behavior === 'walk') {
        state.behavior = rig.config.hasTailFan || roll < 0.45 ? 'display' : 'idle';
        state.stateDuration = 3.2 + roll * 2.4;
      } else if (state.behavior === 'display') {
        state.behavior = 'idle';
        state.stateDuration = 2.4 + roll * 2.0;
      } else {
        state.behavior = 'display';
        state.stateDuration = 3.0 + roll * 2.0;
      }
    }

    let desiredSpeed = 0;
    let yawRate = 0;
    if (state.behavior === 'turn') {
      const diff = shortestAngleDiff(rig.root.rotation.y, state.targetYaw);
      const maxStep = g.turnSpeed * step;
      const delta = Math.max(-maxStep, Math.min(maxStep, diff));
      rig.root.rotation.y += delta;
      yawRate = delta / Math.max(0.001, step);
      if (Math.abs(diff) < 0.08) {
        state.behavior = 'walk';
        state.stateTimer = 0;
      }
    } else if (state.behavior === 'walk') {
      const dx = state.targetX - rig.root.position.x;
      const dz = state.targetZ - rig.root.position.z;
      const dist = Math.hypot(dx, dz);
      if (dist < 0.35) {
        state.behavior = rig.config.hasTailFan ? 'display' : 'idle';
        state.stateTimer = 0;
      } else {
        const targetHeading = Math.atan2(dx, dz);
        const diff = shortestAngleDiff(rig.root.rotation.y, targetHeading);
        const delta = Math.max(-g.turnSpeed * step, Math.min(g.turnSpeed * step, diff));
        rig.root.rotation.y += delta;
        yawRate = delta / Math.max(0.001, step);
        desiredSpeed = g.walkSpeed * rig.config.scale;
        const move = Math.min(dist, desiredSpeed * step);
        rig.root.position.x += Math.sin(rig.root.rotation.y) * move;
        rig.root.position.z += Math.cos(rig.root.rotation.y) * move;
      }
    }

    state.travelSpeed = lerp(state.travelSpeed, desiredSpeed, step * 7.5);
    rig.root.position.y = state.getTerrainHeight(rig.root.position.x, rig.root.position.z);

    if (rig.isGlbLoaded) {
      if (rig.glbMixer) {
        const sp = rig.config.species;
        if (sp === 'peacock') {
          if (state.behavior === 'walk' || state.behavior === 'turn') {
            playGlbClip(rig, 'walk', state.behavior === 'turn' ? 0.8 : 1.05);
          } else if (state.behavior === 'display') {
            playGlbClip(rig, 'fan_display', 1.0);
          } else {
            const idleClip = Math.floor((state.time + state.phaseSeed) / 7) % 2 === 0 ? 'graze_closed' : 'idle';
            playGlbClip(rig, idleClip, 1.0);
          }
        } else if (sp === 'airavata') {
          if (state.behavior === 'walk' || state.behavior === 'turn') {
            playGlbClip(rig, 'walk', state.behavior === 'turn' ? 0.8 : 1.0);
          } else if (state.behavior === 'display') {
            playGlbClip(rig, 'graze_trunk', 1.0);
          } else {
            playGlbClip(rig, 'idle', 1.0);
          }
        }
      }
      return;
    }

    const strideLen = Math.max(0.25, rig.config.bodyProportions.legLength * rig.config.scale * g.strideAngle * 1.65);
    if (state.travelSpeed > 0.02) {
      state.walkCycle += (state.travelSpeed / strideLen) * Math.PI * 2 * step;
    }
    const walkBlend = Math.min(1, state.travelSpeed / Math.max(0.05, g.walkSpeed * rig.config.scale));

    const breath = Math.sin(t * 2.1);
    const walkBob = Math.abs(Math.sin(state.walkCycle)) * g.bodyBob * rig.config.scale * walkBlend;
    rig.bodyPivot.position.y = rig.baseBodyY + walkBob + breath * 0.015 * rig.config.scale;
    rig.bodyPivot.scale.set(1 - breath * 0.012, 1 + breath * 0.018, 1);
    rig.bodyPivot.rotation.z = lerp(rig.bodyPivot.rotation.z, -yawRate * 0.08 + Math.sin(state.walkCycle) * 0.03 * walkBlend, step * 8);
    rig.bodyPivot.rotation.x = lerp(rig.bodyPivot.rotation.x, walkBlend * 0.05, step * 6);

    const isDeer = rig.config.species === 'deer';
    const deerPhase = isDeer && state.behavior === 'display'
      ? Math.min(1, state.stateTimer / Math.max(0.1, state.stateDuration))
      : -1;
    // Matches Gemini_Generated_Gif.gif: 0..0.46 graze -> 0.46..0.70 graceful bent-knee foreleg step -> 0.70..1.00 alert look-up
    const deerGraze = deerPhase >= 0 && deerPhase < 0.48
      ? Math.sin((deerPhase / 0.48) * Math.PI)
      : 0;
    const deerForeStep = deerPhase >= 0.46 && deerPhase < 0.72
      ? Math.sin(((deerPhase - 0.46) / 0.26) * Math.PI)
      : 0;
    const deerAlertLook = deerPhase >= 0.70
      ? Math.sin(((deerPhase - 0.70) / 0.30) * Math.PI)
      : 0;

    for (let i = 0; i < rig.legs.length; i++) {
      const leg = rig.legs[i];
      const ph = state.walkCycle + leg.phaseOffset;
      let swing = Math.sin(ph) * g.strideAngle * walkBlend;
      let lift = Math.max(0, Math.cos(ph)) * walkBlend;
      if (deerForeStep > 0.01 && leg.frontBack > 0 && leg.side > 0) {
        swing = 0.36 * deerForeStep;
        lift = Math.max(lift, 1.15 * deerForeStep);
      }
      leg.hip.rotation.x = lerp(leg.hip.rotation.x, swing, step * 14);
      leg.knee.rotation.x = lerp(leg.knee.rotation.x, -lift * g.kneeFlexion * (leg.frontBack > 0 ? 1 : -0.8), step * 14);
      leg.ankle.rotation.x = lerp(leg.ankle.rotation.x, lift * g.ankleFlexion, step * 14);
      leg.foot.rotation.x = lerp(leg.foot.rotation.x, -swing * 0.45, step * 14);
    }

    const basePitch = rig.config.bodyProportions.neckPitch !== undefined ? rig.config.bodyProportions.neckPitch : -0.25;
    const neckCounterBob = Math.sin(state.walkCycle * 2.0) * 0.09 * walkBlend;
    const glanceYaw = Math.sin(t * 0.72) * 0.28 + Math.sin(t * 1.9) * 0.08 + deerAlertLook * 0.58;
    const turnLead = Math.max(-0.4, Math.min(0.4, yawRate * 0.24));
    const displayNeckLift = isDeer
      ? deerGraze * 0.92 + deerForeStep * 0.36 - deerAlertLook * 0.14
      : state.behavior === 'display' ? -0.14 : 0;
    const deerNibble = deerGraze > 0.2 ? Math.sin(t * 5.6) * 0.09 * deerGraze : 0;

    rig.neckBase.rotation.x = lerp(rig.neckBase.rotation.x, basePitch + neckCounterBob + displayNeckLift + deerNibble, step * 6.5);
    rig.neckBase.rotation.y = lerp(rig.neckBase.rotation.y, turnLead * 0.6 + glanceYaw * 0.35, step * 6);
    rig.neckMid.rotation.x = lerp(rig.neckMid.rotation.x, -neckCounterBob * 0.7 + Math.sin(t * 1.4) * 0.06 + deerGraze * 0.46 + deerNibble * 0.7, step * 6.5);
    rig.neckMid.rotation.y = lerp(rig.neckMid.rotation.y, turnLead * 0.4 + glanceYaw * 0.45, step * 6);
    rig.headPivot.rotation.y = lerp(rig.headPivot.rotation.y, glanceYaw * 0.55 + deerAlertLook * 0.34, step * 8);
    rig.headPivot.rotation.x = lerp(rig.headPivot.rotation.x, Math.sin(t * 1.15) * 0.08 - deerGraze * 0.22 - deerAlertLook * 0.10, step * 8);

    state.blinkTimer -= step;
    const isBlinking = state.blinkTimer < 0.14;
    if (state.blinkTimer <= 0) state.blinkTimer = 2.8 + Math.abs(Math.sin(t * 5.1)) * 3.4;
    for (let i = 0; i < rig.eyelids.length; i++) {
      rig.eyelids[i].scale.y = isBlinking ? 1.0 : 0.12;
    }
    for (let i = 0; i < rig.crestOrEars.length; i++) {
      const obj = rig.crestOrEars[i];
      const side = i === 0 ? -1 : 1;
      if (rig.config.ornaments && rig.config.ornaments.earStyle === 'elephant') {
        const flapAmp = state.behavior === 'display' ? 0.34 : 0.14;
        obj.rotation.y = side * (0.18 + Math.sin(t * (state.behavior === 'display' ? 4.2 : 1.8)) * flapAmp);
      } else if (isDeer) {
        obj.rotation.y = side * (0.15 + Math.sin(t * 2.4 + i * 2.1) * (0.24 + deerAlertLook * 0.28));
        obj.rotation.z = Math.sin(t * 4.2 + i * 1.7) * (0.08 + deerAlertLook * 0.10);
      } else {
        obj.rotation.z = Math.sin(t * 3.2 + i) * 0.06;
      }
    }

    for (let i = 0; i < rig.trunkSegments.length; i++) {
      const seg = rig.trunkSegments[i];
      const raise = state.behavior === 'display' ? -0.34 - i * 0.16 : 0.08;
      seg.rotation.x = lerp(seg.rotation.x, raise + Math.sin(t * 2.1 - i * 0.6) * 0.12, step * 5);
      seg.rotation.z = Math.sin(t * 1.3 - i * 0.5) * 0.08;
    }

    if (rig.wingL && rig.wingR) {
      const wingLift = state.behavior === 'display' ? 0.16 + Math.sin(t * 9.0) * 0.05 : 0.03 * walkBlend;
      rig.wingL.rotation.z = lerp(rig.wingL.rotation.z, wingLift, step * 8);
      rig.wingR.rotation.z = lerp(rig.wingR.rotation.z, -wingLift, step * 8);
    }

    if (rig.config.hasTailFan) {
      const targetOpen = state.behavior === 'display' ? 1.0 : state.behavior === 'walk' ? 0.55 : 0.76;
      state.fanOpenAmount = lerp(state.fanOpenAmount, targetOpen, step * 2.6);
      const fanTilt = lerp(-0.85, -0.05, state.fanOpenAmount);
      const shiver = state.behavior === 'display' ? Math.sin(t * 16.0) * 0.045 : Math.sin(t * 2.2) * 0.025;
      rig.tailPivot.rotation.x = fanTilt + shiver;
      rig.tailPivot.rotation.y = Math.sin(t * 1.1) * 0.06;
      const spreadScale = 0.70 + state.fanOpenAmount * 0.34;
      rig.tailPivot.scale.set(spreadScale, 0.86 + state.fanOpenAmount * 0.16, 1);

      for (let i = 0; i < rig.tailFanLayers.length; i++) {
        const layer = rig.tailFanLayers[i];
        const li = layer.userData.layerIndex || 0;
        const baseRx = layer.userData.baseRotX || -0.1;
        const layerShimmer = (state.behavior === 'display' ? 0.055 : 0.018) * Math.sin(t * 13.0 + li * 0.9);
        layer.rotation.x = baseRx + layerShimmer;
      }
    } else {
      rig.tailPivot.rotation.z = Math.sin(t * (state.behavior === 'display' ? 4.8 : 2.1)) * 0.24;
      rig.tailPivot.rotation.x = 0.12 + walkBlend * 0.14;
    }
  }

  // =========================================================================
  // SERPENT ARCHETYPE (`rigType: 'serpent'`) — Dynamic Tapered Spine,
  // Curved Organic Cobra Hoods, Multi-Headed Nagas & Undulating Fins
  // =========================================================================
  const _serpentScaleCache = new Map();

  function getSerpentScaleMaps(THREE, pal) {
    const key = [pal.primary, pal.secondary, pal.accent, pal.roughnessMin || 0.32, pal.roughnessMax || 0.68].join('_');
    if (_serpentScaleCache.has(key)) return _serpentScaleCache.get(key);
    const size = 256;
    const bC = document.createElement('canvas'); bC.width = size; bC.height = size;
    const bCtx = bC.getContext('2d');
    const rC = document.createElement('canvas'); rC.width = size; rC.height = size;
    const rCtx = rC.getContext('2d');
    const dC = document.createElement('canvas'); dC.width = size; dC.height = size;
    const dCtx = dC.getContext('2d');

    const rMin = Math.round((pal.roughnessMin !== undefined ? pal.roughnessMin : 0.32) * 255);
    const rMax = Math.round((pal.roughnessMax !== undefined ? pal.roughnessMax : 0.68) * 255);

    bCtx.fillStyle = '#181818'; bCtx.fillRect(0, 0, size, size);
    rCtx.fillStyle = 'rgb(' + rMax + ',' + rMax + ',' + rMax + ')'; rCtx.fillRect(0, 0, size, size);
    const pHex = '#' + new THREE.Color(pal.primary).getHexString();
    const sHex = '#' + new THREE.Color(pal.secondary).getHexString();
    const aHex = '#' + new THREE.Color(pal.accent).getHexString();
    dCtx.fillStyle = sHex; dCtx.fillRect(0, 0, size, size);

    const rows = 14, cols = 10, cw = size / cols, ch = size / rows;
    for (let r = -1; r <= rows + 1; r++) {
      for (let c = -1; c <= cols + 1; c++) {
        const cx = (c + (r % 2) * 0.5) * cw;
        const cy = r * ch;
        const bGrad = bCtx.createRadialGradient(cx, cy - ch * 0.1, 1, cx, cy, cw * 0.55);
        bGrad.addColorStop(0, '#f0f0f0'); bGrad.addColorStop(0.68, '#909090'); bGrad.addColorStop(1, '#141414');
        bCtx.beginPath(); bCtx.ellipse(cx, cy, cw * 0.48, ch * 0.58, 0, 0, Math.PI * 2); bCtx.fillStyle = bGrad; bCtx.fill();

        const rv = Math.max(40, Math.min(240, rMin + ((r * 7 + c * 13) % 5) * 8));
        rCtx.beginPath(); rCtx.ellipse(cx, cy, cw * 0.42, ch * 0.5, 0, 0, Math.PI * 2);
        rCtx.fillStyle = 'rgb(' + rv + ',' + rv + ',' + rv + ')'; rCtx.fill();

        dCtx.beginPath(); dCtx.ellipse(cx, cy, cw * 0.46, ch * 0.54, 0, 0, Math.PI * 2);
        dCtx.fillStyle = (r + c) % 4 === 0 ? aHex : pHex; dCtx.fill();
        dCtx.strokeStyle = sHex; dCtx.lineWidth = 1.5; dCtx.stroke();
      }
    }

    const bumpMap = new THREE.CanvasTexture(bC);
    const roughnessMap = new THREE.CanvasTexture(rC);
    const fallbackDiffuse = new THREE.CanvasTexture(dC);
    [bumpMap, roughnessMap, fallbackDiffuse].forEach(function (t) {
      t.wrapS = THREE.RepeatWrapping; t.wrapT = THREE.RepeatWrapping; t.repeat.set(3, 9);
    });
    fallbackDiffuse.encoding = THREE.sRGBEncoding;
    const bundle = { bumpMap, roughnessMap, fallbackDiffuse };
    _serpentScaleCache.set(key, bundle);
    return bundle;
  }

  function sampleSerpentRadius(u, maxRadius) {
    if (u <= 0.001) return 0.015 * maxRadius;
    if (u < 0.06) return maxRadius * (0.04 + 0.22 * Math.sqrt(u / 0.06));
    if (u < 0.42) return maxRadius * (0.26 + 0.74 * Math.sin(((u - 0.06) / 0.36) * Math.PI * 0.5));
    if (u < 0.68) return maxRadius * (1.0 - 0.14 * ((u - 0.42) / 0.26));
    return maxRadius * (0.86 - 0.32 * ((u - 0.68) / 0.32));
  }

  function updateDynamicTaperedTube(THREE, geo, points, radii, radialSegments) {
    const posAttr = geo.getAttribute('position');
    const arr = posAttr.array;
    const segCount = points.length - 1;
    const ringStride = radialSegments + 1;
    const tan = new THREE.Vector3();
    const norm = new THREE.Vector3();
    const binorm = new THREE.Vector3();
    const upRef = new THREE.Vector3(0, 1, 0);
    const altRef = new THREE.Vector3(1, 0, 0);

    for (let i = 0; i <= segCount; i++) {
      const p = points[i];
      if (i === 0) tan.subVectors(points[1], points[0]).normalize();
      else if (i === segCount) tan.subVectors(points[segCount], points[segCount - 1]).normalize();
      else tan.subVectors(points[i + 1], points[i - 1]).normalize();

      const ref = Math.abs(tan.y) > 0.92 ? altRef : upRef;
      binorm.crossVectors(tan, ref).normalize();
      norm.crossVectors(binorm, tan).normalize();

      const r = radii[i] || 0.25;
      for (let j = 0; j <= radialSegments; j++) {
        const ang = (j / radialSegments) * Math.PI * 2;
        const cosA = Math.cos(ang), sinA = Math.sin(ang);
        const yScale = sinA < 0 ? 0.86 : 1.0;
        const off = (i * ringStride + j) * 3;
        arr[off] = p.x + (binorm.x * cosA + norm.x * sinA * yScale) * r;
        arr[off + 1] = p.y + (binorm.y * cosA + norm.y * sinA * yScale) * r;
        arr[off + 2] = p.z + (binorm.z * cosA + norm.z * sinA * yScale) * r;
      }
    }
    posAttr.needsUpdate = true;
    geo.computeVertexNormals();
  }

  function createDynamicTaperedTube(THREE, points, radii, radialSegments) {
    const segCount = points.length - 1;
    const ringStride = radialSegments + 1;
    const vertCount = (segCount + 1) * ringStride;
    const positions = new Float32Array(vertCount * 3);
    const uvs = new Float32Array(vertCount * 2);
    const indices = [];

    for (let i = 0; i <= segCount; i++) {
      const v = i / segCount;
      for (let j = 0; j <= radialSegments; j++) {
        const idx = i * ringStride + j;
        uvs[idx * 2] = j / radialSegments;
        uvs[idx * 2 + 1] = v;
      }
    }
    for (let i = 0; i < segCount; i++) {
      for (let j = 0; j < radialSegments; j++) {
        const a = i * ringStride + j;
        const b = (i + 1) * ringStride + j;
        const c = (i + 1) * ringStride + (j + 1);
        const d = i * ringStride + (j + 1);
        indices.push(a, b, d, b, c, d);
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
    geo.setIndex(indices);
    updateDynamicTaperedTube(THREE, geo, points, radii, radialSegments);
    return geo;
  }

  function buildCurvedCobraHoodGeometry(THREE, hoodWidth, hoodHeight, isThroatShell) {
    const vSegs = 18, uSegs = 20;
    const positions = [], uvs = [], indices = [];
    for (let iv = 0; iv <= vSegs; iv++) {
      const v = iv / vSegs;
      const flareProfile = Math.sin(Math.pow(v, 0.72) * Math.PI);
      const halfW = hoodWidth * (0.28 + 0.72 * flareProfile) * (isThroatShell ? 0.76 : 1.0);
      const y = (v - 0.35) * hoodHeight;
      const archZ = Math.sin(v * Math.PI) * 0.24 * hoodHeight;
      const ribPulse = 1.0 + Math.sin(v * Math.PI * 6) * 0.035;

      for (let iu = 0; iu <= uSegs; iu++) {
        const u = iu / uSegs;
        if (isThroatShell) {
          const s = (u - 0.5) * 2;
          const x = s * halfW;
          const cup = (1 - s * s) * (-0.18 * hoodWidth) + 0.19 * hoodWidth;
          positions.push(x, y, archZ + cup);
          uvs.push(u, v);
        } else {
          const ang = u * Math.PI * 2;
          const cosA = Math.cos(ang), sinA = Math.sin(ang);
          const x = cosA * halfW * ribPulse;
          const edgeThin = Math.pow(Math.abs(sinA), 0.75);
          let depthZ = 0;
          if (sinA >= 0) {
            const centerConcave = -0.14 * hoodWidth * (1 - cosA * cosA) * flareProfile;
            depthZ = sinA * (0.22 * hoodWidth * (0.55 + 0.45 * edgeThin)) + centerConcave;
          } else {
            const dorsalRidge = Math.pow(Math.max(0, -sinA), 4) * 0.12 * hoodWidth;
            depthZ = sinA * (0.30 * hoodWidth * (0.45 + 0.55 * edgeThin)) - dorsalRidge;
          }
          positions.push(x, y, archZ + depthZ);
          uvs.push(u, v);
        }
      }
    }
    const stride = uSegs + 1;
    for (let iv = 0; iv < vSegs; iv++) {
      for (let iu = 0; iu < uSegs; iu++) {
        const a = iv * stride + iu;
        const b = (iv + 1) * stride + iu;
        const c = (iv + 1) * stride + (iu + 1);
        const d = iv * stride + (iu + 1);
        indices.push(a, b, d, b, c, d);
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    return geo;
  }

  function buildSerpentRig(THREE, config) {
    const root = new THREE.Group();
    const bodyPivot = new THREE.Group();
    root.add(bodyPivot);

    const pal = config.scalePalette;
    const maps = getSerpentScaleMaps(THREE, pal);
    const loader = new THREE.TextureLoader();

    const scaleMat = new THREE.MeshStandardMaterial({
      color: pal.scaleTexture ? pal.primary : 0xffffff,
      map: maps.fallbackDiffuse,
      bumpMap: maps.bumpMap,
      bumpScale: 0.24,
      roughnessMap: maps.roughnessMap,
      roughness: 1.0,
      metalness: pal.metalness !== undefined ? pal.metalness : 0.22
    });
    if (pal.scaleTexture) {
      loader.load(pal.scaleTexture, function (tex) {
        tex.encoding = THREE.sRGBEncoding;
        tex.wrapS = THREE.RepeatWrapping; tex.wrapT = THREE.RepeatWrapping;
        tex.repeat.set(3, 8);
        scaleMat.map = tex; scaleMat.bumpMap = tex; scaleMat.bumpScale = 0.28;
        scaleMat.needsUpdate = true;
      }, undefined, function () {});
    }

    const throatMat = new THREE.MeshStandardMaterial({
      color: pal.throatTexture ? 0xffffff : pal.belly,
      roughness: 0.48,
      metalness: 0.12
    });
    if (pal.throatTexture) {
      loader.load(pal.throatTexture, function (tex) {
        tex.encoding = THREE.sRGBEncoding;
        tex.wrapS = THREE.RepeatWrapping; tex.wrapT = THREE.RepeatWrapping;
        tex.repeat.set(1, 2);
        throatMat.map = tex; throatMat.bumpMap = tex; throatMat.bumpScale = 0.18;
        throatMat.needsUpdate = true;
      }, undefined, function () {});
    }

    let finMat = null;
    if (config.finStyle && config.finStyle !== 'none') {
      finMat = new THREE.MeshStandardMaterial({
        color: pal.finColor !== undefined ? pal.finColor : pal.accent,
        emissive: pal.finColor !== undefined ? pal.finColor : pal.accent,
        emissiveIntensity: 0.24,
        transparent: true,
        opacity: config.finStyle === 'aquatic-ribbon' ? 0.62 : 0.46,
        roughness: 0.36,
        metalness: 0.14,
        side: THREE.DoubleSide,
        depthWrite: false
      });
    }

    const segCount = Math.max(16, Math.min(28, config.segmentCount || 24));
    const radialSegments = 12;
    const s = config.scale || 1.0;
    const spinePoints = [];
    const radii = [];

    for (let i = 0; i <= segCount; i++) {
      const u = i / segCount;
      const r = sampleSerpentRadius(u, config.bodyRadius * s);
      radii.push(r);
      if (config.coilTurns > 0.1) {
        const ang = u * Math.PI * 2 * config.coilTurns;
        const coilR = config.coilRadius * (1.0 - 0.68 * u) * s;
        const y = r * 0.86 + Math.pow(u, 1.35) * (config.coilTurns * config.bodyRadius * 0.82 * s);
        spinePoints.push(new THREE.Vector3(Math.cos(ang) * coilR, y, Math.sin(ang) * coilR));
      } else {
        const z = (u - 0.5) * config.length * s;
        spinePoints.push(new THREE.Vector3(0, r * 0.88, z));
      }
    }

    const spineGeo = createDynamicTaperedTube(THREE, spinePoints, radii, radialSegments);
    const spineMesh = new THREE.Mesh(spineGeo, scaleMat);
    bodyPivot.add(spineMesh);

    const finMeshes = [];
    if (finMat && (config.finStyle === 'dorsal-ridge' || config.finStyle === 'aquatic-ribbon')) {
      const finCount = config.finStyle === 'aquatic-ribbon' ? 6 : 4;
      for (let f = 0; f < finCount; f++) {
        const frac = 0.22 + (f / Math.max(1, finCount - 1)) * 0.58;
        const idx = Math.min(segCount - 1, Math.floor(frac * segCount));
        const finH = (config.finStyle === 'aquatic-ribbon' ? 0.85 : 0.42) * config.bodyRadius * s;
        const finL = (config.length / finCount) * 0.42 * s;
        const finMesh = new THREE.Mesh(new THREE.PlaneGeometry(finL, finH, 4, 2), finMat);
        finMesh.position.copy(spinePoints[idx]);
        finMesh.position.y += radii[idx] * 0.85 + finH * 0.35;
        finMesh.userData.spineIndex = idx;
        bodyPivot.add(finMesh);
        finMeshes.push(finMesh);
      }
    }

    const heads = [];
    const topOrigin = spinePoints[spinePoints.length - 1];
    const headCount = config.headCount || 1;
    const half = (headCount - 1) / 2;
    const eyeMat = new THREE.MeshStandardMaterial({
      color: pal.eye !== undefined ? pal.eye : 0xfacc15,
      emissive: pal.eye !== undefined ? pal.eye : 0xf59e0b,
      emissiveIntensity: 0.92,
      roughness: 0.12
    });
    const fangMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.22 });
    const tongueMat = new THREE.MeshStandardMaterial({
      color: pal.tongue !== undefined ? pal.tongue : 0xef4444,
      emissive: 0xb91c1c,
      emissiveIntensity: 0.45,
      roughness: 0.32
    });
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xd4af37, roughness: 0.24, metalness: 0.85 });

    for (let h = 0; h < headCount; h++) {
      const fanOffset = h - half;
      const neckPivot = new THREE.Group();
      neckPivot.position.copy(topOrigin);

      const neckSegs = 8;
      const neckPoints = [], neckRadii = [];
      const rearH = config.rearHeight * s;
      const spreadX = fanOffset * 2.15 * s;
      const heightDrop = Math.abs(fanOffset) * 0.55 * s;
      const baseR = config.bodyRadius * s * 0.62;
      for (let i = 0; i <= neckSegs; i++) {
        const u = i / neckSegs;
        neckPoints.push(new THREE.Vector3(
          spreadX * Math.pow(u, 0.85),
          u * (rearH - heightDrop),
          Math.sin(u * Math.PI) * (-0.9 * s) + u * 0.85 * s
        ));
        neckRadii.push(baseR * (1.05 - 0.25 * u));
      }
      const neckGeo = createDynamicTaperedTube(THREE, neckPoints, neckRadii, 10);
      const neckMesh = new THREE.Mesh(neckGeo, scaleMat);
      neckPivot.add(neckMesh);

      const hoodGroup = new THREE.Group();
      const topPt = neckPoints[neckPoints.length - 1];
      hoodGroup.position.copy(topPt);
      hoodGroup.rotation.y = fanOffset * 0.16;

      const hoodW = config.bodyRadius * (config.hoodWidth || 2.2) * s * (1 - Math.abs(fanOffset) * 0.05);
      const hoodH = hoodW * 1.48;
      const hoodMesh = new THREE.Mesh(buildCurvedCobraHoodGeometry(THREE, hoodW, hoodH, false), scaleMat);
      hoodMesh.rotation.x = 0.14;
      const throatMesh = new THREE.Mesh(buildCurvedCobraHoodGeometry(THREE, hoodW, hoodH * 0.92, true), throatMat);
      throatMesh.rotation.x = 0.14;
      hoodGroup.add(hoodMesh, throatMesh);

      if (finMat && config.finStyle === 'celestial-frill') {
        const frillMesh = new THREE.Mesh(buildCurvedCobraHoodGeometry(THREE, hoodW * 1.12, hoodH * 1.04, false), finMat);
        frillMesh.position.z = -0.06 * s;
        frillMesh.rotation.x = 0.14;
        hoodGroup.add(frillMesh);
      }

      const headGroup = new THREE.Group();
      const hs = config.bodyRadius * s * 0.95;
      headGroup.position.set(0, hoodH * 0.56, hoodW * 0.34);

      const skull = new THREE.Mesh(new THREE.SphereGeometry(0.72 * hs, 14, 12), scaleMat);
      skull.scale.set(0.96, 0.56, 1.55);
      const snout = new THREE.Mesh(new THREE.SphereGeometry(0.44 * hs, 12, 10), scaleMat);
      snout.scale.set(0.92, 0.52, 1.28); snout.position.set(0, -0.05 * hs, 0.86 * hs);
      const jaw = new THREE.Mesh(new THREE.SphereGeometry(0.52 * hs, 12, 10), throatMat);
      jaw.scale.set(0.80, 0.30, 1.32); jaw.position.set(0, -0.32 * hs, 0.42 * hs); jaw.rotation.x = 0.14;
      headGroup.add(skull, snout, jaw);

      [-1, 1].forEach(function (side) {
        const eye = new THREE.Mesh(new THREE.SphereGeometry(0.15 * hs, 10, 8), eyeMat);
        eye.position.set(side * 0.50 * hs, 0.14 * hs, 0.55 * hs);
        const brow = new THREE.Mesh(new THREE.BoxGeometry(0.24 * hs, 0.10 * hs, 0.44 * hs), scaleMat);
        brow.position.set(side * 0.48 * hs, 0.28 * hs, 0.50 * hs);
        const fang = new THREE.Mesh(new THREE.ConeGeometry(0.055 * hs, 0.30 * hs, 6), fangMat);
        fang.rotation.x = Math.PI; fang.position.set(side * 0.22 * hs, -0.24 * hs, 0.92 * hs);
        headGroup.add(eye, brow, fang);
      });

      const tongueGroup = new THREE.Group();
      tongueGroup.position.set(0, -0.18 * hs, 1.24 * hs);
      const tStem = new THREE.Mesh(new THREE.CylinderGeometry(0.026 * hs, 0.036 * hs, 0.62 * hs, 6), tongueMat);
      tStem.rotation.x = Math.PI / 2; tStem.position.z = 0.26 * hs;
      [-1, 1].forEach(function (side) {
        const fork = new THREE.Mesh(new THREE.ConeGeometry(0.026 * hs, 0.32 * hs, 5), tongueMat);
        fork.rotation.x = Math.PI / 2; fork.rotation.z = -side * 0.42;
        fork.position.set(side * 0.11 * hs, 0, 0.68 * hs);
        tongueGroup.add(fork);
      });
      tongueGroup.add(tStem);
      headGroup.add(tongueGroup);

      if (pal.gem !== undefined) {
        const bezel = new THREE.Mesh(new THREE.TorusGeometry(0.28 * hs, 0.07 * hs, 8, 16), goldMat);
        bezel.rotation.x = Math.PI / 2.2; bezel.position.set(0, 0.42 * hs, 0.36 * hs);
        const mani = new THREE.Mesh(
          new THREE.OctahedronGeometry(0.30 * hs, 1),
          new THREE.MeshStandardMaterial({ color: pal.gem, emissive: pal.gem, emissiveIntensity: 0.9, roughness: 0.12, metalness: 0.25 })
        );
        mani.position.set(0, 0.49 * hs, 0.38 * hs);
        headGroup.add(bezel, mani);
      }

      hoodGroup.add(headGroup);
      neckPivot.add(hoodGroup);
      bodyPivot.add(neckPivot);

      heads.push({ index: h, fanOffset, neckMesh, neckGeo, neckPoints, neckPivot, hoodGroup, hoodMesh, headGroup, tongueGroup, baseHeadPos: topPt.clone() });
    }

    const shadowR = config.coilTurns > 0.1 ? config.coilRadius * s * 1.15 : config.length * s * 0.32;
    const contactShadow = new THREE.Mesh(
      new THREE.PlaneGeometry(shadowR * 2.35, shadowR * 2.35),
      new THREE.MeshBasicMaterial({ map: getSoftContactShadowTexture(THREE), transparent: true, depthWrite: false })
    );
    contactShadow.rotation.x = -Math.PI / 2;
    contactShadow.position.y = 0.03;
    root.add(contactShadow);

    return {
      rigType: 'serpent',
      THREE,
      config,
      root,
      bodyPivot,
      spineMesh,
      spineGeo,
      spinePoints,
      radialSegments,
      radii,
      heads,
      finMeshes,
      contactShadow,
      isGlbLoaded: false
    };
  }

  function updateSerpentAnimator(rig, dt, state) {
    const step = Math.min(dt, 0.05);
    state.time += step;
    state.stateTimer += step;
    if (rig.isGlbLoaded && rig.glbMixer) rig.glbMixer.update(step);

    const cfg = rig.config;
    const s = cfg.scale || 1.0;
    const t = state.time + state.phaseSeed;

    if (!state.serpentBehavior) {
      state.serpentBehavior = cfg.defaultBehavior || 'coil_idle';
      state.strikeAmount = 0;
      state.orbitAngle = state.phaseSeed;
    }

    if (cfg.coilTurns > 0.1 && state.stateTimer >= state.stateDuration) {
      state.stateTimer = 0;
      const roll = Math.abs(Math.sin(t * 5.73 + state.phaseSeed * 9.1));
      if (state.serpentBehavior === 'coil_idle' && roll < 0.36) {
        state.serpentBehavior = 'strike_display';
        state.stateDuration = 2.6 + roll * 1.4;
      } else {
        state.serpentBehavior = 'coil_idle';
        state.stateDuration = 4.2 + roll * 3.0;
      }
    }

    const mode = state.serpentBehavior;
    state.strikeAmount = lerp(state.strikeAmount || 0, mode === 'strike_display' ? 1.0 : 0.0, step * 3.2);
    const strike = state.strikeAmount;

    if (mode === 'slither' || mode === 'swim') {
      const swimR = cfg.swimRadius || 14.0;
      const swimSpd = cfg.swimSpeed || 0.42;
      state.orbitAngle = (state.orbitAngle || 0) + swimSpd * step;
      if (swimR > 0.1) {
        const ang = state.orbitAngle;
        rig.root.position.x = state.homeX + Math.cos(ang) * swimR;
        rig.root.position.z = state.homeZ + Math.sin(ang) * swimR;
        rig.root.rotation.y = -ang;
      }
    }
    rig.root.position.y = state.getTerrainHeight(rig.root.position.x, rig.root.position.z);

    if (rig.isGlbLoaded) return;

    const segCount = rig.spinePoints.length - 1;
    const kWave = cfg.waveFrequency || 0.65;
    const omega = cfg.waveSpeed || 2.4;

    if (mode === 'slither' || mode === 'swim') {
      const totalLen = cfg.length * s;
      for (let i = 0; i <= segCount; i++) {
        const u = i / segCount;
        const distFromHead = (1.0 - u) * totalLen;
        const amp = (0.16 + 0.84 * Math.pow(1.0 - u, 1.25)) * cfg.bodyRadius * s * 1.9;
        const lateral = Math.sin(kWave * distFromHead - omega * t) * amp;
        const vertBob = Math.cos(kWave * distFromHead * 0.65 - omega * t * 0.85) * (0.12 * cfg.bodyRadius * s);
        const z = (u - 0.5) * totalLen;
        const baseY = rig.radii[i] * 0.88 + (u > 0.82 ? Math.pow((u - 0.82) / 0.18, 1.4) * cfg.rearHeight * s * 0.45 : 0);
        rig.spinePoints[i].set(lateral, baseY + vertBob, z);
      }
      updateDynamicTaperedTube(rig.THREE, rig.spineGeo, rig.spinePoints, rig.radii, rig.radialSegments);

      const headAnchor = rig.spinePoints[segCount];
      rig.heads.forEach(function (h, idx) {
        h.neckPivot.position.copy(headAnchor);
        h.neckPivot.rotation.y = Math.sin(omega * t * 0.5 + idx) * 0.14;
        h.neckPivot.rotation.z = Math.cos(omega * t * 0.5 + idx) * 0.08;
        h.hoodGroup.scale.set(1.0 + Math.sin(t * 2.5 + idx) * 0.04, 1.0, 1.0);
        const flick = (t * 0.85 + idx * 0.37) % 1;
        h.tongueGroup.scale.z = flick < 0.22 ? 0.35 + Math.abs(Math.sin(t * 26 + idx)) * 1.25 : 0.08;
      });
    } else {
      for (let i = 0; i <= segCount; i++) {
        const u = i / segCount;
        const r = rig.radii[i];
        const ang = u * Math.PI * 2 * cfg.coilTurns;
        const breathWave = Math.sin(u * 5.2 - t * omega * 0.85) * (0.045 * cfg.coilRadius * s);
        const coilR = cfg.coilRadius * (1.0 - 0.68 * u) * s + breathWave;
        const baseY = r * 0.86 + Math.pow(u, 1.35) * (cfg.coilTurns * cfg.bodyRadius * 0.82 * s);
        const liftY = Math.sin(u * 4.0 - t * 1.8) * (0.06 * cfg.bodyRadius * s) + strike * u * 0.32 * s;
        rig.spinePoints[i].set(Math.cos(ang) * coilR, baseY + liftY, Math.sin(ang) * coilR);
      }
      updateDynamicTaperedTube(rig.THREE, rig.spineGeo, rig.spinePoints, rig.radii, rig.radialSegments);

      const topAnchor = rig.spinePoints[segCount];
      rig.heads.forEach(function (h) {
        const ph = h.index * 0.95 + state.phaseSeed;
        h.neckPivot.position.copy(topAnchor);
        h.neckPivot.position.z -= strike * 0.55 * s;
        h.neckPivot.position.y += strike * 0.62 * s;
        h.neckPivot.rotation.z = Math.sin(t * 1.15 + ph) * 0.11;
        h.neckPivot.rotation.x = Math.sin(t * 2.30 + ph) * 0.055 - strike * 0.16;
        h.neckPivot.rotation.y = Math.sin(t * 0.72 + ph) * 0.16;
        const hoodFlare = 1.0 + Math.sin(t * 2.4 + ph) * 0.045 + strike * 0.19;
        h.hoodGroup.scale.set(hoodFlare, 1.0 + strike * 0.05, 1.0);
        h.headGroup.rotation.y = Math.sin(t * 1.65 + ph * 1.7) * 0.18;
        h.headGroup.rotation.x = Math.cos(t * 1.2 + ph) * 0.08 + strike * 0.14;
        const burst = (t * 0.75 + ph * 0.31) % 1;
        h.tongueGroup.scale.z = burst < 0.22 ? 0.35 + Math.abs(Math.sin(t * 26 + ph)) * 1.3 : 0.08;
      });
    }

    for (let f = 0; f < rig.finMeshes.length; f++) {
      const fm = rig.finMeshes[f];
      const idx = fm.userData.spineIndex || 0;
      const sp = rig.spinePoints[idx];
      if (sp) {
        fm.position.x = sp.x;
        fm.position.y = sp.y + (rig.radii[idx] || 0.3) * 0.9;
        fm.position.z = sp.z;
        fm.rotation.z = Math.sin(t * omega * 1.2 - f * 0.9) * 0.26;
      }
    }
  }

  function loadAnimalAsset(THREE, configOrSpecies, options) {
    const opts = options || {};
    const baseCfg = typeof configOrSpecies === 'string' ? PRESETS[configOrSpecies] : configOrSpecies;
    const cfg = Object.assign({}, baseCfg, opts.overrides || {});
    if (opts.scale !== undefined) cfg.scale = opts.scale;
    if (opts.patrolRadius !== undefined && baseCfg.gait) {
      cfg.gait = Object.assign({}, baseCfg.gait, { patrolRadius: opts.patrolRadius });
    }
    if (opts.swimRadius !== undefined) cfg.swimRadius = opts.swimRadius;

    const rig = cfg.rigType === 'serpent'
      ? buildSerpentRig(THREE, cfg)
      : buildProceduralAnimal(THREE, cfg);
    if (!cfg.glbPath || !opts.gltfLoader || opts.useGlb !== true) return rig;

    const glbKey = cfg.glbPath;
    const glbSrc = (global.__ATLAS_ASSETS__ && global.__ATLAS_ASSETS__[glbKey]) || glbKey;
    const mountGlb = function (url) {
      opts.gltfLoader.load(
        url,
        function (gltf) {
          if (!gltf || !gltf.scene) return;
          const model = gltf.scene;
          model.traverse(function (obj) {
            if (obj.isMesh && obj.material) {
              const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
              mats.forEach(function (m) {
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
          // Blender +Y forward -> Three.js -Z; rotate PI so GLB faces Three.js +Z forward
          const glbPivot = new THREE.Group();
          model.rotation.y = Math.PI;
          glbPivot.add(model);
          glbPivot.updateMatrixWorld(true);
          const box = new THREE.Box3().setFromObject(model);
          const size = new THREE.Vector3();
          box.getSize(size);
          const targetH = cfg.glbTargetHeight
            ? cfg.glbTargetHeight * cfg.scale
            : (cfg.rigType === 'serpent'
              ? (cfg.rearHeight + cfg.bodyRadius * 2.5) * cfg.scale
              : (cfg.bodyProportions.legLength + cfg.bodyProportions.torsoHeight + cfg.bodyProportions.neckLength) * cfg.scale);
          model.scale.setScalar(targetH / Math.max(0.01, size.y));
          glbPivot.updateMatrixWorld(true);
          const groundedBox = new THREE.Box3().setFromObject(model);
          const groundedCenter = new THREE.Vector3();
          groundedBox.getCenter(groundedCenter);
          model.position.x -= groundedCenter.x;
          model.position.z -= groundedCenter.z;
          model.position.y -= groundedBox.min.y;
          rig.bodyPivot.visible = false;
          rig.root.add(glbPivot);
          rig.isGlbLoaded = true;
          if (gltf.animations && gltf.animations.length > 0) {
            rig.glbClips = {};
            gltf.animations.forEach(function (clip) { rig.glbClips[clip.name] = clip; });
            rig.glbDefaultClip = gltf.animations[0];
            rig.glbMixer = new THREE.AnimationMixer(model);
            const initName = (cfg.species === 'peacock' || cfg.species === 'airavata') ? 'idle' : gltf.animations[0].name;
            playGlbClip(rig, initName, 1.0);
          }
        },
        undefined,
        function () {}
      );
    };

    if (typeof glbSrc === 'string' && glbSrc.startsWith('data:')) {
      mountGlb(glbSrc);
    } else if (opts.probeGlb !== false && typeof fetch === 'function' && !String(global.location && global.location.protocol).startsWith('file')) {
      fetch(glbSrc, { method: 'HEAD' }).then(function (r) {
        if (r.ok) mountGlb(glbSrc);
      }).catch(function () {});
    }
    return rig;
  }

  global.ParamdhamAnimals = {
    PRESETS,
    buildProceduralAnimal,
    buildSerpentRig,
    createAnimalAnimatorState,
    updateAnimalAnimator,
    updateSerpentAnimator,
    loadAnimalAsset
  };
})(window);
