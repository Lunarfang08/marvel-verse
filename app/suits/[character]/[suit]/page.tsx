import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Art } from '../../../../components/Art';
import { Tilt } from '../../../../components/motion/Magnetic';
import { RevealText } from '../../../../components/motion/Split';
import { characters } from '../../../../lib/data';

export function generateStaticParams() {
  return characters.flatMap(c => c.suits.map(s => ({ character: c.slug, suit: s.id })));
}

export default async function SuitPage({ params }: { params: Promise<{ character: string; suit: string }> }) {
  const { character, suit } = await params;
  const c = characters.find(x => x.slug === character);
  const s = c?.suits.find(x => x.id === suit);
  if (!c || !s) notFound();

  const otherSuits = c.suits.filter(x => x.id !== s.id);

  return (
    <main className="ground-ink min-h-screen pb-28 pt-[calc(var(--nav-h)+40px)]" style={{ '--accent': s.color } as React.CSSProperties}>
      <div className="shell">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-paper/15 pb-5">
          <div className="flex items-center gap-3">
            <Link href="/suits" className="t-mono text-paper/55 hover:text-paper">← Suit Museum</Link>
            <span className="t-mono text-paper/25">/</span>
            <Link href={`/characters/${c.slug}`} className="t-mono text-signal hover:underline">{c.name}</Link>
          </div>
          <span className="t-mono text-paper/45">ERA {s.era}</span>
        </div>

        <div className="mt-12 grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:items-end">
          <div>
            <div className="flex items-center gap-3">
              <span className="h-4 w-4 border border-paper/40" style={{ backgroundColor: s.color }} />
              <span className="t-mono text-paper/60">Beyond the Mask // Costume Exhibition</span>
            </div>
            <RevealText
              as="h1"
              text={s.name}
              mode="chars"
              className="t-mega mt-5 text-[clamp(3.8rem,10.5vw,10rem)] leading-[0.78]"
            />
            <p className="t-serif mt-7 max-w-xl text-2xl leading-snug text-paper/80 md:text-3xl">{s.description}</p>
            <div className="mt-8 flex flex-wrap gap-2">
              <span className="t-mono border border-paper/20 px-3 py-1.5 text-paper/75">{s.era}</span>
              <span className="t-mono border border-paper/20 px-3 py-1.5 text-paper/75">{c.name}</span>
              <span className="t-mono border border-paper/20 px-3 py-1.5 text-paper/75">Earth-{c.universe}</span>
            </div>
            <div className="mt-9 flex flex-wrap gap-4">
              <Link href={`/characters/${c.slug}`} className="btn-x bg-signal border-signal text-white">
                <span>Open {c.name} Exhibition</span>
                <span className="arrow">→</span>
              </Link>
              <Link href="/suits" className="btn-x">
                <span>All Suits</span>
                <span className="arrow">→</span>
              </Link>
            </div>
          </div>

          <Tilt max={6}>
            <div className="brackets relative border border-paper/20 bg-ink-2 p-3">
              <i className="b tl" style={{ color: s.color }} /><i className="b tr" style={{ color: s.color }} />
              <i className="b bl" style={{ color: s.color }} /><i className="b br" style={{ color: s.color }} />
              <div className="relative aspect-[4/5] max-h-[620px] w-full overflow-hidden bg-ink">
                <div
                  aria-hidden
                  className="pointer-events-none absolute inset-0 opacity-50"
                  style={{ background: `radial-gradient(circle at 70% 20%, ${s.color}, transparent 58%)` }}
                />
                <Art
                  src={s.imageUrl || c.imageUrl}
                  alt={`${s.name} suit artwork`}
                  w={1100}
                  priority
                  accent={s.color}
                  label={c.avatar}
                  className="h-full w-full"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink/90 via-transparent to-transparent" />
                <div className="absolute bottom-5 left-5 right-5 flex items-end justify-between">
                  <div>
                    <span className="t-mono text-signal">{c.identity}</span>
                    <p className="t-display mt-1 text-4xl text-paper">{c.name}</p>
                  </div>
                  <span className="t-mono text-paper/55">{c.imageCredit || 'Marvel Archive'}</span>
                </div>
              </div>
            </div>
          </Tilt>
        </div>

        <section className="mt-20 grid gap-px border border-paper/15 bg-paper/15 md:grid-cols-3">
          <div className="bg-ink p-8">
            <span className="t-mono text-signal">01 // Visual Identity</span>
            <h2 className="t-display mt-8 text-4xl text-paper">Why it matters.</h2>
            <p className="t-body mt-4 text-sm text-paper/60">
              Costumes are character decisions made visible. This archive treats silhouette, color language, and hardware as storytelling rather than surface decoration.
            </p>
          </div>
          <div className="bg-ink p-8">
            <span className="t-mono text-signal">02 // Capabilities</span>
            <h2 className="t-display mt-8 text-4xl text-paper">What changes.</h2>
            <p className="t-body mt-4 text-sm text-paper/60">
              {s.name} alters how {c.name} moves through their world: protection, stealth, technological leverage, and symbolism all shift with the suit.
            </p>
          </div>
          <div className="bg-ink p-8">
            <span className="t-mono text-signal">03 // Provenance</span>
            <h2 className="t-display mt-8 text-4xl text-paper">{s.era}</h2>
            <p className="t-body mt-4 text-sm text-paper/60">
              Documented from {s.source.label}. Continuity details follow published Marvel Comics appearances.
            </p>
          </div>
        </section>

        {otherSuits.length > 0 && (
          <section className="mt-20 border-t border-paper/15 pt-14">
            <span className="t-mono text-signal">More from {c.name}&apos;s Vault</span>
            <div className="mt-8 grid gap-6 sm:grid-cols-2">
              {otherSuits.map(os => (
                <Link
                  key={os.id}
                  href={`/suits/${c.slug}/${os.id}`}
                  className="group flex items-center gap-5 border border-paper/15 bg-ink-2 p-4 transition-colors hover:border-paper/50"
                >
                  <div className="h-28 w-24 shrink-0 overflow-hidden bg-ink">
                    <Art src={os.imageUrl || c.imageUrl} alt={os.name} w={300} accent={os.color} label={c.avatar} className="h-full w-full" />
                  </div>
                  <div>
                    <span className="t-mono text-paper/45">{os.era}</span>
                    <h3 className="t-display mt-1 text-3xl text-paper transition-colors group-hover:text-signal">{os.name}</h3>
                    <p className="mt-1 line-clamp-2 text-xs text-paper/55">{os.description}</p>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
