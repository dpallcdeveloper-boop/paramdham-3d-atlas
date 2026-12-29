import * as THREE from 'three';
import type {
  SerpentConfig,
  SerpentHeadBranch,
  SerpentRig,
  SerpentScalePalette
} from './animalTypes';

/**
 * Generates procedural diamond-scale bump + matte-satin roughness maps
 * so serpent scales have organic micro-relief and avoid uniform plastic sheen.
 */
function createScaleMaps(palette: SerpentScalePalette): {
  bumpMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
  fallbackDiffuse: THREE.CanvasTexture;
} {
  const size = 256;
  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext('2d')!;

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = size;
  roughCanvas.height = size;
  const rCtx = roughCanvas.getContext('2d')!;

  const diffCanvas = document.createElement('canvas');
  diffCanvas.width = size;
  diffCanvas.height = size;
  const dCtx = diffCanvas.getContext('2d')!;

  const rMin = Math.round((palette.roughnessMin ?? 0.32) * 255);
  const rMax = Math.round((palette.roughnessMax ?? 0.68) * 255);

  bCtx.fillStyle = '#181818';
  bCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = `rgb(${rMax},${rMax},${rMax})`;
  rCtx.fillRect(0, 0, size, size);

  const primaryHex = '#' + new THREE.Color(palette.primary).getHexString();
  const secondaryHex = '#' + new THREE.Color(palette.secondary).getHexString();
  const accentHex = '#' + new THREE.Color(palette.accent).getHexString();
  dCtx.fillStyle = secondaryHex;
  dCtx.fillRect(0, 0, size, size);

  const rows = 14;
  const cols = 10;
  const cw = size / cols;
  const ch = size / rows;

  for (let r = -1; r <= rows + 1; r++) {
    for (let c = -1; c <= cols + 1; c++) {
      const cx = (c + (r % 2) * 0.5) * cw;
      const cy = r * ch;

      // Bump: bright raised scale crown, dark interstitial crease
      const bGrad = bCtx.createRadialGradient(cx, cy - ch * 0.1, 1, cx, cy, cw * 0.55);
      bGrad.addColorStop(0, '#f0f0f0');
      bGrad.addColorStop(0.68, '#909090');
      bGrad.addColorStop(1, '#141414');
      bCtx.beginPath();
      bCtx.ellipse(cx, cy, cw * 0.48, ch * 0.58, 0, 0, Math.PI * 2);
      bCtx.fillStyle = bGrad;
      bCtx.fill();

      // Roughness: satin center on each scale crown, matte dark grooves between scales
      const rVal = Math.max(40, Math.min(240, rMin + ((r * 7 + c * 13) % 5) * 8));
      rCtx.beginPath();
      rCtx.ellipse(cx, cy, cw * 0.42, ch * 0.5, 0, 0, Math.PI * 2);
      rCtx.fillStyle = `rgb(${rVal},${rVal},${rVal})`;
      rCtx.fill();

      // Fallback diffuse chevron scales
      dCtx.beginPath();
      dCtx.ellipse(cx, cy, cw * 0.46, ch * 0.54, 0, 0, Math.PI * 2);
      dCtx.fillStyle = (r + c) % 4 === 0 ? accentHex : primaryHex;
      dCtx.fill();
      dCtx.strokeStyle = secondaryHex;
      dCtx.lineWidth = 1.5;
      dCtx.stroke();
    }
  }

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  const fallbackDiffuse = new THREE.CanvasTexture(diffCanvas);
  [bumpMap, roughnessMap, fallbackDiffuse].forEach((t) => {
    t.wrapS = THREE.RepeatWrapping;
    t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(3, 9);
  });
  fallbackDiffuse.encoding = THREE.sRGBEncoding;

  return { bumpMap, roughnessMap, fallbackDiffuse };
}

/**
 * Feathered radial-gradient contact shadow disc (zero hard cutout edges).
 */
function createContactShadow(radius: number): THREE.Mesh {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(size / 2, size / 2, size * 0.06, size / 2, size / 2, size * 0.48);
  grad.addColorStop(0, 'rgba(3, 7, 18, 0.52)');
  grad.addColorStop(0.55, 'rgba(3, 7, 18, 0.24)');
  grad.addColorStop(1, 'rgba(3, 7, 18, 0.0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  const mat = new THREE.MeshBasicMaterial({
    map: tex,
    transparent: true,
    depthWrite: false
  });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(radius * 2.35, radius * 2.35), mat);
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.y = 0.03;
  return mesh;
}

/**
 * Smooth organic radius profile along the serpent spine (`u = 0` rounded tail tip -> `u = 1` upper neck).
 * Ensures a thick muscular mid-body, sleek neck, and naturally rounded tail tip (zero sharp spike cones).
 */
export function sampleSerpentRadius(u: number, maxRadius: number): number {
  if (u <= 0.001) return 0.015 * maxRadius;
  // Rounded dome closure at tail tip (0..0.06)
  if (u < 0.06) {
    const k = u / 0.06;
    return maxRadius * (0.04 + 0.22 * Math.sqrt(k));
  }
  // Smooth taper from tail (0.06..0.42) up to muscular mid-body (0.42..0.68), then sleek neck (0.68..1.0)
  if (u < 0.42) {
    const k = (u - 0.06) / 0.36;
    return maxRadius * (0.26 + 0.74 * Math.sin(k * Math.PI * 0.5));
  }
  if (u < 0.68) {
    const k = (u - 0.42) / 0.26;
    return maxRadius * (1.0 - 0.14 * k);
  }
  const k = (u - 0.68) / 0.32;
  return maxRadius * (0.86 - 0.32 * k);
}

/**
 * Builds an updatable smooth tapered tube BufferGeometry along a CatmullRomCurve3
 * with a naturally rounded tail-tip cap (no sharp cone tip) and continuous UV seams.
 */
export function createDynamicTaperedTube(
  points: THREE.Vector3[],
  radii: number[],
  radialSegments = 12
): THREE.BufferGeometry {
  const segCount = points.length - 1;
  const ringStride = radialSegments + 1;
  const vertCount = (segCount + 1) * ringStride;
  const positions = new Float32Array(vertCount * 3);
  const uvs = new Float32Array(vertCount * 2);
  const indices: number[] = [];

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
  updateDynamicTaperedTube(geo, points, radii, radialSegments);
  return geo;
}

const _tan = new THREE.Vector3();
const _norm = new THREE.Vector3();
const _binorm = new THREE.Vector3();
const _upRef = new THREE.Vector3(0, 1, 0);
const _altRef = new THREE.Vector3(1, 0, 0);

/**
 * Updates vertex positions and smooth normals of a dynamic tapered serpent tube in-place.
 */
export function updateDynamicTaperedTube(
  geo: THREE.BufferGeometry,
  points: THREE.Vector3[],
  radii: number[],
  radialSegments = 12
): void {
  const posAttr = geo.getAttribute('position') as THREE.BufferAttribute;
  const arr = posAttr.array as Float32Array;
  const segCount = points.length - 1;
  const ringStride = radialSegments + 1;

  for (let i = 0; i <= segCount; i++) {
    const p = points[i];
    if (i === 0) {
      _tan.subVectors(points[1], points[0]).normalize();
    } else if (i === segCount) {
      _tan.subVectors(points[segCount], points[segCount - 1]).normalize();
    } else {
      _tan.subVectors(points[i + 1], points[i - 1]).normalize();
    }

    const ref = Math.abs(_tan.y) > 0.92 ? _altRef : _upRef;
    _binorm.crossVectors(_tan, ref).normalize();
    _norm.crossVectors(_binorm, _tan).normalize();

    const r = radii[i] ?? 0.25;
    for (let j = 0; j <= radialSegments; j++) {
      const ang = (j / radialSegments) * Math.PI * 2;
      const cosA = Math.cos(ang);
      const sinA = Math.sin(ang);
      // Slight natural ventral flattening on resting coils
      const yScale = sinA < 0 ? 0.86 : 1.0;
      const vx = p.x + (_binorm.x * cosA + _norm.x * sinA * yScale) * r;
      const vy = p.y + (_binorm.y * cosA + _norm.y * sinA * yScale) * r;
      const vz = p.z + (_binorm.z * cosA + _norm.z * sinA * yScale) * r;
      const off = (i * ringStride + j) * 3;
      arr[off] = vx;
      arr[off + 1] = vy;
      arr[off + 2] = vz;
    }
  }

  posAttr.needsUpdate = true;
  geo.computeVertexNormals();
}

/**
 * Builds a flared, curved organic 3D cobra hood shell (BufferGeometry):
 *  - Ribbed tapering cross-section wider below the head, thinner at lateral edges
 *  - Slightly concave forward (cupped dish) & domed posteriorly with a dorsal spine ridge
 *  - Never a flat circular puck or billboard!
 */
function buildCurvedCobraHoodGeometry(hoodWidth: number, hoodHeight: number, isThroatShell = false): THREE.BufferGeometry {
  const vSegs = 18;
  const uSegs = 20;
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let iv = 0; iv <= vSegs; iv++) {
    const v = iv / vSegs; // 0 = neck base, 1 = top behind skull
    // Tear-drop cobra flare profile: widest around v = 0.62 (below the head), tapering cleanly top & bottom
    const flareProfile = Math.sin(Math.pow(v, 0.72) * Math.PI);
    const halfW = hoodWidth * (0.28 + 0.72 * flareProfile) * (isThroatShell ? 0.76 : 1.0);
    // Natural forward-arch curve along height
    const y = (v - 0.35) * hoodHeight;
    const archZ = Math.sin(v * Math.PI) * 0.24 * hoodHeight;
    // Subtle organic rib undulation along lateral hood ribs
    const ribPulse = 1.0 + Math.sin(v * Math.PI * 6) * 0.035;

    for (let iu = 0; iu <= uSegs; iu++) {
      const u = iu / uSegs;
      if (isThroatShell) {
        // Concave front ventral throat membrane (-1..+1 across width)
        const s = (u - 0.5) * 2; // -1..+1
        const x = s * halfW;
        // Slightly concave forward cup
        const cup = (1 - s * s) * (-0.18 * hoodWidth) + 0.19 * hoodWidth;
        const z = archZ + cup;
        positions.push(x, y, z);
        uvs.push(u, v);
      } else {
        // Closed 360° organic cross-section: thinner at lateral edges, concave front, domed back with spine ridge
        const ang = u * Math.PI * 2; // 0 = right edge, PI/2 = front (+Z), PI = left edge, 3PI/2 = back (-Z)
        const cosA = Math.cos(ang);
        const sinA = Math.sin(ang);
        const x = cosA * halfW * ribPulse;
        const edgeThin = Math.pow(Math.abs(sinA), 0.75);
        let depthZ = 0;
        if (sinA >= 0) {
          // Front face: slightly concave forward cup
          const centerConcave = -0.14 * hoodWidth * (1 - cosA * cosA) * flareProfile;
          depthZ = sinA * (0.22 * hoodWidth * (0.55 + 0.45 * edgeThin)) + centerConcave;
        } else {
          // Back face: smooth convex dome with subtle central dorsal spine ridge
          const dorsalRidge = Math.pow(Math.max(0, -sinA), 4) * 0.12 * hoodWidth;
          depthZ = sinA * (0.30 * hoodWidth * (0.45 + 0.55 * edgeThin)) - dorsalRidge;
        }
        const z = archZ + depthZ;
        positions.push(x, y, z);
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

/**
 * Builds an articulated cobra head, curved organic hood, glowing eyes, fangs,
 * Nagamani jewel, and flickering forked tongue.
 */
function buildSerpentHeadBranch(
  index: number,
  fanOffset: number,
  config: SerpentConfig,
  scaleMat: THREE.MeshStandardMaterial,
  throatMat: THREE.MeshStandardMaterial,
  finMat: THREE.MeshStandardMaterial | null
): SerpentHeadBranch {
  const s = config.scale;
  const pal = config.scalePalette;
  const neckPivot = new THREE.Group();

  // Dynamic neck curve rising from shared upper torso to fanned head position
  const neckSegs = 8;
  const neckPoints: THREE.Vector3[] = [];
  const neckRadii: number[] = [];
  const rearH = config.rearHeight * s;
  const spreadX = fanOffset * 2.15 * s;
  const heightDrop = Math.abs(fanOffset) * 0.55 * s;
  const baseR = config.bodyRadius * s * 0.62;

  for (let i = 0; i <= neckSegs; i++) {
    const u = i / neckSegs;
    const x = spreadX * Math.pow(u, 0.85);
    const y = u * (rearH - heightDrop);
    const z = Math.sin(u * Math.PI) * (-0.9 * s) + u * 0.85 * s;
    neckPoints.push(new THREE.Vector3(x, y, z));
    neckRadii.push(baseR * (1.05 - 0.25 * u));
  }

  const neckGeo = createDynamicTaperedTube(neckPoints, neckRadii, 10);
  const neckMesh = new THREE.Mesh(neckGeo, scaleMat);
  neckPivot.add(neckMesh);

  // Curved organic cobra hood shell (NO flat circular pucks!)
  const hoodGroup = new THREE.Group();
  const topPt = neckPoints[neckPoints.length - 1];
  hoodGroup.position.copy(topPt);
  hoodGroup.rotation.y = fanOffset * 0.16;

  const hoodW = config.bodyRadius * config.hoodWidth * s * (1 - Math.abs(fanOffset) * 0.05);
  const hoodH = hoodW * 1.48;
  const hoodGeo = buildCurvedCobraHoodGeometry(hoodW, hoodH, false);
  const hoodMesh = new THREE.Mesh(hoodGeo, scaleMat);
  hoodMesh.rotation.x = 0.14;
  hoodGroup.add(hoodMesh);

  const throatGeo = buildCurvedCobraHoodGeometry(hoodW, hoodH * 0.92, true);
  const throatMesh = new THREE.Mesh(throatGeo, throatMat);
  throatMesh.rotation.x = 0.14;
  hoodGroup.add(throatMesh);

  // Optional delicate translucent hood-edge fin crest
  if (finMat && config.finStyle === 'celestial-frill') {
    const frillGeo = buildCurvedCobraHoodGeometry(hoodW * 1.12, hoodH * 1.04, false);
    const frillMesh = new THREE.Mesh(frillGeo, finMat);
    frillMesh.position.z = -0.06 * s;
    frillMesh.rotation.x = 0.14;
    hoodGroup.add(frillMesh);
  }

  // Sculpted forward-projecting cobra head
  const headGroup = new THREE.Group();
  const hs = config.bodyRadius * s * 0.95;
  headGroup.position.set(0, hoodH * 0.56, hoodW * 0.34);

  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.72 * hs, 14, 12), scaleMat);
  skull.scale.set(0.96, 0.56, 1.55);
  const snout = new THREE.Mesh(new THREE.SphereGeometry(0.44 * hs, 12, 10), scaleMat);
  snout.scale.set(0.92, 0.52, 1.28);
  snout.position.set(0, -0.05 * hs, 0.86 * hs);
  const jaw = new THREE.Mesh(new THREE.SphereGeometry(0.52 * hs, 12, 10), throatMat);
  jaw.scale.set(0.80, 0.30, 1.32);
  jaw.position.set(0, -0.32 * hs, 0.42 * hs);
  jaw.rotation.x = 0.14;
  headGroup.add(skull, snout, jaw);

  const eyeMat = new THREE.MeshStandardMaterial({
    color: pal.eye ?? 0xfacc15,
    emissive: pal.eye ?? 0xf59e0b,
    emissiveIntensity: 0.92,
    roughness: 0.12
  });
  const fangMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.22 });
  const tongueMat = new THREE.MeshStandardMaterial({
    color: pal.tongue ?? 0xef4444,
    emissive: 0xb91c1c,
    emissiveIntensity: 0.45,
    roughness: 0.32
  });

  [-1, 1].forEach((side) => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.15 * hs, 10, 8), eyeMat);
    eye.position.set(side * 0.50 * hs, 0.14 * hs, 0.55 * hs);
    const brow = new THREE.Mesh(new THREE.BoxGeometry(0.24 * hs, 0.10 * hs, 0.44 * hs), scaleMat);
    brow.position.set(side * 0.48 * hs, 0.28 * hs, 0.50 * hs);
    const fang = new THREE.Mesh(new THREE.ConeGeometry(0.055 * hs, 0.30 * hs, 6), fangMat);
    fang.rotation.x = Math.PI;
    fang.position.set(side * 0.22 * hs, -0.24 * hs, 0.92 * hs);
    headGroup.add(eye, brow, fang);
  });

  // Flickering forked crimson tongue
  const tongueGroup = new THREE.Group();
  tongueGroup.position.set(0, -0.18 * hs, 1.24 * hs);
  const tStem = new THREE.Mesh(new THREE.CylinderGeometry(0.026 * hs, 0.036 * hs, 0.62 * hs, 6), tongueMat);
  tStem.rotation.x = Math.PI / 2;
  tStem.position.z = 0.26 * hs;
  [-1, 1].forEach((side) => {
    const fork = new THREE.Mesh(new THREE.ConeGeometry(0.026 * hs, 0.32 * hs, 5), tongueMat);
    fork.rotation.x = Math.PI / 2;
    fork.rotation.z = -side * 0.42;
    fork.position.set(side * 0.11 * hs, 0, 0.68 * hs);
    tongueGroup.add(fork);
  });
  tongueGroup.add(tStem);
  headGroup.add(tongueGroup);

  // Faceted Nagamani forehead jewel in gold bezel
  let maniMesh: THREE.Mesh | undefined;
  if (pal.gem !== undefined) {
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xd4af37, roughness: 0.24, metalness: 0.85 });
    const bezel = new THREE.Mesh(new THREE.TorusGeometry(0.28 * hs, 0.07 * hs, 8, 16), goldMat);
    bezel.rotation.x = Math.PI / 2.2;
    bezel.position.set(0, 0.42 * hs, 0.36 * hs);
    maniMesh = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.30 * hs, 1),
      new THREE.MeshStandardMaterial({
        color: pal.gem,
        emissive: pal.gem,
        emissiveIntensity: 0.9,
        roughness: 0.12,
        metalness: 0.25
      })
    );
    maniMesh.position.set(0, 0.49 * hs, 0.38 * hs);
    headGroup.add(bezel, maniMesh);
  }

  hoodGroup.add(headGroup);
  neckPivot.add(hoodGroup);

  return {
    index,
    fanOffset,
    neckMesh,
    neckGeo,
    neckPoints,
    neckPivot,
    hoodGroup,
    hoodMesh,
    headGroup,
    tongueGroup,
    maniMesh,
    baseHeadPos: topPt.clone()
  };
}

/**
 * Builds a complete `rigType: 'serpent'` 3D articulated serpent rig:
 *  - Continuous CatmullRomCurve3 dynamic tapered tube (16-28 segments, rounded tail tip)
 *  - Flared curved organic cobra hoods (never flat circular pucks)
 *  - Multi-headed Naga support (`headCount`: 1, 3, 5, or 7)
 *  - Optional translucent undulating dorsal/caudal fins
 *  - Procedural scale bump + matte-satin roughness maps (+ optional Nano Banana photographic scale texture)
 *  - Soft feathered contact shadow snapped flush to terrain height
 */
export function buildSerpentRig(config: SerpentConfig): SerpentRig {
  const root = new THREE.Group();
  const bodyPivot = new THREE.Group();
  root.add(bodyPivot);

  const pal = config.scalePalette;
  const { bumpMap, roughnessMap, fallbackDiffuse } = createScaleMaps(pal);
  const loader = new THREE.TextureLoader();

  const scaleMat = new THREE.MeshStandardMaterial({
    color: pal.scaleTexture ? pal.primary : 0xffffff,
    map: fallbackDiffuse,
    bumpMap,
    bumpScale: 0.24,
    roughnessMap,
    roughness: 1.0, // Driven by roughnessMap (matte-satin variation, no plastic sheen!)
    metalness: pal.metalness ?? 0.22
  });

  if (pal.scaleTexture) {
    loader.load(
      pal.scaleTexture,
      (tex) => {
        tex.encoding = THREE.sRGBEncoding;
        tex.wrapS = THREE.RepeatWrapping;
        tex.wrapT = THREE.RepeatWrapping;
        tex.repeat.set(3, 8);
        scaleMat.map = tex;
        scaleMat.bumpMap = tex;
        scaleMat.bumpScale = 0.28;
        scaleMat.needsUpdate = true;
      },
      undefined,
      () => {
        // Keep procedural scale diffuse + bump + roughness maps
      }
    );
  }

  const throatMat = new THREE.MeshStandardMaterial({
    color: pal.throatTexture ? 0xffffff : pal.belly,
    roughness: 0.48,
    metalness: 0.12
  });

  if (pal.throatTexture) {
    loader.load(
      pal.throatTexture,
      (tex) => {
        tex.encoding = THREE.sRGBEncoding;
        tex.wrapS = THREE.RepeatWrapping;
        tex.wrapT = THREE.RepeatWrapping;
        tex.repeat.set(1, 2);
        throatMat.map = tex;
        throatMat.bumpMap = tex;
        throatMat.bumpScale = 0.18;
        throatMat.needsUpdate = true;
      },
      undefined,
      () => {
        // Keep warm ventral belly color
      }
    );
  }

  let finMat: THREE.MeshStandardMaterial | null = null;
  if (config.finStyle !== 'none') {
    finMat = new THREE.MeshStandardMaterial({
      color: pal.finColor ?? pal.accent,
      emissive: pal.finColor ?? pal.accent,
      emissiveIntensity: 0.25,
      transparent: true,
      opacity: config.finStyle === 'aquatic-ribbon' ? 0.62 : 0.48,
      roughness: 0.35,
      metalness: 0.15,
      side: THREE.DoubleSide,
      depthWrite: false
    });
    if (pal.finTexture) {
      loader.load(pal.finTexture, (tex) => {
        tex.encoding = THREE.sRGBEncoding;
        finMat!.map = tex;
        finMat!.alphaMap = tex;
        finMat!.needsUpdate = true;
      });
    }
  }

  const segCount = Math.max(16, Math.min(28, config.segmentCount));
  const radialSegments = 12;
  const s = config.scale;
  const spinePoints: THREE.Vector3[] = [];
  const radii: number[] = [];

  for (let i = 0; i <= segCount; i++) {
    const u = i / segCount; // 0 = rounded tail tip, 1 = upper coiled torso / neck base
    const r = sampleSerpentRadius(u, config.bodyRadius * s);
    radii.push(r);

    if (config.coilTurns > 0.1) {
      const ang = u * Math.PI * 2 * config.coilTurns;
      const coilR = (config.coilRadius * (1.0 - 0.68 * u)) * s;
      // Ground coils flush so bottom of tube sits right on y = 0
      const y = r * 0.86 + Math.pow(u, 1.35) * (config.coilTurns * config.bodyRadius * 0.82 * s);
      spinePoints.push(new THREE.Vector3(Math.cos(ang) * coilR, y, Math.sin(ang) * coilR));
    } else {
      // Uncoiled aquatic/slithering serpent stretched along -Z (tail) to +Z (head)
      const z = (u - 0.5) * config.length * s;
      spinePoints.push(new THREE.Vector3(0, r * 0.88, z));
    }
  }

  const spineGeo = createDynamicTaperedTube(spinePoints, radii, radialSegments);
  const spineMesh = new THREE.Mesh(spineGeo, scaleMat);
  bodyPivot.add(spineMesh);

  // Optional dorsal/aquatic undulating fins attached along spine segments
  const finMeshes: THREE.Mesh[] = [];
  if (finMat && (config.finStyle === 'dorsal-ridge' || config.finStyle === 'aquatic-ribbon')) {
    const finCount = config.finStyle === 'aquatic-ribbon' ? 6 : 4;
    for (let f = 0; f < finCount; f++) {
      const frac = 0.22 + (f / Math.max(1, finCount - 1)) * 0.58;
      const idx = Math.min(segCount - 1, Math.floor(frac * segCount));
      const finH = (config.finStyle === 'aquatic-ribbon' ? 0.85 : 0.42) * config.bodyRadius * s;
      const finL = (config.length / finCount) * 0.42 * s;
      const finGeo = new THREE.PlaneGeometry(finL, finH, 4, 2);
      const finMesh = new THREE.Mesh(finGeo, finMat);
      finMesh.position.copy(spinePoints[idx]);
      finMesh.position.y += radii[idx] * 0.85 + finH * 0.35;
      finMesh.userData.spineIndex = idx;
      bodyPivot.add(finMesh);
      finMeshes.push(finMesh);
    }
  }

  // Spawn 1, 3, 5, or 7 fanned necks & curved cobra hoods from the shared upper torso
  const heads: SerpentHeadBranch[] = [];
  const topOrigin = spinePoints[spinePoints.length - 1];
  const half = (config.headCount - 1) / 2;
  for (let h = 0; h < config.headCount; h++) {
    const fanOffset = h - half;
    const branch = buildSerpentHeadBranch(h, fanOffset, config, scaleMat, throatMat, finMat);
    branch.neckPivot.position.copy(topOrigin);
    bodyPivot.add(branch.neckPivot);
    heads.push(branch);
  }

  const shadowR = config.coilTurns > 0.1 ? config.coilRadius * s * 1.15 : config.length * s * 0.32;
  const contactShadow = createContactShadow(shadowR);
  root.add(contactShadow);

  return {
    rigType: 'serpent',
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
