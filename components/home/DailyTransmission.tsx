'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { dailyPick, pad } from '../../lib/archive';
import { characters, dailyTransmission, storylines } from '../../lib/data';
import { Art } from '../Art';
import { FavoriteButton } from '../FavoriteButton';
import { RevealText } from '../motion/Split';

export function DailyTransmission() {
  const [today, setToday] = useState(() => dailyTransmission());
  const [dateLabel, setDateLabel] = useState('');
  const [secondary, setSecondary] = useState(() => dailyPick(storylines, 2));

  useEffect(() => {
    const now = new Date();
    setToday(dailyTransmission(now));
    setSecondary(dailyPick(storylines, 2, now));
    setDateLabel(
      now.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: '2-digit',
        timeZone: 'UTC',
      }),
    );
  }, []);

  return (
    <section className="ground-ink relative border-b border-paper/10 py-24 md:py-36">
      <div className="shell">
        {/* Daily Intelligence Transmission */}
        <div className="border border-paper/15 bg-ink-2">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-paper/15 px-5 py-4 md:px-8">
            <div className="flex items-center gap-3">
              <span className="live-dot" />
              <span className="t-mono text-signal">Chapter 06 // Daily Multiverse Transmission</span>
            </div>
            <span className="t-mono text-paper/45" suppressHydrationWarning>
              INTERCEPTED {dateLabel || 'TODAY'} · FREQ 616.00 MHz
            </span>
          </div>

          <div className="grid lg:grid-cols-[0.9fr_1.1fr]">
            <Link
              href={`/characters/${today.slug}`}
              data-cursor="view"
              data-cursor-label="Decode"
              className="group relative min-h-[380px] overflow-hidden border-b border-paper/15 lg:min-h-[500px] lg:border-b-0 lg:border-r"
            >
              <Art
                src={today.imageUrl}
                alt={today.name}
                w={900}
                accent={today.accent}
                label={today.avatar}
                className="h-full w-full"
                imgClassName="transition-transform duration-700 ease-expo group-hover:scale-105"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink/85 via-transparent to-transparent" />
              <div className="absolute bottom-5 left-5 right-5 flex items-end justify-between gap-4">
                <div>
                  <span className="t-mono text-signal">Subject of the Day</span>
                  <h3 className="t-mega mt-1 text-4xl text-paper sm:text-5xl">{today.name}</h3>
                </div>
                <span className="t-mono bg-ink/85 px-2.5 py-1 text-paper/75">E-{today.universe}</span>
              </div>
            </Link>

            <div className="flex flex-col justify-between p-6 md:p-10">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <span className="t-mono text-paper/45">{today.eyebrow}</span>
                  <FavoriteButton id={today.id} name={today.name} />
                </div>

                <h2 className="t-mega mt-6 text-[clamp(2.8rem,6vw,5.4rem)] leading-[0.84]">
                  TODAY&apos;S SIGNAL:<br />
                  <span style={{ color: today.accent }}>{today.identity}</span>
                </h2>

                <p className="t-serif mt-6 text-2xl leading-snug text-paper/80 md:text-3xl">
                  {today.intro}
                </p>

                <div className="mt-8 grid gap-4 border-t border-paper/15 pt-6 sm:grid-cols-2">
                  <div>
                    <span className="t-mono text-paper/40">First Published</span>
                    <p className="mt-1.5 text-sm text-paper/80">{today.firstAppearance}</p>
                  </div>
                  <div>
                    <span className="t-mono text-paper/40">Recommended Reading</span>
                    <Link href={`/stories/${secondary.id}`} className="u-link mt-1.5 inline-block text-sm text-signal">
                      {secondary.title} ({secondary.year}) ↗
                    </Link>
                  </div>
                </div>
              </div>

              <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-paper/15 pt-6">
                <span className="t-mono text-paper/40">Rotates every 24h UTC · {characters.length} subjects in pool</span>
                <Link href={`/characters/${today.slug}`} className="btn-x bg-signal text-white border-signal">
                  <span>Open Full Transmission</span>
                  <span className="arrow">→</span>
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Reading Room — Canon Storylines */}
        <div className="mt-24">
          <div className="flex flex-wrap items-end justify-between gap-6 pb-10">
            <div>
              <span className="t-mono text-signal">Reading Room // Canon Events</span>
              <RevealText
                as="h2"
                text="STORIES THAT BROKE THE MAP."
                mode="words"
                className="t-mega mt-3 text-[clamp(3rem,7.8vw,7.4rem)] leading-[0.82]"
              />
            </div>
            <span className="t-mono text-paper/45">{storylines.length} landmark events archived</span>
          </div>

          <div className="divide-y divide-paper/12 border-y border-paper/12">
            {storylines.slice(0, 8).map((s, i) => (
              <Link
                key={s.id}
                href={`/stories/${s.id}`}
                data-cursor="open"
                data-cursor-label="Read"
                className="group grid gap-3 py-6 transition-all duration-500 ease-expo hover:bg-paper/[0.03] hover:pl-3 md:grid-cols-[72px_1.1fr_1.4fr_auto] md:items-center md:gap-6"
              >
                <span className="t-mono text-signal">{pad(i + 1, 2)}</span>
                <h3 className="t-display text-3xl leading-none text-paper transition-colors group-hover:text-signal md:text-4xl">
                  {s.title}
                </h3>
                <p className="t-body text-sm text-paper/55">{s.summary}</p>
                <div className="flex items-center gap-3 md:justify-end">
                  <span className="t-mono text-paper/45">{s.year}</span>
                  <span className="t-mono text-signal transition-transform duration-500 ease-expo group-hover:translate-x-1">↗</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
