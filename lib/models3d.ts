import * as THREE from 'three';
import { GLTFLoader, type GLTF } from 'three/examples/jsm/loaders/GLTFLoader.js';
import * as SkeletonUtils from 'three/examples/jsm/utils/SkeletonUtils.js';

export const BASE_HERO_GLB = '/models/base-hero.glb';

/**
 * Optional registry mapping "<character-id>" or "<character-id>/<suit-id>" to custom
 * Blender/Sketchfab .glb files placed in public/models/.
 * Any character or suit not listed here uses the rigged, animated base-hero.glb mesh
 * dynamically reskinned with that suit's PBR textures, colors, headgear, and 3D gear.
 */
export const CUSTOM_GLB_MODELS: Record<string, string> = {};

let discoveredCache: Promise<Set<string>> | null = null;

/** Fetches the list of custom .glb files dropped into public/models/ once per session. */
export function getDiscoveredModels(): Promise<Set<string>> {
  if (typeof window === 'undefined') return Promise.resolve(new Set());
  if (!discoveredCache) {
    discoveredCache = fetch('/api/models')
      .then(r => (r.ok ? r.json() : { files: [] }))
      .then((d: { files?: string[] }) => new Set((d.files || []).map(f => f.toLowerCase())))
      .catch(() => new Set<string>());
  }
  return discoveredCache;
}

export function resolveModelUrl(
  characterId: string,
  suitId: string,
  localOverrideUrl?: string | null,
  discovered?: Set<string>,
): {
  url: string;
  isCustom: boolean;
} {
  if (localOverrideUrl) return { url: localOverrideUrl, isCustom: true };
  if (discovered && discovered.size > 0) {
    const suitFile = `${characterId}-${suitId}.glb`.toLowerCase();
    if (discovered.has(suitFile)) return { url: `/models/${suitFile}`, isCustom: true };
    const charFile = `${characterId}.glb`.toLowerCase();
    if (discovered.has(charFile)) return { url: `/models/${charFile}`, isCustom: true };
  }
  const bySuit = CUSTOM_GLB_MODELS[`${characterId}/${suitId}`];
  if (bySuit) return { url: bySuit, isCustom: true };
  const byChar = CUSTOM_GLB_MODELS[characterId];
  if (byChar) return { url: byChar, isCustom: true };
  return { url: BASE_HERO_GLB, isCustom: false };
}

const loader = new GLTFLoader();
const gltfCache = new Map<string, Promise<GLTF>>();

export function loadGlbCached(url: string): Promise<GLTF> {
  // Don't permanently cache temporary blob: URLs
  if (url.startsWith('blob:')) {
    return new Promise((resolve, reject) => loader.load(url, resolve, undefined, reject));
  }
  let p = gltfCache.get(url);
  if (!p) {
    p = new Promise((resolve, reject) => loader.load(url, resolve, undefined, reject));
    gltfCache.set(url, p);
  }
  return p;
}

/**
 * Clones a loaded GLTF scene (preserving skinning/bones) and normalizes it so the
 * character stands ~2.2 units tall with feet planted right on the turntable at y = -1.1.
 */
export function cloneNormalizedGlb(gltf: GLTF, targetHeight = 2.22, floorY = -1.1): {
  root: THREE.Group;
  model: THREE.Object3D;
  animations: THREE.AnimationClip[];
} {
  const model = SkeletonUtils.clone(gltf.scene);
  model.updateMatrixWorld(true);

  const box = new THREE.Box3().setFromObject(model);
  const size = new THREE.Vector3();
  const center = new THREE.Vector3();
  box.getSize(size);
  box.getCenter(center);

  const scale = size.y > 0.001 ? targetHeight / size.y : 1;
  model.scale.multiplyScalar(scale);
  model.updateMatrixWorld(true);

  const scaledBox = new THREE.Box3().setFromObject(model);
  const scaledCenter = new THREE.Vector3();
  scaledBox.getCenter(scaledCenter);

  model.position.x -= scaledCenter.x;
  model.position.z -= scaledCenter.z;
  model.position.y += floorY - scaledBox.min.y;

  const root = new THREE.Group();
  root.add(model);

  return { root, model, animations: gltf.animations || [] };
}
