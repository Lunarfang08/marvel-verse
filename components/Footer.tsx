'use client';
import Link from 'next/link';
import { characters, universes } from '../lib/data';
import { scrollToTarget } from './motion/SmoothScroll';
import { Magnetic } from './motion/Magnetic';
import { openSearch } from './CommandPalette';

const NAV_GROUPS = [
  {
    title: 'Archive',
    links: [
      { href: '/characters', label: 'All Characters' },
      { href: '/villains', label: 'Villain Archive' },
      { href: '/suits', label: 'Suit Museum' },
      { href: '/dossier', label: 'Your Dossier' },
    ],
  },
  {
    title: 'Multiverse',
    links: [
      { href: '/portal', label: 'Multiverse Portal' },
      { href: '/compare', label: 'Variant Collision' },
      { href: '/stories/spider-verse', label: 'Spider-Verse' },
      { href: '/stories/secret-wars-2015', label: 'Secret Wars' },
    ],
  },
  {
    title: 'Prime Coordinates',
    links: [
      { href: '/characters/peter-parker', label: 'Earth-616 · Peter Parker' },
      { href: '/characters/miles-morales', label: 'Earth-1610 · Miles Morales' },
      { href: '/characters/gwen-stacy', label: 'Earth-65 · Gwen Stacy' },
      { href: '/characters/miguel-ohara', label: 'Earth-928 · Miguel O’Hara' },
    ],
  },
];

export function Footer() {
  return (
    <footer className="ground-ink relative overflow-hidden border-t border-paper/15 pt-20 text-paper md:pt-28">
      <div className="halftone pointer-events-none absolute inset-0 text-paper opacity-[0.03]" />

      <div className="shell relative">
        <div className="grid gap-12 pb-16 md:grid-cols-[1.2fr_2fr] md:pb-24">
          <div className="flex flex-col justify-between gap-8">
            <div>
              <div className="flex items-center gap-3">
                <span className="reg text-signal"><i /></span>
                <span className="t-mono text-paper/60">Colophon // Nexus Archive</span>
              </div>
              <p className="t-serif-i mt-6 max-w-md text-3xl leading-snug text-paper/85 md:text-4xl">
                Suspended between every continuity — an editorial field guide to the Marvel multiverse.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <button type="button" onClick={() => openSearch()} className="btn-x">
                <span>Open Search</span>
                <span className="arrow">→</span>
              </button>
              <Magnetic strength={0.25}>
                <button
                  type="button"
                  onClick={() => scrollToTarget(0)}
                  className="t-mono border border-paper/20 px-4 py-4 text-paper/70 transition-colors hover:border-paper hover:text-paper"
                >
                  Back to top ↑
                </button>
              </Magnetic>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-10 sm:grid-cols-3">
            {NAV_GROUPS.map(g => (
              <div key={g.title}>
                <span className="t-mono text-signal">{g.title}</span>
                <ul className="mt-5 space-y-3">
                  {g.links.map(l => (
                    <li key={l.href}>
                      <Link href={l.href} className="u-link text-sm text-paper/75 transition-colors hover:text-paper">
                        {l.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="rule" />

        <div className="flex flex-wrap items-center justify-between gap-4 py-6">
          <span className="t-mono text-paper/45">
            {characters.length} Indexed Files · {universes.length} Mapped Earths · Comics-First Continuity
          </span>
          <span className="t-mono text-paper/40">
            MarvelVerse Edition 002 · Press ⌘K anywhere
          </span>
        </div>

        <div className="select-none overflow-hidden pb-2 pt-4">
          <p className="t-mega whitespace-nowrap text-center text-[17.2vw] leading-[0.76] text-paper/[0.09]">
            MARVEL<span className="text-signal/40">/</span>VERSE
          </p>
        </div>
      </div>
    </footer>
  );
}
