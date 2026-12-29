import * as THREE from 'three';
import type { AnyAnimalConfig, AnyAnimalRig } from './animalTypes';
import { buildProceduralAnimal } from './buildProceduralAnimal';
import { buildSerpentRig } from './buildSerpentRig';

export interface LoadAnimalOptions {
  /** Optional Three.js GLTFLoader instance (e.g. new THREE.GLTFLoader()). */
  gltfLoader?: {
    load: (
      url: string,
      onLoad: (gltf: { scene: THREE.Group; animations?: THREE.AnimationClip[] }) => void,
      onProgress?: unknown,
      onError?: (err: unknown) => void
    ) => void;
  };
  /** Optional check to skip network HEAD probe when running offline. */
  probeGlb?: boolean;
}

/**
 * Shared GLB-first animal loader for BOTH `rigType: 'limbed'` and `rigType: 'serpent'`:
 *  - Always returns a ready-to-render articulated rig immediately (zero pop-in).
 *  - If `config.glbPath` exists (bundled in `window.__ATLAS_ASSETS__` or reachable on disk),
 *    upgrades the rig seamlessly with the rigged GLB + AnimationMixer and grounds base flush to y = 0.
 */
export function loadAnimalAsset(
  config: AnyAnimalConfig,
  options: LoadAnimalOptions = {}
): AnyAnimalRig {
  const rig: AnyAnimalRig =
    config.rigType === 'serpent'
      ? buildSerpentRig(config)
      : buildProceduralAnimal(config);

  if (!config.glbPath) {
    return rig;
  }

  const winAssets = (globalThis as unknown as { __ATLAS_ASSETS__?: Record<string, string> }).__ATLAS_ASSETS__;
  const bundledUrl = winAssets && winAssets[config.glbPath];
  const loader = options.gltfLoader;

  if (!loader) {
    return rig;
  }

  const mountGlb = (url: string) => {
    loader.load(
      url,
      (gltf) => {
        const model = gltf.scene;
        const box = new THREE.Box3().setFromObject(model);
        const size = new THREE.Vector3();
        box.getSize(size);
        const targetH =
          config.rigType === 'serpent'
            ? (config.rearHeight + config.bodyRadius * 2.5) * config.scale
            : (config.bodyProportions.legLength + config.bodyProportions.torsoHeight + config.bodyProportions.neckLength) *
              config.scale;
        const sc = targetH / Math.max(0.01, size.y);
        model.scale.setScalar(sc);
        const groundedBox = new THREE.Box3().setFromObject(model);
        model.position.y -= groundedBox.min.y;

        rig.bodyPivot.visible = false;
        rig.root.add(model);
        rig.isGlbLoaded = true;

        if (gltf.animations && gltf.animations.length > 0) {
          const mixer = new THREE.AnimationMixer(model);
          mixer.clipAction(gltf.animations[0]).play();
          rig.glbMixer = mixer;
        }
      },
      undefined,
      () => {
        // Silent fallback: keep procedural articulated 3D rig visible
      }
    );
  };

  if (bundledUrl) {
    mountGlb(bundledUrl);
  } else if (options.probeGlb !== false && typeof fetch === 'function' && !String(globalThis.location?.protocol).startsWith('file')) {
    fetch(config.glbPath, { method: 'HEAD' })
      .then((res) => {
        if (res.ok) mountGlb(config.glbPath!);
      })
      .catch(() => {
        // Keep procedural articulated 3D rig
      });
  }

  return rig;
}
