'use client';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';

export interface NexusStageState {
  x: number;
  y: number;
  vx: number;
  vy: number;
  scroll: number;
  scrollVelocity: number;
  surge: number;
  pulse: number;
  accent: string;
  rim: string;
}

/**
 * Generates a procedural HDR studio softbox environment map using PMREMGenerator.
 * Gives every PBR chrome, titanium, and glass surface crisp Octane/Lusion-style studio reflections.
 */
function StudioEnvironment() {
  const { gl, scene } = useThree();

  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);

    const envScene = new THREE.Scene();
    envScene.background = new THREE.Color('#060608');

    // Overhead warm-white studio softbox strip
    const topSoftbox = new THREE.Mesh(
      new THREE.PlaneGeometry(16, 5),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(3.6, 3.45, 3.2), side: THREE.DoubleSide }),
    );
    topSoftbox.position.set(0, 7.5, 1.5);
    topSoftbox.rotation.x = Math.PI / 2;
    envScene.add(topSoftbox);

    // Left cool-silver key softbox
    const leftSoftbox = new THREE.Mesh(
      new THREE.PlaneGeometry(10, 9),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 2.5, 2.75), side: THREE.DoubleSide }),
    );
    leftSoftbox.position.set(-8.5, 1.8, 3);
    leftSoftbox.rotation.y = Math.PI / 2.2;
    envScene.add(leftSoftbox);

    // Right architectural vertical rim strip
    const rightStrip = new THREE.Mesh(
      new THREE.PlaneGeometry(2.2, 14),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(3.0, 2.7, 2.5), side: THREE.DoubleSide }),
    );
    rightStrip.position.set(8.5, 0.5, -1.5);
    rightStrip.rotation.y = -Math.PI / 2;
    envScene.add(rightStrip);

    // Subtle warm-red studio floor bounce strip
    const floorStrip = new THREE.Mesh(
      new THREE.PlaneGeometry(14, 3),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(1.8, 0.32, 0.25), side: THREE.DoubleSide }),
    );
    floorStrip.position.set(0, -6.5, 2);
    floorStrip.rotation.x = -Math.PI / 2;
    envScene.add(floorStrip);

    // Back halo panel for clean refractive depth
    const backPanel = new THREE.Mesh(
      new THREE.CircleGeometry(4.5, 24),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(0.65, 0.62, 0.58), side: THREE.DoubleSide }),
    );
    backPanel.position.set(0, 0.5, -10);
    envScene.add(backPanel);

    const rt = pmrem.fromScene(envScene, 0.035);
    scene.environment = rt.texture;

    return () => {
      scene.environment = null;
      rt.dispose();
      pmrem.dispose();
      envScene.traverse(obj => {
        if ((obj as THREE.Mesh).isMesh) {
          const m = obj as THREE.Mesh;
          m.geometry.dispose();
          if (Array.isArray(m.material)) m.material.forEach(mat => mat.dispose());
          else m.material.dispose();
        }
      });
    };
  }, [gl, scene]);

  return null;
}

const CORRIDOR_RINGS = 7;
const DUST_COUNT = 160;

function LiquidChromeSculpture({ stage }: { stage: React.MutableRefObject<NexusStageState> }) {
  const { camera } = useThree();

  const sculptureRef = useRef<THREE.Group>(null);
  const ribbonRef = useRef<THREE.Mesh>(null);
  const glassRef = useRef<THREE.Mesh>(null);
  const ring1Ref = useRef<THREE.Mesh>(null);
  const ring2Ref = useRef<THREE.Mesh>(null);
  const ring3Ref = useRef<THREE.Mesh>(null);
  const corridorRef = useRef<THREE.Group>(null);
  const dustRef = useRef<THREE.Points>(null);

  const accentLightRef = useRef<THREE.PointLight>(null);
  const rimLightRef = useRef<THREE.SpotLight>(null);
  const glassMatRef = useRef<THREE.MeshPhysicalMaterial>(null);
  const accentRingMatRef = useRef<THREE.MeshStandardMaterial>(null);

  const targetAccent = useMemo(() => new THREE.Color('#FF2A1F'), []);

  // Architectural chrome rings receding along Z for smooth scroll fly-through
  const corridorSpecs = useMemo(
    () =>
      Array.from({ length: CORRIDOR_RINGS }, (_, i) => ({
        z: -3.2 - i * 3.1,
        radius: 2.85 + (i % 2) * 0.45,
        rotSpeed: (i % 2 === 0 ? 1 : -1) * (0.06 + i * 0.012),
      })),
    [],
  );

  // Subtle ambient studio dust motes
  const dustGeo = useMemo(() => {
    const positions = new Float32Array(DUST_COUNT * 3);
    for (let i = 0; i < DUST_COUNT; i++) {
      const angle = Math.random() * Math.PI * 2;
      const r = 1.8 + Math.random() * 5.2;
      positions[i * 3] = Math.cos(angle) * r;
      positions[i * 3 + 1] = Math.sin(angle) * r;
      positions[i * 3 + 2] = 4.5 - Math.random() * 28.0;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    return geo;
  }, []);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const s = stage.current;

    s.pulse = Math.max(0, s.pulse - dt * 1.4);
    s.scrollVelocity = THREE.MathUtils.lerp(s.scrollVelocity, 0, 0.08);

    const scroll = s.scroll;
    const surge = s.surge;
    const vel = Math.min(Math.abs(s.scrollVelocity), 2.0);
    const t = state.clock.elapsedTime;

    // Smoothly shift studio accent lights & crystal glow to the selected Earth frequency
    targetAccent.set(s.accent);
    if (accentLightRef.current) accentLightRef.current.color.lerp(targetAccent, 0.08);
    if (rimLightRef.current) rimLightRef.current.color.lerp(targetAccent, 0.08);
    if (glassMatRef.current) glassMatRef.current.emissive.lerp(targetAccent, 0.08);
    if (accentRingMatRef.current) {
      accentRingMatRef.current.emissive.lerp(targetAccent, 0.08);
    }

    // Silky, damped studio camera choreography across Beats 01 -> 04
    const act1OffsetX = THREE.MathUtils.lerp(-0.95, 0, THREE.MathUtils.smoothstep(scroll, 0.04, 0.28));
    const camX = act1OffsetX + s.x * 0.48 + Math.sin(scroll * Math.PI * 2) * 0.3;
    const camY = s.y * 0.32 + Math.cos(scroll * Math.PI * 1.5) * 0.16;
    const camZ = 5.4 - scroll * 21.5 - surge * 0.55;

    camera.position.x = THREE.MathUtils.lerp(camera.position.x, camX, 0.055);
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, camY, 0.055);
    camera.position.z = THREE.MathUtils.lerp(camera.position.z, camZ, 0.065);

    const persp = camera as THREE.PerspectiveCamera;
    const targetFov = 38 + vel * 6.5 + surge * 9 + Math.sin(scroll * Math.PI) * 5;
    const nextFov = THREE.MathUtils.lerp(persp.fov, targetFov, 0.07);
    if (Math.abs(nextFov - persp.fov) > 0.01) {
      persp.fov = nextFov;
      persp.updateProjectionMatrix();
    }

    camera.lookAt(s.x * 0.18, s.y * 0.12, camera.position.z - 6.5);

    // Sculptural liquid-chrome centerpiece glides gracefully with the scroll
    if (sculptureRef.current) {
      const targetSculpZ =
        scroll < 0.32
          ? -scroll * 1.4
          : THREE.MathUtils.lerp(-0.45, -20.8, THREE.MathUtils.smoothstep(scroll, 0.3, 0.92));

      sculptureRef.current.position.z = THREE.MathUtils.lerp(sculptureRef.current.position.z, targetSculpZ, 0.065);
      sculptureRef.current.rotation.y += dt * (0.16 + surge * 0.9 + vel * 0.25);
      sculptureRef.current.rotation.x = THREE.MathUtils.lerp(
        sculptureRef.current.rotation.x,
        s.y * 0.32 + scroll * 0.55,
        0.05,
      );
      sculptureRef.current.rotation.z = THREE.MathUtils.lerp(
        sculptureRef.current.rotation.z,
        -s.x * 0.22,
        0.05,
      );
      const scale = 1.0 + s.pulse * 0.07 + surge * 0.08 + Math.sin(scroll * Math.PI) * 0.12;
      sculptureRef.current.scale.setScalar(scale);
    }

    if (ribbonRef.current) {
      ribbonRef.current.rotation.z += dt * (0.12 + surge * 0.7);
    }

    if (glassRef.current) {
      glassRef.current.rotation.y -= dt * 0.25;
      const gScale = 1.0 + Math.sin(t * 1.4) * 0.03 + s.pulse * 0.12;
      glassRef.current.scale.setScalar(gScale);
    }

    // Precision titanium gyroscopic rings
    if (ring1Ref.current) {
      ring1Ref.current.rotation.x = Math.PI * 0.36 + Math.sin(t * 0.35) * 0.14;
      ring1Ref.current.rotation.z += dt * (0.18 + surge * 0.9);
    }
    if (ring2Ref.current) {
      ring2Ref.current.rotation.x = -Math.PI * 0.28 + Math.cos(t * 0.3) * 0.16;
      ring2Ref.current.rotation.y += dt * (0.14 + surge * 0.8);
    }
    if (ring3Ref.current) {
      ring3Ref.current.rotation.y = Math.PI * 0.22 + Math.sin(t * 0.25) * 0.2;
      ring3Ref.current.rotation.z -= dt * (0.11 + surge * 0.7);
    }

    if (corridorRef.current) {
      corridorRef.current.children.forEach((child, idx) => {
        const spec = corridorSpecs[idx];
        if (!spec) return;
        child.rotation.z += dt * spec.rotSpeed * (1 + surge * 2.2 + vel);
      });
    }

    if (dustRef.current) {
      dustRef.current.rotation.z += dt * (0.018 + vel * 0.08);
    }
  });

  return (
    <>
      <color attach="background" args={['#08080A']} />
      <fog attach="fog" args={['#08080A', 6, 26]} />
      <StudioEnvironment />

      {/* Studio 3-point lighting */}
      <directionalLight position={[5, 7, 5]} intensity={1.8} color="#F4EFE6" />
      <pointLight ref={accentLightRef} position={[-3.5, -2.2, 2.8]} intensity={12} distance={14} decay={2} color="#FF2A1F" />
      <spotLight
        ref={rimLightRef}
        position={[4.5, 3.0, -3.5]}
        angle={0.55}
        penumbra={0.9}
        intensity={18}
        color="#FF2A1F"
      />

      {/* Main Photorealistic Chrome & Optical Glass Sculpture */}
      <group ref={sculptureRef}>
        {/* Silky liquid-obsidian chrome TorusKnot sculpture */}
        <mesh ref={ribbonRef}>
          <torusKnotGeometry args={[1.18, 0.27, 128, 28, 2, 3]} />
          <meshPhysicalMaterial
            color="#101116"
            metalness={0.96}
            roughness={0.075}
            clearcoat={1.0}
            clearcoatRoughness={0.03}
            iridescence={0.5}
            iridescenceIOR={1.38}
            envMapIntensity={2.5}
          />
        </mesh>

        {/* Inner luminous optical crystal sphere (single-pass physical glass — no costly transmission FBO) */}
        <mesh ref={glassRef}>
          <icosahedronGeometry args={[0.62, 3]} />
          <meshPhysicalMaterial
            ref={glassMatRef}
            color="#FFFFFF"
            emissive="#FF2A1F"
            emissiveIntensity={0.42}
            metalness={0.12}
            roughness={0.05}
            clearcoat={1.0}
            clearcoatRoughness={0.02}
            ior={1.52}
            reflectivity={1}
            transparent
            opacity={0.42}
            depthWrite={false}
            envMapIntensity={2.8}
          />
        </mesh>

        {/* Precision machined titanium orbital rings */}
        <mesh ref={ring1Ref}>
          <torusGeometry args={[2.05, 0.012, 12, 72]} />
          <meshStandardMaterial color="#D8D3C8" metalness={0.96} roughness={0.14} envMapIntensity={2.2} />
        </mesh>

        <mesh ref={ring2Ref}>
          <torusGeometry args={[2.38, 0.009, 12, 72]} />
          <meshStandardMaterial
            ref={accentRingMatRef}
            color="#1E1E22"
            emissive="#FF2A1F"
            emissiveIntensity={1.2}
            metalness={0.9}
            roughness={0.2}
          />
        </mesh>

        <mesh ref={ring3Ref}>
          <torusGeometry args={[1.76, 0.006, 10, 72]} />
          <meshStandardMaterial color="#8E8B84" metalness={0.95} roughness={0.18} envMapIntensity={2.0} />
        </mesh>
      </group>

      {/* Clean architectural chrome corridor rings for scroll fly-through */}
      <group ref={corridorRef}>
        {corridorSpecs.map((ring, i) => (
          <mesh key={i} position={[0, 0, ring.z]}>
            <torusGeometry args={[ring.radius, 0.014, 8, 64]} />
            <meshStandardMaterial
              color={i % 2 === 0 ? '#2A2A30' : '#A9A49A'}
              metalness={0.95}
              roughness={0.16}
              envMapIntensity={1.8}
              transparent
              opacity={0.55}
            />
          </mesh>
        ))}
      </group>

      {/* Subtle micro-dust motes */}
      <points ref={dustRef} geometry={dustGeo}>
        <pointsMaterial size={0.022} color="#ECE6DA" transparent opacity={0.35} sizeAttenuation />
      </points>
    </>
  );
}

export function NexusScene({
  stage,
  active,
  onReady,
}: {
  stage: React.MutableRefObject<NexusStageState>;
  active: boolean;
  onReady?: () => void;
}) {
  return (
    <Canvas
      frameloop={active ? 'always' : 'demand'}
      dpr={[1, 1.25]}
      camera={{ position: [-0.95, 0, 5.4], fov: 38, near: 0.1, far: 55 }}
      gl={{
        antialias: true,
        alpha: false,
        powerPreference: 'high-performance',
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.25,
      }}
      onCreated={() => {
        if (onReady) window.requestAnimationFrame(() => onReady());
      }}
      className="h-full w-full"
    >
      <LiquidChromeSculpture stage={stage} />
    </Canvas>
  );
}
