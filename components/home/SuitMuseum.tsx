'use client';
import Link from 'next/link';
import { useRef } from 'react';
import { museumSuits, pad } from '../../lib/archive';
import { Art } from '../Art';
import { gsap } from '../motion/gsap';
import { useIsoLayoutEffect } from '../motion/hooks';
import { RevealText } from '../motion/Split';

export function SuitMuseum() {
  const wrapRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const items = museumSuits.slice(0, 10);

  useIsoLayoutEffect(() => {
    const wrap = wrapRef.current;
    const track = trackRef.current;
    if (!wrap || !track) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const mm = gsap.matchMedia();
    mm.add('(min-width: 1024px)', () => {
      const getDistance = () => Math.max(0, track.scrollWidth - window.innerWidth + 120);
      gsap.to(track, {
        x: () => -getDistance(),
        ease: 'none',
        scrollTrigger: {
          trigger: wrap,
          start: 'top top',
          end: () => `+=${getDistance() + 360}`,
          scrub: 0.7,
          pin: true,
          invalidateOnRefresh: true,
          anticipatePin: 1,
        },
      });
    });

    return () => mm.revert();
  }, []);

  return (
    <section
      ref={wrapRef}
      className="ground-ink relative overflow-hidden border-b border-paper/10 py-20 lg:flex lg:min-h-screen lg:flex-col lg:justify-center lg:py-12"
    >
      <div className="shell mb-10 flex flex-wrap items-end justify-between gap-6">
        <div>
          <span className="t-mono text-signal">Chapter 04 // Digital Costume Gallery</span>
          <RevealText
            as="h2"
            text="THE SUIT MUSEUM."
            mode="chars"
            className="t-mega mt-3 text-[clamp(3.2rem,8vw,7.8rem)] leading-[0.8]"
          />
        </div>
        <div className="flex items-center gap-5">
          <span className="t-mono hidden text-paper/45 lg:inline">Scroll horizontally →</span>
          <Link href="/suits" className="btn-x">
            <span>Enter Full Museum</span>
            <span className="arrow">→</span>
          </Link>
        </div>
      </div>

      <div
        ref={trackRef}
        className="shell no-scrollbar flex gap-6 overflow-x-auto pb-4 lg:overflow-visible lg:pb-0"
      >
        {items.map(({ suit, character }, i) => (
          <Link
            key={`${character.id}-${suit.id}`}
            href={`/suits/${character.slug}/${suit.id}`}
            data-cursor="view"
            data-cursor-label="Inspect"
            className="group relative flex w-[78vw] max-w-[380px] shrink-0 flex-col justify-between border border-paper/15 bg-ink-2 p-4 transition-colors duration-500 hover:border-paper/50 lg:w-[340px]"
          >
            <div>
              <div className="mb-3 flex items-center justify-between">
                <span className="t-mono text-signal">EXHIBIT {pad(i + 1, 2)}</span>
                <span className="t-mono text-paper/45">{suit.era}</span>
              </div>
              <div className="relative aspect-[3/4] overflow-hidden bg-ink">
                <div
                  aria-hidden
                  className="pointer-events-none absolute inset-0 opacity-40 transition-opacity duration-500 group-hover:opacity-70"
                  style={{ background: `radial-gradient(circle at 70% 20%, ${suit.color}, transparent 60%)` }}
                />
                <Art
                  src={suit.imageUrl || character.imageUrl}
                  alt={`${suit.name} worn by ${character.name}`}
                  w={720}
                  accent={suit.color}
                  label={character.avatar}
                  className="h-full w-full"
                  imgClassName="transition-transform duration-700 ease-expo group-hover:scale-105"
                />
              </div>
            </div>

            <div className="mt-5">
              <div className="flex items-center justify-between gap-2">
                <span className="t-mono text-paper/50">{character.name}</span>
                <span className="h-2.5 w-2.5 border border-paper/30" style={{ background: suit.color }} />
              </div>
              <h3 className="t-display mt-1.5 text-3xl leading-none text-paper transition-colors group-hover:text-signal">
                {suit.name}
              </h3>
              <p className="mt-2 line-clamp-2 text-xs leading-5 text-paper/55">{suit.description}</p>
            </div>
          </Link>
        ))}

        <Link
          href="/suits"
          className="flex w-[72vw] max-w-[320px] shrink-0 flex-col items-center justify-center border border-dashed border-paper/25 bg-ink-2/40 p-8 text-center transition-colors hover:border-signal hover:bg-signal/10 lg:w-[300px]"
        >
          <span className="t-mono text-signal">Full Wing</span>
          <span className="t-mega mt-4 text-5xl text-paper">ALL SUITS</span>
          <span className="t-mono mt-4 text-paper/60">Explore complete collection ↗</span>
        </Link>
      </div>
    </section>
  );
}
