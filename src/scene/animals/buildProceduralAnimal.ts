import * as THREE from 'three';
import type { AnimalConfig, ArticulatedAnimalRig, LegJointChain } from './animalTypes';

/**
 * Shared procedural asset caches to keep 60 fps across dozens of animals.
 */
let _softShadowTex: THREE.CanvasTexture | null = null;
const _featherCutoutCache = new Map<string, { colorTex: THREE.Texture; alphaTex: THREE.Texture }>();

/**
 * Creates a smooth seamless capsule geometry compatible with Three.js r128+
 * (uses LatheGeometry so it works even where THREE.CapsuleGeometry is absent).
 */
export function createCapsuleGeometry(
  radius: number,
  length: number,
  capSegments = 6,
  radialSegments = 12
): THREE.BufferGeometry {
  if (typeof (THREE as unknown as { CapsuleGeometry?: unknown }).CapsuleGeometry === 'function') {
    const CapsuleCtor = (THREE as unknown as { CapsuleGeometry: new (r: number, l: number, c: number, s: number) => THREE.BufferGeometry }).CapsuleGeometry;
    return new CapsuleCtor(radius, length, capSegments, radialSegments);
  }
  const halfLen = length * 0.5;
  const pts: THREE.Vector2[] = [];
  for (let i = 0; i <= capSegments; i++) {
    const t = (i / capSegments) * (Math.PI * 0.5);
    pts.push(new THREE.Vector2(Math.sin(t) * radius, -halfLen - Math.cos(t) * radius));
  }
  for (let i = 0; i <= capSegments; i++) {
    const t = (i / capSegments) * (Math.PI * 0.5);
    pts.push(new THREE.Vector2(Math.cos(t) * radius, halfLen + Math.sin(t) * radius));
  }
  return new THREE.LatheGeometry(pts, radialSegments);
}

/**
 * Soft feathered radial-gradient contact shadow texture (ZERO hard cutout shadow rings).
 */
export function getSoftContactShadowTexture(): THREE.CanvasTexture {
  if (_softShadowTex) return _softShadowTex;
  const S = 128;
  const c = document.createElement('canvas');
  c.width = S;
  c.height = S;
  const ctx = c.getContext('2d')!;
  const grad = ctx.createRadialGradient(S * 0.5, S * 0.5, S * 0.04, S * 0.5, S * 0.5, S * 0.5);
  grad.addColorStop(0.0, 'rgba(6, 10, 20, 0.52)');
  grad.addColorStop(0.42, 'rgba(6, 10, 20, 0.28)');
  grad.addColorStop(0.76, 'rgba(6, 10, 20, 0.08)');
  grad.addColorStop(1.0, 'rgba(6, 10, 20, 0.0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, S, S);
  _softShadowTex = new THREE.CanvasTexture(c);
  return _softShadowTex;
}

/**
 * Loads Nano Banana 2D art strictly as an alpha-cutout feather/accent texture
 * for secondary curved 3D fan layers (NEVER for body, neck, or legs).
 */
function getFeatherFanCutoutTextures(url: string): { colorTex: THREE.Texture; alphaTex: THREE.Texture } {
  const cached = _featherCutoutCache.get(url);
  if (cached) return cached;

  const winAssets = (globalThis as unknown as { __ATLAS_ASSETS__?: Record<string, string> }).__ATLAS_ASSETS__;
  const src = (winAssets && winAssets[url]) || url;
  const colorTex = new THREE.Texture();
  const alphaTex = new THREE.Texture();
  colorTex.encoding = THREE.sRGBEncoding;

  const img = new Image();
  img.crossOrigin = 'anonymous';
  img.onload = () => {
    const S = 512;
    const cCan = document.createElement('canvas');
    cCan.width = S;
    cCan.height = S;
    const cCtx = cCan.getContext('2d')!;
    // Crop the upper radial feather-fan crown of the Nano Banana peacock reference (keeps feathers, excludes body/legs)
    cCtx.drawImage(img, 0, 0, img.width, img.height * 0.68, 0, 0, S, S);

    const aCan = document.createElement('canvas');
    aCan.width = S;
    aCan.height = S;
    const aCtx = aCan.getContext('2d')!;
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
        const v = 1.0 - y / S; // 0 = bottom base, 1 = top edge
        const rad = Math.sqrt(u * u + v * v);
        // Radial fan envelope + studio black key
        const bgKey = mx < 16 ? 0 : mx < 42 ? (mx - 16) / 26 : 1;
        const fanMask = rad < 0.98 && v > 0.04 ? Math.min(1, (0.98 - rad) * 8) : 0;
        const a = Math.round(bgKey * fanMask * 255);
        o[idx] = a;
        o[idx + 1] = a;
        o[idx + 2] = a;
        o[idx + 3] = 255;
      }
    }
    aCtx.putImageData(ad, 0, 0);
    colorTex.image = cCan;
    colorTex.needsUpdate = true;
    alphaTex.image = aCan;
    alphaTex.needsUpdate = true;
  };
  img.src = src;

  const entry = { colorTex, alphaTex };
  _featherCutoutCache.set(url, entry);
  return entry;
}

/**
 * Generates subtle spotted or iridescent procedural plumage/coat map for 3D sculpted torso.
 */
function makeProceduralCoatTexture(config: AnimalConfig): THREE.CanvasTexture | null {
  const pat = config.textureMaps?.bodyPattern;
  if (!pat || pat === 'solid') return null;
  const S = 256;
  const c = document.createElement('canvas');
  c.width = S;
  c.height = S;
  const ctx = c.getContext('2d')!;
  const base = '#' + config.palette.primary.toString(16).padStart(6, '0');
  const sec = '#' + config.palette.secondary.toString(16).padStart(6, '0');
  const acc = '#' + config.palette.accent.toString(16).padStart(6, '0');

  ctx.fillStyle = base;
  ctx.fillRect(0, 0, S, S);

  if (pat === 'spotted') {
    ctx.fillStyle = acc;
    for (let i = 0; i < 64; i++) {
      const px = ((i * 73) % S);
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
  return tex;
}

/**
 * Builds a curved 3D semicircular fan mesh (with genuine 3D cup curvature) for tail-fan feather layers.
 */
function createCurvedTailFanLayerGeo(radius: number, arcAngle: number, cupDepth: number): THREE.BufferGeometry {
  const segU = 18;
  const segV = 8;
  const geo = new THREE.PlaneGeometry(1, 1, segU, segV);
  const pos = geo.attributes.position;
  const uv = geo.attributes.uv;

  for (let i = 0; i < pos.count; i++) {
    const u = uv.getX(i); // 0..1 across fan arc
    const v = uv.getY(i); // 0..1 inner-to-outer feather tip
    const ang = (u - 0.5) * arcAngle;
    const r = radius * (0.12 + v * 0.88);
    const x = Math.sin(ang) * r;
    const y = Math.cos(ang) * r;
    // Gentle 3D bowl curvature so the fan has real sculptural depth from front, side, rear & top
    const z = -cupDepth * (v * v + (u - 0.5) * (u - 0.5) * 1.4);
    pos.setXYZ(i, x, y, z);
  }
  geo.computeVertexNormals();
  return geo;
}

/**
 * Builds a true 360-degree articulated 3D animal rig following the standard pivot hierarchy:
 *   root -> bodyPivot
 *             -> neckBase -> neckMid -> headPivot -> [beak/jaw, eyes, crest/ears/horns]
 *             -> leg[i]_hip -> leg[i]_knee -> leg[i]_ankle -> foot
 *             -> tailPivot (layered curved 3D fan or segmented tail tube)
 *             -> wingL / wingR (optional)
 */
export function buildProceduralAnimal(config: AnimalConfig): ArticulatedAnimalRig {
  const s = config.scale || 1.0;
  const p = config.bodyProportions;
  const pal = config.palette;
  const orn = config.ornaments || {};

  const coatTex = makeProceduralCoatTexture(config);
  const primaryMat = new THREE.MeshStandardMaterial({
    color: pal.primary,
    map: coatTex || undefined,
    emissive: pal.emissive ?? pal.primary,
    emissiveIntensity: pal.emissiveIntensity ?? 0.14,
    roughness: pal.roughness ?? 0.42,
    metalness: pal.metalness ?? 0.16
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
    color: pal.leg ?? pal.secondary,
    roughness: 0.55,
    metalness: 0.1
  });
  const eyeMat = new THREE.MeshStandardMaterial({
    color: pal.eye ?? 0x090d16,
    roughness: 0.08,
    metalness: 0.65
  });
  const beakMat = new THREE.MeshStandardMaterial({
    color: pal.beakOrMuzzle ?? 0xf59e0b,
    roughness: 0.35,
    metalness: 0.15
  });
  const hornMat = new THREE.MeshStandardMaterial({
    color: pal.crestOrHorn ?? 0xd4af37,
    roughness: 0.3,
    metalness: 0.42
  });

  // 1. ROOT (world X/Z, Y snapped to terrain, facing +Z)
  const root = new THREE.Group();
  root.name = `animal_${config.species}_root`;

  // Soft radial-gradient contact shadow flush on ground (ZERO hard cutout rings)
  const shadowRad = (p.shadowRadius ?? Math.max(p.torsoLength, p.stanceWidth) * 0.78) * s;
  const contactShadow = new THREE.Mesh(
    new THREE.CircleGeometry(shadowRad, 24),
    new THREE.MeshBasicMaterial({
      map: getSoftContactShadowTexture(),
      transparent: true,
      depthWrite: false
    })
  );
  contactShadow.rotation.x = -Math.PI / 2;
  contactShadow.position.y = 0.025;
  contactShadow.userData.noHit = true;
  root.add(contactShadow);

  // 2. BODY PIVOT (pelvis/torso height derived from exact leg chain so feet sit flush at y = 0!)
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

  // Sculpted 3D LatheGeometry torso (chest -> barrel -> tapered rump)
  const tLen = p.torsoLength * s;
  const tRad = p.torsoRadius * s;
  const chestSc = p.chestScale ?? 1.05;
  const rumpSc = p.rumpScale ?? 0.92;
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
  torsoGeo.rotateX(Math.PI / 2); // Align torso length along +Z
  const torsoMesh = new THREE.Mesh(torsoGeo, primaryMat);
  torsoMesh.scale.set(0.88, p.torsoHeight / p.torsoRadius, 1.0);
  bodyPivot.add(torsoMesh);

  // Optional species torso features (Nandi hump, Airavata/Nandi royal saddlecloth)
  if (orn.hasHump) {
    const hump = new THREE.Mesh(new THREE.SphereGeometry(tRad * 0.56, 14, 12), primaryMat);
    hump.scale.set(0.76, 1.05, 0.92);
    hump.position.set(0, p.torsoHeight * s * 0.85, tLen * 0.18);
    bodyPivot.add(hump);
  }
  if (orn.hasSaddlecloth) {
    const clothMat = new THREE.MeshStandardMaterial({
      color: orn.saddleColor ?? 0x9f1239,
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

  // 3. NECK & HEAD HIERARCHY: neckBase -> neckMid -> headPivot
  const nLen = p.neckLength * s;
  const nRad = p.neckRadius * s;
  const neckBase = new THREE.Group();
  neckBase.name = 'neckBase';
  neckBase.position.set(0, p.torsoHeight * s * 0.32, tLen * 0.42);
  neckBase.rotation.x = p.neckPitch ?? -0.25;
  bodyPivot.add(neckBase);

  const lowerNeckCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0, nLen * 0.28, nLen * 0.14),
    new THREE.Vector3(0, nLen * 0.54, nLen * 0.18)
  ]);
  const lowerNeckMesh = new THREE.Mesh(
    new THREE.TubeGeometry(lowerNeckCurve, 10, nRad * 1.08, 10, false),
    primaryMat
  );
  neckBase.add(lowerNeckMesh);

  const neckMid = new THREE.Group();
  neckMid.name = 'neckMid';
  neckMid.position.set(0, nLen * 0.52, nLen * 0.18);
  neckBase.add(neckMid);

  const upperNeckCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0, nLen * 0.26, nLen * 0.08),
    new THREE.Vector3(0, nLen * 0.48, nLen * 0.16)
  ]);
  const upperNeckMesh = new THREE.Mesh(
    new THREE.TubeGeometry(upperNeckCurve, 10, nRad * 0.88, 10, false),
    primaryMat
  );
  neckMid.add(upperNeckMesh);

  const headPivot = new THREE.Group();
  headPivot.name = 'headPivot';
  headPivot.position.set(0, nLen * 0.48, nLen * 0.18);
  neckMid.add(headPivot);

  const hRad = p.headRadius * s;
  const hLen = (p.headLength ?? p.headRadius * 1.35) * s;
  const cranium = new THREE.Mesh(new THREE.SphereGeometry(hRad, 14, 12), primaryMat);
  cranium.scale.set(0.92, 0.92, hLen / hRad);
  cranium.position.set(0, 0, hLen * 0.28);
  headPivot.add(cranium);

  // Beak or sculpted muzzle/jaw
  if (orn.hasBeak) {
    const beak = new THREE.Mesh(new THREE.ConeGeometry(hRad * 0.34, hRad * 1.15, 8), beakMat);
    beak.rotation.x = Math.PI * 0.54;
    beak.position.set(0, -hRad * 0.08, hLen * 1.15);
    headPivot.add(beak);
  } else {
    const muzzle = new THREE.Mesh(createCapsuleGeometry(hRad * 0.52, hRad * 0.65, 5, 10), beakMat);
    muzzle.rotation.x = Math.PI * 0.5;
    muzzle.position.set(0, -hRad * 0.18, hLen * 0.92);
    headPivot.add(muzzle);
  }

  // Glossy eyes + upper blinking eyelids
  const eyelids: THREE.Mesh[] = [];
  [-1, 1].forEach((side) => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(hRad * 0.17, 10, 8), eyeMat);
    eye.position.set(side * hRad * 0.72, hRad * 0.18, hLen * 0.52);
    const lid = new THREE.Mesh(
      new THREE.SphereGeometry(hRad * 0.19, 8, 6, 0, Math.PI * 2, 0, Math.PI * 0.55),
      primaryMat
    );
    lid.position.copy(eye.position);
    lid.scale.set(1, 0.15, 1); // Open by default; scales to 1.0 during blink
    headPivot.add(eye, lid);
    eyelids.push(lid);
  });

  // Species Head Ornaments (Crest / Antlers / Bull Horns / 4 Elephant Tusks / Ears / Trunk)
  const crestOrEars: THREE.Object3D[] = [];
  const trunkSegments: THREE.Group[] = [];

  if (orn.headOrnament === 'peacock-crest') {
    const crestGrp = new THREE.Group();
    crestGrp.position.set(0, hRad * 0.82, hLen * 0.25);
    [-0.24, 0, 0.24].forEach((tilt) => {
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
    [-1, 1].forEach((side) => {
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
    [-1, 1].forEach((side) => {
      const hCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(side * hRad * 0.5, hRad * 0.55, hLen * 0.12),
        new THREE.Vector3(side * hRad * 1.25, hRad * 0.85, hLen * 0.35),
        new THREE.Vector3(side * hRad * 1.05, hRad * 1.65, hLen * 0.52)
      ]);
      const horn = new THREE.Mesh(new THREE.TubeGeometry(hCurve, 12, hRad * 0.15, 8, false), hornMat);
      headPivot.add(horn);
    });
  } else if (orn.headOrnament === 'elephant-tusks-4') {
    // Authentic Chaturdanta Airavata: 4 symmetrical curved ivory tusks (2 on each side of trunk!)
    const ivoryMat = new THREE.MeshStandardMaterial({ color: 0xfffbeb, roughness: 0.24, metalness: 0.12 });
    [-1, 1].forEach((side) => {
      [0.42, 0.76].forEach((lat, idx) => {
        const tCurve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(side * hRad * lat, -hRad * 0.26, hLen * 0.72),
          new THREE.Vector3(side * hRad * (lat + 0.18), -hRad * 0.42, hLen * 1.48 - idx * 0.12 * s),
          new THREE.Vector3(side * hRad * (lat + 0.12), hRad * 0.08, hLen * 2.02 - idx * 0.2 * s)
        ]);
        const tusk = new THREE.Mesh(new THREE.TubeGeometry(tCurve, 12, hRad * (0.11 - idx * 0.015), 8, false), ivoryMat);
        headPivot.add(tusk);
      });
    });
    // Golden Nettipattam forehead ornament
    const netti = new THREE.Mesh(new THREE.ConeGeometry(hRad * 0.55, hRad * 1.1, 6), hornMat);
    netti.rotation.x = Math.PI + 0.28;
    netti.position.set(0, hRad * 0.35, hLen * 0.96);
    headPivot.add(netti);
  }

  if (orn.hasEars) {
    [-1, 1].forEach((side) => {
      const earPivot = new THREE.Group();
      earPivot.position.set(side * hRad * 0.85, hRad * 0.38, hLen * 0.08);
      if (orn.earStyle === 'elephant') {
        const ear = new THREE.Mesh(new THREE.SphereGeometry(hRad * 0.98, 12, 10), primaryMat);
        ear.scale.set(0.22, 1.15, 0.95);
        ear.position.set(side * hRad * 0.42, -hRad * 0.25, -hRad * 0.22);
        earPivot.add(ear);
      } else {
        const ear = new THREE.Mesh(createCapsuleGeometry(hRad * 0.16, hRad * 0.55, 4, 8), primaryMat);
        ear.rotation.z = -side * (orn.earStyle === 'bovine' ? 1.15 : 0.45);
        ear.position.set(side * hRad * 0.3, hRad * 0.25, 0);
        earPivot.add(ear);
      }
      headPivot.add(earPivot);
      crestOrEars.push(earPivot);
    });
  }

  if (orn.hasTrunk) {
    // 3-segment articulated elephant trunk hanging from front of headPivot
    let parentObj: THREE.Object3D = headPivot;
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

  // 4. ARTICULATED LEGS: leg[i]_hip -> leg[i]_knee -> leg[i]_ankle -> foot
  const legs: LegJointChain[] = [];
  const lRad = p.legRadius * s;
  const stW = p.stanceWidth * s * 0.5;
  const stL = (p.stanceLength ?? p.torsoLength * 0.64) * s * 0.5;

  const legSpecs: Array<{ name: string; side: -1 | 1; fb: -1 | 1; x: number; z: number; phase: number }> =
    config.legCount === 2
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

  for (const ls of legSpecs) {
    const hip = new THREE.Group();
    hip.name = `${ls.name}_hip`;
    hip.position.set(ls.x, -hipOffsetY * 0.25, ls.z);
    bodyPivot.add(hip);

    const thigh = new THREE.Mesh(createCapsuleGeometry(lRad * 1.15, Math.max(0.05, upperLen - lRad), 5, 10), legMat);
    thigh.position.y = -upperLen * 0.5;
    hip.add(thigh);

    const knee = new THREE.Group();
    knee.name = `${ls.name}_knee`;
    knee.position.y = -upperLen;
    hip.add(knee);

    const shin = new THREE.Mesh(createCapsuleGeometry(lRad * 0.85, Math.max(0.05, lowerLen - lRad * 0.8), 5, 9), legMat);
    shin.position.y = -lowerLen * 0.5;
    knee.add(shin);

    const ankle = new THREE.Group();
    ankle.name = `${ls.name}_ankle`;
    ankle.position.y = -lowerLen;
    knee.add(ankle);

    const pastern = new THREE.Mesh(new THREE.CylinderGeometry(lRad * 0.72, lRad * 0.78, ankleLen, 8), legMat);
    pastern.position.y = -ankleLen * 0.5;
    ankle.add(pastern);

    const foot = new THREE.Group();
    foot.name = `${ls.name}_foot`;
    foot.position.y = -ankleLen;
    ankle.add(foot);

    if (config.legCount === 2) {
      // 3-toed splayed bird claw sitting flush on y = 0
      [-0.42, 0, 0.42].forEach((toeAng) => {
        const toe = new THREE.Mesh(new THREE.CylinderGeometry(lRad * 0.35, lRad * 0.22, lRad * 3.4, 6), legMat);
        toe.rotation.x = Math.PI / 2;
        toe.rotation.z = toeAng;
        toe.position.set(Math.sin(toeAng) * lRad * 1.1, lRad * 0.24, Math.cos(toeAng) * lRad * 1.4);
        foot.add(toe);
      });
    } else {
      // Sculpted hoof / elephant foot pad sitting flush on y = 0
      const hoof = new THREE.Mesh(new THREE.CylinderGeometry(lRad * 0.92, lRad * 1.08, lRad * 1.1, 10), hornMat);
      hoof.position.y = lRad * 0.55;
      foot.add(hoof);
    }

    legs.push({
      name: ls.name,
      side: ls.side,
      frontBack: ls.fb,
      phaseOffset: ls.phase,
      hip,
      knee,
      ankle,
      foot
    });
  }

  // 5. OPTIONAL WINGS (wingL / wingR)
  let wingL: THREE.Group | undefined;
  let wingR: THREE.Group | undefined;
  if (config.hasWings) {
    [-1, 1].forEach((side) => {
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

  // 6. TAIL PIVOT (5–7 Curved Overlapping 3D Fan Layers with Nano Banana Feather Texture, OR Segmented Tube Tail)
  const tailPivot = new THREE.Group();
  tailPivot.name = 'tailPivot';
  tailPivot.position.set(0, p.torsoHeight * s * 0.18, -tLen * 0.46);
  bodyPivot.add(tailPivot);

  const tailFanLayers: THREE.Mesh[] = [];
  if (config.hasTailFan) {
    const layerCount = Math.max(5, Math.min(7, orn.tailFanLayers ?? 7));
    const fanRad = (orn.tailFanRadius ?? p.tailLength) * s;
    const fanArc = orn.tailFanArc ?? Math.PI * 1.12;
    const texUrl = config.textureMaps?.tailFanTexture;
    const featherTex = texUrl ? getFeatherFanCutoutTextures(texUrl) : null;

    for (let li = 0; li < layerCount; li++) {
      const u = li / (layerCount - 1); // 0 = innermost front crown, 1 = widest rear plume tier
      const rLayer = fanRad * (0.58 + u * 0.46);
      const cup = 0.24 * s + u * 0.36 * s;
      const layerGeo = createCurvedTailFanLayerGeo(rLayer, fanArc * (0.86 + u * 0.18), cup);
      const layerMat = new THREE.MeshStandardMaterial({
        color: li % 2 === 0 ? pal.secondary : pal.accent,
        map: featherTex ? featherTex.colorTex : undefined,
        alphaMap: featherTex ? featherTex.alphaTex : undefined,
        emissive: pal.secondary,
        emissiveIntensity: 0.2 + (1 - u) * 0.12,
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
    const tailTube = new THREE.Mesh(
      new THREE.TubeGeometry(tailCurve, 10, (p.tailRadius ?? 0.08) * s, 8, false),
      primaryMat
    );
    const tailTuft = new THREE.Mesh(new THREE.ConeGeometry((p.tailRadius ?? 0.08) * 2.1 * s, 0.38 * s, 8), accentMat);
    tailTuft.rotation.x = Math.PI;
    tailTuft.position.set(0, -p.tailLength * s * 0.96, -p.tailLength * s * 0.42);
    tailPivot.add(tailTube, tailTuft);
  }

  return {
    rigType: 'limbed',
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
    isGlbLoaded: false
  };
}
