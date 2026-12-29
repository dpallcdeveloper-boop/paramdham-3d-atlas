import type { SerpentConfig } from '../animalTypes';

/**
 * 5-Hooded Emerald-Gold Sovereign Naga (Takshaka — centerpiece of 12. Mahatal Lok).
 */
export const NAGA_TAKSHAKA_PRESET: SerpentConfig = {
  rigType: 'serpent',
  species: 'naga_takshaka',
  scale: 1.35,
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
};

/**
 * 3-Hooded Obsidian-Sapphire Naga (Kaliya lineage).
 */
export const NAGA_KALIYA_PRESET: SerpentConfig = {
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
};

/**
 * Copper-Gold Alert Strike Cobra (Kuhaka lineage).
 */
export const NAGA_KUHAKA_PRESET: SerpentConfig = {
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
};

/**
 * Pearl-Jade Graceful Sway Cobra (Sushena lineage).
 */
export const NAGA_SUSHENA_PRESET: SerpentConfig = {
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
};

/**
 * 7-Hooded Cosmic Ananta Sheshnag preset (Ksheera-Sagar / Sheshshayi Base).
 */
export const NAGA_SHESHNAG_PRESET: SerpentConfig = {
  rigType: 'serpent',
  species: 'naga_sheshnag',
  scale: 1.55,
  segmentCount: 28,
  length: 34.0,
  bodyRadius: 1.05,
  coilTurns: 2.8,
  coilRadius: 6.4,
  rearHeight: 9.2,
  headCount: 7,
  hoodWidth: 2.45,
  finStyle: 'celestial-frill',
  defaultBehavior: 'coil_idle',
  swimRadius: 0,
  waveSpeed: 1.8,
  waveFrequency: 0.5,
  scalePalette: {
    primary: 0x1e3a8a,
    secondary: 0x0f172a,
    accent: 0xd4af37,
    belly: 0xfef3c7,
    hoodEdge: 0x38bdf8,
    eye: 0xfacc15,
    tongue: 0xef4444,
    gem: 0x38bdf8,
    finColor: 0x60a5fa,
    roughnessMin: 0.30,
    roughnessMax: 0.64,
    metalness: 0.28,
    scaleTexture: './fauna-flora/naga_scales_takshaka.jpg',
    throatTexture: './fauna-flora/naga_throat_takshaka.jpg'
  },
  glbPath: './models/naga_sheshnag.glb'
};
