import type { AnimalAnimatorState, SerpentBehaviorState, SerpentRig } from './animalTypes';
import { updateDynamicTaperedTube } from './buildSerpentRig';

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * Math.min(1, Math.max(0, t));
}

/**
 * Real serpent movement animator driving `rigType: 'serpent'` rigs:
 *  - `slither` / `swim`: traveling sine wave propagated head -> tail along the spine curve
 *    (`sin(k * s - omega * t)`), amplitude growing toward the tail, zero foot-sliding.
 *  - `coil_idle`: gentle breathing wave rippling up the coiled base, slow figure-8 sway
 *    in the raised upper torso/neck(s), subtle hood flare/pulse, independent micro-head
 *    glances, and periodic tongue flick.
 *  - `strike_display`: coiling back slightly, widening the hood ribs, lifting higher,
 *    then easing back cleanly.
 */
export function updateSerpentAnimator(
  rig: SerpentRig,
  dt: number,
  state: AnimalAnimatorState
): void {
  const step = Math.min(dt, 0.05);
  state.time += step;
  state.stateTimer += step;

  if (rig.isGlbLoaded && rig.glbMixer) {
    rig.glbMixer.update(step);
  }

  const cfg = rig.config;
  const s = cfg.scale;
  const t = state.time + state.phaseSeed;

  // Initialize serpent behavior state on first tick
  if (!state.serpentBehavior) {
    state.serpentBehavior = cfg.defaultBehavior;
    state.strikeAmount = 0;
    state.orbitAngle = state.phaseSeed;
  }

  // Autonomous transitions for coiled guardians (`coil_idle` <-> `strike_display`)
  if (cfg.coilTurns > 0.1 && state.stateTimer >= state.stateDuration) {
    state.stateTimer = 0;
    const roll = Math.abs(Math.sin(t * 5.73 + state.phaseSeed * 9.1));
    if (state.serpentBehavior === 'coil_idle' && roll < 0.36) {
      state.serpentBehavior = 'strike_display';
      state.stateDuration = 2.6 + roll * 1.4;
    } else {
      state.serpentBehavior = 'coil_idle';
      state.stateDuration = 4.2 + roll * 3.0;
    }
  }

  const mode: SerpentBehaviorState = state.serpentBehavior;
  const targetStrike = mode === 'strike_display' ? 1.0 : 0.0;
  state.strikeAmount = lerp(state.strikeAmount ?? 0, targetStrike, step * 3.2);
  const strike = state.strikeAmount;

  // Snap coiled / swimming base flush to terrain height
  if (mode === 'slither' || mode === 'swim') {
    const swimR = cfg.swimRadius ?? 14.0;
    const swimSpd = cfg.swimSpeed ?? 0.42;
    state.orbitAngle = (state.orbitAngle ?? 0) + swimSpd * step;
    if (swimR > 0.1) {
      const ang = state.orbitAngle;
      const nx = state.homeX + Math.cos(ang) * swimR;
      const nz = state.homeZ + Math.sin(ang) * swimR;
      rig.root.position.x = nx;
      rig.root.position.z = nz;
      // Tangent heading along forward orbit direction (+Z = head)
      rig.root.rotation.y = -ang;
    }
  }
  rig.root.position.y = state.getTerrainHeight(rig.root.position.x, rig.root.position.z);

  if (rig.isGlbLoaded) return;

  const segCount = rig.spinePoints.length - 1;
  const kWave = cfg.waveFrequency;
  const omega = cfg.waveSpeed;

  if (mode === 'slither' || mode === 'swim') {
    // 1. Traveling sine wave propagated from head (u = 1) to tail (u = 0): sin(k * s - omega * t)
    //    Amplitude grows naturally toward the tail for realistic aquatic/serpent propulsion!
    const totalLen = cfg.length * s;
    for (let i = 0; i <= segCount; i++) {
      const u = i / segCount; // 0 = tail, 1 = head
      const distFromHead = (1.0 - u) * totalLen;
      const amp = (0.16 + 0.84 * Math.pow(1.0 - u, 1.25)) * cfg.bodyRadius * s * 1.9;
      const lateral = Math.sin(kWave * distFromHead - omega * t) * amp;
      const vertBob = Math.cos(kWave * distFromHead * 0.65 - omega * t * 0.85) * (0.12 * cfg.bodyRadius * s);
      const z = (u - 0.5) * totalLen;
      const baseY = rig.radii[i] * 0.88 + (u > 0.82 ? Math.pow((u - 0.82) / 0.18, 1.4) * cfg.rearHeight * s * 0.45 : 0);
      rig.spinePoints[i].set(lateral, baseY + vertBob, z);
    }
    updateDynamicTaperedTube(rig.spineGeo, rig.spinePoints, rig.radii, rig.radialSegments);

    const headAnchor = rig.spinePoints[segCount];
    rig.heads.forEach((h, idx) => {
      h.neckPivot.position.copy(headAnchor);
      h.neckPivot.rotation.y = Math.sin(omega * t * 0.5 + idx) * 0.14;
      h.neckPivot.rotation.z = Math.cos(omega * t * 0.5 + idx) * 0.08;
      h.hoodGroup.scale.set(1.0 + Math.sin(t * 2.5 + idx) * 0.04, 1.0, 1.0);
      const flick = (t * 0.85 + idx * 0.37) % 1;
      h.tongueGroup.scale.z = flick < 0.22 ? 0.35 + Math.abs(Math.sin(t * 26 + idx)) * 1.25 : 0.08;
    });
  } else {
    // 2. Coiled Idle + Strike Display: gentle breathing wave rippling up the coiled base
    for (let i = 0; i <= segCount; i++) {
      const u = i / segCount;
      const r = rig.radii[i];
      const ang = u * Math.PI * 2 * cfg.coilTurns;
      const breathWave = Math.sin(u * 5.2 - t * omega * 0.85) * (0.045 * cfg.coilRadius * s);
      const coilR = (cfg.coilRadius * (1.0 - 0.68 * u)) * s + breathWave;
      const baseY = r * 0.86 + Math.pow(u, 1.35) * (cfg.coilTurns * cfg.bodyRadius * 0.82 * s);
      const liftY = Math.sin(u * 4.0 - t * 1.8) * (0.06 * cfg.bodyRadius * s) + strike * u * 0.32 * s;
      rig.spinePoints[i].set(Math.cos(ang) * coilR, baseY + liftY, Math.sin(ang) * coilR);
    }
    updateDynamicTaperedTube(rig.spineGeo, rig.spinePoints, rig.radii, rig.radialSegments);

    const topAnchor = rig.spinePoints[segCount];

    // 3. Multi-headed out-of-phase figure-8 neck sway, hood rib flare, micro-glances & tongue flick
    rig.heads.forEach((h) => {
      const ph = h.index * 0.95 + state.phaseSeed;
      h.neckPivot.position.copy(topAnchor);
      // Strike display: coil back slightly in -Z, lift higher in +Y
      h.neckPivot.position.z -= strike * 0.55 * s;
      h.neckPivot.position.y += strike * 0.62 * s;

      // Smooth figure-8 sway in raised upper torso/neck
      const fig8X = Math.sin(t * 1.15 + ph) * 0.11;
      const fig8Y = Math.sin(t * 2.30 + ph) * 0.055;
      h.neckPivot.rotation.z = fig8X;
      h.neckPivot.rotation.x = fig8Y - strike * 0.16;
      h.neckPivot.rotation.y = Math.sin(t * 0.72 + ph) * 0.16;

      // Subtle breathing hood flare + pronounced hood widening on strike_display
      const hoodFlare = 1.0 + Math.sin(t * 2.4 + ph) * 0.045 + strike * 0.19;
      h.hoodGroup.scale.set(hoodFlare, 1.0 + strike * 0.05, 1.0);

      // Independent micro-head glances
      h.headGroup.rotation.y = Math.sin(t * 1.65 + ph * 1.7) * 0.18;
      h.headGroup.rotation.x = Math.cos(t * 1.2 + ph) * 0.08 + strike * 0.14;

      // Periodic forked-tongue flick burst
      const burst = (t * 0.75 + ph * 0.31) % 1;
      h.tongueGroup.scale.z = burst < 0.22 ? 0.35 + Math.abs(Math.sin(t * 26 + ph)) * 1.3 : 0.08;
    });
  }

  // 4. Undulate optional dorsal/aquatic fins along live spine positions
  for (let f = 0; f < rig.finMeshes.length; f++) {
    const fm = rig.finMeshes[f];
    const idx = (fm.userData.spineIndex as number) ?? 0;
    const sp = rig.spinePoints[idx];
    if (sp) {
      fm.position.x = sp.x;
      fm.position.y = sp.y + (rig.radii[idx] ?? 0.3) * 0.9;
      fm.position.z = sp.z;
      fm.rotation.z = Math.sin(t * omega * 1.2 - f * 0.9) * 0.26;
    }
  }
}
