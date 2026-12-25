'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Art } from '../../components/Art';
import { RevealText } from '../../components/motion/Split';
import { characters } from '../../lib/data';

export default function ComparePage() {
  const [a, setA] = useState(characters[0].id);
  const [b, setB] = useState(characters[1].id);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const qa = params.get('a');
    const qb = params.get('b');
    if (qa && characters.some(c => c.id === qa)) setA(qa);
    if (qb && characters.some(c => c.id === qb)) setB(qb);
  }, []);

  const left = characters.find(c => c.id === a) || characters[0];
  const right = characters.find(c => c.id === b) || characters[1];

  const leftAvg = Math.round(left.powers.reduce((s, p) => s + p.rating, 0) / Math.max(1, left.powers.length));
  const rightAvg = Math.round(right.powers.reduce((s, p) => s + p.rating, 0) / Math.max(1, right.powers.length));

  const swap = () => {
    setA(right.id);
    setB(left.id);
  };

  return (
    <main className="ground-ink min-h-screen pb-28 pt-[calc(var(--nav-h)+40px)]">
      <div className="shell">
        <div className="border-b border-paper/15 pb-12">
          <span className="t-mono text-signal">Variant Collision // Side-by-Side Lab</span>
          <RevealText
            as="h1"
            text="TWO REALITIES. ONE FRAME."
            mode="words"
            className="t-mega mt-4 text-[clamp(3.8rem,11vw,10.5rem)] leading-[0.8]"
          />
        </div>

        {/* Selectors */}
        <div className="mt-10 grid gap-4 md:grid-cols-[1fr_auto_1fr] md:items-end">
          <label className="t-mono text-paper/50">
            Subject A
            <select value={a} onChange={e => setA(e.target.value)} className="select-x mt-2 text-paper">
              {characters.map(c => (
                <option key={c.id} value={c.id}>
                  {c.name} (Earth-{c.universe})
                </option>
              ))}
            </select>
          </label>

          <button
            type="button"
            onClick={swap}
            className="t-mono border border-paper/25 px-4 py-3 text-paper/80 transition-colors hover:border-signal hover:text-signal"
            aria-label="Swap compared characters"
          >
            ⇄ Swap
          </button>

          <label className="t-mono text-paper/50">
            Subject B
            <select value={b} onChange={e => setB(e.target.value)} className="select-x mt-2 text-paper">
              {characters.map(c => (
                <option key={c.id} value={c.id}>
                  {c.name} (Earth-{c.universe})
                </option>
              ))}
            </select>
          </label>
        </div>

        {/* Monolith Comparison Plates */}
        <div className="mt-8 grid gap-6 md:grid-cols-2">
          {[
            { c: left, avg: leftAvg, tag: 'SUBJECT A' },
            { c: right, avg: rightAvg, tag: 'SUBJECT B' },
          ].map(({ c, avg, tag }) => (
            <div key={tag} className="border border-paper/15 bg-ink-2 p-5">
              <div className="mb-3 flex items-center justify-between">
                <span className="t-mono text-signal">{tag}</span>
                <span className="t-mono text-paper/50">INDEX {avg}%</span>
              </div>
              <Link href={`/characters/${c.slug}`} className="group relative block aspect-[4/5] max-h-[500px] overflow-hidden bg-ink">
                <Art
                  src={c.imageUrl}
                  alt={c.name}
                  w={800}
                  accent={c.accent}
                  label={c.avatar}
                  className="h-full w-full"
                  imgClassName="transition-transform duration-700 ease-expo group-hover:scale-105"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink/85 via-transparent to-transparent" />
                <div className="absolute bottom-4 left-4 right-4">
                  <span className="t-mono" style={{ color: c.accent }}>Earth-{c.universe} / {c.identity}</span>
                  <h2 className="t-mega mt-1 text-5xl text-paper">{c.name}</h2>
                </div>
              </Link>
              <p className="t-body mt-4 text-sm text-paper/65">{c.intro}</p>
              <div className="mt-5 space-y-3 border-t border-paper/15 pt-4">
                {c.powers.map(p => (
                  <div key={p.id}>
                    <div className="flex justify-between">
                      <span className="t-mono text-paper/75">{p.name}</span>
                      <span className="t-mono" style={{ color: c.accent }}>{p.rating}%</span>
                    </div>
                    <div className="mt-1.5 h-1 bg-paper/10">
                      <div className="h-full" style={{ width: `${p.rating}%`, backgroundColor: c.accent }} />
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-6">
                <Link href={`/characters/${c.slug}`} className="btn-x">
                  <span>Open {c.name} File</span>
                  <span className="arrow">→</span>
                </Link>
              </div>
            </div>
          ))}
        </div>

        {/* Spec Matrix */}
        <div className="mt-10 divide-y divide-paper/15 border-y border-paper/15">
          {[
            ['First Appearance', left.firstAppearance, right.firstAppearance],
            ['Classification', left.classification, right.classification],
            ['Alignment', left.alignment, right.alignment],
            ['Franchise', left.franchise || 'Spider-Verse', right.franchise || 'Spider-Verse'],
            ['Known Limits', left.weaknesses || 'Varies by continuity', right.weaknesses || 'Varies by continuity'],
            ['Suits Archived', `${left.suits.length} suits`, `${right.suits.length} suits`],
          ].map(([label, x, y]) => (
            <div key={label} className="grid gap-4 py-5 md:grid-cols-[200px_1fr_1fr] md:items-center">
              <span className="t-mono text-signal">{label}</span>
              <p className="t-body text-sm text-paper">{x}</p>
              <p className="t-body text-sm text-paper/65">{y}</p>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
