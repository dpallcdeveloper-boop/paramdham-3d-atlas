import type {
  AnimalAnimatorState,
  AnyAnimalRig,
  TerrainHeightFn
} from './animalTypes';
import { updateSerpentAnimator } from './serpentAnimator';

function shortestAngleDiff(from: number, to: number): number {
  let d = ((to - from + Math.PI) % (Math.PI * 2)) - Math.PI;
  if (d < -Math.PI) d += Math.PI * 2;
  return d;
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * Math.min(1, Math.max(0, t));
}

export function createAnimalAnimatorState(
  homeX: number,
  homeZ: number,
  initialYaw: number,
  getTerrainHeight: TerrainHeightFn,
  phaseSeed = 0
): AnimalAnimatorState {
  return {
    behavior: 'idle',
    time: 0,
    stateTimer: 0,
    stateDuration: 2.5 + (Math.abs(Math.sin(phaseSeed * 3.1)) * 2.5),
    targetYaw: initialYaw,
    homeX,
    homeZ,
    targetX: homeX,
    targetZ: homeZ,
    travelSpeed: 0,
    walkCycle: phaseSeed * 2.0,
    fanOpenAmount: 0.65,
    blinkTimer: 2.0 + (phaseSeed % 3),
    phaseSeed,
    getTerrainHeight
  };
}

/**
 * Shared state-machine animator (`idle`, `walk`, `turn`, `display`) driving real joint rotations:
 *  - idle:    gentle breathing, head glance/look, tail sway/shiver, occasional blink & crest bob
 *  - walk:    opposite-phase leg swing + knee flexion synchronized to travel speed (no foot sliding),
 *             slight torso bob, neck counterbalance
 *  - turn:    smooth yaw interpolation with slight lean and neck lead
 *  - display: species-specific showcase (peacock raises & shivers curved tail fan; elephant raises trunk/flaps ears; etc.)
 */
export function updateAnimalAnimator(
  rig: AnyAnimalRig,
  dt: number,
  state: AnimalAnimatorState
): void {
  if (rig.rigType === 'serpent') {
    updateSerpentAnimator(rig, dt, state);
    return;
  }

  const step = Math.min(dt, 0.05);
  state.time += step;
  state.stateTimer += step;

  // If a rigged GLB AnimationMixer is active, advance it alongside terrain snapping
  if (rig.isGlbLoaded && rig.glbMixer) {
    rig.glbMixer.update(step);
  }

  const g = rig.config.gait;
  const patrolR = g.patrolRadius ?? 0;
  const t = state.time + state.phaseSeed;

  // 1. State Machine Transitions (autonomous organic loop)
  if (state.stateTimer >= state.stateDuration) {
    state.stateTimer = 0;
    const roll = Math.abs(Math.sin(t * 7.13 + state.phaseSeed * 11.7));
    if (patrolR > 0.25 && state.behavior === 'idle' && roll < 0.52) {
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

  // 2. Locomotion & Terrain Grounding (y = getTerrainHeight(x, z))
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

  if (rig.isGlbLoaded) return;

  // 3. Synchronized Walk Phase (prevents foot sliding by coupling cycle speed to travelSpeed)
  const strideLen = Math.max(0.25, rig.config.bodyProportions.legLength * rig.config.scale * g.strideAngle * 1.65);
  if (state.travelSpeed > 0.02) {
    state.walkCycle += (state.travelSpeed / strideLen) * Math.PI * 2 * step;
  }
  const walkBlend = Math.min(1, state.travelSpeed / Math.max(0.05, g.walkSpeed * rig.config.scale));

  // 4. Torso Breathing, Walk Bob & Turn Lean
  const breath = Math.sin(t * 2.1);
  const walkBob = Math.abs(Math.sin(state.walkCycle)) * g.bodyBob * rig.config.scale * walkBlend;
  rig.bodyPivot.position.y = rig.baseBodyY + walkBob + breath * 0.015 * rig.config.scale;
  rig.bodyPivot.scale.set(1 - breath * 0.012, 1 + breath * 0.018, 1);
  rig.bodyPivot.rotation.z = lerp(rig.bodyPivot.rotation.z, -yawRate * 0.08 + Math.sin(state.walkCycle) * 0.03 * walkBlend, step * 8);
  rig.bodyPivot.rotation.x = lerp(rig.bodyPivot.rotation.x, walkBlend * 0.05, step * 6);

  // 5. Jointed Legs (hip -> knee -> ankle -> foot)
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

  for (const leg of rig.legs) {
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

  // 6. Neck Counterbalance, Turn Lead & Curious Head Glances (plus Chital Deer Graze -> Step -> Alert Look)
  const basePitch = rig.config.bodyProportions.neckPitch ?? -0.25;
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

  // 7. Occasional Eye Blink & Crest / Ear Motion
  state.blinkTimer -= step;
  const isBlinking = state.blinkTimer < 0.14;
  if (state.blinkTimer <= 0) state.blinkTimer = 2.8 + Math.abs(Math.sin(t * 5.1)) * 3.4;
  for (const lid of rig.eyelids) {
    lid.scale.y = isBlinking ? 1.0 : 0.12;
  }
  for (let i = 0; i < rig.crestOrEars.length; i++) {
    const obj = rig.crestOrEars[i];
    const side = i === 0 ? -1 : 1;
    if (rig.config.ornaments?.earStyle === 'elephant') {
      const flapAmp = state.behavior === 'display' ? 0.34 : 0.14;
      obj.rotation.y = side * (0.18 + Math.sin(t * (state.behavior === 'display' ? 4.2 : 1.8)) * flapAmp);
    } else if (isDeer) {
      // Independent alert Chital ear swivels & listening flicks
      obj.rotation.y = side * (0.15 + Math.sin(t * 2.4 + i * 2.1) * (0.24 + deerAlertLook * 0.28));
      obj.rotation.z = Math.sin(t * 4.2 + i * 1.7) * (0.08 + deerAlertLook * 0.10);
    } else {
      obj.rotation.z = Math.sin(t * 3.2 + i) * 0.06;
    }
  }

  // Optional articulated elephant trunk sway / display salute
  for (let i = 0; i < rig.trunkSegments.length; i++) {
    const seg = rig.trunkSegments[i];
    const raise = state.behavior === 'display' ? -0.34 - i * 0.16 : 0.08;
    seg.rotation.x = lerp(seg.rotation.x, raise + Math.sin(t * 2.1 - i * 0.6) * 0.12, step * 5);
    seg.rotation.z = Math.sin(t * 1.3 - i * 0.5) * 0.08;
  }

  // 8. Wings subtle tuck/flutter
  if (rig.wingL && rig.wingR) {
    const wingLift = state.behavior === 'display' ? 0.16 + Math.sin(t * 9.0) * 0.05 : 0.03 * walkBlend;
    rig.wingL.rotation.z = lerp(rig.wingL.rotation.z, wingLift, step * 8);
    rig.wingR.rotation.z = lerp(rig.wingR.rotation.z, -wingLift, step * 8);
  }

  // 9. Tail Fan Open/Close + Courtship Shiver (or Quadruped Tail Swish)
  if (rig.config.hasTailFan) {
    const targetOpen = state.behavior === 'display' ? 1.0 : state.behavior === 'walk' ? 0.55 : 0.72;
    state.fanOpenAmount = lerp(state.fanOpenAmount, targetOpen, step * 2.6);
    const fanTilt = lerp(-0.85, -0.05, state.fanOpenAmount);
    const shiver = state.behavior === 'display' ? Math.sin(t * 16.0) * 0.045 : Math.sin(t * 2.2) * 0.025;
    rig.tailPivot.rotation.x = fanTilt + shiver;
    rig.tailPivot.rotation.y = Math.sin(t * 1.1) * 0.06;
    const spreadScale = 0.68 + state.fanOpenAmount * 0.36;
    rig.tailPivot.scale.set(spreadScale, 0.85 + state.fanOpenAmount * 0.18, 1);

    for (const layer of rig.tailFanLayers) {
      const li = (layer.userData.layerIndex as number) || 0;
      const baseRx = (layer.userData.baseRotX as number) || -0.1;
      const layerShimmer = (state.behavior === 'display' ? 0.055 : 0.018) * Math.sin(t * 13.0 + li * 0.9);
      layer.rotation.x = baseRx + layerShimmer;
    }
  } else {
    rig.tailPivot.rotation.z = Math.sin(t * (state.behavior === 'display' ? 4.8 : 2.1)) * 0.24;
    rig.tailPivot.rotation.x = 0.12 + walkBlend * 0.14;
  }
}

export function setAnimalBehavior(state: AnimalAnimatorState, behavior: AnimalBehaviorState, duration = 3.5): void {
  state.behavior = behavior;
  state.stateTimer = 0;
  state.stateDuration = duration;
}
