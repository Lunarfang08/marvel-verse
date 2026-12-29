'use client';
import Link from 'next/link';
import { useRef } from 'react';
import { resolve } from '../../lib/archive';
import { Art } from '../Art';
import { gsap, ScrollTrigger } from '../motion/gsap';
import { useIsoLayoutEffect } from '../motion/hooks';
import { Magnetic } from '../motion/Magnetic';
import { scrollToTarget } from '../motion/SmoothScroll';
import { onIntroReady } from '../Preloader';
import { ObservatoryCompassSVG, ObservatoryReticleSVG } from './OrreryVectors';
import { EldritchMandalaSVG, EyeOfAgamottoSVG } from './TimeStoneVectors';

interface UniverseComicSpread {
  id: string;
  portalId: string;
  index: string;
  code: string;
  name: string;
  lore: string;
  accent: string;
  glow: string;
  /** Three character IDs rendered as a trio of real Marvel comic book cover dossier cards */
  covers: [string, string, string];
}

const UNIVERSES_INSIDE: UniverseComicSpread[] = [
  {
    id: '616',
    portalId: 'earth-616',
    index: 'UNIVERSE 01 / 03',
    code: 'EARTH-616',
    name: 'PRIME CONTINUITY',
    lore: 'The foundational Marvel timeline — where radioactive accidents, stolen mantles, and espionage shaped the original web of heroes.',
    accent: '#FF2A1F',
    glow: 'rgba(255,42,31,0.3)',
    covers: ['otto-octavius', 'peter-parker', 'jessica-drew'],
  },
  {
    id: '1610',
    portalId: 'earth-1610',
    index: 'UNIVERSE 02 / 03',
    code: 'EARTH-1610 & 65',
    name: 'ULTIMATE & GHOST',
    lore: 'Fractured modern worlds where new legacies rise — electric Brooklyn nights, Mumbai skylines, and Gwen Stacy’s punk-rock Earth-65.',
    accent: '#00E5D4',
    glow: 'rgba(0,229,212,0.28)',
    covers: ['pavitr-prabhakar', 'miles-morales', 'gwen-stacy'],
  },
  {
    id: '928',
    portalId: 'earth-928',
    index: 'UNIVERSE 03 / 03',
    code: 'EARTH-928 & NOIR',
    name: '2099 & SHADOWS',
    lore: 'The farthest edges of the multiverse — from Alchemax’s cyberpunk Nueva York 2099 to Depression-era pulp shadows and Larval Earth.',
    accent: '#FF6A3D',
    glow: 'rgba(255,106,61,0.3)',
    covers: ['spider-ham', 'miguel-ohara', 'spider-man-noir'],
  },
];

const PHASE_LABELS = [
  'EYE SEALED',
  'OPENING TIME STONE',
  'ENTERING TEMPORAL RIFT',
  'EARTH-616 · PRIME',
  'EARTH-1610 & 65',
  'EARTH-928 & NOIR',
] as const;

export function Hero() {
  const trackRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);

  const eyeGroupRef = useRef<HTMLDivElement>(null);
  const mandalaRef = useRef<HTMLDivElement>(null);
  const portalFlashRef = useRef<HTMLDivElement>(null);
  const introHudRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const percentRef = useRef<HTMLSpanElement>(null);
  const compassNeedleRef = useRef<SVGGElement>(null);
  const topPhaseRef = useRef<HTMLSpanElement>(null);
  const botPhaseRef = useRef<HTMLSpanElement>(null);
  const lastPhaseRef = useRef(0);

  useIsoLayoutEffect(() => {
    const track = trackRef.current;
    const stage = stageRef.current;
    if (!track || !stage) return;

    const ctx = gsap.context(() => {
      const eyeTop = stage.querySelector<SVGGElement>('[data-eye-top]');
      const eyeBottom = stage.querySelector<SVGGElement>('[data-eye-bottom]');
      const eyeSeam = stage.querySelector<SVGGElement>('[data-eye-seam]');
      const timeStone = stage.querySelector<SVGGElement>('[data-time-stone]');
      const stoneRays = stage.querySelector<SVGGElement>('[data-stone-rays]');
      const emeraldBounce = stage.querySelector<SVGEllipseElement>('[data-emerald-bounce]');
      const universeSlides = stage.querySelectorAll<HTMLElement>('[data-universe-slide]');
      const entranceEls = stage.querySelectorAll('[data-ts-entrance]');

      // Initial sealed state of the MCU Eye of Agamotto
      gsap.set(entranceEls, { y: 18, opacity: 0 });
      gsap.set(eyeGroupRef.current, { scale: 0.9, opacity: 0 });
      gsap.set(mandalaRef.current, { scale: 0.42, opacity: 0, rotation: -35 });
      gsap.set(portalFlashRef.current, { scale: 0.2, opacity: 0 });
      gsap.set(timeStone, { scale: 0.85, transformOrigin: '0px 0px' });
      gsap.set(stoneRays, { opacity: 0.14, scale: 0.72, transformOrigin: '0px 0px' });
      gsap.set(emeraldBounce, { opacity: 0.22 });
      gsap.set(universeSlides, {
        autoAlpha: 0,
        scale: 0.62,
        y: 30,
        pointerEvents: 'none',
      });

      // Entrance reveal synced with Preloader
      const playEntrance = () => {
        gsap
          .timeline()
          .to(eyeGroupRef.current, { scale: 1, opacity: 1, duration: 1.05, ease: 'expo.out' })
          .to(
            entranceEls,
            { y: 0, opacity: 1, duration: 0.8, ease: 'expo.out', stagger: 0.06 },
            '-=0.75',
          );
        window.requestAnimationFrame(() => ScrollTrigger.refresh());
      };
      const off = onIntroReady(playEntrance);

      // Master ScrollTrigger timeline:
      // 0.00 -> 0.26 : Eldritch Mandala appears & concentric bronze eyelids retract to reveal Time Stone
      // 0.26 -> 0.44 : Dive straight inside the blazing emerald Time Stone
      // 0.44 -> 0.95 : Fly through 3 Universes of real Marvel Comic Book Cover spreads
      // 0.95 -> 1.00 : Clean exit into Chapter 01 below
      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: track,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 0.6,
          invalidateOnRefresh: true,
          onUpdate: self => {
            const p = self.progress;
            if (progressBarRef.current) {
              progressBarRef.current.style.transform = `scaleX(${Math.max(0.015, p)})`;
            }
            if (percentRef.current) {
              percentRef.current.textContent = `${String(Math.round(p * 100)).padStart(3, '0')}%`;
            }
            if (compassNeedleRef.current) {
              compassNeedleRef.current.setAttribute('transform', `rotate(${(p * 360).toFixed(1)})`);
            }
            const nextPhase =
              p < 0.05 ? 0 : p < 0.27 ? 1 : p < 0.43 ? 2 : p < 0.61 ? 3 : p < 0.78 ? 4 : 5;
            if (nextPhase !== lastPhaseRef.current) {
              lastPhaseRef.current = nextPhase;
              const label = PHASE_LABELS[nextPhase];
              if (topPhaseRef.current) topPhaseRef.current.textContent = label;
              if (botPhaseRef.current) botPhaseRef.current.textContent = label;
            }
          },
        },
      });

      // PHASE 1 (0.00 -> 0.26): Open the Eye of Agamotto & awaken the emerald Eldritch Mandala
      tl.to(introHudRef.current, { opacity: 0, y: -24, duration: 0.12 }, 0.02)
        .set(introHudRef.current, { pointerEvents: 'none' }, 0.14)
        .to(
          mandalaRef.current,
          { scale: 1.08, opacity: 1, rotation: 65, duration: 0.25, ease: 'power2.out' },
          0.02,
        )
        .to(eyeSeam, { opacity: 0, duration: 0.05 }, 0.04)
        // Retract stacked bronze eyelids smoothly into the recessed chamber (matching MCU frame)
        .to(eyeTop, { y: -116, duration: 0.22, ease: 'power2.inOut' }, 0.04)
        .to(eyeBottom, { y: 116, duration: 0.22, ease: 'power2.inOut' }, 0.04)
        .to(timeStone, { scale: 1.12, duration: 0.22, ease: 'power2.out' }, 0.06)
        .to(stoneRays, { opacity: 1, scale: 1.1, duration: 0.22, ease: 'power2.out' }, 0.06)
        .to(emeraldBounce, { opacity: 0.85, duration: 0.22, ease: 'power2.out' }, 0.06)

        // PHASE 2 (0.26 -> 0.44): Dive INSIDE the glowing emerald Time Stone (GPU-friendly scale cap)
        .to(
          eyeGroupRef.current,
          { scale: 3.4, opacity: 0, duration: 0.18, ease: 'power2.in' },
          0.26,
        )
        .to(
          mandalaRef.current,
          { scale: 1.55, rotation: 145, opacity: 0.34, duration: 0.18, ease: 'power2.inOut' },
          0.26,
        )
        .to(
          portalFlashRef.current,
          { scale: 2.6, opacity: 0.88, duration: 0.1, ease: 'power2.out' },
          0.31,
        )
        .to(
          portalFlashRef.current,
          { scale: 4.0, opacity: 0, duration: 0.12, ease: 'power2.in' },
          0.41,
        );

      // PHASE 3 (0.42 -> 0.95): Journey through 3 Universes of Real Marvel Comic Cover Pages
      universeSlides.forEach((slide, idx) => {
        const start = 0.42 + idx * 0.17;
        tl.to(
          slide,
          {
            autoAlpha: 1,
            scale: 1,
            y: 0,
            duration: 0.08,
            ease: 'power2.out',
            pointerEvents: 'auto',
          },
          start,
        ).to(
          slide,
          {
            autoAlpha: 0,
            scale: 1.32,
            y: -20,
            duration: 0.09,
            ease: 'power2.in',
            pointerEvents: 'none',
          },
          start + 0.11,
        );
      });

      // PHASE 4 (0.91 -> 1.00): Dissolve Eldritch mandala smoothly into Chapter 01
      tl.to(mandalaRef.current, { scale: 2.1, opacity: 0, duration: 0.08 }, 0.91);

      return () => off();
    }, track);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={trackRef}
      aria-label="MarvelVerse — The Time Stone Multiverse Gateway"
      className="ground-ink relative h-[520vh] border-b border-paper/10 bg-[#06070D]"
    >
      {/* Full-bleed sticky observatory viewport */}
      <div
        ref={stageRef}
        className="sticky top-0 flex h-[100svh] w-full flex-col justify-between overflow-hidden bg-[#06070D]"
      >
        {/* Cosmic astronomical observatory reticle backdrop */}
        <ObservatoryReticleSVG />

        {/* Subtle emerald ambient temporal wash */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 50% 50%, rgba(12,240,118,0.08) 0%, rgba(6,7,13,0) 58%)',
          }}
        />

        {/* ================================================================
            TOP-LEFT OBSERVATORY TELEMETRY (beneath fixed Nav)
           ================================================================ */}
        <div
          data-ts-entrance
          className="shell pointer-events-none relative z-40 flex items-start justify-between pt-[calc(var(--nav-h)+6px)]"
        >
          <div className="space-y-1.5">
            <p className="t-mono text-[10px] tracking-[0.22em] text-paper/45">
              SANCTUM OBSERVATORY // NEXUS 00
            </p>
            <p className="t-mono flex items-center gap-2 text-[10px] tracking-[0.18em] text-[#3BFF9B]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#3BFF9B] shadow-[0_0_10px_#3BFF9B]" />
              <span ref={topPhaseRef}>{PHASE_LABELS[0]}</span>
            </p>
          </div>
        </div>

        {/* ================================================================
            CENTERPIECE: MCU EYE OF AGAMOTTO & TIME STONE
           ================================================================ */}
        <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center">
          {/* Spinning Green Kamar-Taj Eldritch Mandala */}
          <div
            ref={mandalaRef}
            className="absolute aspect-square w-[min(92vw,690px)] will-change-transform sm:w-[min(78vw,750px)]"
          >
            <EldritchMandalaSVG className="h-full w-full" />
          </div>

          {/* Photorealistic MCU Weathered Bronze Eye of Agamotto + Time Stone */}
          <div
            ref={eyeGroupRef}
            className="relative w-[min(86vw,470px)] aspect-[620/490] will-change-transform sm:w-[min(66vw,540px)] md:w-[min(54vw,590px)]"
          >
            <EyeOfAgamottoSVG className="h-full w-full" />
          </div>

          {/* Luminous Emerald Temporal Portal Burst when diving inside the Time Stone */}
          <div
            ref={portalFlashRef}
            aria-hidden="true"
            className="pointer-events-none absolute h-[42vmin] w-[42vmin] rounded-full will-change-transform"
            style={{
              background:
                'radial-gradient(circle, #FFFFFF 0%, #7BFFB8 26%, #0CE675 56%, rgba(0,120,60,0) 78%)',
            }}
          />
        </div>

        {/* ================================================================
            INSIDE THE TIME STONE: 3 UNIVERSES OF REAL MARVEL COMIC COVERS
           ================================================================ */}
        <div className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center px-[var(--shell)]">
          {UNIVERSES_INSIDE.map(u => {
            const coverChars = u.covers
              .map(id => resolve(id))
              .filter((c): c is NonNullable<typeof c> => Boolean(c));

            return (
              <div
                key={u.id}
                data-universe-slide
                className="absolute flex w-full max-w-[1160px] flex-col items-center will-change-transform"
              >
                {/* Universe Header Readout + Lore */}
                <div className="mb-4 flex flex-col items-center text-center">
                  <div className="flex flex-wrap items-center justify-center gap-2.5">
                    <span className="t-mono rounded-full border border-[#3BFF9B]/40 bg-[#06070D]/90 px-3 py-1 text-[10px] text-[#7BFFB8]">
                      {u.index}
                    </span>
                    <span
                      className="t-mono rounded-full border px-3 py-1 text-[10px]"
                      style={{
                        borderColor: `${u.accent}88`,
                        backgroundColor: 'rgba(6,7,13,0.9)',
                        color: u.accent,
                      }}
                    >
                      {u.code}
                    </span>
                  </div>
                  <h2 className="t-serif mt-2.5 text-[clamp(1.7rem,3.4vw,2.85rem)] uppercase leading-none text-[#F4F0E8]">
                    {u.name}
                  </h2>
                  <p className="t-body mt-1.5 max-w-2xl text-xs text-paper/70 sm:text-sm">
                    {u.lore}
                  </p>
                </div>

                {/* 3-Card Real Marvel Comic Book Cover Dossier Spread */}
                <div className="grid w-full max-w-[1080px] grid-cols-1 gap-4 sm:grid-cols-3 sm:gap-5">
                  {coverChars.map((c, idx) => {
                    const isCenter = idx === 1;
                    const powerList = c.powers.slice(0, 2).map(p => p.name).join(' · ');

                    return (
                      <Link
                        key={c.id}
                        href={`/characters/${c.slug}`}
                        className={`group flex flex-col overflow-hidden rounded-[10px] border bg-[#0B0C12] transition-transform duration-500 ease-expo hover:-translate-y-1.5 ${
                          isCenter ? 'sm:-translate-y-2' : 'hidden sm:flex'
                        }`}
                        style={{
                          borderColor: isCenter ? 'rgba(236,230,218,0.38)' : 'rgba(236,230,218,0.18)',
                          boxShadow: isCenter
                            ? `0 28px 70px rgba(0,0,0,0.88), 0 0 44px ${u.glow}`
                            : '0 22px 54px rgba(0,0,0,0.78)',
                        }}
                      >
                        {/* Top Comic Cover Artwork */}
                        <div className="relative aspect-[16/11] w-full overflow-hidden bg-[#111218] sm:aspect-[4/3]">
                          <Art
                            src={c.imageUrl}
                            alt={`${c.name} — ${c.firstAppearance}`}
                            w={720}
                            accent={c.accent}
                            label={c.avatar}
                            className="h-full w-full"
                            imgClassName="object-top transition-transform duration-700 ease-expo group-hover:scale-105"
                          />
                          {/* Glossy comic-book sleeve sheen */}
                          <div
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-0"
                            style={{
                              background:
                                'linear-gradient(125deg, rgba(255,255,255,0.18) 0%, rgba(255,255,255,0.02) 26%, transparent 55%, rgba(6,7,13,0.65) 100%)',
                            }}
                          />
                          <div className="pointer-events-none absolute left-3 right-3 top-3 flex items-center justify-between gap-2">
                            <span className="t-mono rounded bg-[#06070D]/85 px-2 py-0.5 text-[9px] text-paper/85">
                              EARTH-{c.universe}
                            </span>
                            <span
                              className="t-mono rounded px-2 py-0.5 text-[9px] uppercase"
                              style={{
                                backgroundColor: 'rgba(6,7,13,0.85)',
                                color: c.accent,
                              }}
                            >
                              {c.alignment}
                            </span>
                          </div>
                        </div>

                        {/* Rich Character Lore & Biography Panel */}
                        <div className="flex flex-1 flex-col justify-between p-4 text-left">
                          <div>
                            <div className="flex items-center justify-between gap-2">
                              <span
                                className="t-mono text-[9.5px] tracking-[0.14em]"
                                style={{ color: c.accent }}
                              >
                                {c.identity}
                              </span>
                              <span className="t-mono truncate text-[9px] text-paper/45">
                                {c.firstAppearance}
                              </span>
                            </div>

                            <h3 className="t-display mt-1 text-2xl leading-none text-paper transition-colors group-hover:text-[#3BFF9B]">
                              {c.name}
                            </h3>

                            <p className="t-body mt-2 line-clamp-3 text-xs leading-relaxed text-paper/75">
                              {c.biography}
                            </p>

                            {c.quote && (
                              <p className="t-serif-i mt-2.5 line-clamp-2 border-l-2 border-paper/20 pl-2.5 text-sm leading-snug text-paper/85">
                                &ldquo;{c.quote}&rdquo;
                              </p>
                            )}
                          </div>

                          <div className="mt-3 border-t border-paper/10 pt-2.5">
                            <p className="t-mono truncate text-[9px] text-paper/50">
                              POWERS: {powerList}
                            </p>
                            <div className="mt-1.5 flex items-center justify-between gap-2">
                              <span className="t-mono truncate text-[9px] text-paper/40">
                                {c.creator}
                              </span>
                              <span className="t-mono shrink-0 text-[9.5px] text-[#7BFFB8] transition-transform duration-300 group-hover:translate-x-0.5">
                                Read File →
                              </span>
                            </div>
                          </div>
                        </div>
                      </Link>
                    );
                  })}
                </div>

                {/* Bottom Direct Portal CTA */}
                <div className="mt-4 flex items-center justify-center">
                  <Link
                    href={`/portal#${u.portalId}`}
                    className="t-mono inline-flex items-center gap-2 rounded-full bg-[#F4F0E8] px-5 py-2 text-[10px] font-semibold text-[#06070D] transition-colors hover:bg-[#2BFF93]"
                  >
                    <span>Explore All of {u.code}</span>
                    <span>→</span>
                  </Link>
                </div>
              </div>
            );
          })}
        </div>

        {/* ================================================================
            BOTTOM FOUR-CORNER INTRO HUD (Fades out as Eye opens)
           ================================================================ */}
        <div
          ref={introHudRef}
          className="shell pointer-events-none relative z-30 flex items-end justify-between gap-6 pb-16 md:pb-20"
        >
          <div data-ts-entrance className="pointer-events-auto max-w-md">
            <h1 className="t-serif select-none text-[clamp(2.8rem,5.4vw,4.9rem)] uppercase leading-[0.9] tracking-[-0.02em] text-[#F4F0E8]">
              OPEN THE
              <br />
              <span className="text-[#3BFF9B]">TIME STONE</span>
            </h1>

            <p className="t-mono mt-3 text-[10.5px] tracking-[0.16em] text-paper/55">
              EYE OF AGAMOTTO // SCROLL TO UNLOCK 3 UNIVERSES
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-3">
              <Magnetic strength={0.2}>
                <Link
                  href="/portal"
                  className="group inline-flex items-center gap-3 rounded-full bg-[#F4F0E8] px-6 py-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#08090E] transition-all duration-300 hover:bg-[#2BFF93]"
                >
                  <span>Enter Portal</span>
                  <span className="transition-transform duration-300 group-hover:translate-x-1">→</span>
                </Link>
              </Magnetic>

              <Link
                href="/characters"
                className="t-mono inline-flex items-center gap-2 rounded-full border border-paper/20 bg-[#0B0D16]/60 px-4 py-3 text-[10px] text-paper/70 backdrop-blur-md transition-colors hover:border-paper/50 hover:text-paper"
              >
                <span>Archive</span>
              </Link>
            </div>
          </div>

          <div
            data-ts-entrance
            className="pointer-events-none hidden flex-col items-end gap-2 sm:flex"
          >
            <ObservatoryCompassSVG needleRef={compassNeedleRef} />
            <p className="t-mono text-[10px] tracking-[0.18em] text-paper/50">
              SCROLL TO OPEN · 3 UNIVERSES INSIDE
            </p>
          </div>
        </div>

        {/* ================================================================
            RAZOR-THIN TEMPORAL SCROLL PROGRESS BAR
           ================================================================ */}
        <div data-ts-entrance className="pointer-events-auto absolute inset-x-0 bottom-0 z-40">
          <div className="h-px w-full bg-paper/10">
            <div
              ref={progressBarRef}
              className="h-full w-full origin-left bg-[#2BFF93] shadow-[0_0_12px_#2BFF93]"
              style={{ transform: 'scaleX(0.015)' }}
            />
          </div>

          <div className="shell flex items-center justify-between gap-4 py-3">
            <span ref={botPhaseRef} className="t-mono text-[10px] text-paper/65">{PHASE_LABELS[0]}</span>

            <span className="t-mono hidden items-center gap-2 text-[10px] text-paper/45 sm:inline-flex">
              <span className="hero-scroll-cue inline-block text-[#3BFF9B]">↓</span>
              <span>Scroll to open the Eye &amp; enter the Multiverse</span>
            </span>

            <div className="flex items-center gap-4">
              <span ref={percentRef} className="t-mono w-9 text-right text-[10px] text-[#7BFFB8]">
                000%
              </span>
              <button
                type="button"
                onClick={() => scrollToTarget('#multiverse-intro')}
                className="t-mono text-[10px] text-paper/45 transition-colors hover:text-paper"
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
