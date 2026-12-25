'use client';
import { useEffect, useRef, useState } from 'react';
import { gsap } from './motion/gsap';

/**
 * Context-aware cursor. Elements opt in with data-cursor="view|drag|explore|link|hide"
 * and an optional data-cursor-label. Native cursor is restored on touch, coarse
 * pointers and reduced-motion, and over text fields.
 */
const DEFAULT_LABEL: Record<string, string> = { view: 'View', drag: 'Drag', explore: 'Enter', open: 'Open', play: 'Play' };

export function Cursor() {
  const [enabled, setEnabled] = useState(false);
  const ring = useRef<HTMLDivElement>(null);
  const dot = useRef<HTMLDivElement>(null);
  const label = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)');
    const rm = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setEnabled(fine.matches && !rm.matches);
    update();
    fine.addEventListener('change', update); rm.addEventListener('change', update);
    return () => { fine.removeEventListener('change', update); rm.removeEventListener('change', update); };
  }, []);

  useEffect(() => {
    if (!enabled || !ring.current || !dot.current) return;
    const root = document.documentElement;
    root.classList.add('has-cursor');
    const r = ring.current, d = dot.current;
    gsap.set([r, d], { xPercent: -50, yPercent: -50, x: -100, y: -100 });
    const rx = gsap.quickTo(r, 'x', { duration: 0.55, ease: 'power3.out' });
    const ry = gsap.quickTo(r, 'y', { duration: 0.55, ease: 'power3.out' });
    const dx = gsap.quickTo(d, 'x', { duration: 0.08, ease: 'none' });
    const dy = gsap.quickTo(d, 'y', { duration: 0.08, ease: 'none' });
    let shown = false;
    const move = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      if (!shown) { shown = true; r.style.opacity = '1'; d.style.opacity = '1'; }
      rx(e.clientX); ry(e.clientY); dx(e.clientX); dy(e.clientY);
    };
    const over = (e: PointerEvent) => {
      const t = (e.target as Element | null)?.closest?.('[data-cursor],a,button,[role="button"],input,textarea,select,label');
      let mode = 'default'; let text = '';
      if (t) {
        const dc = t.getAttribute('data-cursor');
        if (dc) { mode = dc; text = t.getAttribute('data-cursor-label') || DEFAULT_LABEL[dc] || ''; }
        else if (/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)) mode = 'text';
        else mode = 'link';
      }
      r.dataset.mode = mode; d.dataset.mode = mode;
      if (label.current) label.current.textContent = text;
    };
    const down = () => gsap.to(r, { scale: 0.82, duration: 0.2 });
    const up = () => gsap.to(r, { scale: 1, duration: 0.5, ease: 'elastic.out(1,0.5)' });
    const leave = () => { shown = false; r.style.opacity = '0'; d.style.opacity = '0'; };
    document.addEventListener('pointermove', move, { passive: true });
    document.addEventListener('pointerover', over, { passive: true });
    document.addEventListener('pointerdown', down);
    document.addEventListener('pointerup', up);
    document.documentElement.addEventListener('pointerleave', leave);
    return () => {
      root.classList.remove('has-cursor');
      document.removeEventListener('pointermove', move);
      document.removeEventListener('pointerover', over);
      document.removeEventListener('pointerdown', down);
      document.removeEventListener('pointerup', up);
      document.documentElement.removeEventListener('pointerleave', leave);
    };
  }, [enabled]);

  if (!enabled) return null;
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-[130]">
      <div ref={ring} data-mode="default" className="mv-cursor-ring" style={{ opacity: 0 }}><span ref={label} /></div>
      <div ref={dot} data-mode="default" className="mv-cursor-dot" style={{ opacity: 0 }} />
    </div>
  );
}
