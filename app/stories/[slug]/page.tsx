import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Art } from '../../../components/Art';
import { RevealText } from '../../../components/motion/Split';
import { resolve } from '../../../lib/archive';
import { storylines } from '../../../lib/data';

export function generateStaticParams() {
  return storylines.map(s => ({ slug: s.id }));
}

export default async function StoryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const s = storylines.find(x => x.id === slug);
  if (!s) notFound();

  const cast = s.characters.map(id => resolve(id)).filter((c): c is NonNullable<typeof c> => Boolean(c));
  const others = storylines.filter(x => x.id !== s.id).slice(0, 4);

  return (
    <main className="ground-paper min-h-screen pb-28 pt-[calc(var(--nav-h)+40px)] text-ink">
      <div className="shell">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-ink/15 pb-5">
          <Link href="/" className="t-mono text-ink/55 hover:text-ink">← Return to Nexus</Link>
          <span className="t-mono text-signal">READING ROOM // {s.year}</span>
        </div>

        <div className="mt-12">
          <span className="t-mono text-signal">Canon Event · {s.universe}</span>
          <RevealText
            as="h1"
            text={s.title}
            mode="words"
            className="t-mega mt-4 max-w-5xl text-[clamp(3.8rem,12vw,11rem)] leading-[0.78] text-ink"
          />
          <p className="t-serif mt-8 max-w-3xl text-3xl leading-snug text-ink/80 md:text-4xl">{s.summary}</p>
        </div>

        <div className="mt-16 grid gap-10 border-y border-ink/15 py-12 md:grid-cols-[0.7fr_1.3fr]">
          <div>
            <span className="t-mono text-signal">Canon Detective</span>
            <h2 className="t-mega mt-3 text-5xl leading-[0.84] md:text-6xl">
              READ THE<br /><span className="text-ink/35">RECORD.</span>
            </h2>
          </div>
          <div className="divide-y divide-ink/15 border-l border-ink/15 pl-6">
            <div className="pb-6">
              <span className="t-mono text-ink/45">Continuity Status</span>
              <p className="mt-2 text-lg font-medium">Established comic event · {s.universe}</p>
            </div>
            <div className="pt-6">
              <span className="t-mono text-ink/45">Editorial Note</span>
              <p className="t-body mt-2 text-sm text-ink/70">
                This file prioritizes published Marvel Comics continuity. Film and television adaptations remain separate from the primary archival record.
              </p>
            </div>
          </div>
        </div>

        {cast.length > 0 && (
          <section className="mt-16">
            <span className="t-mono text-signal">Key Figures in this Event</span>
            <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {cast.map(c => (
                <Link
                  key={c.id}
                  href={`/characters/${c.slug}`}
                  className="group border border-ink/20 bg-paper-2 p-3 transition-all duration-300 hover:-translate-y-1 hover:bg-ink hover:text-paper"
                >
                  <div className="aspect-[3/4] overflow-hidden bg-ink">
                    <Art src={c.imageUrl} alt={c.name} w={540} accent={c.accent} label={c.avatar} className="h-full w-full" imgClassName="transition-transform duration-700 ease-expo group-hover:scale-105" />
                  </div>
                  <span className="t-mono mt-3 block text-signal">Earth-{c.universe}</span>
                  <h3 className="t-display mt-1 text-3xl leading-none">{c.name}</h3>
                </Link>
              ))}
            </div>
          </section>
        )}

        <section className="mt-20 border-t border-ink/15 pt-12">
          <span className="t-mono text-signal">More from the Reading Room</span>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {others.map(o => (
              <Link key={o.id} href={`/stories/${o.id}`} className="border border-ink/15 p-5 transition-colors hover:bg-ink hover:text-paper">
                <span className="t-mono text-signal">{o.year}</span>
                <h3 className="t-display mt-3 text-2xl leading-none">{o.title}</h3>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
