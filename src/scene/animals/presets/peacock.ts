import type { AnimalConfig } from '../animalTypes';

/**
 * Indian Blue Peacock (Mayura) — Config Preset
 * - True 3D sculpted iridescent cobalt-blue torso, curved neck, head & dark kalgi crest
 * - 2 fully jointed legs (hip -> knee -> ankle -> 3-toed splayed claws) grounded at y = 0
 * - 7 gently curved overlapping 3D tail-fan layers mapped with the Nano Banana feather texture
 *   (./fauna-flora/peacock.jpg) strictly as secondary feather accents with iridescent shimmer
 */
export const PEACOCK_PRESET: AnimalConfig = {
  species: 'peacock',
  scale: 1.0,
  palette: {
    primary: 0x0c4a8a,       // Iridescent royal peacock blue
    secondary: 0x0f766e,     // Emerald-teal wing & fan shimmer
    accent: 0x10b981,        // Golden-emerald plume highlight
    leg: 0x78716c,           // Warm slate-tan bird legs
    eye: 0x090d16,
    beakOrMuzzle: 0xd97706,  // Golden-amber beak
    crestOrHorn: 0x0f172a,   // Dark royal kalgi crest stems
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
  glbPath: './models/peacock.glb'
};
