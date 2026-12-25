'use client';
import Link from 'next/link';
import { useDeferredValue, useEffect, useMemo, useRef, useState } from 'react';
import { pad } from '../lib/archive';
import { characters } from '../lib/data';
import { Art } from './Art';
import { FavoriteButton } from './FavoriteButton';

const FILTERS = ['All files', 'Heroes', 'Villains', 'Antiheroes', 'Mutants', 'Cosmic', 'Supernatural', 'Street-Level', 'Variants', 'Costumes'];
const PAGE_SIZE = 24;

const INDEXED_CHARACTERS = characters.map(c => ({
  character: c,
  species: c.classification.split(/[·/]/)[0].trim(),
  isMutant: /mutant/i.test(c.classification) || c.franchise === 'X-Men',
  haystack: [c.name, c.identity, c.franchise, c.classification, ...c.aliases, ...c.tags, ...(c.affiliations || [])]
    .join(' ')
    .toLowerCase(),
}));

export function ArchiveExplorer() {
  const [filter, setFilter] = useState('All files');
  const [query, setQuery] = useState('');
  const deferredQuery = useDeferredValue(query);
  const [franchise, setFranchise] = useState('All franchises');
  const [universe, setUniverse] = useState('All universes');
  const [species, setSpecies] = useState('All species');
  const [view, setView] = useState<'gallery' | 'index'>('gallery');
  const [limit, setLimit] = useState(PAGE_SIZE);
  const sentinelRef = useRef<HTMLDivElement>(null);

  const franchises = useMemo(
    () => ['All franchises', ...Array.from(new Set(characters.map(c => c.franchise).filter(Boolean) as string[])).sort()],
    [],
  );
  const universes = useMemo(
    () => ['All universes', ...Array.from(new Set(characters.map(c => c.universe))).sort()],
    [],
  );
  const speciesOptions = useMemo(
    () => ['All species', ...Array.from(new Set(INDEXED_CHARACTERS.map(x => x.species).filter(Boolean))).sort()],
    [],
  );

  const visible = useMemo(() => {
    const q = deferredQuery.trim().toLowerCase();
    return INDEXED_CHARACTERS.filter(({ character: c, species: sp, isMutant, haystack }) => {
      const matchesFilter =
        filter === 'All files' ||
        (filter === 'Heroes' && c.alignment === 'hero') ||
        (filter === 'Villains' && c.alignment === 'villain') ||
        (filter === 'Antiheroes' && c.alignment === 'antihero') ||
        (filter === 'Mutants' && isMutant) ||
        (filter === 'Cosmic' && c.franchise === 'Cosmic') ||
        (filter === 'Supernatural' && c.franchise === 'Supernatural') ||
        (filter === 'Street-Level' && c.franchise === 'Street-Level') ||
        (filter === 'Variants' && !!c.variants?.length) ||
        (filter === 'Costumes' && c.suits.length > 0);
      return (
        matchesFilter &&
        (franchise === 'All franchises' || c.franchise === franchise) &&
        (universe === 'All universes' || c.universe === universe) &&
        (species === 'All species' || sp === species) &&
        (!q || haystack.includes(q))
      );
    }).map(x => x.character);
  }, [filter, deferredQuery, franchise, universe, species]);

  useEffect(() => {
    setLimit(PAGE_SIZE);
  }, [filter, deferredQuery, franchise, universe, species, view]);

  useEffect(() => {
    const el = sentinelRef.current;
    if (!el || limit >= visible.length) return;
    const io = new IntersectionObserver(
      entries => {
        if (entries[0]?.isIntersecting) {
          setLimit(l => Math.min(visible.length, l + PAGE_SIZE));
        }
      },
      { rootMargin: '600px' },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [limit, visible.length]);

  const rendered = useMemo(() => visible.slice(0, limit), [visible, limit]);

  const resetAll = () => {
    setFilter('All files');
    setQuery('');
    setFranchise('All franchises');
    setUniverse('All universes');
    setSpecies('All species');
  };

  return (
    <div className="mt-10">
      {/* Control bar */}
      <div className="grid gap-4 border-y border-paper/15 py-6 sm:grid-cols-2 lg:grid-cols-5 lg:items-end">
        <label className="t-mono text-paper/45 lg:col-span-2">
          Search the archive
          <input
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Name, identity, power, team…"
            className="field mt-1 text-base text-paper placeholder:text-paper/30"
          />
        </label>

        {[
          ['Collection', franchise, setFranchise, franchises],
          ['Universe', universe, setUniverse, universes],
          ['Species', species, setSpecies, speciesOptions],
        ].map(([label, value, setter, options]) => (
          <label key={label as string} className="t-mono text-paper/45">
            {label as string}
            <select
              value={value as string}
              onChange={e => (setter as (s: string) => void)(e.target.value)}
              className="select-x mt-2 text-paper"
            >
              {(options as string[]).map(opt => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </label>
        ))}
      </div>

      {/* Filter pills & view switcher */}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap gap-2">
          {FILTERS.map(x => {
            const on = filter === x;
            return (
              <button
                key={x}
                type="button"
                onClick={() => setFilter(x)}
                aria-pressed={on}
                className={`t-mono border px-3 py-1.5 transition-colors ${
                  on ? 'border-signal bg-signal text-white' : 'border-paper/18 text-paper/65 hover:border-paper hover:text-paper'
                }`}
              >
                {x}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-4">
          <span className="t-mono text-signal">{visible.length} files</span>
          <div className="flex border border-paper/20">
            <button
              type="button"
              onClick={() => setView('gallery')}
              className={`t-mono px-3 py-1.5 ${view === 'gallery' ? 'bg-paper text-ink' : 'text-paper/60 hover:text-paper'}`}
            >
              Plates
            </button>
            <button
              type="button"
              onClick={() => setView('index')}
              className={`t-mono px-3 py-1.5 ${view === 'index' ? 'bg-paper text-ink' : 'text-paper/60 hover:text-paper'}`}
            >
              Index
            </button>
          </div>
        </div>
      </div>

      {/* Results */}
      {visible.length === 0 ? (
        <div className="my-20 border border-paper/15 bg-ink-2 p-12 text-center">
          <p className="t-serif-i text-3xl text-paper/75">No verified files match those coordinates.</p>
          <button type="button" onClick={resetAll} className="btn-x mt-6">
            <span>Reset All Filters</span>
            <span className="arrow">→</span>
          </button>
        </div>
      ) : view === 'gallery' ? (
        <>
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {rendered.map((c, i) => (
              <Link
                key={c.id}
                href={`/characters/${c.slug}`}
                data-cursor="open"
                data-cursor-label="File"
                className="cv-auto group relative flex flex-col justify-between border border-paper/15 bg-ink-2 p-3 transition-all duration-500 ease-expo hover:-translate-y-1.5 hover:border-paper/45"
              >
                <div className="relative aspect-[3/4] overflow-hidden bg-ink">
                  <Art
                    src={c.imageUrl}
                    alt={c.name}
                    w={540}
                    priority={i < 4}
                    accent={c.accent}
                    label={c.avatar}
                    className="h-full w-full"
                    imgClassName="transition-transform duration-700 ease-expo group-hover:scale-105"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink/85 via-transparent to-transparent" />
                  <div className="absolute left-3 right-3 top-3 flex items-center justify-between">
                    <span className="t-mono bg-ink/85 px-2 py-0.5 text-paper/80">{pad(i + 1)}</span>
                    <FavoriteButton id={c.id} name={c.name} compact />
                  </div>
                  <span
                    className="t-mono absolute bottom-3 left-3 bg-ink/85 px-2 py-0.5"
                    style={{ color: c.accent }}
                  >
                    E-{c.universe}
                  </span>
                </div>
                <div className="px-1 pb-2 pt-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="t-mono text-paper/45">{c.franchise || 'Spider-Verse'}</span>
                    <span className="t-mono text-paper/40">{c.alignment}</span>
                  </div>
                  <h2 className="t-display mt-2 text-3xl leading-none text-paper transition-colors group-hover:text-signal">
                    {c.name}
                  </h2>
                  <p className="mt-1.5 truncate text-xs text-paper/55">{c.identity} · {c.firstAppearance}</p>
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
        </>
      ) : (
        <div className="mt-10 divide-y divide-paper/12 border-y border-paper/12">
          {visible.map((c, i) => (
            <Link
              key={c.id}
              href={`/characters/${c.slug}`}
              className="cv-auto group grid items-center gap-4 py-4 transition-all duration-300 hover:bg-paper/[0.03] hover:pl-3 md:grid-cols-[64px_1.1fr_0.8fr_0.7fr_auto]"
            >
              <span className="t-mono text-signal">{pad(i + 1)}</span>
              <div>
                <h2 className="t-display text-3xl leading-none text-paper transition-colors group-hover:text-signal">
                  {c.name}
                </h2>
                <span className="t-mono text-paper/45">{c.identity}</span>
              </div>
              <span className="t-mono text-paper/60">{c.franchise || 'Spider-Verse'}</span>
              <span className="t-mono text-paper/50">Earth-{c.universe} · {c.alignment}</span>
              <div className="flex items-center gap-3 md:justify-end">
                <FavoriteButton id={c.id} name={c.name} compact />
                <span className="t-mono text-signal">↗</span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
