import type { SerpentConfig } from '../animalTypes';

/**
 * Single-hooded Indian King Cobra preset (coiled rearing guardian with flared curved hood).
 * All species parameters live strictly in `presets/`.
 */
export const COBRA_PRESET: SerpentConfig = {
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
};

/**
 * Finned Aquatic Water Cobra preset (continuous head-to-tail traveling S-wave swimming).
 */
export const WATER_COBRA_PRESET: SerpentConfig = {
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
};
