'use client';
import { useEffect, useRef } from 'react';
import { gsap } from './motion/gsap';

const EARTHS = ['616', '1610', '65', '928', '90214', '8311', '2149', '295', '807128', '982', '838', '199999', '1218', '14412'];

export function onIntroReady(cb: () => void) {
  const w = window as Window & { __mvReady?: boolean };
  if (w.__mvReady) { cb(); return () => {}; }
  const h = () => cb();
  window.addEventListener('mv:ready', h, { once: true });
  return () => window.removeEventListener('mv:ready', h);
}
function markReady() {
  const w = window as Window & { __mvReady?: boolean };
  w.__mvReady = true;
  window.dispatchEvent(new Event('mv:ready'));
}

/** First-visit calibration sequence. Hidden pre-paint for returning sessions via html[data-seen]. */
export function Preloader() {
  const root = useRef<HTMLDivElement>(null);
  const count = useRef<HTMLSpanElement>(null);
  const earth = useRef<HTMLSpanElement>(null);
  const bar = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current;
    const seen = document.documentElement.dataset.seen === '1';
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!el || seen || reduce) { if (el) el.style.display = 'none'; markReady(); return; }
    try { sessionStorage.setItem('mv:seen', '1'); } catch { /* ignore */ }
    const obj = { v: 0 };
    let flick = 0;
    const tl = gsap.timeline();
    tl.to(obj, {
      v: 100, duration: 0.55, ease: 'power2.inOut',
      onUpdate: () => {
        if (count.current) count.current.textContent = String(Math.round(obj.v)).padStart(3, '0');
        if (bar.current) bar.current.style.transform = `scaleX(${obj.v / 100})`;
        if (earth.current && ++flick % 3 === 0) earth.current.textContent = `EARTH-${EARTHS[Math.floor(Math.random() * EARTHS.length)]}`;
      },
    })
      .add(() => { if (earth.current) earth.current.textContent = 'EARTH-616 // LOCKED'; })
      .to(el.querySelectorAll('[data-pl-fade]'), { opacity: 0, duration: 0.18 }, '+=0.05')
      .to(el.querySelector('[data-pl-top]'), { yPercent: -100, duration: 0.55, ease: 'expo.inOut' }, '<0.04')
      .to(el.querySelector('[data-pl-bottom]'), { yPercent: 100, duration: 0.55, ease: 'expo.inOut' }, '<')
      .add(() => markReady(), '-=0.45')
      .set(el, { display: 'none' });
    return () => { tl.kill(); };
  }, []);

  return (
    <div ref={root} className="mv-preloader fixed inset-0 z-[150] text-paper" aria-hidden>
      <div data-pl-top className="absolute inset-x-0 top-0 h-1/2 overflow-hidden bg-ink">
        <div className="shell flex h-full flex-col justify-between pb-0 pt-6" data-pl-fade>
          <div className="flex items-center justify-between">
            <span className="t-mono">Marvel<span className="text-signal">/</span>Verse — Nexus archive</span>
            <span className="t-mono text-paper/50">Calibrating multiverse</span>
          </div>
          <div className="flex items-end justify-between pb-3">
            <span ref={earth} className="t-mono text-signal">EARTH-616</span>
            <span className="t-mono hidden text-paper/40 sm:block">Do not adjust your reality</span>
          </div>
        </div>
      </div>
      <div data-pl-bottom className="absolute inset-x-0 bottom-0 h-1/2 overflow-hidden bg-ink">
        <div className="relative h-px w-full bg-paper/10"><div ref={bar} className="absolute inset-0 origin-left bg-signal" style={{ transform: 'scaleX(0)' }} /></div>
        <div className="shell flex h-full items-end justify-between pb-6" data-pl-fade>
          <span ref={count} className="t-mega text-[clamp(6rem,22vw,20rem)] leading-[0.75]">000</span>
          <span className="t-serif-i mb-3 max-w-[14ch] text-right text-xl text-paper/60 md:text-3xl">every universe, every version</span>
        </div>
      </div>
    </div>
  );
}
