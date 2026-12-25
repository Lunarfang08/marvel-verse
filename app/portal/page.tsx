'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Art } from '../../components/Art';
import { RevealText } from '../../components/motion/Split';
import { pad, paletteFor, residentsOf } from '../../lib/archive';
import { universes } from '../../lib/data';

export default function PortalPage() {
  const [selectedId, setSelectedId] = useState(universes[0].id);

  useEffect(() => {
    const hash = window.location.hash.replace('#', '');
    if (hash && universes.some(u => u.id === hash)) setSelectedId(hash);
  }, []);

  const active = universes.find(u => u.id === selectedId) || universes[0];
  const palette = paletteFor(active.id);
  const activeResidents = residentsOf(active);

  return (
    <main
      className="min-h-screen pb-28 pt-[calc(var(--nav-h)+40px)] transition-colors duration-700 ease-expo"
      style={{ backgroundColor: palette.bg, color: palette.fg }}
    >
      <div className="shell">
        <div className="border-b pb-12" style={{ borderColor: `${palette.fg}22` }}>
          <span className="t-mono" style={{ color: palette.accent }}>
            Coordinates // Multiverse Portal · {active.designation}
          </span>
          <RevealText
            as="h1"
            text="EARTHS IN ORBIT."
            mode="chars"
            className="t-mega mt-4 text-[clamp(4rem,13vw,12rem)] leading-[0.78]"
          />
          <p className="t-serif mt-8 max-w-2xl text-2xl leading-snug opacity-80 md:text-3xl">
            The web is not a straight line. Select any coordinate below to shift atmospheric resonance and inspect the residents who survived the incursion.
          </p>
        </div>

        {/* Active Coordinate Spotlight */}
        <section className="mt-12 grid gap-10 border-b pb-16 lg:grid-cols-[0.95fr_1.05fr] lg:items-end" style={{ borderColor: `${palette.fg}22` }}>
          <div>
            <span className="t-mono" style={{ color: palette.accent }}>ACTIVE LOCK · {palette.mood}</span>
            <h2 className="t-mega mt-3 text-[clamp(3.4rem,8vw,7.4rem)] leading-[0.82]">{active.name}</h2>
            <p className="t-body mt-5 max-w-xl text-base opacity-75 md:text-lg">{active.blurb}</p>
            <div className="mt-7 flex flex-wrap gap-2">
              {active.traits.map(t => (
                <span key={t} className="t-mono border px-3 py-1.5" style={{ borderColor: `${palette.fg}33` }}>
                  {t}
                </span>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
            {activeResidents.slice(0, 6).map(c => (
              <Link
                key={c.id}
                href={`/characters/${c.slug}`}
                data-cursor="open"
                data-cursor-label="Enter"
                className="group relative aspect-[3/4] overflow-hidden border"
                style={{ borderColor: `${palette.fg}28` }}
              >
                <Art
                  src={c.imageUrl}
                  alt={c.name}
                  w={500}
                  accent={palette.accent}
                  label={c.avatar}
                  className="h-full w-full"
                  imgClassName="transition-transform duration-700 ease-expo group-hover:scale-105"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-transparent to-transparent" />
                <div className="absolute bottom-3 left-3 right-3 text-white">
                  <p className="t-display text-xl leading-none">{c.name}</p>
                  <span className="t-mono text-[9px] text-white/65">{c.identity}</span>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* All Mapped Realities Grid */}
        <section className="mt-16">
          <div className="mb-8 flex items-center justify-between">
            <span className="t-mono" style={{ color: palette.accent }}>All Mapped Coordinates ({universes.length})</span>
            <span className="t-mono opacity-55">Click any Earth to recalibrate</span>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {universes.map((u, i) => {
              const p = paletteFor(u.id);
              const isOn = u.id === active.id;
              const residents = residentsOf(u);
              return (
                <article
                  id={u.id}
                  key={u.id}
                  onClick={() => setSelectedId(u.id)}
                  className="group cursor-pointer border p-7 transition-all duration-500 ease-expo md:p-9"
                  style={{
                    borderColor: isOn ? palette.accent : `${palette.fg}22`,
                    backgroundColor: isOn ? `${palette.fg}0d` : 'transparent',
                  }}
                >
                  <div className="flex items-center justify-between">
                    <span className="t-mono" style={{ color: p.accent }}>{pad(i + 1, 2)} / {u.designation}</span>
                    <span className="t-mono opacity-55">{residents.length} files</span>
                  </div>
                  <h3 className="t-mega mt-10 text-5xl leading-[0.84] md:text-6xl">{u.name}</h3>
                  <p className="t-body mt-4 max-w-md text-sm opacity-70">{u.blurb}</p>
                  <div className="mt-6 flex flex-wrap gap-2">
                    {u.traits.map(t => (
                      <span key={t} className="t-mono border px-2.5 py-1 text-[9px]" style={{ borderColor: `${palette.fg}28` }}>
                        {t}
                      </span>
                    ))}
                  </div>
                  <div className="mt-7 flex flex-wrap gap-4 border-t pt-4" style={{ borderColor: `${palette.fg}18` }}>
                    {residents.slice(0, 4).map(c => (
                      <Link
                        key={c.id}
                        href={`/characters/${c.slug}`}
                        onClick={e => e.stopPropagation()}
                        className="t-mono u-link"
                        style={{ color: p.accent }}
                      >
                        {c.name} ↗
                      </Link>
                    ))}
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      </div>
    </main>
  );
}
