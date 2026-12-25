'use client';
import dynamic from 'next/dynamic';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { SuitAuraMod, SuitGearMod, SuitStyleMod } from '../../lib/personal';
import { resolveSuit3D } from '../../lib/suit3d';
import type { Character, Suit } from '../../lib/types';
import type { CameraPreset, HeroAnim } from './SuitCharacter3D';

const SuitCharacter3D = dynamic(
  () => import('./SuitCharacter3D').then(m => m.SuitCharacter3D),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full w-full flex-col items-center justify-center gap-3 text-paper/50">
        <span className="live-dot" />
        <span className="t-mono">Loading Rigged 3D Suit Bay…</span>
      </div>
    ),
  },
);

const ANIM_OPTIONS: { id: HeroAnim; label: string }[] = [
  { id: 'idle', label: 'Idle' },
  { id: 'sneak_pose', label: 'Combat' },
  { id: 'walk', label: 'Walk' },
  { id: 'run', label: 'Run' },
];

/**
 * Interactive Rigged 3D Full-Body Character Dressing Room Stage.
 * Uses a real skeletal-animated humanoid GLB (and supports custom .glb drops/overrides),
 * 360° pointer drag rotation, camera presets, pose/animation switcher, and live suit swapping.
 */
export function SuitStage3D({
  character,
  suit,
  styleMod = 'default',
  auraMod = 'none',
  accentColor,
  gearOverrides,
  equipped = false,
}: {
  character: Character;
  suit: Suit;
  styleMod?: SuitStyleMod;
  auraMod?: SuitAuraMod;
  accentColor?: string;
  gearOverrides?: SuitGearMod[];
  equipped?: boolean;
}) {
  const hostRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const dragRotRef = useRef({ target: 0.2, current: 0.2 });
  const draggingRef = useRef<{ active: boolean; lastX: number }>({ active: false, lastX: 0 });
  const [visible, setVisible] = useState(true);
  const [preset, setPreset] = useState<CameraPreset>('full');
  const [anim, setAnim] = useState<HeroAnim>('idle');
  const [autoSpin, setAutoSpin] = useState(false);
  const [localGlbUrl, setLocalGlbUrl] = useState<string | null>(null);
  const [modelStatus, setModelStatus] = useState('Rigged 3D Hero');

  const spec = useMemo(
    () => resolveSuit3D(character, suit, styleMod, accentColor, gearOverrides),
    [character, suit, styleMod, accentColor, gearOverrides],
  );

  const suitKey = `${character.id}-${suit.id}-${styleMod}-${accentColor || ''}-${(gearOverrides || spec.gear).join(',')}`;

  useEffect(() => {
    const el = hostRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: 0.05 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Revoke temporary blob URLs on unmount or replacement
  useEffect(() => {
    return () => {
      if (localGlbUrl) URL.revokeObjectURL(localGlbUrl);
    };
  }, [localGlbUrl]);

  const handleGlbFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    setLocalGlbUrl(prev => {
      if (prev) URL.revokeObjectURL(prev);
      return url;
    });
  };

  const onPointerDown = (e: React.PointerEvent) => {
    draggingRef.current = { active: true, lastX: e.clientX };
    setAutoSpin(false);
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };
  const onPointerMove = (e: React.PointerEvent) => {
    if (!draggingRef.current.active) return;
    const dx = e.clientX - draggingRef.current.lastX;
    draggingRef.current.lastX = e.clientX;
    dragRotRef.current.target += dx * 0.012;
  };
  const onPointerUp = (e: React.PointerEvent) => {
    draggingRef.current.active = false;
    if ((e.currentTarget as HTMLElement).hasPointerCapture(e.pointerId)) {
      (e.currentTarget as HTMLElement).releasePointerCapture(e.pointerId);
    }
  };

  return (
    <div className="brackets relative border border-paper/20 bg-ink-2 p-2.5 sm:p-3">
      <i className="b tl" style={{ color: spec.glow }} />
      <i className="b tr" style={{ color: spec.glow }} />
      <i className="b bl" style={{ color: spec.glow }} />
      <i className="b br" style={{ color: spec.glow }} />

      <input
        ref={fileInputRef}
        type="file"
        accept=".glb,.gltf"
        onChange={handleGlbFile}
        className="hidden"
      />

      <div
        ref={hostRef}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        data-cursor="drag"
        data-cursor-label="Rotate"
        className="relative aspect-[3/4] w-full cursor-grab select-none overflow-hidden bg-[#090a0e] active:cursor-grabbing"
      >
        {/* Atmospheric hangar backdrop */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{
            background: `radial-gradient(circle at 50% 38%, ${spec.glow}2e 0%, ${spec.primary}18 38%, #07080b 78%)`,
          }}
        />
        <div className="tex-grid pointer-events-none absolute inset-0 text-paper opacity-[0.04]" />

        {/* Live Rigged 3D Full-Body Character Canvas */}
        <div className="relative z-10 h-full w-full">
          <SuitCharacter3D
            characterId={character.id}
            suitId={suit.id}
            spec={spec}
            styleMod={styleMod}
            aura={auraMod}
            anim={anim}
            suitKey={suitKey}
            localGlbUrl={localGlbUrl}
            preset={preset}
            autoSpin={autoSpin}
            active={visible}
            dragRotRef={dragRotRef}
            onModelStatus={setModelStatus}
          />
        </div>

        {/* Top HUD: Status + Camera Presets */}
        <div className="pointer-events-none absolute left-3 right-3 top-3 z-20 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="t-mono bg-ink/85 px-2.5 py-1 text-paper/85">
              {modelStatus}
            </span>
            {equipped && (
              <span
                className="t-mono flex items-center gap-1 px-2.5 py-1 text-white"
                style={{ backgroundColor: spec.glow === '#ffffff' ? '#16a34a' : spec.primary }}
              >
                ✓ EQUIPPED
              </span>
            )}
          </div>

          <div
            className="pointer-events-auto flex items-center gap-1 bg-ink/85 p-1"
            onPointerDown={e => e.stopPropagation()}
          >
            {(['full', 'upper', 'mask'] as CameraPreset[]).map(p => (
              <button
                key={p}
                type="button"
                onClick={() => setPreset(p)}
                className={`t-mono px-2 py-1 text-[9px] transition-colors ${
                  preset === p ? 'bg-signal text-white' : 'text-paper/60 hover:text-paper'
                }`}
              >
                {p}
              </button>
            ))}
            <button
              type="button"
              onClick={() => setAutoSpin(s => !s)}
              className={`t-mono border-l border-paper/15 px-2 py-1 text-[9px] transition-colors ${
                autoSpin ? 'text-signal' : 'text-paper/50 hover:text-paper'
              }`}
              title="Toggle auto-rotation"
            >
              {autoSpin ? '⟳ ON' : '⟳ OFF'}
            </button>
          </div>
        </div>

        {/* Mid-Left Pose / Animation & Custom .GLB Loader Controls */}
        <div
          className="pointer-events-auto absolute left-3 top-14 z-20 flex flex-col gap-1.5"
          onPointerDown={e => e.stopPropagation()}
        >
          <div className="flex flex-wrap gap-1 bg-ink/80 p-1">
            {ANIM_OPTIONS.map(a => (
              <button
                key={a.id}
                type="button"
                onClick={() => setAnim(a.id)}
                className={`t-mono px-2 py-1 text-[9px] transition-colors ${
                  anim === a.id ? 'bg-paper text-ink' : 'text-paper/60 hover:text-paper'
                }`}
              >
                {a.label}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="t-mono border border-paper/25 bg-ink/85 px-2.5 py-1 text-[9px] text-paper/80 transition-colors hover:border-signal hover:text-signal"
              title="Preview any custom Blender/Sketchfab .glb 3D model on this turntable"
            >
              + Load .GLB
            </button>
            {localGlbUrl && (
              <button
                type="button"
                onClick={() => setLocalGlbUrl(null)}
                className="t-mono border border-signal/50 bg-ink/85 px-2 py-1 text-[9px] text-signal"
              >
                Clear
              </button>
            )}
          </div>
        </div>

        {/* Bottom HUD: Suit Name, Era, Power & Active 3D Gear */}
        <div className="pointer-events-none absolute bottom-3.5 left-4 right-4 z-20">
          <div className="flex flex-wrap items-center gap-2">
            <span className="h-2.5 w-2.5 border border-paper/40" style={{ backgroundColor: spec.primary }} />
            <span className="t-mono text-paper/70">{suit.era}</span>
            {spec.gear.slice(0, 3).map(g => (
              <span
                key={g}
                className="t-mono border border-paper/20 bg-ink/80 px-1.5 py-0.5 text-[9px] text-paper/80"
              >
                +{g}
              </span>
            ))}
          </div>
          <h3 className="t-mega mt-1 text-3xl text-paper sm:text-4xl">{suit.name}</h3>
          {suit.suitPower && (
            <p className="t-mono mt-1" style={{ color: spec.glow }}>
              SUIT POWER // {suit.suitPower}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
