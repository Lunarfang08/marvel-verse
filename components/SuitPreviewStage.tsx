'use client';
import { useEffect, useState } from 'react';
import type { SuitAuraMod, SuitStyleMod } from '../lib/personal';
import type { Character, Suit, SuitFinish } from '../lib/types';
import { Art } from './Art';

/** Maps a suit's natural finish or user-selected style mod to crisp, GPU-cheap CSS image filters & tints. */
function resolveVisualTreatment(styleMod: SuitStyleMod, suitFinish?: SuitFinish, suitName = '', isStudioRender = false): {
  imgFilter: string;
  tintOverlay: string;
  tintBlend: React.CSSProperties['mixBlendMode'];
  badge: string;
} {
  // Custom local studio renders already have their authentic lighting & colors — keep them crisp unless user picks a Customize Lab mod!
  if (styleMod === 'default' && isStudioRender) {
    return {
      imgFilter: 'none',
      tintOverlay: 'none',
      tintBlend: 'normal',
      badge: (suitFinish || 'STUDIO').toUpperCase(),
    };
  }
  const naturalFinish =
    suitFinish === 'symbiote' && !/symbiote|black|venom|gwenom|carnage|knull|abyss/i.test(suitName)
      ? 'classic'
      : suitFinish || 'classic';
  const mode = styleMod !== 'default' ? styleMod : naturalFinish;
  switch (mode) {
    case 'symbiote':
      return {
        imgFilter: 'grayscale(0.92) contrast(1.42) brightness(0.78)',
        tintOverlay: 'radial-gradient(circle at 50% 35%, rgba(15,15,20,0.2), rgba(0,0,0,0.68) 85%)',
        tintBlend: 'multiply',
        badge: 'SYMBIOTE',
      };
    case 'stealth':
      return {
        imgFilter: 'saturate(0.45) contrast(1.22) brightness(0.84) hue-rotate(155deg)',
        tintOverlay: 'linear-gradient(160deg, rgba(16,185,129,0.22), rgba(6,24,32,0.52))',
        tintBlend: 'hard-light',
        badge: 'STEALTH',
      };
    case 'noir':
      return {
        imgFilter: 'grayscale(1) contrast(1.38) brightness(0.92)',
        tintOverlay: 'radial-gradient(circle at 50% 45%, transparent 45%, rgba(0,0,0,0.65) 100%)',
        tintBlend: 'multiply',
        badge: 'NOIR',
      };
    case 'holo':
      return {
        imgFilter: 'saturate(0.65) contrast(1.18) brightness(1.06) hue-rotate(175deg)',
        tintOverlay: 'linear-gradient(180deg, rgba(56,189,248,0.26), rgba(14,165,233,0.08) 50%, rgba(12,18,32,0.45))',
        tintBlend: 'screen',
        badge: 'HOLO-WEAVE',
      };
    case 'solar':
      return {
        imgFilter: 'saturate(1.38) contrast(1.16) sepia(0.28) brightness(1.04)',
        tintOverlay: 'radial-gradient(circle at 75% 20%, rgba(250,204,21,0.34), rgba(234,88,12,0.14) 55%, transparent 80%)',
        tintBlend: 'screen',
        badge: 'SOLAR',
      };
    case 'battle':
      return {
        imgFilter: 'contrast(1.34) saturate(0.82) sepia(0.18) brightness(0.88)',
        tintOverlay: 'radial-gradient(circle at 50% 50%, transparent 40%, rgba(142,15,10,0.45) 100%)',
        tintBlend: 'multiply',
        badge: 'BATTLE-WORN',
      };
    case 'armored':
      return {
        imgFilter: 'contrast(1.22) saturate(1.12) brightness(0.98)',
        tintOverlay: 'linear-gradient(135deg, rgba(255,255,255,0.16) 0%, transparent 45%, rgba(0,0,0,0.35) 100%)',
        tintBlend: 'overlay',
        badge: 'ARMORED',
      };
    case 'cosmic':
      return {
        imgFilter: 'saturate(1.28) contrast(1.22) hue-rotate(-14deg)',
        tintOverlay: 'radial-gradient(circle at 30% 20%, rgba(168,85,247,0.34), rgba(56,189,248,0.18) 50%, rgba(11,11,16,0.45) 100%)',
        tintBlend: 'screen',
        badge: 'COSMIC',
      };
    default:
      return {
        imgFilter: 'none',
        tintOverlay: 'none',
        tintBlend: 'normal',
        badge: 'CANON',
      };
  }
}

export function SuitPreviewStage({
  character,
  suit,
  styleMod = 'default',
  auraMod = 'none',
  accentColor,
  equipped = false,
  priority = false,
  showHud = true,
  className = '',
}: {
  character: Character;
  suit: Suit;
  styleMod?: SuitStyleMod;
  auraMod?: SuitAuraMod;
  accentColor?: string;
  equipped?: boolean;
  priority?: boolean;
  showHud?: boolean;
  className?: string;
}) {
  const accent = accentColor || suit.color || character.accent || '#FF2A1F';
  const isStudioRender = Boolean(suit.imageUrl && suit.imageUrl.startsWith('/suits/'));
  const treatment = resolveVisualTreatment(styleMod, suit.finish, suit.name, isStudioRender);
  const [scanKey, setScanKey] = useState(0);

  // Trigger a crisp materialization sweep whenever suit or style changes
  useEffect(() => {
    setScanKey(k => k + 1);
  }, [suit.id, styleMod, auraMod, accent]);

  return (
    <div className={`brackets relative border border-paper/20 bg-ink-2 p-2.5 sm:p-3 ${className}`}>
      <i className="b tl" style={{ color: accent }} />
      <i className="b tr" style={{ color: accent }} />
      <i className="b bl" style={{ color: accent }} />
      <i className="b br" style={{ color: accent }} />

      <div className="relative aspect-[3/4] w-full overflow-hidden bg-ink">
        {/* Suit colorway rim glow */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 z-10 opacity-45 transition-opacity duration-500"
          style={{
            background: `radial-gradient(circle at 72% 20%, ${accent}66 0%, ${accent}16 42%, transparent 68%)`,
          }}
        />

        {/* Character / Suit artwork with live shader filter */}
        <div
          className="h-full w-full transition-[filter] duration-300"
          style={{ filter: treatment.imgFilter }}
        >
          <Art
            src={suit.imageUrl || character.imageUrl}
            alt={`${character.name} — ${suit.name}`}
            w={1000}
            priority={priority}
            accent={accent}
            label={character.avatar}
            className="h-full w-full"
          />
        </div>

        {/* Style tint overlay */}
        {treatment.tintOverlay !== 'none' && (
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 z-10"
            style={{ background: treatment.tintOverlay, mixBlendMode: treatment.tintBlend }}
          />
        )}

        {/* Hybrid Aura / FX overlays */}
        {auraMod === 'energy' && (
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 z-20"
            style={{
              boxShadow: `inset 0 0 42px ${accent}99, inset 0 0 12px ${accent}`,
            }}
          />
        )}
        {auraMod === 'web' && (
          <div
            aria-hidden
            className="tex-web pointer-events-none absolute inset-0 z-20 opacity-25"
            style={{ color: accent }}
          />
        )}
        {auraMod === 'cosmic' && (
          <div
            aria-hidden
            className="tex-stars pointer-events-none absolute inset-0 z-20 opacity-65"
            style={{ color: '#fff' }}
          />
        )}
        {auraMod === 'ember' && (
          <div
            aria-hidden
            className="tex-flame pointer-events-none absolute inset-0 z-20 opacity-35"
            style={{ color: accent }}
          />
        )}
        {auraMod === 'scanline' && (
          <div
            aria-hidden
            className="tex-scan pointer-events-none absolute inset-0 z-20 opacity-30"
            style={{ color: accent }}
          />
        )}

        {/* Materialization scan sweep on suit swap */}
        {scanKey > 1 && (
          <div
            key={scanKey}
            aria-hidden
            className="suit-scan-line pointer-events-none absolute inset-x-0 top-0 z-30 h-1/2"
            style={{
              background: `linear-gradient(180deg, transparent 0%, ${accent}55 82%, #ffffffcc 100%)`,
              borderBottom: `2px solid ${accent}`,
            }}
          />
        )}

        {/* Bottom editorial gradient */}
        <div className="pointer-events-none absolute inset-0 z-20 bg-gradient-to-t from-ink/90 via-ink/15 to-ink/35" />

        {/* Live HUD */}
        {showHud && (
          <>
            <div data-depth="0.4" className="absolute left-3.5 right-3.5 top-3.5 z-30 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="t-mono bg-ink/85 px-2.5 py-1 text-paper/90">
                  {treatment.badge}
                </span>
                {auraMod !== 'none' && (
                  <span className="t-mono border px-2 py-0.5 text-[9px]" style={{ borderColor: `${accent}99`, color: accent, background: 'rgba(11,11,12,0.8)' }}>
                    FX: {auraMod}
                  </span>
                )}
              </div>
              {equipped && (
                <span
                  className="t-mono flex items-center gap-1.5 px-2.5 py-1 text-white"
                  style={{ backgroundColor: accent }}
                >
                  <span>✓</span>
                  <span>EQUIPPED</span>
                </span>
              )}
            </div>

            <div data-depth="0.6" className="absolute bottom-4 left-4 right-4 z-30">
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 border border-paper/40" style={{ backgroundColor: accent }} />
                <span className="t-mono text-paper/70">{suit.era}</span>
              </div>
              <h3 className="t-mega mt-1 text-3xl text-paper sm:text-4xl">{suit.name}</h3>
              {suit.suitPower && (
                <p className="t-mono mt-1.5" style={{ color: accent }}>
                  SUIT POWER // {suit.suitPower}
                </p>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
