'use client';
import Link from 'next/link';
import { useDeferredValue, useEffect, useMemo, useRef, useState } from 'react';
import { Art } from '../../components/Art';
import { RevealText } from '../../components/motion/Split';
import { allSuits, pad } from '../../lib/archive';

const PAGE_SIZE = 24;

const INDEXED_SUITS = allSuits.map(entry => ({
  ...entry,
  franchise: entry.character.franchise || 'Spider-Verse',
  haystack: `${entry.suit.name} ${entry.suit.era} ${entry.suit.description} ${entry.suit.suitPower || ''} ${entry.character.name} ${entry.character.identity} ${entry.character.franchise || 'Spider-Verse'}`.toLowerCase(),
}));

export default function SuitsMuseumPage() {
  const franchises = useMemo(
    () => ['All collections', ...Array.from(new Set(INDEXED_SUITS.map(x => x.franchise))).sort()],
    [],
  );
  const [franchise, setFranchise] = useState('All collections');
  const [query, setQuery] = useState('');
  const deferredQuery = useDeferredValue(query);
  const [limit, setLimit] = useState(PAGE_SIZE);
  const sentinelRef = useRef<HTMLDivElement>(null);

  const visible = useMemo(() => {
    const q = deferredQuery.trim().toLowerCase();
    return INDEXED_SUITS.filter(
      x => (franchise === 'All collections' || x.franchise === franchise) && (!q || x.haystack.includes(q)),
    );
  }, [franchise, deferredQuery]);

  useEffect(() => {
    setLimit(PAGE_SIZE);
  }, [franchise, deferredQuery]);

  useEffect(() => {
    const el = sentinelRef.current;
    if (!el || limit >= visible.length) return;
    const io = new IntersectionObserver(
      entries => {
        if (entries[0]?.isIntersecting) setLimit(l => Math.min(visible.length, l + PAGE_SIZE));
      },
      { rootMargin: '600px' },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [limit, visible.length]);

  const rendered = useMemo(() => visible.slice(0, limit), [visible, limit]);

  return (
    <main className="ground-ink min-h-screen pb-28 pt-[calc(var(--nav-h)+40px)]">
      <div className="shell">
        <div className="border-b border-paper/15 pb-12">
          <span className="t-mono text-signal">Digital Exhibition // Costume Collection</span>
          <RevealText
            as="h1"
            text="THE SUIT MUSEUM."
            mode="chars"
            className="t-mega mt-4 text-[clamp(4rem,12vw,11.5rem)] leading-[0.78]"
          />
          <p className="t-body mt-8 max-w-2xl text-base text-paper/60 md:text-lg">
            Costumes are character decisions made visible — silhouette, palette, armor, and myth archived across {allSuits.length} documented suit files for every hero and villain. Open any character to try on &amp; equip their suits.
          </p>

          <div className="mt-8 grid gap-4 md:grid-cols-[1fr_auto] md:items-end">
            <label className="t-mono text-paper/45">
              Search suits or wearers
              <input
                value={query}
                onChange={e => setQuery(e.target.value)}
                placeholder="Iron Spider, Bleeding Edge, Symbiote, Wolverine, Doom…"
                className="field mt-1 text-base text-paper placeholder:text-paper/30"
              />
            </label>
            <span className="t-mono text-signal">{visible.length} exhibits</span>
          </div>

          <div className="no-scrollbar mt-6 flex gap-2 overflow-x-auto pb-2">
            {franchises.map(name => (
              <button
                key={name}
                type="button"
                onClick={() => setFranchise(name)}
                className={`t-mono shrink-0 border px-3.5 py-2 transition-colors ${
                  franchise === name
                    ? 'border-signal bg-signal text-white'
                    : 'border-paper/20 text-paper/65 hover:border-paper hover:text-paper'
                }`}
              >
                {name}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {rendered.map(({ suit, character }, i) => (
            <Link
              key={`${character.id}-${suit.id}`}
              href={`/suits/${character.slug}/${suit.id}`}
              data-cursor="view"
              data-cursor-label="Inspect"
              className="cv-auto group flex flex-col justify-between border border-paper/15 bg-ink-2 p-4 transition-all duration-500 ease-expo hover:-translate-y-1.5 hover:border-paper/50"
            >
              <div>
                <div className="mb-3 flex items-center justify-between">
                  <span className="t-mono text-signal">EXHIBIT {pad(i + 1, 3)}</span>
                  <span className="t-mono text-paper/45">{suit.era}</span>
                </div>
                <div className="relative aspect-[3/4] overflow-hidden bg-ink">
                  <div
                    aria-hidden
                    className="pointer-events-none absolute inset-0 opacity-45"
                    style={{ background: `radial-gradient(circle at 70% 20%, ${suit.color}, transparent 60%)` }}
                  />
                  <Art
                    src={suit.imageUrl || character.imageUrl}
                    alt={`${suit.name} worn by ${character.name}`}
                    w={600}
                    priority={i < 3}
                    accent={suit.color}
                    label={character.avatar}
                    className="h-full w-full"
                    imgClassName="transition-transform duration-700 ease-expo group-hover:scale-105"
                  />
                </div>
              </div>

              <div className="mt-5">
                <div className="flex items-center justify-between">
                  <span className="t-mono text-paper/50">{character.name} · E-{character.universe}</span>
                  <span className="h-3 w-3 border border-paper/30" style={{ backgroundColor: suit.color }} />
                </div>
                <h2 className="t-display mt-2 text-3xl leading-none text-paper transition-colors group-hover:text-signal">
                  {suit.name}
                </h2>
                <p className="t-body mt-2 line-clamp-2 text-sm text-paper/55">{suit.description}</p>
              </div>
            </Link>
          ))}
        </div>

        {limit < visible.length && (
          <div ref={sentinelRef} className="mt-12 flex justify-center">
            <button
              type="button"
              onClick={() => setLimit(l => Math.min(visible.length, l + PAGE_SIZE))}
              className="btn-x"
            >
              <span>Load More ({visible.length - limit} remaining)</span>
              <span className="arrow">↓</span>
            </button>
          </div>
        )}
      </div>
    </main>
  );
}
