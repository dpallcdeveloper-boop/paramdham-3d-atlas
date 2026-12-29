import type { AnimalConfig } from '../animalTypes';

/**
 * Airavata — Chaturdanta (Four-Tusked) Sacred White Celestial Elephant of Lord Indra
 */
export const AIRAVATA_PRESET: AnimalConfig = {
  species: 'airavata',
  scale: 1.0,
  palette: {
    primary: 0xf8fafc,       // Celestial cloud-white skin
    secondary: 0xe2e8f0,
    accent: 0xf59e0b,        // Royal gold trim & nettipattam
    leg: 0xf1f5f9,
    eye: 0x0f172a,
    beakOrMuzzle: 0xe2e8f0,
    crestOrHorn: 0xd4af37,   // Golden ceremonial ornaments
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
  textureMaps: {
    bodyPattern: 'sacred-caparison'
  },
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
};
