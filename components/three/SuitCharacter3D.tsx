'use client';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { cloneNormalizedGlb, getDiscoveredModels, loadGlbCached, resolveModelUrl } from '../../lib/models3d';
import type { SuitAuraMod, SuitStyleMod } from '../../lib/personal';
import { auraColorOf, type Suit3DSpec } from '../../lib/suit3d';
import { getSuitTextures } from '../../lib/suitTextures';

export type CameraPreset = 'full' | 'upper' | 'mask';
export type HeroAnim = 'idle' | 'sneak_pose' | 'walk' | 'run';

const CAM_PRESETS: Record<CameraPreset, { pos: [number, number, number]; targetY: number }> = {
  full: { pos: [0, 0.2, 3.65], targetY: 0.02 },
  upper: { pos: [0, 0.65, 2.05], targetY: 0.52 },
  mask: { pos: [0, 1.02, 1.15], targetY: 0.96 },
};

function StudioEnvironment() {
  const { gl, scene } = useThree();
  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    scene.environmentIntensity = 0.82;
    return () => {
      scene.environment = null;
      envTex.dispose();
      pmrem.dispose();
    };
  }, [gl, scene]);
  return null;
}

function CameraRig({ preset }: { preset: CameraPreset }) {
  const { camera } = useThree();
  const targetPos = useMemo(() => new THREE.Vector3(), []);
  const lookAtVec = useMemo(() => new THREE.Vector3(), []);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const cfg = CAM_PRESETS[preset];
    targetPos.set(cfg.pos[0], cfg.pos[1], cfg.pos[2]);
    camera.position.lerp(targetPos, 1 - Math.exp(-dt * 6.5));
    lookAtVec.set(0, cfg.targetY, 0);
    camera.lookAt(lookAtVec);
  });
  return null;
}

/** Builds a Three.js Group of character-accurate headgear & lenses attached directly to the Head bone. */
function buildHeadAttachments(spec: Suit3DSpec, is2099: boolean): THREE.Group {
  const g = new THREE.Group();
  g.name = '__mv_head_gear';

  // Mixamo Head bone is in cm-like local space (~100x scale inside Xbot armature)
  // We place accessories in bone-local coordinates calibrated to Xbot's Head bone.
  const glowMat = new THREE.MeshStandardMaterial({
    color: spec.glow,
    emissive: spec.glow,
    emissiveIntensity: is2099 ? 2.6 : 1.7,
    roughness: 0.12,
  });
  const frameMat = new THREE.MeshStandardMaterial({ color: '#0b0b0e', roughness: 0.35, metalness: 0.35 });
  const accentMat = new THREE.MeshStandardMaterial({ color: spec.accent, metalness: 0.72, roughness: 0.25 });
  const secMat = new THREE.MeshStandardMaterial({ color: spec.secondary, metalness: 0.45, roughness: 0.45, side: THREE.DoubleSide });

  if (spec.headgear === 'visor') {
    const visor = new THREE.Mesh(new THREE.BoxGeometry(16, 3.2, 6), glowMat);
    visor.position.set(0, 10.5, 9.5);
    g.add(visor);
  } else {
    // Expressive angular Spider/Hero lenses
    const shape = new THREE.Shape();
    shape.moveTo(-3.4, -1.2);
    shape.quadraticCurveTo(0, 2.5, 4.2, 2.0);
    shape.quadraticCurveTo(2.4, -1.6, -3.4, -1.2);
    const lensGeo = new THREE.ExtrudeGeometry(shape, { depth: 1.0, bevelEnabled: true, bevelThickness: 0.35, bevelSize: 0.3, bevelSegments: 2 });
    lensGeo.center();

    for (const side of [-1, 1]) {
      const eyeGroup = new THREE.Group();
      eyeGroup.position.set(side * 3.0, 8.2, 11.5);
      eyeGroup.rotation.set(0.05, side * 0.24, side * -0.08);
      eyeGroup.scale.set(side * 1.15, 1.15, 1);

      const frame = new THREE.Mesh(lensGeo, frameMat);
      frame.scale.set(1.22, 1.24, 0.8);
      frame.position.z = -0.3;
      const lens = new THREE.Mesh(lensGeo, glowMat);
      lens.position.z = 0.25;
      eyeGroup.add(frame, lens);
      g.add(eyeGroup);
    }
  }

  if (spec.headgear === 'hood') {
    const hood = new THREE.Mesh(new THREE.SphereGeometry(14.5, 22, 16, 0, Math.PI * 2, 0, Math.PI * 0.68), secMat);
    hood.position.set(0, 10, -2);
    g.add(hood);
  } else if (spec.headgear === 'horns') {
    for (const side of [-1, 1]) {
      const horn = new THREE.Mesh(new THREE.ConeGeometry(2.4, 18, 10), accentMat);
      horn.position.set(side * 7.5, 22, 2);
      horn.rotation.set(0.2, 0, side * -0.35);
      g.add(horn);
    }
  } else if (spec.headgear === 'cowl') {
    for (const side of [-1, 1]) {
      const ear = new THREE.Mesh(new THREE.ConeGeometry(2.6, 13, 8), secMat);
      ear.position.set(side * 9, 19, 1);
      ear.rotation.set(0, 0, side * -0.4);
      g.add(ear);
    }
  } else if (spec.headgear === 'crown') {
    const crown = new THREE.Mesh(new THREE.TorusGeometry(9, 1.4, 8, 20, Math.PI), accentMat);
    crown.position.set(0, 17, 7);
    g.add(crown);
  } else if (spec.headgear === 'flame') {
    const flameMat = new THREE.MeshStandardMaterial({ color: spec.glow, emissive: spec.glow, emissiveIntensity: 2.5, transparent: true, opacity: 0.85 });
    const f1 = new THREE.Mesh(new THREE.ConeGeometry(9.5, 24, 12), flameMat);
    f1.position.set(0, 24, 0);
    g.add(f1);
  }

  return g;
}

/** Builds chest emblem / Arc Reactor + back 3D gear (Cape, Iron Spider Arms, Wings, Katanas, Halo) attached to Spine2 bone. */
function buildSpineAttachments(spec: Suit3DSpec, is2099: boolean): THREE.Group {
  const g = new THREE.Group();
  g.name = '__mv_spine_gear';
  const hasGear = (k: Suit3DSpec['gear'][number]) => spec.gear.includes(k);

  const glowMat = new THREE.MeshStandardMaterial({ color: spec.glow, emissive: spec.glow, emissiveIntensity: 2.4, roughness: 0.1 });
  const accentMat = new THREE.MeshStandardMaterial({ color: spec.accent, metalness: 0.72, roughness: 0.25 });
  const goldMat = new THREE.MeshStandardMaterial({ color: '#eab308', metalness: 0.94, roughness: 0.14 });

  // Chest Arc Reactor / Emblem
  if (spec.emblem === 'arc') {
    const core = new THREE.Mesh(new THREE.CylinderGeometry(5.5, 5.5, 2, 24), glowMat);
    core.rotation.x = Math.PI / 2;
    core.position.set(0, 12, 14.5);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(6.5, 1.1, 10, 24), goldMat);
    ring.position.set(0, 12, 14.8);
    g.add(core, ring);
  } else if (spec.emblem === 'spider') {
    const emblemMat = new THREE.MeshStandardMaterial({
      color: is2099 ? spec.accent : spec.accent,
      emissive: is2099 ? spec.glow : '#000000',
      emissiveIntensity: is2099 ? 1.4 : 0,
      metalness: 0.5,
      roughness: 0.3,
    });
    const spider = new THREE.Group();
    spider.position.set(0, 10.5, 13.8);
    spider.scale.setScalar(0.88);
    const body1 = new THREE.Mesh(new THREE.SphereGeometry(2.8, 12, 12), emblemMat);
    body1.position.y = 2.2;
    const body2 = new THREE.Mesh(new THREE.SphereGeometry(3.4, 12, 12), emblemMat);
    body2.scale.set(0.85, 1.3, 0.6);
    body2.position.y = -3.2;
    spider.add(body1, body2);
    for (const side of [-1, 1]) {
      const legOffsets: [number, number, number][] = [
        [6, 4.5, 0.55], [7, 1.0, 0.18], [7, -2.8, -0.25], [5.8, -6.5, -0.65],
      ];
      for (const [x, y, rz] of legOffsets) {
        const leg = new THREE.Mesh(new THREE.BoxGeometry(9.5, 1.2, 1.0), emblemMat);
        leg.position.set(side * x, y, 0);
        leg.rotation.z = side * rz;
        spider.add(leg);
      }
    }
    g.add(spider);
  } else if (spec.emblem === 'star' || spec.emblem === 'x' || spec.emblem === 'four') {
    const badge = new THREE.Mesh(new THREE.OctahedronGeometry(5.5, 0), glowMat);
    badge.scale.set(1, 1, 0.3);
    badge.position.set(0, 12, 14.5);
    g.add(badge);
  }

  // Flowing Cape
  if (hasGear('cape')) {
    const capeMat = new THREE.MeshStandardMaterial({ color: spec.accent, roughness: 0.58, metalness: 0.12, side: THREE.DoubleSide });
    const cape = new THREE.Mesh(new THREE.BoxGeometry(58, 118, 2.2), capeMat);
    cape.position.set(0, -34, -17);
    cape.rotation.x = 0.12;
    g.add(cape);
  }

  // Iron Spider 4 Mechanical Arms
  if (hasGear('iron-arms')) {
    const armsGroup = new THREE.Group();
    armsGroup.position.set(0, 14, -15);
    const configs = [
      { x: -1, y: 10, rz: 0.65, ry: -0.35 },
      { x: 1, y: 10, rz: -0.65, ry: 0.35 },
      { x: -1, y: -4, rz: 1.15, ry: -0.45 },
      { x: 1, y: -4, rz: -1.15, ry: 0.45 },
    ];
    for (const cfg of configs) {
      const arm = new THREE.Group();
      arm.position.set(cfg.x * 8, cfg.y, 0);
      arm.rotation.set(0.25, cfg.ry, cfg.rz);
      const upper = new THREE.Mesh(new THREE.CylinderGeometry(2.0, 2.6, 48, 10), goldMat);
      upper.position.y = 24;
      const tip = new THREE.Mesh(new THREE.ConeGeometry(2.0, 44, 10), goldMat);
      tip.position.set(cfg.x * -12, 64, 14);
      tip.rotation.set(0.55, 0, cfg.x * -0.55);
      arm.add(upper, tip);
      armsGroup.add(arm);
    }
    g.add(armsGroup);
  }

  // Tapered Aerodynamic Wings / 2099 Laser Web-Cape
  if (hasGear('wings')) {
    const wingMat = new THREE.MeshStandardMaterial({
      color: spec.accent,
      emissive: spec.glow,
      emissiveIntensity: is2099 ? 1.3 : 0.45,
      metalness: 0.65,
      roughness: 0.2,
      transparent: true,
      opacity: is2099 ? 0.52 : 0.88,
      side: THREE.DoubleSide,
    });
    const wingShape = new THREE.Shape();
    wingShape.moveTo(0, 8);
    wingShape.lineTo(58, 22);
    wingShape.lineTo(44, -6);
    wingShape.lineTo(24, -14);
    wingShape.lineTo(0, -18);
    wingShape.closePath();
    const wingGeo = new THREE.ExtrudeGeometry(wingShape, { depth: 1.2, bevelEnabled: false });
    for (const side of [-1, 1]) {
      const w = new THREE.Mesh(wingGeo, wingMat);
      w.position.set(side * 12, 12, -16);
      w.scale.set(side, 1, 1);
      w.rotation.set(0.12, side * -0.22, 0);
      g.add(w);
    }
  }

  // Twin Crossed Back Katanas
  if (hasGear('katanas')) {
    const scabbardMat = new THREE.MeshStandardMaterial({ color: '#141418', metalness: 0.7, roughness: 0.3 });
    for (const side of [-1, 1]) {
      const katana = new THREE.Group();
      katana.position.set(0, 12, -16);
      katana.rotation.z = side * 0.52;
      const blade = new THREE.Mesh(new THREE.BoxGeometry(2.4, 102, 1.8), scabbardMat);
      const hilt = new THREE.Mesh(new THREE.CylinderGeometry(1.8, 1.8, 18, 10), accentMat);
      hilt.position.y = 54;
      katana.add(blade, hilt);
      g.add(katana);
    }
  }

  // Cosmic Halo
  if (hasGear('halo')) {
    const halo = new THREE.Mesh(new THREE.TorusGeometry(54, 1.4, 10, 48), glowMat);
    halo.position.set(0, 22, -22);
    g.add(halo);
  }

  return g;
}

function RiggedGlbHero({
  characterId,
  suitId,
  spec,
  styleMod,
  aura,
  anim,
  suitKey,
  localGlbUrl,
  dragRotRef,
  autoSpin,
  onModelStatus,
}: {
  characterId: string;
  suitId: string;
  spec: Suit3DSpec;
  styleMod: SuitStyleMod;
  aura: SuitAuraMod;
  anim: HeroAnim;
  suitKey: string;
  localGlbUrl?: string | null;
  dragRotRef: React.MutableRefObject<{ target: number; current: number }>;
  autoSpin: boolean;
  onModelStatus?: (status: string) => void;
}) {
  const rootRef = useRef<THREE.Group>(null);
  const scanRingRef = useRef<THREE.Mesh>(null);
  const pedestalRingRef = useRef<THREE.Mesh>(null);
  const auraPointsRef = useRef<THREE.Points>(null);

  const mixerRef = useRef<THREE.AnimationMixer | null>(null);
  const actionsRef = useRef<Record<string, THREE.AnimationAction>>({});
  const [rigged, setRigged] = useState<{
    root: THREE.Group;
    model: THREE.Object3D;
    isCustom: boolean;
  } | null>(null);

  const scanProgress = useRef(0);
  useEffect(() => {
    scanProgress.current = 0;
  }, [suitKey]);

  const [discovered, setDiscovered] = useState<Set<string>>(() => new Set());
  useEffect(() => {
    let active = true;
    getDiscoveredModels().then(set => { if (active) setDiscovered(set); });
    return () => { active = false; };
  }, []);

  const { url: modelUrl, isCustom } = useMemo(
    () => resolveModelUrl(characterId, suitId, localGlbUrl, discovered),
    [characterId, suitId, localGlbUrl, discovered],
  );

  const textures = useMemo(() => getSuitTextures(characterId, suitKey, spec), [characterId, suitKey, spec]);
  const auraHex = auraColorOf(aura, spec.glow);

  // Load & clone GLB whenever modelUrl changes
  useEffect(() => {
    let cancelled = false;
    onModelStatus?.('Loading 3D GLB…');
    loadGlbCached(modelUrl)
      .then(gltf => {
        if (cancelled) return;
        const cloned = cloneNormalizedGlb(gltf, 2.24, -1.1);

        // Setup AnimationMixer for skeletal idle/walk/run/sneak animations
        const mixer = new THREE.AnimationMixer(cloned.model);
        const actions: Record<string, THREE.AnimationAction> = {};
        for (const clip of cloned.animations) {
          actions[clip.name] = mixer.clipAction(clip);
        }
        mixerRef.current = mixer;
        actionsRef.current = actions;

        // Play initial animation
        const initial = actions[anim] || actions['idle'] || Object.values(actions)[0];
        if (initial) initial.reset().play();

        setRigged({ root: cloned.root, model: cloned.model, isCustom });
        onModelStatus?.(isCustom ? 'Custom GLB Active' : 'Rigged 3D Hero');
      })
      .catch(() => {
        if (!cancelled) onModelStatus?.('GLB Load Failed');
      });

    return () => {
      cancelled = true;
      mixerRef.current?.stopAllAction();
      mixerRef.current = null;
      actionsRef.current = {};
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [modelUrl, isCustom]);

  // Switch skeletal animation smoothly when user changes pose
  useEffect(() => {
    const actions = actionsRef.current;
    const next = actions[anim] || actions['idle'] || Object.values(actions)[0];
    if (!next) return;
    Object.values(actions).forEach(a => {
      if (a !== next) a.fadeOut(0.25);
    });
    next.reset().fadeIn(0.25).play();
  }, [anim, rigged]);

  // Apply live suit PBR materials + bone-attached 3D headgear & gear whenever suit/spec changes!
  useEffect(() => {
    if (!rigged) return;
    const { model } = rigged;
    const is2099 = characterId === 'miguel-ohara';

    // Apply build proportions (bulky vs agile vs standard)
    const bx = spec.build === 'bulky' ? 1.18 : spec.build === 'agile' ? 0.94 : 1.0;
    const by = spec.build === 'bulky' ? 1.05 : 1.0;
    rigged.root.scale.set(bx, by, bx);

    // Reskin materials on base-hero.glb (or when a style mod is active on a custom GLB)
    const shouldReskin = !rigged.isCustom || styleMod !== 'default';
    if (shouldReskin) {
      model.traverse(obj => {
        const mesh = obj as THREE.Mesh;
        if (!mesh.isMesh) return;
        // Skip our own attached gear meshes
        if (mesh.userData.__mvGear) return;
        const origMat = mesh.material as THREE.MeshStandardMaterial;
        const matName = origMat?.name || '';
        const isJoints = /joint/i.test(matName);

        const nextMat = new THREE.MeshStandardMaterial({
          color: new THREE.Color(isJoints ? spec.secondary : spec.primary),
          bumpMap: textures.bumpMap,
          bumpScale: spec.metalness >= 0.72 ? 0.006 : 0.012,
          metalness: isJoints ? Math.min(0.92, spec.metalness + 0.15) : spec.metalness,
          roughness: isJoints ? Math.max(0.18, spec.roughness - 0.05) : Math.max(0.2, spec.roughness),
          wireframe: Boolean(spec.wireframe),
          emissive: new THREE.Color(isJoints ? spec.glow : '#000000'),
          emissiveIntensity: isJoints && (spec.wireframe || styleMod === 'stealth') ? 0.35 : 0.0,
        });
        nextMat.name = matName;
        mesh.material = nextMat;
        mesh.castShadow = true;
        mesh.receiveShadow = true;
      });
    }

    // Attach 3D headgear, emblem, and gear onto live Mixamo bones (only on base-hero.glb)
    if (!rigged.isCustom) {
      const cleanupNames = new Set(['__mv_head_gear', '__mv_spine_gear', '__mv_larm_gear', '__mv_rhand_gear', '__mv_lhand_gear']);
      const toRemove: THREE.Object3D[] = [];
      model.traverse(o => { if (cleanupNames.has(o.name)) toRemove.push(o); });
      toRemove.forEach(o => o.parent?.remove(o));

      const findBone = (suffix: string) => {
        let found: THREE.Object3D | undefined;
        model.traverse(o => {
          if (!found && o.name && new RegExp(`(?:^|mixamorig[:_]?|[:_])${suffix}$`, 'i').test(o.name)) {
            found = o;
          }
        });
        return found;
      };

      const headBone = findBone('Head');
      const spineBone = findBone('Spine2') || findBone('Spine1');
      const leftForeArm = findBone('LeftForeArm');
      const leftHand = findBone('LeftHand');
      const rightHand = findBone('RightHand');

      const markGear = (grp: THREE.Object3D) => {
        grp.traverse(o => { o.userData.__mvGear = true; });
      };

      if (headBone) {
        const hg = buildHeadAttachments(spec, is2099);
        markGear(hg);
        headBone.add(hg);
      }
      if (spineBone) {
        const sg = buildSpineAttachments(spec, is2099);
        markGear(sg);
        spineBone.add(sg);
      }
      if (leftForeArm && spec.gear.includes('shield')) {
        const sg = new THREE.Group();
        sg.name = '__mv_larm_gear';
        const shield = new THREE.Group();
        shield.position.set(14, 0, 8);
        shield.rotation.set(Math.PI / 2, 0, 0);
        const r1 = new THREE.Mesh(new THREE.CylinderGeometry(30, 30, 3, 32), new THREE.MeshStandardMaterial({ color: '#dc2626', metalness: 0.88, roughness: 0.18 }));
        const r2 = new THREE.Mesh(new THREE.CylinderGeometry(22, 22, 3.4, 32), new THREE.MeshStandardMaterial({ color: '#f1f5f9', metalness: 0.9, roughness: 0.16 }));
        const r3 = new THREE.Mesh(new THREE.CylinderGeometry(15, 15, 3.8, 32), new THREE.MeshStandardMaterial({ color: '#dc2626', metalness: 0.88, roughness: 0.18 }));
        const r4 = new THREE.Mesh(new THREE.CylinderGeometry(9, 9, 4.2, 32), new THREE.MeshStandardMaterial({ color: '#1d4ed8', metalness: 0.88, roughness: 0.18 }));
        shield.add(r1, r2, r3, r4);
        sg.add(shield);
        markGear(sg);
        leftForeArm.add(sg);
      }
      if (rightHand && spec.gear.includes('hammer')) {
        const hg = new THREE.Group();
        hg.name = '__mv_rhand_gear';
        const handle = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.8, 28, 10), new THREE.MeshStandardMaterial({ color: '#78350f', roughness: 0.7 }));
        handle.position.set(-8, 0, 8);
        handle.rotation.x = Math.PI / 2;
        const head = new THREE.Mesh(new THREE.BoxGeometry(12, 12, 18), new THREE.MeshStandardMaterial({ color: '#cbd5e1', metalness: 0.94, roughness: 0.16, emissive: '#38bdf8', emissiveIntensity: 0.45 }));
        head.position.set(-8, 0, 24);
        hg.add(handle, head);
        markGear(hg);
        rightHand.add(hg);
      }
      if (spec.gear.includes('claws')) {
        const clawMat = new THREE.MeshStandardMaterial({ color: '#f1f5f9', metalness: 0.98, roughness: 0.08, emissive: spec.glow, emissiveIntensity: 0.25 });
        const attachClaws = (bone: THREE.Object3D | undefined, name: string, dirX: number) => {
          if (!bone) return;
          const cg = new THREE.Group();
          cg.name = name;
          for (const zOff of [-2.4, 0, 2.4]) {
            const c = new THREE.Mesh(new THREE.BoxGeometry(24, 0.9, 1.2), clawMat);
            c.position.set(dirX * 18, 1.5, zOff);
            cg.add(c);
          }
          markGear(cg);
          bone.add(cg);
        };
        attachClaws(leftHand, '__mv_lhand_gear', 1);
        attachClaws(rightHand, '__mv_rhand_gear', -1);
      }
    }
  }, [rigged, characterId, spec, styleMod, textures]);

  const particleGeo = useMemo(() => {
    const count = 90;
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2 * 5;
      const radius = 0.72 + (i % 5) * 0.14;
      pos[i * 3] = Math.cos(angle) * radius;
      pos[i * 3 + 1] = -1.1 + (i / count) * 2.5;
      pos[i * 3 + 2] = Math.sin(angle) * radius;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    return g;
  }, []);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    mixerRef.current?.update(dt);

    if (autoSpin) {
      dragRotRef.current.target += dt * 0.28;
    }
    dragRotRef.current.current = THREE.MathUtils.lerp(
      dragRotRef.current.current,
      dragRotRef.current.target,
      1 - Math.exp(-dt * 8),
    );
    if (rootRef.current) {
      rootRef.current.rotation.y = dragRotRef.current.current;
    }
    if (pedestalRingRef.current) {
      pedestalRingRef.current.rotation.z -= dt * 0.45;
    }
    if (auraPointsRef.current) {
      auraPointsRef.current.rotation.y += dt * 0.55;
    }
    if (scanRingRef.current) {
      if (scanProgress.current < 1) {
        scanProgress.current = Math.min(1, scanProgress.current + dt * 2.0);
        scanRingRef.current.visible = true;
        scanRingRef.current.position.y = -1.1 + scanProgress.current * 2.5;
        const mat = scanRingRef.current.material as THREE.MeshBasicMaterial;
        mat.opacity = Math.sin(scanProgress.current * Math.PI) * 0.95;
      } else {
        scanRingRef.current.visible = false;
      }
    }
  });

  return (
    <group>
      <group ref={rootRef}>
        {rigged && <primitive object={rigged.root} />}

        {/* Holographic Suit-Swap Materialization Scan Ring */}
        <mesh ref={scanRingRef} rotation={[Math.PI / 2, 0, 0]} visible={false}>
          <torusGeometry args={[0.76, 0.015, 10, 48]} />
          <meshBasicMaterial color={spec.glow} transparent opacity={0.9} />
        </mesh>

        {/* 3D Aura Particle Field */}
        {aura !== 'none' && (
          <points ref={auraPointsRef} geometry={particleGeo}>
            <pointsMaterial size={0.04} color={auraHex} transparent opacity={0.85} sizeAttenuation />
          </points>
        )}
      </group>

      {/* ================= SCI-FI STARK/NEXUS TURNTABLE PEDESTAL ================= */}
      <group position={[0, -1.16, 0]}>
        <mesh receiveShadow>
          <cylinderGeometry args={[1.02, 1.15, 0.11, 48]} />
          <meshStandardMaterial color="#16171d" metalness={0.88} roughness={0.24} />
        </mesh>
        <mesh position={[0, 0.06, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.94, 0.016, 10, 64]} />
          <meshStandardMaterial color={spec.glow} emissive={spec.glow} emissiveIntensity={1.8} />
        </mesh>
        <mesh ref={pedestalRingRef} position={[0, 0.072, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.56, 0.61, 48, 1, 0, Math.PI * 1.55]} />
          <meshBasicMaterial color={spec.accent} side={THREE.DoubleSide} transparent opacity={0.75} />
        </mesh>
      </group>
    </group>
  );
}

export function SuitCharacter3D({
  characterId,
  suitId,
  spec,
  styleMod,
  aura,
  anim,
  suitKey,
  localGlbUrl,
  preset,
  autoSpin,
  active,
  dragRotRef,
  onModelStatus,
}: {
  characterId: string;
  suitId: string;
  spec: Suit3DSpec;
  styleMod: SuitStyleMod;
  aura: SuitAuraMod;
  anim: HeroAnim;
  suitKey: string;
  localGlbUrl?: string | null;
  preset: CameraPreset;
  autoSpin: boolean;
  active: boolean;
  dragRotRef: React.MutableRefObject<{ target: number; current: number }>;
  onModelStatus?: (status: string) => void;
}) {
  return (
    <Canvas
      frameloop={active ? 'always' : 'demand'}
      dpr={[1, 1.5]}
      camera={{ position: [0, 0.2, 3.65], fov: 38 }}
      gl={{
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.18,
      }}
      className="h-full w-full"
    >
      <StudioEnvironment />
      <CameraRig preset={preset} />
      <ambientLight intensity={0.45} />
      <directionalLight position={[2.8, 4.2, 4.5]} intensity={2.1} color="#ffffff" />
      <directionalLight position={[-3.2, 2.0, 3.2]} intensity={0.95} color="#dbeafe" />
      <directionalLight position={[-2.5, 3.0, -3.5]} intensity={1.8} color={spec.glow} />
      <pointLight position={[0, -0.5, 2.2]} intensity={0.85} color={spec.accent} distance={6} />
      <RiggedGlbHero
        characterId={characterId}
        suitId={suitId}
        spec={spec}
        styleMod={styleMod}
        aura={aura}
        anim={anim}
        suitKey={suitKey}
        localGlbUrl={localGlbUrl}
        dragRotRef={dragRotRef}
        autoSpin={autoSpin}
        onModelStatus={onModelStatus}
      />
    </Canvas>
  );
}
