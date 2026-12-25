'use client';
import { useEffect, useRef } from 'react';
import { gsap } from './gsap';

/** Pulls its child toward the pointer. Fine pointers only. */
export function Magnetic({ children, strength = 0.35, className = '' }: { children: React.ReactNode; strength?: number; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const xTo = gsap.quickTo(el, 'x', { duration: 0.8, ease: 'elastic.out(1, 0.4)' });
    const yTo = gsap.quickTo(el, 'y', { duration: 0.8, ease: 'elastic.out(1, 0.4)' });
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      xTo((e.clientX - (r.left + r.width / 2)) * strength);
      yTo((e.clientY - (r.top + r.height / 2)) * strength);
    };
    const leave = () => { xTo(0); yTo(0); };
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerleave', leave);
    return () => { el.removeEventListener('pointermove', move); el.removeEventListener('pointerleave', leave); };
  }, [strength]);
  return <span ref={ref} className={`inline-block will-change-transform ${className}`}>{children}</span>;
}

/**
 * Perspective tilt for artwork. Layers marked data-depth="n" parallax at different rates,
 * producing real dimensional depth from flat comic art.
 */
export function Tilt({ children, className = '', max = 9, style }: { children: React.ReactNode; className?: string; max?: number; style?: React.CSSProperties }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const inner = el.firstElementChild as HTMLElement | null; if (!inner) return;
    const rx = gsap.quickTo(inner, 'rotateX', { duration: 0.9, ease: 'power3.out' });
    const ry = gsap.quickTo(inner, 'rotateY', { duration: 0.9, ease: 'power3.out' });
    const layers = [...el.querySelectorAll<HTMLElement>('[data-depth]')].map(l => ({
      d: Number(l.dataset.depth) || 0,
      x: gsap.quickTo(l, 'x', { duration: 1, ease: 'power3.out' }),
      y: gsap.quickTo(l, 'y', { duration: 1, ease: 'power3.out' }),
    }));
    let rect: DOMRect | null = null;
    const enter = () => { rect = el.getBoundingClientRect(); };
    const move = (e: PointerEvent) => {
      const r = rect || (rect = el.getBoundingClientRect());
      if (!r.width || !r.height) return;
      const px = (e.clientX - r.left) / r.width - 0.5;
      const py = (e.clientY - r.top) / r.height - 0.5;
      ry(px * max * 2); rx(-py * max * 2);
      layers.forEach(l => { l.x(px * l.d * 40); l.y(py * l.d * 40); });
    };
    const leave = () => { rect = null; rx(0); ry(0); layers.forEach(l => { l.x(0); l.y(0); }); };
    el.addEventListener('pointerenter', enter, { passive: true });
    el.addEventListener('pointermove', move, { passive: true });
    el.addEventListener('pointerleave', leave, { passive: true });
    return () => {
      el.removeEventListener('pointerenter', enter);
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerleave', leave);
    };
  }, [max]);
  return <div ref={ref} className={className} style={{ perspective: 1100, ...style }}>{children}</div>;
}
