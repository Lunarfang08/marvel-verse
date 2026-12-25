'use client';
import Link from 'next/link';
import { useCallback, useEffect, useRef, useState } from 'react';
import { resolve } from '../../lib/archive';
import { characters, universes } from '../../lib/data';
import { Art } from '../Art';
import { openSearch } from '../CommandPalette';
import { gsap, ScrollTrigger } from '../motion/gsap';
import { useIsoLayoutEffect } from '../motion/hooks';
import { Magnetic } from '../motion/Magnetic';
import { scrollToTarget } from '../motion/SmoothScroll';
import { Split } from '../motion/Split';
import { onIntroReady } from '../Preloader';
import { NexusCanvas } from '../three/NexusCanvas';
import type { NexusStageState } from '../three/NexusScene';

interface EarthPreset {
  id: string;
  code: string;
  accent: string;
  rim: string;
  quip: string;
}

const EARTH_PRESETS: EarthPreset[] = [
  { id: '616', code: '616', accent: '#FF2A1F', rim: '#ECE6DA', quip: 'Earth-616 · Prime Continuity' },
  { id: '1610', code: '1610', accent: '#00E5D4', rim: '#F4F0E8', quip: 'Earth-1610 · Electric Legacy' },
  { id: '65', code: '65', accent: '#FF4D8D', rim: '#FFE4EE', quip: 'Earth-65 · Ghost Frequency' },
  { id: '928', code: '928', accent: '#FF5E3A', rim: '#9CE2DC', quip: 'Earth-928 · Nueva York 2099' },
  { id: '90214', code: '90214', accent: '#D8D3C8', rim: '#FFFFFF', quip: 'Earth-90214 · Shadow Pulp' },
];

const ACT_META = [
  { num: '01', name: 'Prologue', progressTarget: 0 },
  { num: '02', name: 'Fly-Through', progressTarget: 0.42 },
  { num: '03', name: 'Collision', progressTarget: 0.67 },
  { num: '04', name: 'Aperture', progressTarget: 0.94 },
] as const;

const FLYTHROUGH_PLATES = [
  {
    id: 'peter-parker',
    coord: 'EARTH-616',
    startX: -8,
    startY: -8,
    endX: -48,
    endY: -22,
    rotZ: -6,
    pos: 'left-[4vw] top-[16vh] w-[12.5vw] max-w-[185px]',
  },
  {
    id: 'miles-morales',
    coord: 'EARTH-1610',
    startX: 8,
    startY: -8,
    endX: 48,
    endY: -24,
    rotZ: 6,
    pos: 'right-[4vw] top-[15vh] w-[12.5vw] max-w-[185px]',
  },
  {
    id: 'gwen-stacy',
    coord: 'EARTH-65',
    startX: -10,
    startY: 8,
    endX: -50,
    endY: 22,
    rotZ: 5,
    pos: 'left-[5vw] bottom-[15vh] w-[12vw] max-w-[175px]',
  },
  {
    id: 'miguel-ohara',
    coord: 'EARTH-928',
    startX: 10,
    startY: 8,
    endX: 50,
    endY: 22,
    rotZ: -5,
    pos: 'right-[5vw] bottom-[15vh] w-[12.5vw] max-w-[185px]',
  },
];

export function Hero() {
  const trackRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);

  const act1Ref = useRef<HTMLDivElement>(null);
  const act2Ref = useRef<HTMLDivElement>(null);
  const act3Ref = useRef<HTMLDivElement>(null);
  const act4Ref = useRef<HTMLDivElement>(null);

  const line1Ref = useRef<HTMLSpanElement>(null);
  const line2Ref = useRef<HTMLSpanElement>(null);
  const act1MetaRef = useRef<HTMLDivElement>(null);

  const beamTopRef = useRef<HTMLDivElement>(null);
  const beamMidRef = useRef<HTMLDivElement>(null);
  const beamBotRef = useRef<HTMLDivElement>(null);
  const portalApertureRef = useRef<HTMLDivElement>(null);

  const progressBarRef = useRef<HTMLDivElement>(null);
  const percentRef = useRef<HTMLSpanElement>(null);

  const [activeEarthIdx, setActiveEarthIdx] = useState(0);
  const [activeAct, setActiveAct] = useState(0);

  const activeEarth = EARTH_PRESETS[activeEarthIdx];

  const stage = useRef<NexusStageState>({
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    scroll: 0,
    scrollVelocity: 0,
    surge: 0,
    pulse: 0,
    accent: EARTH_PRESETS[0].accent,
    rim: EARTH_PRESETS[0].rim,
  });

  const selectEarth = useCallback((idx: number) => {
    setActiveEarthIdx(idx);
    const preset = EARTH_PRESETS[idx];
    stage.current.accent = preset.accent;
    stage.current.rim = preset.rim;
    stage.current.pulse = 1;
  }, []);

  useEffect(() => {
    let prevX = 0;
    let prevY = 0;
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = -(e.clientY / window.innerHeight) * 2 + 1;
      stage.current.vx = nx - prevX;
      stage.current.vy = ny - prevY;
      stage.current.x = nx;
      stage.current.y = ny;
      prevX = nx;
      prevY = ny;
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, []);

  const handleStageClick = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('a,button')) return;
    stage.current.pulse = 1;
  }, []);

  const jumpToAct = useCallback((actIndex: number) => {
    const track = trackRef.current;
    if (!track) return;
    const rect = track.getBoundingClientRect();
    const top = rect.top + window.scrollY;
    const scrollable = Math.max(1, track.offsetHeight - window.innerHeight);
    scrollToTarget(top + scrollable * ACT_META[actIndex].progressTarget);
  }, []);

  useIsoLayoutEffect(() => {
    const track = trackRef.current;
    const stg = stageRef.current;
    if (!track || !stg) return;

    const ctx = gsap.context(() => {
      const headlineChars = stg.querySelectorAll('.hero-line .split-char');
      const fadeEls = stg.querySelectorAll('[data-hero-fade]');
      gsap.set(headlineChars, { yPercent: 115, opacity: 0 });
      gsap.set(fadeEls, { y: 18, opacity: 0 });

      const playEntrance = () => {
        gsap
          .timeline()
          .to(headlineChars, {
            yPercent: 0,
            opacity: 1,
            duration: 1.15,
            ease: 'expo.out',
            stagger: 0.015,
          })
          .to(
            fadeEls,
            {
              y: 0,
              opacity: 1,
              duration: 0.85,
              ease: 'expo.out',
              stagger: 0.06,
            },
            '-=0.85',
          );
        ScrollTrigger.refresh();
      };
      const off = onIntroReady(playEntrance);

      const flyPlates = stg.querySelectorAll<HTMLElement>('[data-fly-plate]');
      const storyLines = stg.querySelectorAll<HTMLElement>('[data-story-line]');

      gsap.set([act2Ref.current, act3Ref.current, act4Ref.current], {
        autoAlpha: 0,
        pointerEvents: 'none',
      });
      gsap.set(storyLines, { clipPath: 'inset(100% 0% 0% 0%)', y: 34, opacity: 0 });
      gsap.set(portalApertureRef.current, { clipPath: 'circle(0% at 50% 50%)', scale: 0.92 });

      flyPlates.forEach((plate, idx) => {
        const spec = FLYTHROUGH_PLATES[idx];
        gsap.set(plate, {
          xPercent: spec.startX,
          yPercent: spec.startY,
          scale: 0.45,
          opacity: 0,
          rotateZ: spec.rotZ * 0.4,
        });
      });

      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: track,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 0.55,
          invalidateOnRefresh: true,
          onUpdate: self => {
            const p = self.progress;
            const rawVel = self.getVelocity();
            stage.current.scroll = p;
            stage.current.scrollVelocity = rawVel / 1200;

            if (progressBarRef.current) {
              progressBarRef.current.style.transform = `scaleX(${Math.max(0.02, p)})`;
            }
            if (percentRef.current) {
              percentRef.current.textContent = `${String(Math.round(p * 100)).padStart(3, '0')}%`;
            }

            const nextAct = p < 0.24 ? 0 : p < 0.56 ? 1 : p < 0.8 ? 2 : 3;
            setActiveAct(prev => (prev === nextAct ? prev : nextAct));
          },
        },
      });

      // BEAT 01 -> 02: Smooth editorial departure
      tl.set(act1Ref.current, { pointerEvents: 'auto' }, 0.0)
        .to(line1Ref.current, { xPercent: -24, opacity: 0, duration: 0.22 }, 0.03)
        .to(line2Ref.current, { xPercent: 22, opacity: 0, duration: 0.22 }, 0.04)
        .to(act1MetaRef.current, { y: -32, opacity: 0, duration: 0.18 }, 0.03)
        .set(act1Ref.current, { pointerEvents: 'none', autoAlpha: 0 }, 0.24)

        // BEAT 02: Fly-through manifesto + 4 clean archival plates
        .to(act2Ref.current, { autoAlpha: 1, duration: 0.06 }, 0.21)
        .to(
          storyLines,
          {
            clipPath: 'inset(0% 0% 0% 0%)',
            y: 0,
            opacity: 1,
            duration: 0.12,
            stagger: 0.035,
            ease: 'power2.out',
          },
          0.24,
        );

      flyPlates.forEach((plate, idx) => {
        const spec = FLYTHROUGH_PLATES[idx];
        const startAt = 0.22 + idx * 0.025;
        tl.to(
          plate,
          {
            opacity: 0.9,
            scale: 0.96,
            xPercent: spec.endX * 0.35,
            yPercent: spec.endY * 0.35,
            rotateZ: spec.rotZ * 0.7,
            duration: 0.14,
            ease: 'power1.out',
          },
          startAt,
        ).to(
          plate,
          {
            opacity: 0,
            scale: 1.45,
            xPercent: spec.endX,
            yPercent: spec.endY,
            rotateZ: spec.rotZ * 1.25,
            duration: 0.14,
            ease: 'power1.in',
          },
          startAt + 0.14,
        );
      });

      tl.to(storyLines, { y: -36, opacity: 0, duration: 0.09, stagger: 0.015 }, 0.48)
        .to(act2Ref.current, { autoAlpha: 0, duration: 0.06 }, 0.54)

        // BEAT 03: Opposing kinetic typography beams
        .to(act3Ref.current, { autoAlpha: 1, duration: 0.05 }, 0.54)
        .fromTo(beamTopRef.current, { xPercent: -28, opacity: 0.15 }, { xPercent: 14, opacity: 0.4, duration: 0.26 }, 0.54)
        .fromTo(beamMidRef.current, { scale: 0.88, opacity: 0, y: 20 }, { scale: 1, opacity: 1, y: 0, duration: 0.14, ease: 'power2.out' }, 0.56)
        .fromTo(beamBotRef.current, { xPercent: 24, opacity: 0.15 }, { xPercent: -20, opacity: 0.4, duration: 0.26 }, 0.54)
        .to(beamMidRef.current, { scale: 1.12, opacity: 0, duration: 0.08 }, 0.74)
        .to(act3Ref.current, { autoAlpha: 0, duration: 0.05 }, 0.79)

        // BEAT 04: Circular Aperture Reveal
        .set(act4Ref.current, { pointerEvents: 'auto' }, 0.8)
        .to(act4Ref.current, { autoAlpha: 1, duration: 0.04 }, 0.78)
        .to(
          portalApertureRef.current,
          {
            clipPath: 'circle(78% at 50% 50%)',
            scale: 1,
            duration: 0.18,
            ease: 'power2.out',
          },
          0.79,
        );

      const refreshTimer = window.setTimeout(() => ScrollTrigger.refresh(), 260);
      return () => {
        window.clearTimeout(refreshTimer);
        off();
      };
    }, track);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={trackRef}
      aria-label="MarvelVerse Interactive Prologue"
      className="ground-ink relative h-[440vh] border-b border-paper/10 bg-[#08080A]"
    >
      {/* Full-bleed sticky viewport */}
      <div
        ref={stageRef}
        onClick={handleStageClick}
        className="sticky top-0 flex h-[100svh] w-full flex-col justify-center overflow-hidden bg-[#08080A]"
      >
        {/* Photorealistic PBR Liquid-Chrome & Optical Glass 3D Stage */}
        <NexusCanvas stage={stage} accent={activeEarth.accent} />

        {/* ================================================================
            BEAT 01: ULTRA-CLEAN EDITORIAL OPENING
           ================================================================ */}
        <div
          ref={act1Ref}
          className="shell pointer-events-auto relative z-20 flex flex-col justify-center pb-12 pt-[var(--nav-h)]"
        >
          <div className="max-w-2xl">
            <p data-hero-fade className="t-mono mb-4 flex items-center gap-3 text-paper/55">
              <span
                className="h-1.5 w-1.5 rounded-full transition-colors duration-500"
                style={{ backgroundColor: activeEarth.accent }}
              />
              <span>{activeEarth.quip}</span>
            </p>

            <h1 className="select-none">
              <span
                ref={line1Ref}
                className="hero-line t-mega block text-[clamp(3.2rem,8.4vw,7.8rem)] leading-[0.84] text-paper will-change-transform"
              >
                <Split text="ONE TIMELINE?" mode="chars" />
              </span>
              <span
                ref={line2Ref}
                className="hero-line t-serif-i mt-1 block text-[clamp(2.5rem,6.2vw,5.8rem)] leading-[0.98] transition-colors duration-500 will-change-transform"
                style={{ color: activeEarth.accent }}
              >
                <Split text="How terribly boring." mode="chars" />
              </span>
            </h1>

            <div ref={act1MetaRef} data-hero-fade className="mt-6 space-y-6">
              <p className="t-body max-w-md text-sm text-paper/65 md:text-base">
                Sixty-four years of Marvel continuity — heroes, villains, suits, and fractured Earths — sculpted into one living archive.
              </p>

              {/* Clean single-row CTA + sleek minimal Earth light switcher */}
              <div className="flex flex-wrap items-center gap-4">
                <Magnetic strength={0.2}>
                  <Link
                    href="/characters"
                    className="group inline-flex items-center gap-3 rounded-full bg-paper px-6 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-ink transition-all duration-300 hover:bg-signal hover:text-white"
                  >
                    <span>Enter Archive</span>
                    <span className="transition-transform duration-300 group-hover:translate-x-1">→</span>
                  </Link>
                </Magnetic>

                <div
                  role="group"
                  aria-label="Shift Earth studio light"
                  className="inline-flex items-center gap-1 rounded-full border border-paper/15 bg-ink/50 p-1 backdrop-blur-md"
                >
                  {EARTH_PRESETS.map((earth, idx) => {
                    const isOn = idx === activeEarthIdx;
                    return (
                      <button
                        key={earth.id}
                        type="button"
                        onClick={() => selectEarth(idx)}
                        aria-pressed={isOn}
                        className="t-mono rounded-full px-2.5 py-1.5 text-[10px] transition-all duration-300"
                        style={{
                          backgroundColor: isOn ? earth.accent : 'transparent',
                          color: isOn ? '#08080A' : 'rgba(236,230,218,0.6)',
                        }}
                      >
                        {earth.code}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ================================================================
            BEAT 02: FLY-THROUGH MANIFESTO + 4 CLEAN ARCHIVAL PLATES
           ================================================================ */}
        <div
          ref={act2Ref}
          className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center overflow-hidden px-[var(--shell)]"
        >
          {FLYTHROUGH_PLATES.map(plate => {
            const c = resolve(plate.id);
            if (!c) return null;
            return (
              <div
                key={plate.id}
                data-fly-plate
                aria-hidden
                className={`pointer-events-none absolute hidden overflow-hidden rounded-sm border border-paper/15 bg-ink/80 p-1 shadow-2xl backdrop-blur-md will-change-transform md:block ${plate.pos}`}
              >
                <div className="relative aspect-[3/4] overflow-hidden">
                  <Art
                    src={c.imageUrl}
                    alt=""
                    w={420}
                    accent={c.accent}
                    className="h-full w-full"
                    imgClassName="grayscale-[35%] contrast-115"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-ink/90 via-transparent to-transparent" />
                  <span className="t-mono absolute left-2 top-2 text-[8.5px] text-paper/80">
                    {plate.coord}
                  </span>
                  <span className="t-display absolute bottom-2 left-2 text-base leading-none text-paper">
                    {c.name}
                  </span>
                </div>
              </div>
            );
          })}

          <div className="relative z-10 max-w-3xl text-center">
            <p data-story-line className="t-mono mb-4 text-paper/55">
              02 · Dimensional Fly-Through
            </p>
            <p
              data-story-line
              className="t-serif-i text-[clamp(1.6rem,3.4vw,3.1rem)] leading-[1.12] text-paper/85"
            >
              Every hero is a rumor from another Earth.
            </p>
            <h2
              data-story-line
              className="t-mega mt-3 text-[clamp(2.6rem,7.2vw,6.8rem)] leading-[0.84] text-paper"
            >
              EVERY SUIT IS A <span style={{ color: activeEarth.accent }}>SCAR</span> WITH BETTER BRANDING.
            </h2>
          </div>
        </div>

        {/* ================================================================
            BEAT 03: CLEAN OPPOSING KINETIC BEAMS
           ================================================================ */}
        <div
          ref={act3Ref}
          className="pointer-events-none absolute inset-0 z-20 flex flex-col items-center justify-center overflow-hidden"
        >
          <div
            ref={beamTopRef}
            className="t-mega whitespace-nowrap text-[clamp(3rem,8.5vw,8rem)] leading-none t-outline-paper opacity-25 will-change-transform"
          >
            HEROES · VILLAINS · VARIANTS · SUITS · EARTHS
          </div>

          <div ref={beamMidRef} className="shell my-7 text-center will-change-transform">
            <span className="t-mono text-paper/55">03 · Canonical Collision</span>
            <h2 className="t-mega mt-3 text-[clamp(2.6rem,7.6vw,7.2rem)] leading-[0.84] text-paper">
              64 YEARS OF INK, EGO <span style={{ color: activeEarth.accent }}>&amp;</span> COLLATERAL DAMAGE.
            </h2>
          </div>

          <div
            ref={beamBotRef}
            className="t-mega whitespace-nowrap text-[clamp(3rem,8.5vw,8rem)] leading-none t-outline-paper opacity-25 will-change-transform"
          >
            1962 · 616 · 1610 · 65 · 928 · 90214 · NEXUS
          </div>
        </div>

        {/* ================================================================
            BEAT 04: CLEAN CIRCULAR APERTURE LAUNCHPAD
           ================================================================ */}
        <div
          ref={act4Ref}
          className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center"
        >
          <div
            ref={portalApertureRef}
            className="relative flex h-full w-full flex-col items-center justify-center px-[var(--shell)] text-center will-change-transform"
            style={{
              background:
                'radial-gradient(circle at 50% 50%, rgba(16,16,20,0.42) 0%, rgba(8,8,10,0.92) 72%)',
            }}
          >
            <div
              aria-hidden
              className="pointer-events-none absolute h-[min(72vw,580px)] w-[min(72vw,580px)] rounded-full border border-paper/12"
            />

            <span className="t-mono relative z-10 mb-3 text-paper/55">04 · Aperture Ready</span>

            <h2 className="t-mega relative z-10 text-[clamp(3.6rem,11vw,10rem)] leading-[0.8] text-paper">
              STEP <span style={{ color: activeEarth.accent }}>INSIDE.</span>
            </h2>

            <p className="t-serif-i relative z-10 mt-4 text-xl text-paper/75 md:text-3xl">
              {characters.length} dossiers · {universes.length} mapped Earths · zero filler
            </p>

            <div className="relative z-10 mt-8 flex flex-wrap items-center justify-center gap-3">
              <Magnetic strength={0.2}>
                <Link
                  href="/characters"
                  className="inline-flex items-center gap-3 rounded-full bg-paper px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.14em] text-ink transition-colors duration-300 hover:bg-signal hover:text-white"
                >
                  <span>Enter the Archive</span>
                  <span>→</span>
                </Link>
              </Magnetic>

              <button
                type="button"
                onClick={() => openSearch()}
                className="t-mono inline-flex items-center gap-3 rounded-full border border-paper/25 bg-ink/60 px-6 py-3.5 text-paper/80 backdrop-blur-md transition-colors hover:border-paper hover:text-paper"
              >
                <span>Search {characters.length} files</span>
                <kbd className="text-[9px] text-paper/50">⌘K</kbd>
              </button>

              <button
                type="button"
                onClick={() => scrollToTarget('#multiverse-intro')}
                className="t-mono inline-flex items-center gap-2 rounded-full border border-paper/15 px-5 py-3.5 text-paper/65 transition-colors hover:border-paper/40 hover:text-paper"
              >
                <span>Chapter 01 ↓</span>
              </button>
            </div>
          </div>
        </div>

        {/* ================================================================
            SINGLE ULTRA-CLEAN FLOATING BOTTOM BAR (NEVER CLIPS)
           ================================================================ */}
        <div
          data-hero-fade
          className="pointer-events-auto absolute inset-x-0 bottom-0 z-40"
        >
          {/* Razor-thin top progress hairline */}
          <div className="h-px w-full bg-paper/10">
            <div
              ref={progressBarRef}
              className="h-full w-full origin-left transition-colors duration-500"
              style={{ backgroundColor: activeEarth.accent, transform: 'scaleX(0.02)' }}
            />
          </div>

          <div className="shell flex items-center justify-between gap-4 py-3.5">
            {/* Clickable act indicator pills */}
            <div className="flex items-center gap-3">
              <span className="t-mono text-paper/80">
                {ACT_META[activeAct].num} <span className="text-paper/30">/ 04</span>{' '}
                <span className="hidden text-paper/50 sm:inline">· {ACT_META[activeAct].name}</span>
              </span>
              <div className="hidden items-center gap-1.5 md:flex">
                {ACT_META.map((act, idx) => (
                  <button
                    key={act.num}
                    type="button"
                    onClick={() => jumpToAct(idx)}
                    aria-label={`Jump to ${act.name}`}
                    className="h-1.5 rounded-full transition-all duration-300"
                    style={{
                      width: idx === activeAct ? '20px' : '6px',
                      backgroundColor:
                        idx === activeAct ? activeEarth.accent : 'rgba(236,230,218,0.22)',
                    }}
                  />
                ))}
              </div>
            </div>

            {/* Center scroll prompt */}
            <span className="t-mono hidden items-center gap-2 text-paper/45 sm:inline-flex">
              <span className="hero-scroll-cue inline-block">↓</span>
              <span>{activeAct < 3 ? 'Scroll to explore' : 'Continue to Chapter 01'}</span>
            </span>

            {/* Right progress % + subtle skip */}
            <div className="flex items-center gap-4">
              <span ref={percentRef} className="t-mono w-9 text-right text-paper/65">
                000%
              </span>
              <button
                type="button"
                onClick={() => scrollToTarget('#multiverse-intro')}
                className="t-mono text-paper/45 transition-colors hover:text-paper"
              >
                Skip ↓
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
