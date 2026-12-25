'use client';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useRef } from 'react';
import { prettyPath } from '../lib/archive';
import { gsap } from './motion/gsap';
import { scrollToTarget } from './motion/SmoothScroll';

/** Programmatic navigation that plays the dimensional shutter. */
export function transitionTo(href: string, label?: string) {
  window.dispatchEvent(new CustomEvent('mv:navigate', { detail: { href, label } }));
}

const SLATS = 6;

export function PageTransition() {
  const router = useRouter();
  const pathname = usePathname();
  const root = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLDivElement>(null);
  const metaRef = useRef<HTMLDivElement>(null);
  const state = useRef<'idle' | 'covering' | 'covered' | 'revealing'>('idle');
  const fallback = useRef<number>(0);
  const lastPath = useRef(pathname);

  useEffect(() => {
    const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const go = (href: string, label?: string) => {
      if (state.current !== 'idle') return;
      const el = root.current; if (!el) { router.push(href); return; }
      if (reduced()) { router.push(href); return; }
      state.current = 'covering';
      const text = (label || prettyPath(href)).toUpperCase();
      if (labelRef.current) {
        labelRef.current.setAttribute('aria-label', text);
        labelRef.current.innerHTML = [...text].map(ch => `<span class="inline-block will-change-transform" aria-hidden="true">${ch === ' ' ? '&nbsp;' : ch.replace(/[<>&]/g, '')}</span>`).join('');
      }
      if (metaRef.current) metaRef.current.textContent = `Traversing → ${href.split('?')[0]}`;
      const chars = labelRef.current?.children || [];
      const red = el.querySelectorAll('[data-slat="red"]');
      const ink = el.querySelectorAll('[data-slat="ink"]');
      gsap.timeline({
        onComplete: () => {
          state.current = 'covered';
          router.push(href);
          window.clearTimeout(fallback.current);
          fallback.current = window.setTimeout(() => reveal(), 1400);
        },
      })
        .set(el, { visibility: 'visible' })
        .fromTo(red, { yPercent: 101 }, { yPercent: 0, duration: 0.26, ease: 'expo.inOut', stagger: 0.018 }, 0)
        .fromTo(ink, { yPercent: 101 }, { yPercent: 0, duration: 0.26, ease: 'expo.inOut', stagger: 0.018 }, 0.04)
        .fromTo(chars, { yPercent: 110 }, { yPercent: 0, duration: 0.24, ease: 'expo.out', stagger: 0.008 }, 0.14)
        .fromTo(metaRef.current, { opacity: 0 }, { opacity: 1, duration: 0.15 }, 0.15);
    };

    const reveal = () => {
      const el = root.current; if (!el || (state.current !== 'covered')) return;
      window.clearTimeout(fallback.current);
      state.current = 'revealing';
      const chars = labelRef.current?.children || [];
      gsap.timeline({ onComplete: () => { gsap.set(el, { visibility: 'hidden' }); state.current = 'idle'; } })
        .to(chars, { yPercent: -110, duration: 0.22, ease: 'expo.in', stagger: 0.006 }, 0.02)
        .to(metaRef.current, { opacity: 0, duration: 0.12 }, 0.02)
        .to(el.querySelectorAll('[data-slat="ink"]'), { yPercent: -101, duration: 0.34, ease: 'expo.inOut', stagger: 0.02 }, 0.1)
        .to(el.querySelectorAll('[data-slat="red"]'), { yPercent: -101, duration: 0.34, ease: 'expo.inOut', stagger: 0.02 }, 0.14);
    };
    (window as Window & { __mvReveal?: () => void }).__mvReveal = reveal;

    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.('a') as HTMLAnchorElement | null;
      if (!a || !a.href) return;
      if ((a.target && a.target !== '_self') || a.hasAttribute('download') || a.dataset.noTransition !== undefined) return;
      const raw = a.getAttribute('href') || '';
      if (raw.startsWith('mailto:') || raw.startsWith('tel:')) return;
      const url = new URL(a.href, window.location.href);
      if (url.origin !== window.location.origin) return;
      if (url.pathname === window.location.pathname) {
        if (url.hash) { e.preventDefault(); history.pushState(null, '', url.hash); scrollToTarget(url.hash, { offset: -80 }); }
        else if (url.search === window.location.search) { e.preventDefault(); scrollToTarget(0); }
        return;
      }
      e.preventDefault();
      go(url.pathname + url.search + url.hash, a.dataset.transitionLabel);
    };
    const onNavigate = (e: Event) => { const d = (e as CustomEvent).detail as { href: string; label?: string }; go(d.href, d.label); };

    document.addEventListener('click', onClick, true);
    window.addEventListener('mv:navigate', onNavigate);
    return () => { document.removeEventListener('click', onClick, true); window.removeEventListener('mv:navigate', onNavigate); };
  }, [router]);

  useEffect(() => {
    if (pathname === lastPath.current) return;
    lastPath.current = pathname;
    // allow the new route a frame to paint behind the shutter
    const id = window.setTimeout(() => (window as Window & { __mvReveal?: () => void }).__mvReveal?.(), 50);
    return () => window.clearTimeout(id);
  }, [pathname]);

  return (
    <div ref={root} aria-hidden className="pointer-events-none fixed inset-0 z-[110]" style={{ visibility: 'hidden' }}>
      <div className="absolute inset-0 flex">
        {Array.from({ length: SLATS }).map((_, i) => <div key={i} data-slat="red" className="h-full flex-1 bg-signal" style={{ transform: 'translateY(101%)' }} />)}
      </div>
      <div className="absolute inset-0 flex">
        {Array.from({ length: SLATS }).map((_, i) => <div key={i} data-slat="ink" className="h-full flex-1 bg-ink" style={{ transform: 'translateY(101%)', marginRight: i < SLATS - 1 ? -1 : 0 }} />)}
      </div>
      <div className="absolute inset-0 flex flex-col items-center justify-center gap-6 px-6 text-paper">
        <div ref={metaRef} className="t-mono text-paper/50" />
        <div ref={labelRef} className="t-mega overflow-hidden text-center text-[clamp(3.5rem,13vw,13rem)] leading-[0.82]" />
      </div>
    </div>
  );
}
