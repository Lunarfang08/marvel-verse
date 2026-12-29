'use client';
import Lenis from 'lenis';
import { usePathname } from 'next/navigation';
import { createContext, useContext, useEffect, useRef } from 'react';
import { gsap, ScrollTrigger } from './gsap';

type Ctx = { get: () => Lenis | null };
const LenisContext = createContext<Ctx>({ get: () => null });
export const useLenis = () => useContext(LenisContext);

export function scrollToTarget(target: string | number | HTMLElement, opts: { offset?: number; immediate?: boolean } = {}) {
  const lenis = (window as Window & { __lenis?: Lenis }).__lenis;
  if (lenis) { lenis.scrollTo(target, { offset: opts.offset ?? 0, immediate: opts.immediate, force: true, duration: 1.6 }); return; }
  if (typeof target === 'number') window.scrollTo({ top: target, behavior: opts.immediate ? 'auto' : 'smooth' });
  else {
    const el = typeof target === 'string' ? document.querySelector(target) : target;
    if (el) window.scrollTo({ top: (el as HTMLElement).getBoundingClientRect().top + window.scrollY + (opts.offset ?? 0), behavior: opts.immediate ? 'auto' : 'smooth' });
  }
}

export function SmoothScroll({ children }: { children: React.ReactNode }) {
  const lenisRef = useRef<Lenis | null>(null);
  const pathname = usePathname();

  useEffect(() => {
    const lenis = new Lenis({
      duration: 0.75,
      easing: t => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      wheelMultiplier: 1,
      // touch devices keep native momentum scrolling — no scroll-jacking on mobile
      syncTouch: false,
    });
    lenisRef.current = lenis;
    (window as Window & { __lenis?: Lenis }).__lenis = lenis;
    lenis.on('scroll', ScrollTrigger.update);
    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(500, 33);
    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
      lenisRef.current = null;
      delete (window as Window & { __lenis?: Lenis }).__lenis;
    };
  }, []);

  const didMount = useRef(false);

  // New route: reset scroll, honour hash targets, then re-measure triggers once layout settles.
  useEffect(() => {
    const hash = window.location.hash;
    if (hash) {
      didMount.current = true;
      const t = window.setTimeout(() => { const el = document.querySelector(hash); if (el) scrollToTarget(el as HTMLElement, { offset: -80, immediate: true }); ScrollTrigger.refresh(); }, 120);
      return () => window.clearTimeout(t);
    }
    if (!didMount.current) {
      didMount.current = true;
      return;
    }
    if (lenisRef.current) lenisRef.current.scrollTo(0, { immediate: true, force: true });
    else window.scrollTo(0, 0);
    const id = window.setTimeout(() => ScrollTrigger.refresh(), 180);
    return () => window.clearTimeout(id);
  }, [pathname]);

  return <LenisContext.Provider value={{ get: () => lenisRef.current }}>{children}</LenisContext.Provider>;
}
