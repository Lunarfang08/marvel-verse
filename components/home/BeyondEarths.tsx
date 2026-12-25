'use client';
import Link from 'next/link';
import { useState } from 'react';
import { paletteFor, residentsOf } from '../../lib/archive';
import { universes } from '../../lib/data';
import { Art } from '../Art';
import { RevealText } from '../motion/Split';

export function BeyondEarths() {
  const [activeId, setActiveId] = useState(universes[0].id);
  const current = universes.find(u => u.id === activeId) || universes[0];
  const palette = paletteFor(current.id);
  const residents = residentsOf(current).slice(0, 4);

  return (
    <section
      className="relative overflow-hidden border-b border-black/15 py-24 transition-colors duration-700 ease-expo md:py-36"
      style={{ backgroundColor: palette.bg, color: palette.fg }}
    >
      <div className="halftone pointer-events-none absolute inset-0 opacity-[0.06]" style={{ color: palette.fg }} />

      <div className="shell relative">
        <div className="flex flex-wrap items-end justify-between gap-8 pb-10">
          <div>
            <span className="t-mono" style={{ color: palette.accent }}>
              Chapter 05 // Beyond Earth-616
            </span>
            <RevealText
              as="h2"
              text="SHIFT THE COORDINATE."
              mode="words"
              className="t-mega mt-4 text-[clamp(3.2rem,8.8vw,8.6rem)] leading-[0.82]"
            />
          </div>
          <Link
            href={`/portal#${current.id}`}
            className="btn-x"
            style={{ borderColor: palette.fg, color: palette.fg }}
          >
            <span>Open Full Portal</span>
            <span className="arrow">→</span>
          </Link>
        </div>

        {/* Coordinate selector pills */}
        <div className="flex flex-wrap gap-2 border-y py-5" style={{ borderColor: `${palette.fg}24` }}>
          {universes.map(u => {
            const on = u.id === current.id;
            return (
              <button
                key={u.id}
                type="button"
                onClick={() => setActiveId(u.id)}
                className="t-mono border px-3.5 py-2 transition-all duration-300"
                style={{
                  borderColor: on ? palette.accent : `${palette.fg}33`,
                  backgroundColor: on ? palette.accent : 'transparent',
                  color: on ? '#fff' : palette.fg,
                }}
              >
                {u.designation}
              </button>
            );
          })}
        </div>

        {/* Live morphing dimension canvas */}
        <div className="mt-12 grid gap-10 lg:grid-cols-[0.95fr_1.05fr] lg:items-end">
          <div>
            <div className="flex items-center gap-3">
              <span className="t-mono" style={{ color: palette.accent }}>{current.designation}</span>
              <span className="t-mono opacity-55">/ {palette.mood}</span>
            </div>
            <h3 className="t-mega mt-3 text-[clamp(3.2rem,7.2vw,6.8rem)] leading-[0.82]">{current.name}</h3>
            <p className="t-serif mt-6 max-w-xl text-2xl leading-snug opacity-85 md:text-3xl">{current.blurb}</p>

            <div className="mt-8 flex flex-wrap gap-2">
              {current.traits.map(t => (
                <span
                  key={t}
                  className="t-mono border px-3 py-1.5"
                  style={{ borderColor: `${palette.fg}30` }}
                >
                  {t}
                </span>
              ))}
            </div>

            <div className="mt-10 flex flex-wrap gap-4">
              <Link
                href={`/portal#${current.id}`}
                className="btn-x"
                style={{ borderColor: palette.accent, backgroundColor: palette.accent, color: '#fff' }}
              >
                <span>Jump to {current.designation}</span>
                <span className="arrow">→</span>
              </Link>
              <Link
                href="/compare"
                className="t-mono u-link self-center opacity-75 hover:opacity-100"
              >
                Compare variants ↗
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            {residents.map(c => (
              <Link
                key={c.id}
                href={`/characters/${c.slug}`}
                data-cursor="open"
                data-cursor-label="Enter"
                className="group relative aspect-[3/4] overflow-hidden border transition-transform duration-500 ease-expo hover:-translate-y-1.5"
                style={{ borderColor: `${palette.fg}28` }}
              >
                <Art
                  src={c.imageUrl}
                  alt={c.name}
                  w={640}
                  accent={palette.accent}
                  label={c.avatar}
                  className="h-full w-full"
                  imgClassName="transition-transform duration-700 ease-expo group-hover:scale-105"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-transparent to-transparent" />
                <div className="absolute bottom-3 left-3 right-3 text-white">
                  <span className="t-mono text-white/65">{c.identity}</span>
                  <p className="t-display mt-0.5 text-2xl leading-none">{c.name}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
