'use client';
import Link from 'next/link';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Connection, pad, Theme } from '../../lib/archive';
import { recordVisit, useEquippedLoadout } from '../../lib/personal';
import type { Character, Storyline } from '../../lib/types';
import { Art } from '../Art';
import { FavoriteButton } from '../FavoriteButton';
import { gsap } from '../motion/gsap';
import { useIsoLayoutEffect } from '../motion/hooks';
import { Tilt } from '../motion/Magnetic';
import { RevealText, Split } from '../motion/Split';
import { SuitLocker } from '../SuitLocker';
import { SuitPreviewStage } from '../SuitPreviewStage';

const TEX_CLASS: Record<Theme['texture'], string> = {
  web: 'tex-web',
  halftone: 'halftone-lg',
  grid: 'tex-grid',
  stars: 'tex-stars',
  scan: 'tex-scan',
  flame: 'tex-flame',
  lines: 'tex-lines',
};

export function CharacterExhibition({
  character: c,
  theme,
  connections,
  stories,
  prev,
  next,
  index,
  total,
}: {
  character: Character;
  theme: Theme;
  connections: Connection[];
  stories: Storyline[];
  prev: Character;
  next: Character;
  index: number;
  total: number;
}) {
  const heroRef = useRef<HTMLElement>(null);
  const [activePower, setActivePower] = useState(0);
  const [netFilter, setNetFilter] = useState<'all' | 'ally' | 'enemy' | 'variant' | 'team'>('all');
  const equippedLoadout = useEquippedLoadout(c.id);

  useEffect(() => {
    recordVisit(c.id);
  }, [c.id]);

  useIsoLayoutEffect(() => {
    const el = heroRef.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        el.querySelectorAll('.char-title .split-char'),
        { yPercent: 118, rotate: 4 },
        { yPercent: 0, rotate: 0, duration: 1.15, ease: 'expo.out', stagger: 0.022, delay: 0.1 },
      );
      gsap.fromTo(
        el.querySelectorAll('[data-ex-fade]'),
        { y: 24, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.9, ease: 'expo.out', stagger: 0.07, delay: 0.25 },
      );
    }, el);
    return () => ctx.revert();
  }, [c.id]);

  const filteredConnections = useMemo(() => {
    if (netFilter === 'all') return connections;
    if (netFilter === 'variant') return connections.filter(x => ['variant', 'clone', 'successor'].includes(x.kind));
    return connections.filter(x => x.kind === netFilter);
  }, [connections, netFilter]);

  const currentPower = c.powers[activePower] || c.powers[0];
  const equippedSuit = (equippedLoadout && c.suits.find(s => s.id === equippedLoadout.suitId)) || c.suits[0];
  const accent = equippedLoadout?.accent || (equippedLoadout ? equippedSuit?.color : undefined) || theme.accent;

  return (
    <main style={{ '--accent': accent } as React.CSSProperties}>
      {/* ACT I — CINEMATIC OPENING EXHIBITION */}
      <section
        ref={heroRef}
        className={`${theme.dark ? 'ground-blood' : 'ground-ink'} relative min-h-[100svh] overflow-hidden border-b border-paper/15 pt-[calc(var(--nav-h)+28px)] pb-16`}
      >
        <div
          aria-hidden
          className={`pointer-events-none absolute inset-0 opacity-[0.06] ${TEX_CLASS[theme.texture]}`}
          style={{ color: accent }}
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -right-32 top-0 h-[660px] w-[660px] rounded-full opacity-30"
          style={{ background: `radial-gradient(circle, ${accent}88 0%, ${accent}18 45%, transparent 70%)` }}
        />

        <div className="shell relative">
          {/* Top breadcrumb & archive index */}
          <div data-ex-fade className="flex flex-wrap items-center justify-between gap-4 border-b border-paper/15 pb-5">
            <div className="flex items-center gap-3">
              <Link href="/characters" className="t-mono text-paper/55 transition-colors hover:text-paper">
                ← Archive
              </Link>
              <span className="t-mono text-paper/25">/</span>
              <span className="t-mono" style={{ color: accent }}>{c.eyebrow}</span>
            </div>
            <div className="flex items-center gap-3">
              <span className="t-mono text-paper/45">FILE {pad(index + 1)} / {pad(total)}</span>
              <FavoriteButton id={c.id} name={c.name} />
            </div>
          </div>

          <div className="mt-10 grid gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:items-end">
            <div>
              <div data-ex-fade className="flex flex-wrap items-center gap-3">
                <span className="t-mono border px-3 py-1" style={{ borderColor: `${accent}88`, color: accent }}>
                  Earth-{c.universe}
                </span>
                <span className="t-mono border border-paper/20 px-3 py-1 text-paper/70">{c.alignment}</span>
                <span className="t-mono text-paper/45">{theme.label}</span>
              </div>

              <h1 className="char-title t-mega mt-6 text-[clamp(4rem,11.5vw,11.5rem)] leading-[0.78]">
                <Split text={c.name} mode="chars" />
              </h1>

              <p data-ex-fade className="t-serif mt-6 max-w-xl text-2xl leading-snug text-paper/85 md:text-3xl">
                {c.intro}
              </p>

              {c.quote && (
                <blockquote
                  data-ex-fade
                  className="mt-6 border-l-2 pl-5 text-sm italic text-paper/60"
                  style={{ borderColor: accent }}
                >
                  &ldquo;{c.quote}&rdquo;
                </blockquote>
              )}

              <div data-ex-fade className="mt-8 flex flex-wrap gap-2">
                {c.tags.map(t => (
                  <span key={t} className="t-mono border border-paper/15 px-3 py-1.5 text-paper/60">
                    #{t}
                  </span>
                ))}
              </div>

              <div data-ex-fade className="mt-9 flex flex-wrap items-center gap-4">
                <a
                  href="#suits"
                  className="btn-x text-white"
                  style={{ borderColor: accent, backgroundColor: accent }}
                >
                  <span>Suit Locker ({c.suits.length})</span>
                  <span className="arrow">↓</span>
                </a>
                <Link href={`/variants/${c.slug}`} className="btn-x">
                  <span>Open Variant File</span>
                  <span className="arrow">→</span>
                </Link>
                <Link href={`/compare?a=${c.id}`} className="t-mono u-link text-paper/70 hover:text-paper">
                  Compare Reality ↗
                </Link>
              </div>
            </div>

            {/* Dominant Artwork Monolith — live reflects equipped suit & customizer loadout */}
            <div data-ex-fade>
              <Tilt max={7}>
                {equippedLoadout && equippedSuit ? (
                  <SuitPreviewStage
                    character={c}
                    suit={equippedSuit}
                    styleMod={equippedLoadout.style}
                    auraMod={equippedLoadout.aura}
                    accentColor={accent}
                    equipped
                    priority
                  />
                ) : (
                  <div className="brackets relative border border-paper/20 bg-ink-2 p-3">
                    <i className="b tl" style={{ color: accent }} />
                    <i className="b tr" style={{ color: accent }} />
                    <i className="b bl" style={{ color: accent }} />
                    <i className="b br" style={{ color: accent }} />

                    <div className="relative aspect-[3/4] w-full overflow-hidden bg-ink">
                      <Art
                        src={c.imageUrl}
                        alt={`${c.name} exhibition artwork`}
                        w={1100}
                        priority
                        accent={accent}
                        label={c.avatar}
                        className="h-full w-full"
                      />
                      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink/85 via-transparent to-transparent" />
                      <div data-depth="0.4" className="absolute left-4 top-4 bg-ink/80 px-2.5 py-1">
                        <span className="t-mono text-paper/75">{c.imageCredit || 'Marvel Archive Plate'}</span>
                      </div>
                      <div data-depth="0.6" className="absolute bottom-4 left-4 right-4 grid grid-cols-2 gap-4 border-t border-paper/20 pt-3">
                        <div>
                          <span className="t-mono text-paper/45">Identity</span>
                          <p className="mt-0.5 text-sm font-semibold text-paper">{c.identity}</p>
                        </div>
                        <div>
                          <span className="t-mono text-paper/45">Debut</span>
                          <p className="mt-0.5 text-sm text-paper/85">{c.firstAppearance}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </Tilt>
            </div>
          </div>

          {/* Chapter jump bar */}
          <nav aria-label="Exhibition sections" className="no-scrollbar mt-12 flex gap-6 overflow-x-auto border-t border-paper/15 pt-5">
            {[
              ['#biography', '01 Biography'],
              ['#powers', '02 Powers'],
              ...(c.suits.length ? [['#suits', '03 Costumes']] : []),
              ['#network', '04 Variants & Web'],
              ['#timeline', '05 Timeline'],
            ].map(([href, label]) => (
              <a key={href} href={href} className="t-mono u-link shrink-0 text-paper/60 hover:text-paper">
                {label}
              </a>
            ))}
          </nav>
        </div>
      </section>

      {/* ACT II — EDITORIAL BIOGRAPHY & FIELD NOTES */}
      <section id="biography" className="ground-paper relative border-b border-ink/15 py-20 md:py-32">
        <div className="halftone pointer-events-none absolute inset-0 text-ink opacity-[0.04]" />
        <div className="shell relative">
          <div className="grid gap-12 lg:grid-cols-[0.75fr_1.25fr]">
            <div>
              <span className="t-mono" style={{ color: accent }}>01 // Canon Detective</span>
              <RevealText
                as="h2"
                text="A LIFE IN PANELS."
                mode="words"
                className="t-mega mt-4 text-[clamp(3.2rem,7.5vw,7rem)] leading-[0.82] text-ink"
              />
              <p className="t-serif-i mt-6 text-2xl text-ink/60">{theme.motto}</p>
            </div>

            <div>
              {c.biography.split('\n\n').map((para, pIdx) => (
                <p
                  key={pIdx}
                  className={
                    pIdx === 0
                      ? 't-serif text-3xl leading-[1.25] text-ink md:text-4xl'
                      : 't-body mt-6 text-base leading-7 text-ink/80 md:text-lg md:leading-8'
                  }
                >
                  {para}
                </p>
              ))}

              <div className="mt-12 grid gap-px bg-ink/15 sm:grid-cols-2">
                <div className="bg-paper p-5">
                  <span className="t-mono text-ink/45">Created By</span>
                  <p className="mt-2 font-medium text-ink">{c.creator}</p>
                </div>
                <div className="bg-paper p-5">
                  <span className="t-mono text-ink/45">Continuity</span>
                  <p className="mt-2 font-medium text-ink">
                    {c.universe === '616' ? 'Established / Earth-616' : `Alternate / Earth-${c.universe}`}
                  </p>
                </div>
                <div className="bg-paper p-5">
                  <span className="t-mono text-ink/45">Classification</span>
                  <p className="mt-2 text-sm text-ink/80">{c.classification}</p>
                </div>
                <div className="bg-paper p-5">
                  <span className="t-mono text-ink/45">Affiliations</span>
                  <p className="mt-2 text-sm text-ink/80">
                    {c.affiliations?.length ? c.affiliations.join(' · ') : c.franchise || 'Spider-Verse'}
                  </p>
                </div>
                <div className="bg-paper p-5">
                  <span className="t-mono text-ink/45">Known Limits</span>
                  <p className="mt-2 text-sm leading-6 text-ink/75">
                    {c.weaknesses || 'Limitations shift across comic eras and writers.'}
                  </p>
                </div>
                <div className="bg-paper p-5">
                  <span className="t-mono text-ink/45">Equipment & Notes</span>
                  <p className="mt-2 text-sm leading-6 text-ink/75">
                    {c.equipment?.length ? c.equipment.join(', ') : c.continuityNote || `Earth-${c.universe} primary record.`}
                  </p>
                </div>
              </div>

              {c.sources.length > 0 && (
                <div className="mt-8 flex flex-wrap gap-2">
                  {c.sources.map(s => (
                    <a
                      key={s.url}
                      href={s.url}
                      target="_blank"
                      rel="noreferrer"
                      className="t-mono border border-ink/25 px-3 py-2 text-ink/70 transition-colors hover:border-signal hover:text-signal"
                    >
                      Source: {s.label} ↗
                    </a>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ACT III — INTERACTIVE POWERS MATRIX */}
      <section id="powers" className="ground-ink relative border-b border-paper/10 py-20 md:py-32">
        <div className="shell">
          <div className="flex flex-wrap items-end justify-between gap-6 pb-12">
            <div>
              <span className="t-mono" style={{ color: accent }}>02 // Abilities & Telemetry</span>
              <RevealText
                as="h2"
                text="WHAT THEY CAN DO."
                mode="chars"
                className="t-mega mt-3 text-[clamp(3rem,7.8vw,7.4rem)] leading-[0.82]"
              />
            </div>
            <span className="t-mono text-paper/45">Select a capability to inspect tactical detail</span>
          </div>

          <div className="grid gap-8 lg:grid-cols-[0.9fr_1.1fr]">
            <div className="divide-y divide-paper/12 border-y border-paper/12">
              {c.powers.map((p, i) => {
                const on = i === activePower;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setActivePower(i)}
                    className={`group flex w-full flex-col gap-3 py-5 text-left transition-all duration-300 ${
                      on ? 'pl-4 text-paper' : 'text-paper/55 hover:pl-2 hover:text-paper'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-4">
                      <span className="t-display text-3xl leading-none md:text-4xl">{p.name}</span>
                      <span className="t-mono" style={{ color: on ? accent : undefined }}>{p.rating}%</span>
                    </div>
                    <div className="h-1 w-full bg-paper/10">
                      <div
                        className="h-full transition-all duration-700 ease-expo"
                        style={{ width: `${p.rating}%`, backgroundColor: on ? accent : 'rgba(236,230,218,0.35)' }}
                      />
                    </div>
                  </button>
                );
              })}
            </div>

            {currentPower && (
              <div className="flex flex-col justify-between border border-paper/15 bg-ink-2 p-7 md:p-10">
                <div>
                  <div className="flex items-center justify-between border-b border-paper/15 pb-4">
                    <span className="t-mono" style={{ color: accent }}>ACTIVE READOUT</span>
                    <span className="t-mono text-paper/45">RATING {currentPower.rating} / 100</span>
                  </div>
                  <h3 className="t-mega mt-6 text-4xl text-paper sm:text-6xl">{currentPower.name}</h3>
                  <p className="t-serif mt-5 text-2xl leading-snug text-paper/85 md:text-3xl">{currentPower.summary}</p>
                  <p className="t-body mt-5 text-sm leading-7 text-paper/60 md:text-base">{currentPower.detail}</p>
                </div>
                <div className="mt-8 border-t border-paper/15 pt-5">
                  <span className="t-mono text-paper/40">Provenance: {currentPower.source.label}</span>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ACT IV — INTERACTIVE HYBRID SUIT LOCKER */}
      {c.suits.length > 0 && (
        <section id="suits" className="ground-ink relative border-b border-paper/10 bg-[#0f0f12] py-20 md:py-32">
          <div className="shell">
            <div className="flex flex-wrap items-end justify-between gap-6 pb-10">
              <div>
                <span className="t-mono" style={{ color: accent }}>03 // Interactive Suit Locker &amp; Wardrobe Lab</span>
                <RevealText
                  as="h2"
                  text="SUIT UP."
                  mode="chars"
                  className="t-mega mt-3 text-[clamp(3rem,7.8vw,7.4rem)] leading-[0.82]"
                />
              </div>
              <Link href="/suits" className="btn-x">
                <span>Full Suit Museum</span>
                <span className="arrow">→</span>
              </Link>
            </div>

            <SuitLocker character={c} />
          </div>
        </section>
      )}

      {/* ACT V — VARIANTS & INTERACTIVE RELATIONSHIP NETWORK */}
      <section id="network" className="ground-paper relative border-b border-ink/15 py-20 md:py-32">
        <div className="shell">
          <div className="flex flex-wrap items-end justify-between gap-6 pb-10">
            <div>
              <span className="t-mono" style={{ color: accent }}>04 // Multiverse Web</span>
              <RevealText
                as="h2"
                text="VARIANTS & CONNECTIONS."
                mode="words"
                className="t-mega mt-3 text-[clamp(3rem,7.8vw,7.4rem)] leading-[0.82] text-ink"
              />
            </div>
            <div className="flex flex-wrap gap-2">
              {(['all', 'variant', 'ally', 'enemy', 'team'] as const).map(f => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setNetFilter(f)}
                  className={`t-mono border px-3 py-1.5 transition-colors ${
                    netFilter === f
                      ? 'border-ink bg-ink text-paper'
                      : 'border-ink/25 text-ink/70 hover:border-ink hover:text-ink'
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>

          {/* Interactive SVG Constellation + Variant Branch */}
          {filteredConnections.length > 0 ? (
            <div className="grid gap-10 lg:grid-cols-[0.95fr_1.05fr] lg:items-center">
              <div className="relative aspect-square w-full max-w-[520px] border border-ink/15 bg-paper-2 p-4">
                <svg viewBox="0 0 400 400" className="h-full w-full" role="img" aria-label={`Relationship network for ${c.name}`}>
                  <circle cx="200" cy="200" r="145" fill="none" stroke="rgba(11,11,12,0.14)" strokeDasharray="3 6" />
                  <circle cx="200" cy="200" r="85" fill="none" stroke="rgba(11,11,12,0.1)" />
                  {filteredConnections.slice(0, 8).map((conn, idx, arr) => {
                    const angle = (idx / arr.length) * Math.PI * 2 - Math.PI / 2;
                    const x = 200 + Math.cos(angle) * 145;
                    const y = 200 + Math.sin(angle) * 145;
                    return (
                      <g key={`${conn.name}-${idx}`}>
                        <line x1="200" y1="200" x2={x} y2={y} stroke={conn.kind === 'enemy' ? '#FF2A1F' : 'rgba(11,11,12,0.28)'} strokeWidth="1.2" />
                        <circle cx={x} cy={y} r="7" fill={conn.kind === 'enemy' ? '#FF2A1F' : '#0B0B0C'} />
                        <text
                          x={x}
                          y={y + (y < 200 ? -14 : 20)}
                          textAnchor="middle"
                          className="fill-ink text-[10px] font-semibold uppercase"
                        >
                          {conn.name}
                        </text>
                      </g>
                    );
                  })}
                  <circle cx="200" cy="200" r="34" fill={accent} />
                  <text x="200" y="204" textAnchor="middle" className="fill-white text-[12px] font-bold uppercase">
                    {c.avatar}
                  </text>
                </svg>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                {filteredConnections.map((conn, idx) =>
                  conn.character ? (
                    <Link
                      key={`${conn.name}-${idx}`}
                      href={`/characters/${conn.character.slug}`}
                      data-cursor="open"
                      data-cursor-label="Jump"
                      className="group flex items-center gap-4 border border-ink/15 bg-paper p-3.5 transition-all duration-300 hover:border-ink hover:bg-ink hover:text-paper"
                    >
                      <div className="h-16 w-14 shrink-0 overflow-hidden bg-ink">
                        <Art src={conn.character.imageUrl} alt={conn.name} w={200} accent={conn.character.accent} label={conn.character.avatar} className="h-full w-full" />
                      </div>
                      <div className="min-w-0">
                        <span className="t-mono text-signal">{conn.label}</span>
                        <p className="t-display mt-0.5 truncate text-2xl leading-none">{conn.name}</p>
                        <span className="t-mono opacity-50">Earth-{conn.character.universe}</span>
                      </div>
                    </Link>
                  ) : (
                    <div key={`${conn.name}-${idx}`} className="border border-ink/15 bg-paper-2 p-4">
                      <span className="t-mono text-signal">{conn.label}</span>
                      <p className="t-display mt-1 text-2xl leading-none text-ink">{conn.name}</p>
                    </div>
                  ),
                )}
              </div>
            </div>
          ) : (
            <p className="t-serif-i text-2xl text-ink/60">No connections recorded under this filter.</p>
          )}

          {c.variants && c.variants.length > 0 && (
            <div className="mt-14 border-t border-ink/15 pt-10">
              <span className="t-mono text-signal">Documented Variants & Successors</span>
              <div className="mt-5 grid gap-4 md:grid-cols-2">
                {c.variants.map((v, i) => (
                  <div key={v} className="flex items-start gap-4 border border-ink/15 bg-paper p-5">
                    <span className="t-mono text-signal">{pad(i + 1, 2)}</span>
                    <p className="t-body text-sm text-ink/85">{v}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* ACT VI — COMIC TIMELINE & NEXT EXHIBITION */}
      <section id="timeline" className="ground-ink relative py-20 md:py-32">
        <div className="shell">
          <div className="grid gap-12 lg:grid-cols-[0.75fr_1.25fr]">
            <div>
              <span className="t-mono" style={{ color: accent }}>05 // Chronology</span>
              <RevealText
                as="h2"
                text="THE PUBLISHED RECORD."
                mode="words"
                className="t-mega mt-3 text-[clamp(3rem,7.2vw,6.8rem)] leading-[0.82]"
              />
              {stories.length > 0 && (
                <div className="mt-8">
                  <span className="t-mono text-paper/45">Major Storylines</span>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {stories.map(s => (
                      <Link key={s.id} href={`/stories/${s.id}`} className="t-mono border border-paper/20 px-3 py-2 text-paper/80 transition-colors hover:border-signal hover:text-signal">
                        {s.title} ({s.year}) ↗
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="border-l border-paper/15 pl-6 md:pl-10">
              {c.appearances.length > 0 ? (
                c.appearances.map(a => (
                  <div key={`${a.year}-${a.title}`} className="relative border-b border-paper/12 py-7 last:border-b-0">
                    <span
                      aria-hidden
                      className="absolute -left-[29px] top-9 h-2.5 w-2.5 md:-left-[45px]"
                      style={{ backgroundColor: accent }}
                    />
                    <span className="t-mono" style={{ color: accent }}>{a.year} · {a.type}</span>
                    <h3 className="t-display mt-2 text-3xl text-paper md:text-4xl">{a.title}</h3>
                    <p className="t-body mt-2 text-sm text-paper/60">{a.note}</p>
                  </div>
                ))
              ) : (
                <div className="py-7">
                  <span className="t-mono" style={{ color: accent }}>Debut Milestone</span>
                  <h3 className="t-display mt-2 text-4xl text-paper">{c.firstAppearance}</h3>
                  <p className="t-body mt-2 text-sm text-paper/60">Created by {c.creator}. Primary Earth-{c.universe} continuity entry.</p>
                </div>
              )}
            </div>
          </div>

          {/* Prev / Next Exhibition Curtain */}
          <div className="mt-24 grid gap-px border border-paper/15 bg-paper/15 sm:grid-cols-2">
            <Link href={`/characters/${prev.slug}`} className="group bg-ink p-8 transition-colors hover:bg-ink-2">
              <span className="t-mono text-paper/45">← Previous Exhibition</span>
              <p className="t-mega mt-3 text-4xl text-paper transition-colors group-hover:text-signal md:text-5xl">{prev.name}</p>
            </Link>
            <Link href={`/characters/${next.slug}`} className="group bg-ink p-8 text-right transition-colors hover:bg-ink-2">
              <span className="t-mono text-paper/45">Next Exhibition →</span>
              <p className="t-mega mt-3 text-4xl text-paper transition-colors group-hover:text-signal md:text-5xl">{next.name}</p>
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
