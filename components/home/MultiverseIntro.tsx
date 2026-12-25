'use client';
import Link from 'next/link';
import { useRef } from 'react';
import { resolve } from '../../lib/archive';
import { Art } from '../Art';
import { gsap } from '../motion/gsap';
import { useIsoLayoutEffect } from '../motion/hooks';
import { Tilt } from '../motion/Magnetic';
import { RevealText } from '../motion/Split';

const PLATES = [
  { id: 'peter-parker', coord: 'EARTH-616', caption: 'The Prime Continuity' },
  { id: 'miles-morales', coord: 'EARTH-1610', caption: 'The Electric Legacy' },
  { id: 'gwen-stacy', coord: 'EARTH-65', caption: 'The Ghost Frequency' },
  { id: 'miguel-ohara', coord: 'EARTH-928', caption: 'Nueva York / 2099' },
];

export function MultiverseIntro() {
  const sectionRef = useRef<HTMLElement>(null);

  useIsoLayoutEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = gsap.context(() => {
      const plates = el.querySelectorAll<HTMLElement>('[data-plate]');
      plates.forEach((p, idx) => {
        const yOffset = idx % 2 === 0 ? -48 : 48;
        gsap.fromTo(
          p,
          { y: -yOffset * 0.5 },
          {
            y: yOffset,
            ease: 'none',
            scrollTrigger: {
              trigger: el,
              start: 'top bottom',
              end: 'bottom top',
              scrub: true,
            },
          },
        );
      });
    }, el);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="multiverse-intro"
      ref={sectionRef}
      className="ground-paper relative overflow-hidden border-b border-ink/15 py-24 md:py-36"
    >
      <div className="halftone pointer-events-none absolute inset-0 text-ink opacity-[0.04]" />

      <div className="shell relative">
        <div className="grid gap-10 md:grid-cols-[0.45fr_1fr] md:items-end">
          <div>
            <span className="t-mono text-signal">Chapter 01 // Dimensional Thesis</span>
            <div className="mt-4 flex items-center gap-3">
              <span className="reg text-ink"><i /></span>
              <span className="t-mono text-ink/50">Print meets dimension</span>
            </div>
          </div>
          <RevealText
            as="h2"
            text="REALITY IS NOT A LINE. IT IS A STACK OF PLATES."
            mode="words"
            className="t-mega text-[clamp(3.2rem,8.4vw,8.2rem)] leading-[0.82] text-ink"
          />
        </div>

        <div className="mt-14 grid gap-12 lg:grid-cols-[0.9fr_1.5fr] lg:items-start">
          <div className="space-y-6 lg:sticky lg:top-28">
            <p className="t-serif text-3xl leading-[1.15] text-ink md:text-4xl">
              Every issue printed since 1962 opened a parallel coordinate. MarvelVerse maps the heroes, villains, costumes, and collisions between them.
            </p>
            <p className="t-body max-w-md text-sm text-ink/65 md:text-base">
              Built like an archival monograph and navigated like a dimensional instrument — compare two realities side by side, inspect costume evolution, or trace a character across Earths.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link href="/portal" className="btn-x">
                <span>Open Multiverse Portal</span>
                <span className="arrow">→</span>
              </Link>
              <Link href="/compare" className="btn-x">
                <span>Variant Collision</span>
                <span className="arrow">→</span>
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 sm:gap-7">
            {PLATES.map((p, i) => {
              const c = resolve(p.id);
              if (!c) return null;
              return (
                <div key={p.id} data-plate className={i % 2 === 1 ? 'mt-8 sm:mt-16' : ''}>
                  <Tilt max={7}>
                    <Link
                      href={`/characters/${c.slug}`}
                      data-cursor="view"
                      data-cursor-label="Inspect"
                      className="group block border border-ink/20 bg-paper-2 p-2.5 transition-colors hover:border-signal"
                    >
                      <div className="relative aspect-[3/4] overflow-hidden">
                        <Art
                          src={c.imageUrl}
                          alt={c.name}
                          w={700}
                          accent={c.accent}
                          label={c.avatar}
                          className="h-full w-full"
                          imgClassName="transition-transform duration-700 ease-expo group-hover:scale-105"
                        />
                        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink/80 via-transparent to-transparent" />
                        <span
                          data-depth="0.4"
                          className="t-mono absolute left-3 top-3 bg-ink/85 px-2 py-1 text-paper"
                        >
                          {p.coord}
                        </span>
                        <div data-depth="0.6" className="absolute bottom-3 left-3 right-3 text-paper">
                          <p className="t-display text-2xl leading-none sm:text-3xl">{c.name}</p>
                          <p className="t-mono mt-1 text-paper/70">{p.caption}</p>
                        </div>
                      </div>
                    </Link>
                  </Tilt>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
