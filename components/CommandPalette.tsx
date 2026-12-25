'use client';
import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useMemo, useRef, useState } from 'react';
import { allSuits, resolve } from '../lib/archive';
import { characters, searchCharacters, storylines, universes } from '../lib/data';
import { useDossier } from '../lib/personal';
import { Art } from './Art';
import { useLenis } from './motion/SmoothScroll';
import { transitionTo } from './PageTransition';

export function openSearch(initialQuery = '') {
  window.dispatchEvent(new CustomEvent('mv:search', { detail: { query: initialQuery } }));
}

type ResultItem = {
  id: string;
  kind: 'character' | 'universe' | 'suit' | 'story' | 'route';
  title: string;
  subtitle: string;
  meta: string;
  href: string;
  imageUrl?: string;
  accent?: string;
};

const QUICK_ROUTES: ResultItem[] = [
  { id: 'r-archive', kind: 'route', title: 'Character Archive', subtitle: 'Browse all Marvel files', meta: `${characters.length} files`, href: '/characters', accent: '#FF2A1F' },
  { id: 'r-villains', kind: 'route', title: 'Villain Archive', subtitle: 'Restricted adversary dossiers', meta: 'Classified', href: '/villains', accent: '#FF2A1F' },
  { id: 'r-suits', kind: 'route', title: 'Suit Museum', subtitle: 'Interactive costume exhibition', meta: `${allSuits.length} suits`, href: '/suits', accent: '#7FE3D6' },
  { id: 'r-portal', kind: 'route', title: 'Multiverse Portal', subtitle: 'Beyond Earth-616 coordinates', meta: `${universes.length} Earths`, href: '/portal', accent: '#E8578C' },
  { id: 'r-compare', kind: 'route', title: 'Variant Collision', subtitle: 'Compare two realities side by side', meta: 'Lab', href: '/compare', accent: '#D9B26F' },
  { id: 'r-dossier', kind: 'route', title: 'Your Dossier', subtitle: 'Saved favorites & recent files', meta: 'Local', href: '/dossier', accent: '#ECE6DA' },
];

export function CommandPalette() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [index, setIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const lenis = useLenis();
  const { recent } = useDossier();

  useEffect(() => {
    const onOpen = (e: Event) => {
      const q = (e as CustomEvent)?.detail?.query || '';
      setQuery(q);
      setIndex(0);
      setOpen(true);
    };
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setOpen(o => !o);
      } else if (e.key === 'Escape') {
        setOpen(false);
      }
    };
    window.addEventListener('mv:search', onOpen);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('mv:search', onOpen);
      window.removeEventListener('keydown', onKey);
    };
  }, []);

  useEffect(() => {
    const l = lenis.get();
    if (open) {
      l?.stop();
      document.body.style.overflow = 'hidden';
      window.setTimeout(() => inputRef.current?.focus(), 40);
    } else {
      l?.start();
      document.body.style.overflow = '';
    }
  }, [open, lenis]);

  const items = useMemo<ResultItem[]>(() => {
    const q = query.trim().toLowerCase();
    if (!q) {
      const recents: ResultItem[] = recent
        .map(id => resolve(id))
        .filter((c): c is NonNullable<typeof c> => Boolean(c))
        .slice(0, 4)
        .map(c => ({
          id: `rec-${c.id}`,
          kind: 'character',
          title: c.name,
          subtitle: `${c.identity} · Recently opened`,
          meta: `Earth-${c.universe}`,
          href: `/characters/${c.slug}`,
          imageUrl: c.imageUrl,
          accent: c.accent,
        }));
      const featured: ResultItem[] = characters.slice(0, 5).map(c => ({
        id: `feat-${c.id}`,
        kind: 'character',
        title: c.name,
        subtitle: c.identity,
        meta: `Earth-${c.universe}`,
        href: `/characters/${c.slug}`,
        imageUrl: c.imageUrl,
        accent: c.accent,
      }));
      const seen = new Set(recents.map(r => r.href));
      return [...recents, ...featured.filter(f => !seen.has(f.href)), ...QUICK_ROUTES];
    }

    const out: ResultItem[] = [];
    searchCharacters(q).slice(0, 8).forEach(c => {
      out.push({
        id: `c-${c.id}`,
        kind: 'character',
        title: c.name,
        subtitle: `${c.identity} · ${c.franchise || 'Spider-Verse'}`,
        meta: `Earth-${c.universe}`,
        href: `/characters/${c.slug}`,
        imageUrl: c.imageUrl,
        accent: c.accent,
      });
    });

    universes
      .filter(u => `${u.designation} ${u.name} ${u.blurb} ${u.traits.join(' ')}`.toLowerCase().includes(q))
      .slice(0, 4)
      .forEach(u => {
        out.push({
          id: `u-${u.id}`,
          kind: 'universe',
          title: u.name,
          subtitle: u.blurb,
          meta: u.designation,
          href: `/portal#${u.id}`,
          accent: '#FF2A1F',
        });
      });

    allSuits
      .filter(({ suit, character }) => `${suit.name} ${suit.era} ${character.name}`.toLowerCase().includes(q))
      .slice(0, 4)
      .forEach(({ suit, character }) => {
        out.push({
          id: `s-${character.id}-${suit.id}`,
          kind: 'suit',
          title: suit.name,
          subtitle: `${character.name} · ${suit.era}`,
          meta: 'Suit file',
          href: `/suits/${character.slug}/${suit.id}`,
          imageUrl: suit.imageUrl || character.imageUrl,
          accent: suit.color,
        });
      });

    storylines
      .filter(s => `${s.title} ${s.year} ${s.summary}`.toLowerCase().includes(q))
      .slice(0, 4)
      .forEach(s => {
        out.push({
          id: `st-${s.id}`,
          kind: 'story',
          title: s.title,
          subtitle: s.summary,
          meta: s.year,
          href: `/stories/${s.id}`,
          accent: '#ECE6DA',
        });
      });

    QUICK_ROUTES.filter(r => `${r.title} ${r.subtitle}`.toLowerCase().includes(q)).forEach(r => out.push(r));
    return out;
  }, [query, recent]);

  useEffect(() => {
    setIndex(0);
  }, [query]);

  const active = items[index] || items[0];

  const selectItem = (item: ResultItem) => {
    setOpen(false);
    transitionTo(item.href, item.title);
  };

  const onInputKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setIndex(i => (items.length ? (i + 1) % items.length : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setIndex(i => (items.length ? (i - 1 + items.length) % items.length : 0));
    } else if (e.key === 'Enter' && active) {
      e.preventDefault();
      selectItem(active);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Search the MarvelVerse archive"
          className="fixed inset-0 z-[120] flex items-start justify-center bg-ink/85 px-4 pt-[8vh] backdrop-blur-xl md:pt-[11vh]"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          onClick={e => { if (e.target === e.currentTarget) setOpen(false); }}
          data-lenis-prevent
        >
          <motion.div
            className="w-full max-w-4xl overflow-hidden border border-paper/15 bg-[#0e0e11] text-paper shadow-[0_40px_120px_rgba(0,0,0,0.85)]"
            initial={{ y: 28, scale: 0.98, opacity: 0 }}
            animate={{ y: 0, scale: 1, opacity: 1 }}
            exit={{ y: 16, scale: 0.98, opacity: 0 }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="flex items-center gap-4 border-b border-paper/15 px-5 py-4 md:px-7">
              <span className="t-mono text-signal">INDEX //</span>
              <input
                ref={inputRef}
                value={query}
                onChange={e => setQuery(e.target.value)}
                onKeyDown={onInputKeyDown}
                placeholder="Search heroes, villains, Earths, suits, or storylines..."
                className="w-full bg-transparent text-base text-paper outline-none focus-visible:outline-none placeholder:text-paper/35 md:text-xl"
                aria-label="Search archive"
              />
              {query && (
                <button onClick={() => setQuery('')} className="t-mono text-paper/45 hover:text-paper">
                  Clear
                </button>
              )}
              <button onClick={() => setOpen(false)} className="t-mono border border-paper/20 px-2 py-1 text-paper/55 hover:border-paper hover:text-paper">
                ESC
              </button>
            </div>

            <div className="grid max-h-[64vh] md:grid-cols-[1.35fr_.65fr]">
              <div className="overflow-y-auto divide-y divide-paper/10">
                {items.length === 0 ? (
                  <div className="p-10 text-center">
                    <p className="t-serif-i text-2xl text-paper/60">No signal found on that frequency.</p>
                    <p className="t-mono mt-3 text-paper/35">Try &ldquo;Miles&rdquo;, &ldquo;Doom&rdquo;, &ldquo;616&rdquo;, &ldquo;Symbiote&rdquo;, or &ldquo;Secret Wars&rdquo;</p>
                  </div>
                ) : (
                  items.map((item, i) => {
                    const isActive = i === index;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onMouseEnter={() => setIndex(i)}
                        onClick={() => selectItem(item)}
                        className={`flex w-full items-center justify-between gap-4 px-5 py-3.5 text-left transition-colors md:px-7 ${
                          isActive ? 'bg-paper text-ink' : 'hover:bg-paper/[0.04]'
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-3">
                            <span
                              className="h-2 w-2 shrink-0"
                              style={{ background: isActive ? '#FF2A1F' : item.accent || '#FF2A1F' }}
                            />
                            <span className="t-display truncate text-2xl leading-none">{item.title}</span>
                          </div>
                          <p className={`mt-1 truncate text-xs ${isActive ? 'text-ink/70' : 'text-paper/45'}`}>
                            {item.subtitle}
                          </p>
                        </div>
                        <div className="flex shrink-0 items-center gap-3">
                          <span className={`t-mono text-[9px] ${isActive ? 'text-ink/60' : 'text-paper/35'}`}>{item.kind}</span>
                          <span className={`t-mono ${isActive ? 'text-signal' : 'text-paper/55'}`}>{item.meta}</span>
                        </div>
                      </button>
                    );
                  })
                )}
              </div>

              <div className="hidden flex-col justify-between border-l border-paper/10 bg-ink p-6 md:flex">
                {active ? (
                  <>
                    <div className="relative aspect-[3/4] w-full overflow-hidden border border-paper/15 bg-ink-2">
                      {active.imageUrl ? (
                        <Art
                          src={active.imageUrl}
                          alt={active.title}
                          w={600}
                          accent={active.accent}
                          label={active.title.split(/\s+/).map(w => w[0]).slice(0, 2).join('')}
                          className="h-full w-full"
                        />
                      ) : (
                        <div className="flex h-full w-full flex-col justify-between p-5">
                          <span className="t-mono text-signal">{active.meta}</span>
                          <span className="t-mega text-5xl text-paper/85">{active.title}</span>
                        </div>
                      )}
                      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink/85 via-transparent to-transparent" />
                      <div className="absolute bottom-3 left-3 right-3">
                        <span className="t-mono text-signal">{active.kind}</span>
                        <p className="t-display mt-1 text-2xl leading-none text-paper">{active.title}</p>
                      </div>
                    </div>
                    <div className="t-mono mt-4 flex items-center justify-between text-paper/45">
                      <span>↑↓ Navigate</span>
                      <span>↵ Enter</span>
                    </div>
                  </>
                ) : null}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
