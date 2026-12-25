'use client';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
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

const CORE_VERT = /* glsl */ `
  uniform float uTime;
  uniform vec2 uPointer;
  uniform float uScroll;
  uniform float uSurge;
  uniform float uPulse;
  varying vec3 vNormal;
  varying vec3 vWorldPos;
  varying float vDisp;

  float gyroid(vec3 p) {
    return dot(sin(p), cos(p.yzx));
  }

  float fbm(vec3 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 4; i++) {
      v += a * gyroid(p);
      p = p * 1.9 + vec3(0.41, -0.37, 0.29);
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec3 p = position;
    float t = uTime * (0.65 + uSurge * 1.6);

    float n1 = fbm(p * (1.55 + uScroll * 1.1 + uSurge * 0.7) + vec3(t * 0.45, -t * 0.35, t * 0.3));
    float n2 = gyroid(p * 3.4 - vec3(t * 0.9, t * 0.6, -t * 0.5)) * 0.16;

    float cursorDist = length(p.xy - uPointer * 1.7);
    float ripple = sin(cursorDist * 5.0 - uTime * 3.6) * exp(-cursorDist * 0.6) * 0.16;
    float shock = sin(cursorDist * 8.0 - (1.0 - uPulse) * 16.0) * uPulse * 0.32;

    float disp = n1 * (0.28 + uSurge * 0.32 + sin(uScroll * 3.14159) * 0.24) + n2 + ripple + shock;
    vec3 displaced = p + normal * disp;

    float eps = 0.04;
    float dx = fbm((p + vec3(eps, 0.0, 0.0)) * 1.6 + vec3(t * 0.45, -t * 0.35, t * 0.3)) - n1;
    float dy = fbm((p + vec3(0.0, eps, 0.0)) * 1.6 + vec3(t * 0.45, -t * 0.35, t * 0.3)) - n1;
    vec3 perturbed = normalize(normal - vec3(dx, dy, 0.0) * (1.6 + uSurge));

    vNormal = normalize(normalMatrix * perturbed);
    vDisp = disp;
    vec4 wp = modelMatrix * vec4(displaced, 1.0);
    vWorldPos = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const CORE_FRAG = /* glsl */ `
  uniform float uTime;
  uniform float uScroll;
  uniform float uSurge;
  uniform float uPulse;
  uniform vec3 uColorBase;
  uniform vec3 uColorAccent;
  uniform vec3 uColorRim;
  varying vec3 vNormal;
  varying vec3 vWorldPos;
  varying float vDisp;

  void main() {
    vec3 N = normalize(vNormal);
    vec3 V = normalize(cameraPosition - vWorldPos);
    float ndv = clamp(abs(dot(N, V)), 0.0, 1.0);

    // High-contrast glowing Fresnel + specular rim so it pops against #0B0B0C
    float fresnel = pow(1.0 - ndv, 2.0);
    float hotRim = pow(1.0 - ndv, 4.2);

    vec3 L1 = normalize(vec3(2.4, 2.8, 3.2));
    vec3 L2 = normalize(vec3(-2.8, -1.6, 2.4));
    float spec1 = pow(max(dot(N, normalize(L1 + V)), 0.0), 36.0);
    float spec2 = pow(max(dot(N, normalize(L2 + V)), 0.0), 16.0);

    // Glowing molten energy veins along displacement ridges
    float veins = smoothstep(0.42, 0.92, sin(vDisp * 22.0 + uTime * 1.8 + vWorldPos.y * 4.5));
    vec3 chroma = 0.5 + 0.5 * cos(6.28318 * (vec3(0.0, 0.33, 0.67) + fresnel * 0.7 + uTime * 0.1 + uScroll * 0.8));

    vec3 col = uColorBase;
    col = mix(col, uColorAccent, clamp(fresnel * 1.15 + veins * 0.45, 0.0, 1.0));
    col += uColorRim * (hotRim * 0.95 + spec1 * 0.85);
    col += uColorAccent * spec2 * 0.65;
    col += mix(uColorAccent, chroma, 0.4 + uSurge * 0.5) * veins * (0.5 + uSurge * 0.6 + uPulse * 0.75);
    col += uColorRim * uPulse * fresnel * 1.1;

    gl_FragColor = vec4(col, 0.96);
  }
`;

const GATE_COUNT = 12;
const SHARD_COUNT = 68;
const STAR_COUNT = 620;

function MultiverseTunnel({ stage }: { stage: React.MutableRefObject<NexusStageState> }) {
  const { camera } = useThree();

  const coreGroupRef = useRef<THREE.Group>(null);
  const coreMeshRef = useRef<THREE.Mesh>(null);
  const webCageRef = useRef<THREE.Mesh>(null);
  const ribbonRef = useRef<THREE.Mesh>(null);
  const gatesGroupRef = useRef<THREE.Group>(null);
  const shardsRef = useRef<THREE.InstancedMesh>(null);
  const starsRef = useRef<THREE.Points>(null);

  const webMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const ribbonMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const shardMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const gateAccentMats = useRef<(THREE.MeshBasicMaterial | null)[]>([]);
  const pointLightRef = useRef<THREE.PointLight>(null);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uPointer: { value: new THREE.Vector2(0, 0) },
      uScroll: { value: 0 },
      uSurge: { value: 0 },
      uPulse: { value: 0 },
      uColorBase: { value: new THREE.Color('#131116') },
      uColorAccent: { value: new THREE.Color('#FF2A1F') },
      uColorRim: { value: new THREE.Color('#ECE6DA') },
    }),
    [],
  );

  const targetPointer = useMemo(() => new THREE.Vector2(0, 0), []);
  const targetAccent = useMemo(() => new THREE.Color('#FF2A1F'), []);
  const targetRim = useMemo(() => new THREE.Color('#ECE6DA'), []);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  // Deterministic tunnel gate layout along Z from z = 0.5 down to z = -23.5
  const gateSpecs = useMemo(
    () =>
      Array.from({ length: GATE_COUNT }, (_, i) => ({
        z: 0.4 - i * 2.15,
        radius: 2.35 + (i % 3) * 0.45,
        isAccent: i % 2 === 0,
        sides: i % 3 === 0 ? 6 : 64, // Mix of hexagonal comic-tech gates and sleek circular portals
        rotSpeed: (i % 2 === 0 ? 1 : -1) * (0.14 + (i % 4) * 0.06),
      })),
    [],
  );

  // Orbiting 3D shards distributed down the entire tunnel corridor
  const shardSeeds = useMemo(
    () =>
      Array.from({ length: SHARD_COUNT }, (_, i) => {
        const a = (i / SHARD_COUNT) * Math.PI * 6;
        const radius = 1.9 + ((i * 37) % 100) / 100 * 2.5;
        const z = 2.0 - (i / SHARD_COUNT) * 26.0;
        const speed = 0.16 + ((i * 19) % 100) / 100 * 0.25;
        const scale = 0.055 + ((i * 29) % 100) / 100 * 0.12;
        return { a, radius, z, speed, scale, phase: i * 1.13 };
      }),
    [],
  );

  // Deep volumetric starfield along the tunnel
  const starGeo = useMemo(() => {
    const positions = new Float32Array(STAR_COUNT * 3);
    for (let i = 0; i < STAR_COUNT; i++) {
      const angle = Math.random() * Math.PI * 2;
      const r = 1.6 + Math.random() * 6.5;
      positions[i * 3] = Math.cos(angle) * r;
      positions[i * 3 + 1] = Math.sin(angle) * r;
      positions[i * 3 + 2] = 5.0 - Math.random() * 34.0;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    return geo;
  }, []);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const s = stage.current;

    s.pulse = Math.max(0, s.pulse - dt * 1.5);
    s.scrollVelocity = THREE.MathUtils.lerp(s.scrollVelocity, 0, 0.1);

    uniforms.uTime.value += dt;
    targetPointer.set(s.x, s.y);
    uniforms.uPointer.value.lerp(targetPointer, 0.08);
    uniforms.uScroll.value = THREE.MathUtils.lerp(uniforms.uScroll.value, s.scroll, 0.1);
    uniforms.uSurge.value = THREE.MathUtils.lerp(uniforms.uSurge.value, s.surge, 0.12);
    uniforms.uPulse.value = s.pulse;

    targetAccent.set(s.accent);
    targetRim.set(s.rim);
    uniforms.uColorAccent.value.lerp(targetAccent, 0.09);
    uniforms.uColorRim.value.lerp(targetRim, 0.09);

    if (webMatRef.current) webMatRef.current.color.lerp(targetAccent, 0.09);
    if (ribbonMatRef.current) ribbonMatRef.current.color.lerp(targetRim, 0.09);
    if (shardMatRef.current) shardMatRef.current.emissive.lerp(targetAccent, 0.09);
    if (pointLightRef.current) pointLightRef.current.color.lerp(targetAccent, 0.09);
    for (const mat of gateAccentMats.current) {
      if (mat) mat.color.lerp(targetAccent, 0.09);
    }

    const scroll = uniforms.uScroll.value;
    const surge = uniforms.uSurge.value;
    const vel = Math.min(Math.abs(s.scrollVelocity), 2.5);
    const t = state.clock.elapsedTime;

    // SPATIAL CAMERA FLY-THROUGH ALONG THE MULTIVERSE TUNNEL
    // Z moves smoothly from 5.6 (Act 1) all the way through the portal gates to -17.5 (Act 4)!
    const targetZ = 5.6 - scroll * 23.0 - surge * 0.7;
    const swayX = Math.sin(scroll * Math.PI * 2.5) * 0.55 + s.x * 0.7;
    const swayY = Math.cos(scroll * Math.PI * 2.0) * 0.35 + s.y * 0.45;
    // Slight offset in Act 1 so the glowing core sits heroically on the right-center
    const act1BiasX = THREE.MathUtils.lerp(-0.65, 0, THREE.MathUtils.smoothstep(scroll, 0.02, 0.25));

    camera.position.x = THREE.MathUtils.lerp(camera.position.x, swayX + act1BiasX, 0.07);
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, swayY, 0.07);
    camera.position.z = THREE.MathUtils.lerp(camera.position.z, targetZ, 0.08);

    // Dynamic hyperdrive FOV warp on fast scroll or Hold-to-Fracture!
    const persp = camera as THREE.PerspectiveCamera;
    const targetFov = 46 + vel * 9.5 + surge * 14 + Math.sin(scroll * Math.PI) * 8;
    persp.fov = THREE.MathUtils.lerp(persp.fov, targetFov, 0.09);
    persp.updateProjectionMatrix();

    // Subtle barrel roll as you fly through the tunnel
    camera.lookAt(s.x * 0.35, s.y * 0.25, camera.position.z - 8.0);
    camera.rotation.z += Math.sin(scroll * Math.PI * 3) * 0.14 - s.x * 0.08;

    // Central Singularity Core stays ahead of camera in Act 1, then expands & escorts into Act 4 portal
    if (coreGroupRef.current) {
      // Moves from z=0 in Act 1 to z=-22 in Act 4 so it re-emerges as the final Portal Core!
      const coreZ = scroll < 0.35 ? -scroll * 2.0 : THREE.MathUtils.lerp(-0.7, -22.2, THREE.MathUtils.smoothstep(scroll, 0.32, 0.92));
      coreGroupRef.current.position.z = THREE.MathUtils.lerp(coreGroupRef.current.position.z, coreZ, 0.08);
      coreGroupRef.current.rotation.y += dt * (0.22 + surge * 1.2 + vel * 0.4);
      coreGroupRef.current.rotation.x = THREE.MathUtils.lerp(coreGroupRef.current.rotation.x, s.y * 0.4, 0.06);
      const coreScale = 1.12 + Math.sin(scroll * Math.PI) * 0.35 + surge * 0.18;
      coreGroupRef.current.scale.setScalar(coreScale);
    }

    if (webCageRef.current) {
      webCageRef.current.rotation.y -= dt * (0.3 + surge * 1.3);
      webCageRef.current.rotation.z += dt * 0.15;
      const cageScale = 1.28 + Math.sin(scroll * Math.PI) * 0.45 + surge * 0.25;
      webCageRef.current.scale.setScalar(cageScale);
    }

    if (ribbonRef.current) {
      ribbonRef.current.rotation.x += dt * (0.24 + surge * 1.1);
      ribbonRef.current.rotation.y -= dt * (0.18 + surge * 0.9);
    }

    // Rotate concentric portal gates along the tunnel
    if (gatesGroupRef.current) {
      gatesGroupRef.current.children.forEach((child, idx) => {
        const spec = gateSpecs[idx];
        if (!spec) return;
        child.rotation.z += dt * spec.rotSpeed * (1 + surge * 3.0 + vel * 1.8);
        child.rotation.x = Math.sin(t * 0.4 + idx) * 0.08 + s.y * 0.12;
        child.rotation.y = Math.cos(t * 0.35 + idx) * 0.08 + s.x * 0.12;
      });
    }

    // Instanced shards spiral along the tunnel walls
    if (shardsRef.current) {
      const expand = 1.0 + surge * 0.32 + vel * 0.14;
      for (let i = 0; i < SHARD_COUNT; i++) {
        const seed = shardSeeds[i];
        const angle = seed.a + t * seed.speed * (1 + surge * 2.5);
        const r = seed.radius * expand;
        const x = Math.cos(angle) * r;
        const y = Math.sin(angle) * r;

        dummy.position.set(x, y, seed.z);
        dummy.rotation.set(t * 0.7 + seed.phase, t * 0.9 + seed.a, seed.phase);
        const sc = seed.scale * (1.0 + surge * 0.5 + s.pulse * 0.7);
        dummy.scale.set(sc, sc * 2.4, sc);
        dummy.updateMatrix();
        shardsRef.current.setMatrixAt(i, dummy.matrix);
      }
      shardsRef.current.instanceMatrix.needsUpdate = true;
    }

    if (starsRef.current) {
      starsRef.current.rotation.z += dt * (0.04 + surge * 0.35 + vel * 0.18);
    }
  });

  return (
    <>
      <fog attach="fog" args={['#0B0B0C', 4, 24]} />
      <ambientLight intensity={0.55} />
      <directionalLight position={[4, 5, 6]} intensity={1.5} color="#ECE6DA" />
      <pointLight ref={pointLightRef} position={[0, 0, 2]} intensity={4.0} distance={22} color="#FF2A1F" />

      {/* Central Molten-Ink Singularity + Geodesic Web Cage */}
      <group ref={coreGroupRef}>
        <mesh ref={coreMeshRef}>
          <icosahedronGeometry args={[1.18, 28]} />
          <shaderMaterial
            vertexShader={CORE_VERT}
            fragmentShader={CORE_FRAG}
            uniforms={uniforms}
            transparent
            depthWrite
          />
        </mesh>

        <mesh ref={webCageRef}>
          <icosahedronGeometry args={[1.32, 2]} />
          <meshBasicMaterial ref={webMatRef} color="#FF2A1F" wireframe transparent opacity={0.34} />
        </mesh>

        <mesh ref={ribbonRef}>
          <torusKnotGeometry args={[1.48, 0.035, 96, 8, 2, 3]} />
          <meshBasicMaterial ref={ribbonMatRef} color="#ECE6DA" transparent opacity={0.42} />
        </mesh>
      </group>

      {/* 12 Concentric Dimensional Tunnel Gates */}
      <group ref={gatesGroupRef}>
        {gateSpecs.map((gate, i) => (
          <mesh key={i} position={[0, 0, gate.z]}>
            <torusGeometry args={[gate.radius, gate.isAccent ? 0.022 : 0.012, 8, gate.sides]} />
            <meshBasicMaterial
              ref={el => {
                if (gate.isAccent) gateAccentMats.current[i] = el;
              }}
              color={gate.isAccent ? '#FF2A1F' : '#ECE6DA'}
              transparent
              opacity={gate.isAccent ? 0.65 : 0.28}
            />
          </mesh>
        ))}
      </group>

      {/* 68 Floating Obsidian & Signal-Red Monolith Shards */}
      <instancedMesh ref={shardsRef} args={[undefined, undefined, SHARD_COUNT]}>
        <octahedronGeometry args={[1, 0]} />
        <meshStandardMaterial
          ref={shardMatRef}
          color="#16151A"
          emissive="#FF2A1F"
          emissiveIntensity={0.65}
          metalness={0.85}
          roughness={0.18}
        />
      </instancedMesh>

      {/* Deep Multiverse Warp Embers */}
      <points ref={starsRef} geometry={starGeo}>
        <pointsMaterial size={0.042} color="#ECE6DA" transparent opacity={0.7} sizeAttenuation />
      </points>
    </>
  );
}

export function NexusScene({
  stage,
  active,
}: {
  stage: React.MutableRefObject<NexusStageState>;
  active: boolean;
}) {
  return (
    <Canvas
      frameloop={active ? 'always' : 'demand'}
      dpr={[1, 1.5]}
      camera={{ position: [-0.65, 0.05, 5.6], fov: 46, near: 0.1, far: 60 }}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      className="h-full w-full"
    >
      <MultiverseTunnel stage={stage} />
    </Canvas>
  );
}
