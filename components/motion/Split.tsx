'use client';
import { createElement, useRef } from 'react';
import { gsap } from './gsap';
import { useIsoLayoutEffect } from './hooks';

type Tag = 'h1' | 'h2' | 'h3' | 'p' | 'span' | 'div';

/** Renders text as masked words → chars. Screen readers get the plain string. */
export function Split({ text, as = 'span', className = '', charClass = '', wordClass = '', mode = 'chars', style }: {
  text: string; as?: Tag; className?: string; charClass?: string; wordClass?: string; mode?: 'chars' | 'words'; style?: React.CSSProperties;
}) {
  const words = text.split(' ');
  return createElement(as, { className, 'aria-label': text, style },
    words.map((w, wi) => (
      <span key={wi} aria-hidden className={`inline-block overflow-hidden align-top ${wordClass}`} style={{ paddingBottom: '0.06em', marginBottom: '-0.06em', paddingRight: '0.02em' }}>
        {mode === 'words'
          ? <span className={`split-char ${charClass}`}>{w}</span>
          : [...w].map((ch, ci) => <span key={ci} className={`split-char ${charClass}`}>{ch}</span>)}
        {wi < words.length - 1 ? <span className="inline-block">&nbsp;</span> : null}
      </span>
    )),
  );
}

/** Masked character/word rise, triggered when the element enters the viewport. */
export function RevealText({ text, as = 'h2', className = '', mode = 'chars', delay = 0, stagger, start = 'top 85%', style }: {
  text: string; as?: Tag; className?: string; mode?: 'chars' | 'words'; delay?: number; stagger?: number; start?: string; style?: React.CSSProperties;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useIsoLayoutEffect(() => {
    const el = ref.current; if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(el.querySelectorAll('.split-char'), { yPercent: 115, rotate: mode === 'chars' ? 6 : 2 }, {
        yPercent: 0, rotate: 0, duration: 1.2, ease: 'expo.out', delay,
        stagger: stagger ?? (mode === 'chars' ? 0.022 : 0.06),
        scrollTrigger: { trigger: el, start, once: true },
      });
    }, el);
    return () => ctx.revert();
  }, [text]);
  return <div ref={ref} className="contents"><Split text={text} as={as} className={className} mode={mode} style={style} /></div>;
}

/** Generic block reveal: clip-path wipe for media, rise for copy. Kept deliberately rare. */
export function Reveal({ children, className = '', kind = 'rise', delay = 0, as = 'div' }: {
  children: React.ReactNode; className?: string; kind?: 'rise' | 'wipe' | 'iris'; delay?: number; as?: Tag;
}) {
  const ref = useRef<HTMLElement>(null);
  useIsoLayoutEffect(() => {
    const el = ref.current; if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const ctx = gsap.context(() => {
      const st = { trigger: el, start: 'top 88%', once: true };
      if (kind === 'wipe') gsap.fromTo(el, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.4, ease: 'expo.inOut', delay, scrollTrigger: st });
      else if (kind === 'iris') gsap.fromTo(el, { clipPath: 'circle(0% at 50% 50%)' }, { clipPath: 'circle(75% at 50% 50%)', duration: 1.6, ease: 'expo.inOut', delay, scrollTrigger: st });
      else gsap.fromTo(el, { y: 60, opacity: 0 }, { y: 0, opacity: 1, duration: 1.3, ease: 'expo.out', delay, scrollTrigger: st });
    }, el);
    return () => ctx.revert();
  }, []);
  return createElement(as, { ref, className }, children);
}
