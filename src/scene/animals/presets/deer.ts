import type { AnimalConfig } from '../animalTypes';

/**
 * Spotted Forest Deer (Chital / Mriga) — Config Preset
 * Demonstrates adding a completely different quadruped species using ONLY a preset file
 * with zero changes to buildProceduralAnimal.ts or animalAnimator.ts.
 */
export const DEER_PRESET: AnimalConfig = {
  species: 'deer',
  scale: 1.0,
  palette: {
    primary: 0xb4723c,       // Warm golden-fawn coat
    secondary: 0x854d27,     // Deeper chestnut back
    accent: 0xfef3c7,        // Cream-white Chital spots & tail underside
    leg: 0x92582c,
    eye: 0x111827,
    beakOrMuzzle: 0x3b2416,
    crestOrHorn: 0xd6c7a9,   // Pale bone branching antlers & hooves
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
  textureMaps: {
    bodyPattern: 'spotted'
  },
  ornaments: {
    headOrnament: 'antlers',
    hasBeak: false,
    hasEars: true,
    earStyle: 'pointed'
  },
  glbPath: './models/spotted_deer.glb'
};
