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
  label: string;
  accent: string;
  rim: string;
  characterId: string;
  quip: string;
}

const EARTH_PRESETS: EarthPreset[] = [
  {
    id: '616',
    code: 'E-616',
    label: 'Earth-616',
    accent: '#FF2A1F',
    rim: '#ECE6DA',
    characterId: 'peter-parker',
    quip: 'Original trauma. Iconic silhouette.',
  },
  {
    id: '1610',
    code: 'E-1610',
    label: 'Earth-1610',
    accent: '#00E5D4',
    rim: '#F4F0E8',
    characterId: 'miles-morales',
    quip: 'Borrowed the mask. Stole the show.',
  },
  {
    id: '65',
    code: 'E-65',
    label: 'Earth-65',
    accent: '#FF4D8D',
    rim: '#FFE4EE',
    characterId: 'gwen-stacy',
    quip: 'Drummer first. Multiverse problem second.',
  },
  {
    id: '928',
    code: 'E-928',
    label: 'Earth-928',
    accent: '#FF3B30',
    rim: '#9CE2DC',
    characterId: 'miguel-ohara',
    quip: 'Zero jokes. Maximum jawline.',
  },
  {
    id: '90214',
    code: 'E-90214',
    label: 'Earth-90214',
    accent: '#D8D3C8',
    rim: '#FFFFFF',
    characterId: 'spider-man-noir',
    quip: 'Color is overrated anyway.',
  },
];

const ACT_META = [
  {
    num: '01',
    name: 'Monolith',
    transmission: 'CANONICAL INTEGRITY AT 14% — YOU’RE WELCOME',
    progressTarget: 0,
  },
  {
    num: '02',
    name: 'Fly-Through',
    transmission: 'BREACHING DIMENSIONAL GATES // 6 SIGNATURES LOCKED',
    progressTarget: 0.42,
  },
  {
    num: '03',
    name: 'Collision',
    transmission: 'WARNING: INCURSION VELOCITY EXCEEDING SAFE LIMITS',
    progressTarget: 0.67,
  },
  {
    num: '04',
    name: 'Aperture',
    transmission: 'PORTAL STABILIZED — TRY NOT TO BREAK EARTH-616',
    progressTarget: 0.94,
  },
] as const;

const FLYTHROUGH_PLATES = [
  {
    id: 'peter-parker',
    coord: 'E-616',
    startX: -12,
    startY: -8,
    endX: -54,
    endY: -26,
    rotZ: -11,
    pos: 'left-[22%] top-[24%] w-[14vw] max-w-[210px]',
  },
  {
    id: 'miles-morales',
    coord: 'E-1610',
    startX: 12,
    startY: -10,
    endX: 56,
    endY: -28,
    rotZ: 10,
    pos: 'right-[22%] top-[20%] w-[14vw] max-w-[210px]',
  },
  {
    id: 'gwen-stacy',
    coord: 'E-65',
    startX: -14,
    startY: 10,
    endX: -58,
    endY: 28,
    rotZ: 9,
    pos: 'left-[20%] bottom-[20%] w-[13.5vw] max-w-[200px]',
  },
  {
    id: 'miguel-ohara',
    coord: 'E-928',
    startX: 14,
    startY: 8,
    endX: 54,
    endY: 26,
    rotZ: -9,
    pos: 'right-[20%] bottom-[22%] w-[14vw] max-w-[210px]',
  },
  {
    id: 'spider-man-noir',
    coord: 'E-90214',
    startX: -18,
    startY: 0,
    endX: -72,
    endY: -4,
    rotZ: -6,
    pos: 'left-[3%] top-[44%] w-[11vw] max-w-[165px]',
  },
  {
    id: 'otto-octavius',
    coord: 'E-616 // SUP',
    startX: 18,
    startY: 0,
    endX: 72,
    endY: 6,
    rotZ: 7,
    pos: 'right-[3%] top-[42%] w-[11vw] max-w-[165px]',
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
  const line3Ref = useRef<HTMLSpanElement>(null);
  const act1MetaRef = useRef<HTMLDivElement>(null);
  const cameoRef = useRef<HTMLDivElement>(null);

  const watermarkRef = useRef<HTMLDivElement>(null);
  const collisionVeilRef = useRef<HTMLDivElement>(null);
  const beamTopRef = useRef<HTMLDivElement>(null);
  const beamMidRef = useRef<HTMLDivElement>(null);
  const beamBotRef = useRef<HTMLDivElement>(null);
  const portalApertureRef = useRef<HTMLDivElement>(null);

  const progressBarRef = useRef<HTMLDivElement>(null);
  const percentRef = useRef<HTMLSpanElement>(null);
  const coordsRef = useRef<HTMLSpanElement>(null);
  const warpRef = useRef<HTMLSpanElement>(null);

  const [activeEarthIdx, setActiveEarthIdx] = useState(0);
  const [activeAct, setActiveAct] = useState(0);
  const [surging, setSurging] = useState(false);

  const activeEarth = EARTH_PRESETS[activeEarthIdx];
  const activeChar = resolve(activeEarth.characterId) ?? characters[0];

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
      if (coordsRef.current) {
        const px = String(Math.round((nx + 1) * 50)).padStart(3, '0');
        const py = String(Math.round((1 - ny) * 50)).padStart(3, '0');
        coordsRef.current.textContent = `X.${px} / Y.${py}`;
      }
    };

    const onUp = () => {
      stage.current.surge = 0;
      setSurging(false);
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerup', onUp, { passive: true });
    window.addEventListener('pointercancel', onUp, { passive: true });
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
    };
  }, []);

  const triggerSurgeStart = useCallback(() => {
    stage.current.surge = 1;
    stage.current.pulse = 1;
    setSurging(true);
  }, []);

  const triggerSurgeEnd = useCallback(() => {
    stage.current.surge = 0;
    setSurging(false);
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
    const targetY = top + scrollable * ACT_META[actIndex].progressTarget;
    scrollToTarget(targetY);
  }, []);

  // 4-Beat GSAP ScrollTrigger + Lenis Velocity Choreography
  useIsoLayoutEffect(() => {
    const track = trackRef.current;
    const stg = stageRef.current;
    if (!track || !stg) return;

    const ctx = gsap.context(() => {
      const headlineChars = stg.querySelectorAll('.hero-line .split-char');
      const fadeEls = stg.querySelectorAll('[data-hero-fade]');
      gsap.set(headlineChars, { yPercent: 120, rotate: 5 });
      gsap.set(fadeEls, { y: 24, opacity: 0 });

      const playEntrance = () => {
        gsap
          .timeline()
          .to(headlineChars, {
            yPercent: 0,
            rotate: 0,
            duration: 1.15,
            ease: 'expo.out',
            stagger: 0.016,
          })
          .to(
            fadeEls,
            {
              y: 0,
              opacity: 1,
              duration: 0.8,
              ease: 'expo.out',
              stagger: 0.05,
            },
            '-=0.8',
          );
        ScrollTrigger.refresh();
      };
      const off = onIntroReady(playEntrance);

      // Initial hidden states for Beats 02, 03, 04
      const flyPlates = stg.querySelectorAll<HTMLElement>('[data-fly-plate]');
      const storyLines = stg.querySelectorAll<HTMLElement>('[data-story-line]');

      gsap.set([act2Ref.current, act3Ref.current, act4Ref.current], {
        autoAlpha: 0,
        pointerEvents: 'none',
      });
      gsap.set(storyLines, { clipPath: 'inset(100% 0% 0% 0%)', y: 40, opacity: 0 });
      gsap.set(collisionVeilRef.current, { clipPath: 'polygon(0% 100%, 100% 100%, 100% 100%, 0% 100%)' });
      gsap.set(portalApertureRef.current, { clipPath: 'circle(0% at 50% 50%)', scale: 0.86 });

      flyPlates.forEach((plate, idx) => {
        const spec = FLYTHROUGH_PLATES[idx];
        gsap.set(plate, {
          xPercent: spec.startX,
          yPercent: spec.startY,
          scale: 0.28,
          opacity: 0,
          rotateZ: spec.rotZ * 0.4,
        });
      });

      // Master 4-Beat Scrubbed Timeline (total normalized duration = 1.0)
      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: track,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 0.5,
          invalidateOnRefresh: true,
          onUpdate: self => {
            const p = self.progress;
            const rawVel = self.getVelocity();
            stage.current.scroll = p;
            stage.current.scrollVelocity = rawVel / 1100;

            if (progressBarRef.current) {
              progressBarRef.current.style.transform = `scaleY(${Math.max(0.03, p)})`;
            }
            if (percentRef.current) {
              percentRef.current.textContent = `${String(Math.round(p * 100)).padStart(3, '0')}%`;
            }
            if (warpRef.current) {
              const mach = (1 + Math.min(Math.abs(rawVel) / 650, 8.9)).toFixed(1);
              warpRef.current.textContent = `WARP ${mach}X`;
            }

            const nextAct = p < 0.24 ? 0 : p < 0.56 ? 1 : p < 0.8 ? 2 : 3;
            setActiveAct(prev => (prev === nextAct ? prev : nextAct));
          },
        },
      });

      // ================================================================
      // BEAT 01 -> 02 (0.00 -> 0.24): Violent kinetic shear & Z-flyout
      // ================================================================
      tl.set(act1Ref.current, { pointerEvents: 'auto' }, 0.0)
        .to(
          line1Ref.current,
          { xPercent: -38, skewX: -8, scale: 1.08, fontStretch: '120%', opacity: 0, duration: 0.22 },
          0.02,
        )
        .to(
          line2Ref.current,
          { xPercent: 42, skewX: 8, scale: 1.14, fontStretch: '125%', opacity: 0, duration: 0.22 },
          0.03,
        )
        .to(
          line3Ref.current,
          { xPercent: -30, skewX: -6, scale: 1.06, fontStretch: '115%', opacity: 0, duration: 0.22 },
          0.04,
        )
        .to(act1MetaRef.current, { y: -56, opacity: 0, duration: 0.16 }, 0.02)
        .to(
          cameoRef.current,
          { xPercent: 42, yPercent: -18, scale: 1.55, rotateZ: 7, opacity: 0, duration: 0.22 },
          0.02,
        )
        .set(act1Ref.current, { pointerEvents: 'none', autoAlpha: 0 }, 0.23)

        // ================================================================
        // BEAT 02 (0.20 -> 0.56): 3D Multiverse Fly-Through & Manifesto
        // ================================================================
        .to(act2Ref.current, { autoAlpha: 1, duration: 0.06 }, 0.2)
        .fromTo(
          watermarkRef.current,
          { xPercent: 18, opacity: 0 },
          { xPercent: -48, opacity: 0.08, duration: 0.36 },
          0.2,
        )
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

      // 6 archival plates fly from deep Z-space right past the camera!
      flyPlates.forEach((plate, idx) => {
        const spec = FLYTHROUGH_PLATES[idx];
        const startAt = 0.21 + idx * 0.025;
        tl.to(
          plate,
          {
            opacity: 0.92,
            scale: 0.92,
            xPercent: spec.endX * 0.45,
            yPercent: spec.endY * 0.45,
            rotateZ: spec.rotZ * 0.75,
            duration: 0.14,
            ease: 'power1.out',
          },
          startAt,
        ).to(
          plate,
          {
            opacity: 0,
            scale: 1.65,
            xPercent: spec.endX,
            yPercent: spec.endY,
            rotateZ: spec.rotZ * 1.4,
            duration: 0.14,
            ease: 'power1.in',
          },
          startAt + 0.14,
        );
      });

      // Exit Beat 02
      tl.to(storyLines, { y: -44, opacity: 0, scale: 1.08, duration: 0.09, stagger: 0.015 }, 0.48)
        .to(act2Ref.current, { autoAlpha: 0, duration: 0.06 }, 0.54)

        // ================================================================
        // BEAT 03 (0.54 -> 0.80): Diagonal Comic Slash + Opposing Kinetic Beams
        // ================================================================
        .to(act3Ref.current, { autoAlpha: 1, duration: 0.05 }, 0.54)
        .to(
          collisionVeilRef.current,
          {
            clipPath: 'polygon(0% 18%, 100% 0%, 100% 82%, 0% 100%)',
            duration: 0.12,
            ease: 'power2.out',
          },
          0.54,
        )
        .fromTo(
          beamTopRef.current,
          { xPercent: -35, opacity: 0.2 },
          { xPercent: 18, opacity: 1, duration: 0.26 },
          0.54,
        )
        .fromTo(
          beamMidRef.current,
          { scale: 0.78, opacity: 0, y: 24 },
          { scale: 1.04, opacity: 1, y: 0, duration: 0.16, ease: 'power2.out' },
          0.56,
        )
        .fromTo(
          beamBotRef.current,
          { xPercent: 28, opacity: 0.2 },
          { xPercent: -26, opacity: 1, duration: 0.26 },
          0.54,
        )
        .to(
          collisionVeilRef.current,
          {
            clipPath: 'polygon(0% 0%, 100% 0%, 100% 0%, 0% 0%)',
            duration: 0.09,
          },
          0.74,
        )
        .to(beamMidRef.current, { scale: 1.24, opacity: 0, duration: 0.08 }, 0.74)
        .to(act3Ref.current, { autoAlpha: 0, duration: 0.05 }, 0.79)

        // ================================================================
        // BEAT 04 (0.78 -> 1.00): Circular Portal Aperture Iris Reveal
        // ================================================================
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
      aria-label="MarvelVerse Interactive Multiverse Prologue"
      className="ground-ink relative h-[460vh] border-b border-paper/10"
    >
      {/* Full-bleed sticky cinematic viewport */}
      <div
        ref={stageRef}
        onClick={handleStageClick}
        className={`sticky top-0 flex h-[100svh] w-full flex-col justify-between overflow-hidden pt-[var(--nav-h)] transition-[filter] duration-300 ${
          surging ? 'hero-surging' : ''
        }`}
      >
        {/* Subtle blueprint grid + vignette */}
        <div className="tex-grid pointer-events-none absolute inset-0 text-paper opacity-[0.032]" />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse at 50% 50%, transparent 36%, rgba(11,11,12,0.78) 100%)',
          }}
        />

        {/* Living 3D WebGL Spatial Multiverse Tunnel */}
        <NexusCanvas stage={stage} accent={activeEarth.accent} />

        {/* Persistent Top Telemetry Bar */}
        <div
          data-hero-fade
          className="shell relative z-40 flex items-center justify-between gap-4 pt-4 md:pt-5"
        >
          <div className="flex items-center gap-3">
            <span className="reg" style={{ color: activeEarth.accent }}>
              <i />
            </span>
            <span className="t-mono text-paper/75">
              Issue 000 <span className="text-paper/30">//</span>{' '}
              <span style={{ color: activeEarth.accent }}>
                {ACT_META[activeAct].num} · {ACT_META[activeAct].name}
              </span>
            </span>
          </div>

          <div className="flex items-center gap-4 md:gap-6">
            <span ref={warpRef} className="t-mono hidden text-paper/55 sm:inline" aria-hidden>
              WARP 1.0X
            </span>
            <span ref={coordsRef} className="t-mono hidden text-paper/40 lg:inline" aria-hidden>
              X.050 / Y.050
            </span>
            <button
              type="button"
              onClick={() => scrollToTarget('#multiverse-intro')}
              className="t-mono group flex items-center gap-2 border border-paper/20 bg-ink/55 px-3 py-1.5 text-paper/75 backdrop-blur-md transition-colors hover:border-paper hover:text-paper"
            >
              <span>Skip Intro</span>
              <span className="transition-transform duration-300 group-hover:translate-y-0.5">↓</span>
            </button>
          </div>
        </div>

        {/* ================================================================
            BEAT 01: THE MONOLITH PROLOGUE
           ================================================================ */}
        <div
          ref={act1Ref}
          className="shell pointer-events-auto relative z-20 my-auto grid items-center gap-8 pb-14 pt-2 lg:grid-cols-[1.25fr_0.75fr]"
        >
          <div>
            <div data-hero-fade className="mb-4 flex flex-wrap items-center gap-3">
              <span
                className="t-mono inline-flex items-center gap-2 border px-3 py-1 backdrop-blur-sm transition-colors duration-500"
                style={{
                  borderColor: `${activeEarth.accent}88`,
                  backgroundColor: `${activeEarth.accent}1A`,
                  color: activeEarth.accent,
                }}
              >
                <span
                  className="h-1.5 w-1.5 rounded-full"
                  style={{ backgroundColor: activeEarth.accent }}
                />
                Do Not Adjust Your Reality
              </span>
              <span className="t-serif-i hidden text-xl text-paper/70 sm:inline md:text-2xl">
                {activeEarth.quip}
              </span>
            </div>

            <h1 className="t-mega select-none text-[clamp(3.6rem,10.6vw,9.8rem)] leading-[0.78]">
              <span ref={line1Ref} className="hero-line block will-change-transform">
                <Split text="ONE" mode="chars" />
              </span>
              <span
                ref={line2Ref}
                className="hero-line block transition-colors duration-500 will-change-transform"
                style={{ color: activeEarth.accent }}
              >
                <Split text="TIMELINE?" mode="chars" />
              </span>
              <span
                ref={line3Ref}
                className="hero-line t-outline-paper block opacity-85 will-change-transform"
              >
                <Split text="HOW BORING." mode="chars" />
              </span>
            </h1>

            <div ref={act1MetaRef} data-hero-fade className="mt-6 space-y-5 md:mt-8">
              <p className="t-body max-w-lg text-sm text-paper/70 md:text-base">
                Sixty-four years of ink, ego, and collateral damage — scroll to fly straight through the dimensional rift.
              </p>

              {/* Interactive Earth Frequency Switcher + Hold-to-Fracture Overdrive */}
              <div className="flex flex-wrap items-center gap-2">
                {EARTH_PRESETS.map((earth, idx) => {
                  const isOn = idx === activeEarthIdx;
                  return (
                    <button
                      key={earth.id}
                      type="button"
                      onClick={() => selectEarth(idx)}
                      aria-pressed={isOn}
                      className="t-mono flex items-center gap-2 border px-3 py-2 text-[10px] backdrop-blur-md transition-all duration-300"
                      style={{
                        borderColor: isOn ? earth.accent : 'rgba(236,230,218,0.18)',
                        backgroundColor: isOn ? `${earth.accent}24` : 'rgba(11,11,12,0.55)',
                        color: isOn ? '#FFFFFF' : 'rgba(236,230,218,0.68)',
                      }}
                    >
                      <span
                        className="h-1.5 w-1.5 rounded-full transition-transform duration-300"
                        style={{
                          backgroundColor: earth.accent,
                          transform: isOn ? 'scale(1.35)' : 'scale(0.85)',
                        }}
                      />
                      <span>{earth.code}</span>
                    </button>
                  );
                })}

                <button
                  type="button"
                  onPointerDown={triggerSurgeStart}
                  onPointerUp={triggerSurgeEnd}
                  onPointerLeave={triggerSurgeEnd}
                  data-cursor="play"
                  data-cursor-label="Hold"
                  className="t-mono ml-0 flex items-center gap-2 border border-paper/40 bg-paper/10 px-3.5 py-2 text-[10px] text-paper backdrop-blur-md transition-all duration-300 hover:border-paper hover:bg-paper hover:text-ink sm:ml-2"
                >
                  <span className="live-dot" style={{ backgroundColor: activeEarth.accent }} />
                  <span>{surging ? 'Hyperdrive On…' : 'Hold to Fracture'}</span>
                </button>
              </div>
            </div>
          </div>

          {/* Right-side live Specimen Plate */}
          <div ref={cameoRef} data-hero-fade className="hidden justify-self-end lg:block will-change-transform">
            <Link
              href={`/characters/${activeChar.slug}`}
              data-cursor="view"
              data-cursor-label="Inspect"
              className="brackets group block w-[265px] border border-paper/20 bg-ink/75 p-2.5 backdrop-blur-md transition-colors duration-500 hover:border-paper/60 xl:w-[305px]"
              style={{ color: activeEarth.accent }}
            >
              <span className="b tl" />
              <span className="b tr" />
              <span className="b bl" />
              <span className="b br" />

              <div className="relative aspect-[3/4] overflow-hidden bg-ink-2">
                <Art
                  key={activeChar.id}
                  src={activeChar.imageUrl}
                  alt={activeChar.name}
                  w={640}
                  priority
                  accent={activeEarth.accent}
                  label={activeChar.avatar}
                  className="h-full w-full"
                  imgClassName="grayscale contrast-125 transition-all duration-700 ease-expo group-hover:grayscale-0 group-hover:scale-105"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink via-ink/15 to-transparent" />
                <div className="absolute left-3 right-3 top-3 flex items-center justify-between text-paper">
                  <span className="t-mono bg-ink/85 px-2 py-1 text-[9.5px]" style={{ color: activeEarth.accent }}>
                    {activeEarth.label}
                  </span>
                  <span className="t-mono bg-ink/70 px-1.5 py-1 text-[9px] text-paper/65">
                    FILE 0{activeEarthIdx + 1}
                  </span>
                </div>
                <div className="absolute bottom-3 left-3 right-3 text-paper">
                  <p className="t-display text-2xl leading-none">{activeChar.name}</p>
                  <p className="t-mono mt-1 text-[9.5px] text-paper/65">{activeChar.identity}</p>
                </div>
              </div>
            </Link>
          </div>
        </div>

        {/* ================================================================
            BEAT 02: THE MULTIVERSE FLY-THROUGH (6 Z-SPACE PLATES + MANIFESTO)
           ================================================================ */}
        <div
          ref={act2Ref}
          className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center overflow-hidden px-[var(--shell)]"
        >
          {/* Giant horizontal roaring watermark */}
          <div
            ref={watermarkRef}
            aria-hidden
            className="t-mega pointer-events-none absolute whitespace-nowrap text-[clamp(8rem,22vw,22rem)] text-paper opacity-0 will-change-transform"
          >
            EARTH-616 ✦ EARTH-1610 ✦ EARTH-65 ✦ EARTH-928 ✦ EARTH-90214
          </div>

          {/* 6 Archival Plates flying from deep Z-space past the camera */}
          {FLYTHROUGH_PLATES.map(plate => {
            const c = resolve(plate.id);
            if (!c) return null;
            return (
              <div
                key={plate.id}
                data-fly-plate
                aria-hidden
                className={`pointer-events-none absolute hidden border border-paper/25 bg-ink/85 p-1.5 shadow-2xl backdrop-blur-sm will-change-transform md:block ${plate.pos}`}
              >
                <div className="relative aspect-[3/4] overflow-hidden">
                  <Art
                    src={c.imageUrl}
                    alt=""
                    w={460}
                    accent={c.accent}
                    className="h-full w-full"
                    imgClassName="contrast-125"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-ink/90 via-transparent to-transparent" />
                  <span className="t-mono absolute left-2 top-2 bg-ink/90 px-1.5 py-0.5 text-[9px] text-signal">
                    {plate.coord}
                  </span>
                  <span className="t-display absolute bottom-2 left-2 text-lg leading-none text-paper">
                    {c.name}
                  </span>
                </div>
              </div>
            );
          })}

          {/* Unmasked editorial manifesto */}
          <div className="relative z-10 max-w-4xl text-center">
            <p
              data-story-line
              className="t-mono mb-4 inline-flex items-center gap-3 text-paper/80"
            >
              <span className="h-px w-8 bg-signal" />
              <span>Beat 02 // Dimensional Fly-Through</span>
              <span className="h-px w-8 bg-signal" />
            </p>

            <p
              data-story-line
              className="t-serif-i text-[clamp(1.65rem,3.6vw,3.3rem)] leading-[1.12] text-paper/90"
            >
              Every hero is a rumor from another Earth.
            </p>

            <h2
              data-story-line
              className="t-mega mt-3 text-[clamp(2.8rem,7.8vw,7.4rem)] leading-[0.82] text-paper"
            >
              EVERY SUIT IS A <span style={{ color: activeEarth.accent }}>SCAR</span> WITH BETTER BRANDING.
            </h2>

            <p
              data-story-line
              className="t-body mx-auto mt-5 max-w-xl text-sm text-paper/75 md:text-base"
            >
              We shattered the canon, cross-indexed every variant, and left the multiverse gate wide open.
            </p>
          </div>
        </div>

        {/* ================================================================
            BEAT 03: THE COLLISION (DIAGONAL SLASH + OPPOSING KINETIC BEAMS)
           ================================================================ */}
        <div
          ref={act3Ref}
          className="pointer-events-none absolute inset-0 z-20 flex flex-col items-center justify-center overflow-hidden"
        >
          {/* Dramatic diagonal crimson-halftone comic slash */}
          <div
            ref={collisionVeilRef}
            aria-hidden
            className="pointer-events-none absolute inset-0"
            style={{
              background: `linear-gradient(125deg, ${activeEarth.accent}24 0%, rgba(11,11,12,0.88) 48%, ${activeEarth.accent}1C 100%)`,
            }}
          >
            <div className="halftone-lg absolute inset-0 text-paper opacity-[0.06]" />
          </div>

          <div
            ref={beamTopRef}
            className="t-mega relative z-10 whitespace-nowrap text-[clamp(3.2rem,9.5vw,9rem)] leading-none t-outline-paper opacity-35 will-change-transform"
          >
            HEROES ✦ VILLAINS ✦ VARIANTS ✦ SUITS ✦ EARTHS ✦ ARCHIVE
          </div>

          <div
            ref={beamMidRef}
            className="shell relative z-10 my-6 text-center will-change-transform md:my-8"
          >
            <span className="t-mono text-signal">Beat 03 // Incursion Velocity</span>
            <h2 className="t-mega mt-3 text-[clamp(2.8rem,8.4vw,8rem)] leading-[0.82] text-paper">
              64 YEARS OF INK, EGO <span style={{ color: activeEarth.accent }}>&amp;</span> COLLATERAL DAMAGE.
            </h2>
          </div>

          <div
            ref={beamBotRef}
            className="t-mega relative z-10 whitespace-nowrap text-[clamp(3.2rem,9.5vw,9rem)] leading-none t-outline-paper opacity-35 will-change-transform"
          >
            1962 ✦ 616 ✦ 1610 ✦ 65 ✦ 928 ✦ 90214 ✦ 2099 ✦ NEXUS
          </div>
        </div>

        {/* ================================================================
            BEAT 04: THE PORTAL APERTURE (CIRCULAR IRIS REVEAL + LAUNCHPAD)
           ================================================================ */}
        <div
          ref={act4Ref}
          className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center"
        >
          <div
            ref={portalApertureRef}
            className="relative flex h-full w-full flex-col items-center justify-center px-[var(--shell)] text-center will-change-transform"
            style={{
              background: `radial-gradient(circle at 50% 50%, ${activeEarth.accent}22 0%, rgba(11,11,12,0.82) 52%, rgba(11,11,12,0.96) 100%)`,
            }}
          >
            {/* Architectural circular reticle */}
            <div
              aria-hidden
              className="pointer-events-none absolute h-[min(78vw,640px)] w-[min(78vw,640px)] rounded-full border border-paper/15"
            />
            <div
              aria-hidden
              className="pointer-events-none absolute h-[min(64vw,520px)] w-[min(64vw,520px)] rounded-full border border-dashed opacity-40"
              style={{ borderColor: activeEarth.accent }}
            />

            <span
              className="t-mono relative z-10 mb-4 border px-3 py-1 backdrop-blur-md"
              style={{
                borderColor: `${activeEarth.accent}88`,
                backgroundColor: `${activeEarth.accent}1A`,
                color: activeEarth.accent,
              }}
            >
              Beat 04 // Aperture Stabilized
            </span>

            <h2 className="t-mega relative z-10 text-[clamp(3.8rem,12.5vw,11.2rem)] leading-[0.78] text-paper">
              STEP <span style={{ color: activeEarth.accent }}>INSIDE.</span>
            </h2>

            <p className="t-serif-i relative z-10 mt-4 text-xl text-paper/80 md:text-3xl">
              {characters.length} dossiers · {universes.length} mapped Earths · zero filler
            </p>

            <div className="relative z-10 mt-8 flex flex-wrap items-center justify-center gap-4">
              <Magnetic strength={0.22}>
                <Link
                  href="/characters"
                  className="btn-x bg-signal text-white border-signal"
                  style={{ '--accent': activeEarth.accent } as React.CSSProperties}
                >
                  <span>Enter the Archive</span>
                  <span className="arrow">→</span>
                </Link>
              </Magnetic>

              <button
                type="button"
                onClick={() => openSearch()}
                className="t-mono flex items-center gap-4 border border-paper/30 bg-ink/75 px-5 py-4 text-paper/85 backdrop-blur-md transition-colors hover:border-paper hover:text-paper"
              >
                <span>Search {characters.length} files…</span>
                <kbd className="border border-paper/30 px-1.5 py-0.5 text-[9px] text-paper/60">⌘K</kbd>
              </button>

              <button
                type="button"
                onClick={() => scrollToTarget('#multiverse-intro')}
                className="t-mono flex items-center gap-2 border border-paper/20 bg-ink/55 px-5 py-4 text-paper/75 backdrop-blur-md transition-colors hover:border-signal hover:text-paper"
              >
                <span>Chapter 01</span>
                <span>↓</span>
              </button>
            </div>
          </div>
        </div>

        {/* Right-edge interactive 4-Beat Chapter Scrubber */}
        <aside
          data-hero-fade
          aria-label="Prologue chapters"
          className="pointer-events-auto absolute right-[max(14px,2vw)] top-1/2 z-40 hidden -translate-y-1/2 flex-col items-center gap-3 md:flex"
        >
          <div className="relative h-32 w-px bg-paper/15">
            <div
              ref={progressBarRef}
              className="absolute inset-x-0 top-0 h-full origin-top transition-colors duration-500"
              style={{
                backgroundColor: activeEarth.accent,
                transform: 'scaleY(0.03)',
              }}
            />
          </div>
          <div className="flex flex-col gap-1.5">
            {ACT_META.map((act, idx) => {
              const isCurrent = idx === activeAct;
              return (
                <button
                  key={act.num}
                  type="button"
                  onClick={() => jumpToAct(idx)}
                  aria-label={`Jump to Beat ${act.num}: ${act.name}`}
                  className="t-mono px-1.5 py-1 text-[9.5px] transition-colors"
                  style={{
                    color: isCurrent ? activeEarth.accent : 'rgba(236,230,218,0.4)',
                  }}
                >
                  {act.num}
                </button>
              );
            })}
          </div>
        </aside>

        {/* Persistent Bottom Story Transmission Bar */}
        <div
          data-hero-fade
          className="absolute inset-x-0 bottom-0 z-40 border-t border-paper/10 bg-ink/80 backdrop-blur-md"
        >
          <div className="shell flex items-center justify-between gap-4 py-3">
            <div className="flex min-w-0 items-center gap-3">
              <span className="live-dot shrink-0" style={{ backgroundColor: activeEarth.accent }} />
              <span className="t-mono truncate text-paper/75">
                {ACT_META[activeAct].transmission}
              </span>
            </div>

            <div className="flex shrink-0 items-center gap-5">
              <span className="t-mono hidden items-center gap-2 text-paper/55 sm:inline-flex">
                <span className="hero-scroll-cue inline-block">↓</span>
                <span>{activeAct < 3 ? 'Scroll to fly through' : 'Continue to Chapter 01'}</span>
              </span>
              <span
                ref={percentRef}
                className="t-mono w-10 text-right"
                style={{ color: activeEarth.accent }}
              >
                000%
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
