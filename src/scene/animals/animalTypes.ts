import type * as THREE from 'three';

export type AnimalSpecies =
  | 'peacock'
  | 'deer'
  | 'nandi'
  | 'airavata'
  | 'cow'
  | 'cobra'
  | 'naga_takshaka'
  | 'naga_kaliya'
  | 'naga_kuhaka'
  | 'naga_sushena'
  | 'water_cobra'
  | (string & {});

export type AnimalRigType = 'limbed' | 'serpent';

export type AnimalBehaviorState = 'idle' | 'walk' | 'turn' | 'display';

export type SerpentBehaviorState = 'coil_idle' | 'slither' | 'swim' | 'strike_display';

export type SerpentFinStyle = 'none' | 'dorsal-ridge' | 'aquatic-ribbon' | 'celestial-frill';

export interface AnimalPalette {
  primary: number;
  secondary: number;
  accent: number;
  belly?: number;
  leg?: number;
  eye?: number;
  beakOrMuzzle?: number;
  crestOrHorn?: number;
  emissive?: number;
  emissiveIntensity?: number;
  roughness?: number;
  metalness?: number;
}

export interface AnimalBodyProportions {
  torsoLength: number;
  torsoRadius: number;
  torsoHeight: number;
  chestScale?: number;
  rumpScale?: number;
  neckLength: number;
  neckRadius: number;
  neckPitch?: number;
  headRadius: number;
  headLength?: number;
  legLength: number;
  legRadius: number;
  stanceWidth: number;
  stanceLength?: number;
  tailLength: number;
  tailRadius?: number;
  shadowRadius?: number;
}

export interface AnimalGaitConfig {
  walkSpeed: number;
  strideFrequency: number;
  strideAngle: number;
  kneeFlexion: number;
  ankleFlexion: number;
  bodyBob: number;
  turnSpeed: number;
  patrolRadius?: number;
}

export interface AnimalTextureMaps {
  /** Secondary curved 3D accent texture only (e.g., peacock tail-fan feathers, wings, or ears). Never full body/neck/legs. */
  tailFanTexture?: string;
  wingAccentTexture?: string;
  earAccentTexture?: string;
  bodyPattern?: 'solid' | 'spotted' | 'iridescent' | 'sacred-caparison';
}

export interface AnimalOrnamentConfig {
  headOrnament?: 'peacock-crest' | 'antlers' | 'bull-horns' | 'elephant-tusks-4' | 'none';
  hasBeak?: boolean;
  hasEars?: boolean;
  earStyle?: 'pointed' | 'bovine' | 'elephant';
  hasTrunk?: boolean;
  hasHump?: boolean;
  hasSaddlecloth?: boolean;
  saddleColor?: number;
  tailFanLayers?: number;
  tailFanRadius?: number;
  tailFanArc?: number;
}

export interface AnimalConfig {
  rigType?: 'limbed';
  species: AnimalSpecies;
  scale: number;
  palette: AnimalPalette;
  bodyProportions: AnimalBodyProportions;
  neckSegments: number;
  legCount: 2 | 4;
  gait: AnimalGaitConfig;
  hasWings: boolean;
  hasTailFan: boolean;
  textureMaps?: AnimalTextureMaps;
  ornaments?: AnimalOrnamentConfig;
  glbPath?: string;
}

export interface SerpentScalePalette {
  primary: number;
  secondary: number;
  accent: number;
  belly: number;
  hoodEdge?: number;
  eye?: number;
  tongue?: number;
  gem?: number;
  finColor?: number;
  roughnessMin?: number;
  roughnessMax?: number;
  metalness?: number;
  scaleTexture?: string;
  throatTexture?: string;
  finTexture?: string;
}

export interface SerpentConfig {
  rigType: 'serpent';
  species: AnimalSpecies;
  scale: number;
  /** Number of dynamic spine segments along the CatmullRomCurve3 (16 to 28). */
  segmentCount: number;
  /** Total unwrapped body length in local units. */
  length: number;
  /** Base radius at the thickest mid-body cross-section. */
  bodyRadius: number;
  /** Number of spiral coil turns when resting/coiled (0 for purely swimming/slithering snakes). */
  coilTurns: number;
  /** Coiled base outer radius. */
  coilRadius: number;
  /** Height the upper neck/torso rears above the coils. */
  rearHeight: number;
  /** 1 for standard cobras; 3, 5, or 7 fanned necks from one shared torso for Nagas. */
  headCount: 1 | 3 | 5 | 7;
  /** Relative flared hood width multiplier (e.g., 1.8 - 2.6). */
  hoodWidth: number;
  /** Optional dorsal/pectoral/caudal undulating fins or ridge crests. */
  finStyle: SerpentFinStyle;
  /** Default locomotion/posture mode. */
  defaultBehavior: SerpentBehaviorState;
  /** Orbit or patrol radius for slither/swim mode (0 for stationary coiled guardian). */
  swimRadius?: number;
  /** Traveling wave speed (omega) and forward speed. */
  waveSpeed: number;
  waveFrequency: number;
  swimSpeed?: number;
  scalePalette: SerpentScalePalette;
  glbPath?: string;
}

export type AnyAnimalConfig = AnimalConfig | SerpentConfig;

export interface LegJointChain {
  name: string;
  side: -1 | 1;
  frontBack: -1 | 1; // 1 = front (or bipedal), -1 = rear
  phaseOffset: number;
  hip: THREE.Group;
  knee: THREE.Group;
  ankle: THREE.Group;
  foot: THREE.Group;
}

export interface ArticulatedAnimalRig {
  rigType: 'limbed';
  config: AnimalConfig;
  root: THREE.Group;
  bodyPivot: THREE.Group;
  neckBase: THREE.Group;
  neckMid: THREE.Group;
  headPivot: THREE.Group;
  eyelids: THREE.Mesh[];
  crestOrEars: THREE.Object3D[];
  trunkSegments: THREE.Group[];
  legs: LegJointChain[];
  tailPivot: THREE.Group;
  tailFanLayers: THREE.Mesh[];
  wingL?: THREE.Group;
  wingR?: THREE.Group;
  contactShadow: THREE.Mesh;
  baseBodyY: number;
  glbMixer?: THREE.AnimationMixer;
  isGlbLoaded: boolean;
}

export interface SerpentHeadBranch {
  index: number;
  fanOffset: number;
  neckMesh: THREE.Mesh;
  neckGeo: THREE.BufferGeometry;
  neckPoints: THREE.Vector3[];
  neckPivot: THREE.Group;
  hoodGroup: THREE.Group;
  hoodMesh: THREE.Mesh;
  headGroup: THREE.Group;
  tongueGroup: THREE.Group;
  maniMesh?: THREE.Mesh;
  baseHeadPos: THREE.Vector3;
}

export interface SerpentRig {
  rigType: 'serpent';
  config: SerpentConfig;
  root: THREE.Group;
  bodyPivot: THREE.Group;
  spineMesh: THREE.Mesh;
  spineGeo: THREE.BufferGeometry;
  spinePoints: THREE.Vector3[];
  radialSegments: number;
  radii: number[];
  heads: SerpentHeadBranch[];
  finMeshes: THREE.Mesh[];
  contactShadow: THREE.Mesh;
  glbMixer?: THREE.AnimationMixer;
  isGlbLoaded: boolean;
}

export type AnyAnimalRig = ArticulatedAnimalRig | SerpentRig;

export type TerrainHeightFn = (x: number, z: number) => number;

export interface AnimalAnimatorState {
  behavior: AnimalBehaviorState;
  serpentBehavior?: SerpentBehaviorState;
  time: number;
  stateTimer: number;
  stateDuration: number;
  targetYaw: number;
  homeX: number;
  homeZ: number;
  targetX: number;
  targetZ: number;
  travelSpeed: number;
  walkCycle: number;
  fanOpenAmount: number;
  strikeAmount?: number;
  orbitAngle?: number;
  blinkTimer: number;
  phaseSeed: number;
  getTerrainHeight: TerrainHeightFn;
}
