'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { characters } from '../lib/data';
import { optimized, prettyPath, resolve } from '../lib/archive';
import { useDossier } from '../lib/personal';
import { Magnetic } from './motion/Magnetic';
import { useLenis } from './motion/SmoothScroll';
import { openSearch } from './CommandPalette';

const LINKS: { href: string; label: string; note: string; art: string }[] = [
  { href: '/', label: 'The Nexus', note: 'Home / cinematic gateway', art: 'peter-parker' },
  { href: '/characters', label: 'The Archive', note: `${characters.length} character files`, art: 'miles-morales' },
  { href: '/villains', label: 'Villain Archive', note: 'Restricted files', art: 'victor-von-doom' },
  { href: '/suits', label: 'Suit Museum', note: 'Costume collection', art: 'gwen-stacy' },
  { href: '/portal', label: 'Multiverse Portal', note: 'Beyond Earth-616', art: 'miguel-ohara' },
  { href: '/compare', label: 'Variant Collision', note: 'Compare two realities', art: 'otto-octavius' },
  { href: '/dossier', label: 'Your Dossier', note: 'Saved & recent files', art: 'spider-man-noir' },
];

function Clock() {
  const [t, setT] = useState('');
  useEffect(() => {
    const f = () => setT(new Date().toISOString().slice(11, 19));
    f(); const id = window.setInterval(f, 1000);
    return () => window.clearInterval(id);
  }, []);
  return <span suppressHydrationWarning>{t || '--:--:--'} UTC</span>;
}

export function Nav() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [hover, setHover] = useState<number | null>(null);
  const { favorites } = useDossier();
  const lenis = useLenis();
  const lastY = useRef(0);
  const menuBtn = useRef<HTMLButtonElement>(null);

  useEffect(() => { setOpen(false); setHover(null); }, [pathname]);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      if (Math.abs(y - lastY.current) < 6) return;
      setHidden(y > lastY.current && y > 240);
      lastY.current = y;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const l = lenis.get();
    if (open) { l?.stop(); document.body.style.overflow = 'hidden'; }
    else { l?.start(); document.body.style.overflow = ''; }
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') { setOpen(false); menuBtn.current?.focus(); } };
    if (open) window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, lenis]);

  const hoverArt = hover !== null ? resolve(LINKS[hover].art) : null;

  return (
    <>
      <header className={`fixed inset-x-0 top-0 z-[90] text-white mix-blend-difference transition-transform duration-700 ease-expo ${hidden && !open ? '-translate-y-full' : 'translate-y-0'}`}>
        <div className="shell flex h-[var(--nav-h)] items-center justify-between gap-4">
          <Magnetic strength={0.25}>
            <Link href="/" aria-label="MarvelVerse — home" className="t-display flex items-baseline text-[22px] leading-none" style={{ fontStretch: '75%' }}>
              MARVEL<span className="mx-[1px] text-[#00d5e0]">/</span>VERSE
            </Link>
          </Magnetic>
          <div className="t-mono hidden items-center gap-5 text-white/70 lg:flex">
            <span className="flex items-center gap-2"><i className="live-dot" style={{ background: '#00d5e0' }} />{prettyPath(pathname)}</span>
            <span className="text-white/30">—</span>
            <Clock />
          </div>
          <nav aria-label="Utility" className="flex items-center gap-1 sm:gap-2">
            <button onClick={() => openSearch()} className="t-mono flex items-center gap-2 px-2 py-2 text-white/80 transition-colors hover:text-white sm:px-3" aria-label="Search the archive (Ctrl+K)">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden><circle cx="10.5" cy="10.5" r="7" /><path d="m20 20-4.5-4.5" /></svg>
              <span className="hidden sm:inline">Search</span><kbd className="hidden border border-white/30 px-1.5 py-0.5 text-[9px] md:inline">⌘K</kbd>
            </button>
            <Link href="/dossier" className="t-mono hidden items-center gap-2 px-3 py-2 text-white/80 hover:text-white sm:flex" aria-label={`Your dossier, ${favorites.length} saved`}>
              Dossier <span className="grid h-5 min-w-5 place-items-center bg-white px-1 text-[9px] text-black" suppressHydrationWarning>{favorites.length}</span>
            </Link>
            <Magnetic strength={0.3}>
              <button ref={menuBtn} onClick={() => setOpen(o => !o)} aria-expanded={open} aria-controls="mv-menu" className="t-mono group flex items-center gap-3 px-2 py-2 sm:px-3">
                <span>{open ? 'Close' : 'Index'}</span>
                <span className="relative block h-3 w-6" aria-hidden>
                  <i className={`absolute left-0 top-0 h-px w-full bg-white transition-transform duration-500 ease-expo ${open ? 'translate-y-[5.5px] rotate-45' : ''}`} />
                  <i className={`absolute bottom-0 left-0 h-px bg-white transition-all duration-500 ease-expo ${open ? 'w-full -translate-y-[5.5px] -rotate-45' : 'w-full group-hover:w-2/3'}`} />
                </span>
              </button>
            </Magnetic>
          </nav>
        </div>
      </header>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mv-menu"
            role="dialog"
            aria-modal="true"
            aria-label="Site index"
            className="fixed inset-0 z-[85] overflow-hidden bg-ink text-paper"
            initial={{ clipPath: 'circle(0% at 100% 0%)' }}
            animate={{ clipPath: 'circle(150% at 100% 0%)' }}
            exit={{ clipPath: 'circle(0% at 100% 0%)' }}
            transition={{ duration: 0.9, ease: [0.76, 0, 0.24, 1] }}
            data-lenis-prevent
          >
            <AnimatePresence>
              {hoverArt?.imageUrl && (
                <motion.img
                  key={hoverArt.id}
                  src={optimized(hoverArt.imageUrl, 1200)}
                  alt=""
                  referrerPolicy="no-referrer"
                  className="pointer-events-none absolute right-0 top-0 h-full w-full object-cover grayscale md:w-1/2"
                  initial={{ opacity: 0, scale: 1.08 }}
                  animate={{ opacity: 0.28, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
                />
              )}
            </AnimatePresence>
            <div className="halftone pointer-events-none absolute inset-0 text-paper opacity-[0.05]" />
            <div className="shell relative flex h-full flex-col justify-between overflow-y-auto pb-8 pt-[calc(var(--nav-h)+16px)]">
              <ul className="flex flex-col">
                {LINKS.map((l, i) => {
                  const active = l.href === '/' ? pathname === '/' : pathname.startsWith(l.href);
                  return (
                    <motion.li
                      key={l.href}
                      initial={{ y: 80, opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      transition={{ delay: 0.25 + i * 0.05, duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
                      className="border-b border-paper/10"
                    >
                      <Link
                        href={l.href}
                        onMouseEnter={() => setHover(i)}
                        onMouseLeave={() => setHover(null)}
                        onFocus={() => setHover(i)}
                        className="group flex items-baseline gap-4 py-2 md:gap-8"
                        aria-current={active ? 'page' : undefined}
                      >
                        <span className="t-mono w-8 shrink-0 text-signal">{String(i + 1).padStart(2, '0')}</span>
                        <span className="relative block overflow-hidden">
                          <span className="t-mega block text-[clamp(2.4rem,8vh,7rem)] transition-transform duration-700 ease-expo group-hover:-translate-y-full group-focus-visible:-translate-y-full">{l.label}</span>
                          <span className="t-mega absolute inset-0 block translate-y-full text-[clamp(2.4rem,8vh,7rem)] text-signal transition-transform duration-700 ease-expo group-hover:translate-y-0 group-focus-visible:translate-y-0" style={{ fontStretch: '86%' }} aria-hidden>{l.label}</span>
                        </span>
                        <span className="t-mono ml-auto hidden text-paper/40 md:block" suppressHydrationWarning>{l.note}{l.href === '/dossier' ? ` · ${favorites.length}` : ''}</span>
                        {active && <span className="live-dot ml-2 shrink-0 self-center md:ml-0" aria-hidden />}
                      </Link>
                    </motion.li>
                  );
                })}
              </ul>
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.7 }} className="mt-8 flex flex-wrap items-end justify-between gap-6">
                <p className="t-serif-i max-w-md text-2xl text-paper/60">A futuristic archive suspended between every Marvel universe.</p>
                <div className="t-mono flex flex-wrap gap-4 text-paper/40">
                  <button onClick={() => { setOpen(false); openSearch(); }} className="u-link hover:text-paper">Search ⌘K</button>
                  <span>Esc to close</span>
                </div>
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
