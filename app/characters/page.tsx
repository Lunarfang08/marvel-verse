import Link from 'next/link';
import { ArchiveExplorer } from '../../components/ArchiveExplorer';
import { RevealText } from '../../components/motion/Split';
import { pad } from '../../lib/archive';
import { characters, franchises } from '../../lib/data';

export default function CharactersPage() {
  return (
    <main className="ground-ink min-h-screen pb-28 pt-[calc(var(--nav-h)+40px)]">
      <div className="shell">
        <div className="border-b border-paper/15 pb-12">
          <span className="t-mono text-signal">Archive // The Marvel Universe</span>
          <RevealText
            as="h1"
            text="MORE THAN ONE WEB."
            mode="chars"
            className="t-mega mt-4 max-w-5xl text-[clamp(4rem,12vw,11.5rem)] leading-[0.78]"
          />
          <div className="mt-8 grid gap-8 md:grid-cols-[1fr_auto] md:items-end">
            <p className="t-body max-w-2xl text-base text-paper/60 md:text-lg">
              Explore heroes, villains, antiheroes, teams, and alternate realities across Marvel Comics. Every file separates established continuity from era-dependent portrayals.
            </p>
            <div className="flex flex-wrap gap-2">
              <span className="t-mono border border-paper/20 px-3 py-2 text-paper/75">{characters.length} Character Files</span>
              <span className="t-mono border border-paper/20 px-3 py-2 text-paper/75">{franchises.length} Team Indexes</span>
              <Link href="/portal" className="t-mono border border-signal/60 px-3 py-2 text-signal transition-colors hover:bg-signal hover:text-white">
                Universes ↗
              </Link>
              <a href="#teams" className="t-mono border border-paper/20 px-3 py-2 text-paper/75 hover:border-paper">
                Teams ↓
              </a>
            </div>
          </div>
        </div>

        <ArchiveExplorer />

        <section id="teams" className="mt-28 border-t border-paper/15 pt-16">
          <span className="t-mono text-signal">Discovery // Franchise Index</span>
          <RevealText
            as="h2"
            text="FIND YOUR COALITION."
            mode="words"
            className="t-mega mt-3 text-[clamp(3.2rem,8vw,7.6rem)] leading-[0.82]"
          />

          <div className="mt-12 grid gap-px bg-paper/15 md:grid-cols-2">
            {franchises.map((f, i) => (
              <article key={f.id} className="group bg-ink p-7 transition-colors hover:bg-ink-2 md:p-9">
                <div className="flex items-center justify-between">
                  <span className="t-mono text-signal">{pad(i + 1, 2)} / {f.tone}</span>
                  <span className="t-mono text-paper/40">{f.members.length} indexed</span>
                </div>
                <h3 className="t-mega mt-10 text-5xl text-paper">{f.name}</h3>
                <p className="t-body mt-3 max-w-xl text-sm text-paper/60">{f.intro}</p>

                <div className="mt-6 flex flex-wrap gap-2">
                  {f.members.map(name => {
                    const c = characters.find(x => x.name === name);
                    return c ? (
                      <Link
                        href={`/characters/${c.slug}`}
                        key={name}
                        className="t-mono border border-paper/20 px-2.5 py-1.5 text-paper/80 transition-colors hover:border-signal hover:text-signal"
                      >
                        {name}
                      </Link>
                    ) : (
                      <span className="t-mono border border-paper/10 px-2.5 py-1.5 text-paper/35" key={name}>
                        {name}
                      </span>
                    );
                  })}
                </div>

                <div className="mt-7 grid gap-5 border-t border-paper/10 pt-5 sm:grid-cols-2">
                  <div>
                    <span className="t-mono text-paper/35">Major Events</span>
                    <p className="mt-1.5 text-xs leading-6 text-paper/60">{f.events.join(' · ')}</p>
                  </div>
                  <div>
                    <span className="t-mono text-paper/35">Reading Doorways</span>
                    <p className="mt-1.5 text-xs leading-6 text-paper/60">{f.reading.join(' · ')}</p>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
