'use client';
import Link from 'next/link';
import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { pad, resolve } from '../../lib/archive';
import { characters } from '../../lib/data';
import { Art } from '../Art';
import { FavoriteButton } from '../FavoriteButton';
import { Tilt } from '../motion/Magnetic';
import { RevealText } from '../motion/Split';

const ROSTER_IDS = [
  'peter-parker',
  'miles-morales',
  'gwen-stacy',
  'tony-stark',
  'logan',
  'storm',
  'wanda-maximoff',
  'stephen-strange',
  'tchalla',
  'miguel-ohara',
];

export function CharacterShowcase() {
  const roster = ROSTER_IDS.map(id => resolve(id)).filter((c): c is NonNullable<typeof c> => Boolean(c));
  const [activeId, setActiveId] = useState(roster[0]?.id || characters[0].id);
  const active = roster.find(c => c.id === activeId) || roster[0];

  return (
    <section className="ground-ink relative border-b border-paper/10 py-24 md:py-36">
      <div className="shell">
        <div className="flex flex-wrap items-end justify-between gap-8 pb-12">
          <div>
            <span className="t-mono text-signal">Chapter 02 // Explore the Characters</span>
            <RevealText
              as="h2"
              text="THE LIVING ROSTER."
              mode="chars"
              className="t-mega mt-4 text-[clamp(3.6rem,9.5vw,9.5rem)] leading-[0.8]"
            />
          </div>
          <div className="flex flex-col items-start gap-4 md:items-end">
            <p className="t-body max-w-sm text-sm text-paper/55 md:text-right">
              Hover or focus any entry to pull its dimensional plate from the vault. Every record preserves comic continuity, powers, suits, and variants.
            </p>
            <Link href="/characters" className="btn-x">
              <span>Browse All {characters.length} Files</span>
              <span className="arrow">→</span>
            </Link>
          </div>
        </div>

        <div className="grid gap-10 border-t border-paper/15 pt-10 lg:grid-cols-[1.15fr_0.85fr] lg:items-start">
          {/* Interactive editorial index */}
          <div className="divide-y divide-paper/10 border-b border-paper/10">
            {roster.map((c, i) => {
              const isCurrent = c.id === active.id;
              return (
                <Link
                  key={c.id}
                  href={`/characters/${c.slug}`}
                  onMouseEnter={() => setActiveId(c.id)}
                  onFocus={() => setActiveId(c.id)}
                  data-cursor="open"
                  data-cursor-label="File"
                  className={`group flex items-baseline justify-between gap-4 py-4 transition-all duration-500 ease-expo md:py-5 ${
                    isCurrent ? 'pl-3 text-paper' : 'text-paper/55 hover:pl-3 hover:text-paper'
                  }`}
                >
                  <div className="flex items-baseline gap-4 md:gap-7">
                    <span className={`t-mono w-8 ${isCurrent ? 'text-signal' : 'text-paper/35'}`}>
                      {pad(i + 1, 2)}
                    </span>
                    <span
                      className="t-display text-[clamp(2rem,4.5vw,4.1rem)] leading-none transition-all duration-500 ease-expo"
                      style={{ fontStretch: isCurrent ? '88%' : '68%' }}
                    >
                      {c.name}
                    </span>
                  </div>
                  <div className="flex shrink-0 items-center gap-4">
                    <span className="t-mono hidden text-paper/45 sm:inline">{c.franchise || 'Spider-Verse'}</span>
                    <span
                      className="t-mono border px-2 py-0.5 text-[9px]"
                      style={{
                        borderColor: isCurrent ? c.accent : 'rgba(236,230,218,0.18)',
                        color: isCurrent ? c.accent : 'rgba(236,230,218,0.5)',
                      }}
                    >
                      E-{c.universe}
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>

          {/* Sticky live exhibition stage */}
          <div className="lg:sticky lg:top-24">
            <Tilt max={6}>
              <div className="brackets relative border border-paper/15 bg-ink-2 p-4 md:p-5">
                <i className="b tl text-signal" /><i className="b tr text-signal" />
                <i className="b bl text-signal" /><i className="b br text-signal" />

                <div className="relative aspect-[4/5] w-full overflow-hidden bg-ink">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={active.id}
                      initial={{ opacity: 0, scale: 1.06 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.98 }}
                      transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
                      className="absolute inset-0"
                    >
                      <Art
                        src={active.imageUrl}
                        alt={active.name}
                        w={900}
                        accent={active.accent}
                        label={active.avatar}
                        className="h-full w-full"
                      />
                    </motion.div>
                  </AnimatePresence>
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink via-ink/20 to-transparent" />

                  <div data-depth="0.4" className="absolute left-4 right-4 top-4 flex items-center justify-between gap-2">
                    <span className="t-mono bg-ink/85 px-2.5 py-1 text-paper">{active.eyebrow}</span>
                    <FavoriteButton id={active.id} name={active.name} compact />
                  </div>

                  <div data-depth="0.6" className="absolute bottom-4 left-4 right-4">
                    <span className="t-mono" style={{ color: active.accent }}>
                      {active.identity} · {active.firstAppearance}
                    </span>
                    <h3 className="t-mega mt-1 text-4xl text-paper sm:text-5xl">{active.name}</h3>
                    <p className="mt-2 line-clamp-2 text-sm text-paper/75">{active.intro}</p>
                    <div className="mt-4 flex flex-wrap items-center gap-3">
                      <Link href={`/characters/${active.slug}`} className="btn-x bg-ink/80">
                        <span>Enter Exhibition</span>
                        <span className="arrow">→</span>
                      </Link>
                      <Link href={`/variants/${active.slug}`} className="t-mono u-link text-paper/75 hover:text-paper">
                        Variants ↗
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            </Tilt>
          </div>
        </div>
      </div>
    </section>
  );
}
