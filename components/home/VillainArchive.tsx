'use client';
import Link from 'next/link';
import { useState } from 'react';
import { resolve, threatOf, villains } from '../../lib/archive';
import { Art } from '../Art';
import { RevealText } from '../motion/Split';

const FEATURED_VILLAINS = [
  'victor-von-doom',
  'magneto',
  'thanos',
  'norman-osborn',
  'ultron',
  'kang',
  'knull',
  'loki',
];

export function VillainArchive() {
  const list = FEATURED_VILLAINS.map(id => resolve(id)).filter((c): c is NonNullable<typeof c> => Boolean(c));
  const [selected, setSelected] = useState(0);
  const current = list[selected] || villains[0];
  const threat = current ? threatOf(current) : 5;

  return (
    <section className="ground-blood relative overflow-hidden border-b border-signal/20 py-24 md:py-36">
      <div className="tex-scan pointer-events-none absolute inset-0 text-signal opacity-[0.06]" />
      <div
        aria-hidden
        className="pointer-events-none absolute -right-24 top-1/4 h-[620px] w-[620px] rounded-full opacity-30"
        style={{ background: 'radial-gradient(circle, rgba(255,42,31,0.55) 0%, rgba(255,42,31,0.12) 45%, transparent 70%)' }}
      />

      <div className="shell relative">
        <div className="grid gap-8 pb-12 md:grid-cols-[1fr_auto] md:items-end">
          <div>
            <div className="flex items-center gap-3">
              <span className="live-dot" />
              <span className="t-mono text-signal">Chapter 03 // Restricted Vault</span>
            </div>
            <RevealText
              as="h2"
              text="THE VILLAIN ARCHIVE."
              mode="chars"
              className="t-mega mt-4 text-[clamp(3.4rem,9.2vw,9rem)] leading-[0.8] text-paper"
            />
          </div>
          <Link href="/villains" className="btn-x border-signal text-paper">
            <span>Enter Restricted Vault ({villains.length})</span>
            <span className="arrow">→</span>
          </Link>
        </div>

        {/* Interactive selector strip */}
        <div className="no-scrollbar flex gap-2 overflow-x-auto border-y border-signal/20 py-4">
          {list.map((v, i) => (
            <button
              key={v.id}
              type="button"
              onClick={() => setSelected(i)}
              className={`t-mono shrink-0 border px-4 py-2.5 transition-all duration-300 ${
                selected === i
                  ? 'border-signal bg-signal text-white'
                  : 'border-signal/25 text-paper/65 hover:border-signal hover:text-paper'
              }`}
            >
              {String(i + 1).padStart(2, '0')} · {v.name}
            </button>
          ))}
        </div>

        {current && (
          <div className="mt-10 grid gap-8 lg:grid-cols-[0.95fr_1.05fr] lg:items-stretch">
            <Link
              href={`/characters/${current.slug}`}
              data-cursor="view"
              data-cursor-label="Dossier"
              className="group relative min-h-[420px] overflow-hidden border border-signal/30 bg-ink md:min-h-[540px]"
            >
              <Art
                src={current.imageUrl}
                alt={current.name}
                w={900}
                accent="#FF2A1F"
                label={current.avatar}
                className="h-full w-full"
                imgClassName="contrast-125 grayscale-[35%] transition-all duration-700 ease-expo group-hover:scale-105 group-hover:grayscale-0"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0d0302] via-transparent to-[#0d0302]/40" />
              <div className="absolute left-5 top-5 flex items-center gap-3">
                <span className="t-mono bg-signal px-2.5 py-1 text-white">THREAT CLASS {threat}/5</span>
                <span className="t-mono bg-ink/85 px-2.5 py-1 text-paper/80">EARTH-{current.universe}</span>
              </div>
              <div className="absolute bottom-5 left-5 right-5">
                <span className="t-mono text-signal">{current.firstAppearance}</span>
                <h3 className="t-mega mt-1 text-5xl text-paper md:text-7xl">{current.name}</h3>
              </div>
            </Link>

            <div className="flex flex-col justify-between border border-signal/20 bg-ink/70 p-6 md:p-10">
              <div>
                <div className="flex items-center justify-between border-b border-signal/20 pb-4">
                  <span className="t-mono text-signal">Adversary Profile</span>
                  <span className="t-mono text-paper/45">{current.franchise || 'Marvel Prime'}</span>
                </div>

                <p className="t-serif mt-8 text-3xl leading-snug text-paper md:text-4xl">
                  &ldquo;{current.intro}&rdquo;
                </p>

                <div className="mt-8 grid gap-6 border-t border-signal/15 pt-6 sm:grid-cols-2">
                  <div>
                    <span className="t-mono text-paper/40">Primary Capabilities</span>
                    <p className="t-body mt-2 text-sm text-paper/80">
                      {current.powers.map(p => p.name).join(' · ')}
                    </p>
                  </div>
                  <div>
                    <span className="t-mono text-paper/40">Known Vulnerabilities</span>
                    <p className="t-body mt-2 text-sm text-paper/70">
                      {current.weaknesses || 'Continuity-dependent tactical limits.'}
                    </p>
                  </div>
                </div>

                <div className="mt-8">
                  <div className="flex items-center justify-between">
                    <span className="t-mono text-paper/45">Threat Index</span>
                    <span className="t-mono text-signal">{threat * 20}%</span>
                  </div>
                  <div className="mt-2.5 grid grid-cols-5 gap-1.5">
                    {Array.from({ length: 5 }).map((_, idx) => (
                      <div
                        key={idx}
                        className={`h-2 ${idx < threat ? 'bg-signal' : 'bg-paper/10'}`}
                      />
                    ))}
                  </div>
                </div>
              </div>

              <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-signal/20 pt-6">
                <span className="t-mono text-paper/45">Created by {current.creator}</span>
                <Link href={`/characters/${current.slug}`} className="btn-x bg-signal text-white border-signal">
                  <span>Inspect Full Dossier</span>
                  <span className="arrow">→</span>
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
