import type { AnimalConfig } from '../animalTypes';

/**
 * Sacred White Nandi Bull (Vahana of Lord Shiva) — Config Preset
 */
export const NANDI_PRESET: AnimalConfig = {
  species: 'nandi',
  scale: 1.0,
  palette: {
    primary: 0xf1f5f9,       // Luminous sacred alabaster-white coat
    secondary: 0xe2e8f0,
    accent: 0xd4af37,        // Champagne-gold ornaments
    leg: 0xe2e8f0,
    eye: 0x0f172a,
    beakOrMuzzle: 0x94a3b8,
    crestOrHorn: 0xd4af37,   // Golden-tipped curved horns & hooves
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
    patrolRadius: 0 // Reverent guardian stance on Kailash & Hatakeshwar terrace
  },
  hasWings: false,
  hasTailFan: false,
  textureMaps: {
    bodyPattern: 'sacred-caparison'
  },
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
};
