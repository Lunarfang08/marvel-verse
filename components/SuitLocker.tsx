'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import {
  equipSuit,
  resetLoadout,
  SuitAuraMod,
  SuitStyleMod,
  useEquippedLoadout,
} from '../lib/personal';
import type { Character } from '../lib/types';
import { Tilt } from './motion/Magnetic';
import { SuitPreviewStage } from './SuitPreviewStage';
import { SuitStage3D } from './three/SuitStage3D';

const STYLE_OPTIONS: { id: SuitStyleMod; label: string; note: string }[] = [
  { id: 'default', label: 'Suit Native', note: 'Canon finish' },
  { id: 'symbiote', label: 'Symbiote', note: 'Obsidian ink' },
  { id: 'stealth', label: 'Stealth', note: 'Low-light ops' },
  { id: 'noir', label: 'Noir', note: 'Monochrome pulp' },
  { id: 'holo', label: 'Holo-Weave', note: 'Stark hologram' },
  { id: 'solar', label: 'Solar', note: 'Gilded cosmic' },
  { id: 'battle', label: 'Battle-Worn', note: 'Gritty armor' },
];

const AURA_OPTIONS: { id: SuitAuraMod; label: string }[] = [
  { id: 'none', label: 'None' },
  { id: 'energy', label: 'Energy Rim' },
  { id: 'web', label: 'Web Matrix' },
  { id: 'cosmic', label: 'Starfield' },
  { id: 'ember', label: 'Ember Glow' },
  { id: 'scanline', label: 'HUD Scan' },
];

const ACCENT_SWATCHES: { label: string; hex: string }[] = [
  { label: 'Signal Red', hex: '#FF2A1F' },
  { label: 'Stark Gold', hex: '#F59E0B' },
  { label: 'Arc Cyan', hex: '#38BDF8' },
  { label: 'Vibranium Violet', hex: '#A855F7' },
  { label: 'Gamma Green', hex: '#22C55E' },
  { label: 'Ghost Pink', hex: '#EC4899' },
  { label: 'Paper White', hex: '#ECE6DA' },
  { label: 'Stealth Slate', hex: '#64748B' },
];

export function SuitLocker({
  character: c,
  compact = false,
}: {
  character: Character;
  compact?: boolean;
}) {
  const saved = useEquippedLoadout(c.id);
  const suits = c.suits;

  const [viewMode, setViewMode] = useState<'comic' | '3d'>('comic');
  const [tab, setTab] = useState<'suits' | 'customize'>('suits');
  const [selectedSuitId, setSelectedSuitId] = useState<string>(() => saved?.suitId || suits[0]?.id || '');
  const [styleMod, setStyleMod] = useState<SuitStyleMod>(() => saved?.style || 'default');
  const [auraMod, setAuraMod] = useState<SuitAuraMod>(() => saved?.aura || 'none');
  const [accentOverride, setAccentOverride] = useState<string | undefined>(() => saved?.accent);
  const [justEquipped, setJustEquipped] = useState(false);

  useEffect(() => {
    if (saved) {
      setSelectedSuitId(saved.suitId);
      setStyleMod(saved.style);
      setAuraMod(saved.aura);
      setAccentOverride(saved.accent);
    } else {
      setSelectedSuitId(suits[0]?.id || '');
      setStyleMod('default');
      setAuraMod('none');
      setAccentOverride(undefined);
    }
  }, [c.id, saved, suits]);

  const activeSuit = suits.find(s => s.id === selectedSuitId) || suits[0];
  if (!activeSuit) return null;

  const effectiveAccent = accentOverride || activeSuit.color || c.accent || '#FF2A1F';

  const isCurrentEquipped = Boolean(
    saved &&
      saved.suitId === activeSuit.id &&
      saved.style === styleMod &&
      saved.aura === auraMod &&
      (saved.accent || undefined) === (accentOverride || undefined),
  );

  const selectSuit = (suitId: string) => {
    setSelectedSuitId(suitId);
  };

  const handleEquip = () => {
    equipSuit(c.id, {
      suitId: activeSuit.id,
      style: styleMod,
      aura: auraMod,
      ...(accentOverride ? { accent: accentOverride } : {}),
    });
    setJustEquipped(true);
    window.setTimeout(() => setJustEquipped(false), 1600);
  };

  const handleReset = () => {
    resetLoadout(c.id);
    setSelectedSuitId(suits[0].id);
    setStyleMod('default');
    setAuraMod('none');
    setAccentOverride(undefined);
  };

  const handleRandomize = () => {
    const randSuit = suits[Math.floor(Math.random() * suits.length)];
    const randStyle = STYLE_OPTIONS[Math.floor(Math.random() * STYLE_OPTIONS.length)].id;
    const randAura = AURA_OPTIONS[Math.floor(Math.random() * AURA_OPTIONS.length)].id;
    const useCustomAccent = Math.random() > 0.5;
    const randAccent = useCustomAccent
      ? ACCENT_SWATCHES[Math.floor(Math.random() * ACCENT_SWATCHES.length)].hex
      : undefined;
    setSelectedSuitId(randSuit.id);
    setStyleMod(randStyle);
    setAuraMod(randAura);
    setAccentOverride(randAccent);
  };

  return (
    <div className="grid gap-8 lg:grid-cols-[0.95fr_1.05fr] lg:items-start">
      {/* Left: Interactive 3D Suit Bay / Comic Plate Stage + Equip Controls */}
      <div className={compact ? '' : 'lg:sticky lg:top-24'}>
        {/* Stage View Switcher */}
        <div className="mb-3 flex items-center justify-between gap-3">
          <div className="flex border border-paper/20 bg-ink">
            <button
              type="button"
              onClick={() => setViewMode('comic')}
              className={`t-mono px-3.5 py-2 transition-colors ${
                viewMode === 'comic' ? 'bg-signal text-white' : 'text-paper/60 hover:text-paper'
              }`}
            >
              Studio Suit Bay
            </button>
            <button
              type="button"
              onClick={() => setViewMode('3d')}
              className={`t-mono px-3.5 py-2 transition-colors ${
                viewMode === '3d' ? 'bg-paper text-ink' : 'text-paper/60 hover:text-paper'
              }`}
            >
              3D Model (.GLB)
            </button>
          </div>
          <span className="t-mono hidden text-paper/45 sm:inline">
            {viewMode === 'comic' ? 'Full-Body Suit Render & Live FX' : 'Drag 360° or Load Custom .GLB'}
          </span>
        </div>

        {viewMode === '3d' ? (
          <SuitStage3D
            character={c}
            suit={activeSuit}
            styleMod={styleMod}
            auraMod={auraMod}
            accentColor={accentOverride}
            equipped={isCurrentEquipped}
          />
        ) : (
          <Tilt max={6}>
            <SuitPreviewStage
              character={c}
              suit={activeSuit}
              styleMod={styleMod}
              auraMod={auraMod}
              accentColor={effectiveAccent}
              equipped={isCurrentEquipped}
            />
          </Tilt>
        )}

        {/* Equip & Quick Action Bar */}
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleEquip}
            className="btn-x flex-1 justify-center text-white"
            style={{
              borderColor: effectiveAccent,
              backgroundColor: isCurrentEquipped ? '#16a34a' : effectiveAccent,
            }}
          >
            <span>
              {justEquipped
                ? '✓ Suit Equipped!'
                : isCurrentEquipped
                  ? `✓ Equipped on ${c.name}`
                  : `Equip ${activeSuit.name}`}
            </span>
          </button>

          <button
            type="button"
            onClick={handleRandomize}
            className="t-mono border border-paper/25 px-4 py-4 text-paper/80 transition-colors hover:border-paper hover:text-paper"
            title="Randomize suit & customizer mods"
          >
            ✦ Randomize
          </button>

          {(saved || styleMod !== 'default' || auraMod !== 'none' || accentOverride) && (
            <button
              type="button"
              onClick={handleReset}
              className="t-mono border border-paper/20 px-4 py-4 text-paper/55 transition-colors hover:border-signal hover:text-signal"
            >
              Reset
            </button>
          )}
        </div>

        {/* Selected Suit Lore & Traits Bar */}
        <div className="mt-4 border border-paper/15 bg-ink-2 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="t-mono text-paper/50">Active Wardrobe Readout</span>
            <Link
              href={`/suits/${c.slug}/${activeSuit.id}`}
              className="t-mono text-signal hover:underline"
            >
              Open Full Suit File ↗
            </Link>
          </div>
          <p className="t-body mt-2.5 text-sm text-paper/75">{activeSuit.description}</p>
          {activeSuit.traits && activeSuit.traits.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-1.5">
              {activeSuit.traits.map(t => (
                <span
                  key={t}
                  className="t-mono border border-paper/15 px-2 py-0.5 text-[9px] text-paper/65"
                >
                  {t}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Right: Tabbed Wardrobe & Hybrid Customizer */}
      <div>
        <div className="flex border-b border-paper/15">
          <button
            type="button"
            onClick={() => setTab('suits')}
            className={`t-mono relative px-5 py-3.5 transition-colors ${
              tab === 'suits'
                ? 'border-b-2 border-signal text-paper'
                : 'text-paper/50 hover:text-paper'
            }`}
          >
            01 // Canon Suits ({suits.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('customize')}
            className={`t-mono relative px-5 py-3.5 transition-colors ${
              tab === 'customize'
                ? 'border-b-2 border-signal text-paper'
                : 'text-paper/50 hover:text-paper'
            }`}
          >
            02 // Customize Lab
            {(styleMod !== 'default' || auraMod !== 'none' || accentOverride) && (
              <span className="ml-2 inline-block h-1.5 w-1.5 rounded-full bg-signal align-middle" />
            )}
          </button>
        </div>

        {tab === 'suits' ? (
          <div className="mt-5 grid gap-3">
            {suits.map(s => {
              const isSelected = s.id === activeSuit.id;
              const isSavedSuit = saved?.suitId === s.id;
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => selectSuit(s.id)}
                  className={`group w-full border p-4 text-left transition-all duration-300 ${
                    isSelected
                      ? 'border-paper/70 bg-ink-2'
                      : 'border-paper/12 bg-ink hover:border-paper/35 hover:bg-ink-2/60'
                  }`}
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <span
                        className="h-3 w-3 shrink-0 border border-paper/35"
                        style={{ backgroundColor: s.color }}
                      />
                      <span className="t-mono text-paper/50">{s.era}</span>
                      {s.finish && s.finish !== 'classic' && (
                        <span className="t-mono border border-paper/15 px-1.5 py-0.5 text-[9px] text-paper/55">
                          {s.finish}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      {isSavedSuit && (
                        <span className="t-mono bg-signal px-2 py-0.5 text-[9px] text-white">
                          EQUIPPED
                        </span>
                      )}
                      {isSelected && !isSavedSuit && (
                        <span className="t-mono text-[9px] text-paper/70">WEARING</span>
                      )}
                    </div>
                  </div>

                  <div className="mt-2.5 flex items-baseline justify-between gap-3">
                    <h4 className="t-display text-2xl leading-none text-paper transition-colors group-hover:text-signal sm:text-3xl">
                      {s.name}
                    </h4>
                    {s.suitPower && (
                      <span className="t-mono hidden shrink-0 text-[9px] text-paper/50 sm:inline">
                        ⚡ {s.suitPower}
                      </span>
                    )}
                  </div>
                  <p className="t-body mt-2 line-clamp-2 text-xs leading-5 text-paper/60">
                    {s.description}
                  </p>
                </button>
              );
            })}
          </div>
        ) : (
          <div className="mt-5 space-y-6 border border-paper/15 bg-ink-2 p-5 sm:p-6">
            {/* Style / Shader Finish */}
            <div>
              <div className="flex items-center justify-between">
                <span className="t-mono text-signal">Armor Material / Finish</span>
                <span className="t-mono text-paper/45">{styleMod}</span>
              </div>
              <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
                {STYLE_OPTIONS.map(opt => {
                  const on = styleMod === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setStyleMod(opt.id)}
                      className={`border p-3 text-left transition-colors ${
                        on
                          ? 'border-signal bg-signal/15 text-paper'
                          : 'border-paper/15 bg-ink text-paper/70 hover:border-paper/40 hover:text-paper'
                      }`}
                    >
                      <span className="t-mono block text-paper">{opt.label}</span>
                      <span className="mt-1 block text-[11px] text-paper/45">{opt.note}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Aura / FX Layer */}
            <div className="border-t border-paper/12 pt-5">
              <div className="flex items-center justify-between">
                <span className="t-mono text-signal">3D Aura &amp; Particle FX</span>
                <span className="t-mono text-paper/45">{auraMod}</span>
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                {AURA_OPTIONS.map(opt => {
                  const on = auraMod === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setAuraMod(opt.id)}
                      className={`t-mono border px-3.5 py-2 transition-colors ${
                        on
                          ? 'border-signal bg-signal text-white'
                          : 'border-paper/20 bg-ink text-paper/70 hover:border-paper hover:text-paper'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Accent Colorway Override */}
            <div className="border-t border-paper/12 pt-5">
              <div className="flex items-center justify-between">
                <span className="t-mono text-signal">Suit Colorway Override</span>
                <button
                  type="button"
                  onClick={() => setAccentOverride(undefined)}
                  className="t-mono text-paper/50 hover:text-paper"
                >
                  Use Suit Native
                </button>
              </div>
              <div className="mt-3 flex flex-wrap gap-2.5">
                {ACCENT_SWATCHES.map(sw => {
                  const on = accentOverride === sw.hex;
                  return (
                    <button
                      key={sw.hex}
                      type="button"
                      onClick={() => setAccentOverride(sw.hex)}
                      title={sw.label}
                      className={`flex items-center gap-2 border px-3 py-2 transition-colors ${
                        on
                          ? 'border-paper bg-paper/10 text-paper'
                          : 'border-paper/15 bg-ink text-paper/65 hover:border-paper/40'
                      }`}
                    >
                      <span
                        className="h-3.5 w-3.5 border border-white/30"
                        style={{ backgroundColor: sw.hex }}
                      />
                      <span className="t-mono text-[9px]">{sw.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
