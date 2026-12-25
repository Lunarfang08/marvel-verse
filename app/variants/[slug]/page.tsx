import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Art } from '../../../components/Art';
import { FavoriteButton } from '../../../components/FavoriteButton';
import { Tilt } from '../../../components/motion/Magnetic';
import { RevealText } from '../../../components/motion/Split';
import { SuitLocker } from '../../../components/SuitLocker';
import { connectionsOf } from '../../../lib/archive';
import { characters } from '../../../lib/data';

export function generateStaticParams() {
  return characters.map(c => ({ slug: c.slug }));
}

export default async function VariantPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const c = characters.find(x => x.slug === slug);
  if (!c) notFound();

  const links = connectionsOf(c).filter(x => x.character);

  return (
    <main className="ground-ink min-h-screen pb-28 pt-[calc(var(--nav-h)+40px)]" style={{ '--accent': c.accent } as React.CSSProperties}>
      <div className="shell">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-paper/15 pb-5">
          <Link href={`/characters/${c.slug}`} className="t-mono text-paper/60 hover:text-paper">
            ← Back to {c.name} Exhibition
          </Link>
          <FavoriteButton id={c.id} name={c.name} />
        </div>

        <div className="mt-10 grid gap-12 lg:grid-cols-[1fr_0.9fr] lg:items-end">
          <div>
            <span className="t-mono" style={{ color: c.accent }}>Refraction File // {c.eyebrow}</span>
            <RevealText
              as="h1"
              text={`${c.name} REFRACTED.`}
              mode="words"
              className="t-mega mt-4 text-[clamp(3.8rem,11vw,10.5rem)] leading-[0.78]"
            />
            <p className="t-serif mt-7 max-w-xl text-2xl leading-snug text-paper/80 md:text-3xl">{c.intro}</p>
            <div className="mt-8 flex flex-wrap gap-4">
              <a href="#variant-locker" className="btn-x bg-signal border-signal text-white">
                <span>Dress Up / Suits ({c.suits.length})</span>
                <span className="arrow">↓</span>
              </a>
              <Link href={`/characters/${c.slug}`} className="btn-x">
                <span>Full Character File</span>
                <span className="arrow">→</span>
              </Link>
              <Link href={`/compare?a=${c.id}`} className="t-mono u-link self-center text-paper/70 hover:text-paper">
                Compare Reality ↗
              </Link>
            </div>
          </div>

          <Tilt max={6}>
            <div className="relative aspect-[4/5] max-h-[540px] overflow-hidden border border-paper/20 bg-ink-2">
              <Art src={c.imageUrl} alt={c.name} w={900} priority accent={c.accent} label={c.avatar} className="h-full w-full" />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink/85 via-transparent to-transparent" />
              <span className="t-mono absolute bottom-4 left-4 text-paper/75">Earth-{c.universe} · {c.identity}</span>
            </div>
          </Tilt>
        </div>

        <section className="mt-16 grid gap-px border border-paper/15 bg-paper/15 md:grid-cols-3">
          <div className="bg-ink p-7">
            <span className="t-mono text-signal">Universe</span>
            <h2 className="t-mega mt-3 text-5xl">Earth-{c.universe}</h2>
          </div>
          <div className="bg-ink p-7">
            <span className="t-mono text-signal">Identity</span>
            <h2 className="t-mega mt-3 text-5xl">{c.identity}</h2>
          </div>
          <div className="bg-ink p-7">
            <span className="t-mono text-signal">Classification</span>
            <h2 className="t-display mt-3 text-3xl">{c.classification}</h2>
          </div>
        </section>

        {/* Interactive Variant Suit Locker */}
        {c.suits.length > 0 && (
          <section id="variant-locker" className="mt-16 border-b border-paper/15 pb-16">
            <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
              <div>
                <span className="t-mono" style={{ color: c.accent }}>Variant Wardrobe // Try &amp; Equip Suits</span>
                <h2 className="t-mega mt-2 text-5xl md:text-7xl">SUIT LOCKER.</h2>
              </div>
              <Link href="/suits" className="t-mono u-link text-paper/65 hover:text-paper">
                All Suits Museum ↗
              </Link>
            </div>
            <SuitLocker character={c} compact />
          </section>
        )}

        <section className="mt-16 grid gap-12 border-b border-paper/15 pb-16 lg:grid-cols-[0.7fr_1.3fr]">
          <div>
            <span className="t-mono text-signal">Canon Detective</span>
            <h2 className="t-mega mt-3 text-5xl leading-[0.84] md:text-7xl">
              WHAT MAKES<br /><span className="text-paper/35">THIS VERSION.</span>
            </h2>
          </div>
          <div>
            <p className="t-serif text-2xl leading-relaxed text-paper/85 md:text-3xl">{c.biography}</p>
            <div className="mt-8 border-l-2 border-signal pl-5 text-sm leading-7 text-paper/55">
              This entry is archived as an independent continuity record. Variant, legacy, clone, and alternate-Earth branches are separated so distinct identities are never flattened into one profile.
            </div>
          </div>
        </section>

        <section className="mt-16">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="t-mono text-signal">Connected Web</span>
              <h2 className="t-mega mt-2 text-5xl md:text-6xl">NEARBY FILES.</h2>
            </div>
            <Link href="/portal" className="t-mono u-link text-paper/65 hover:text-paper">Explore all Earths ↗</Link>
          </div>
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {links.map(({ character: rc, label }) =>
              rc ? (
                <Link
                  key={rc.id}
                  href={`/variants/${rc.slug}`}
                  className="group border border-paper/15 bg-ink-2 p-3 transition-all duration-300 hover:-translate-y-1 hover:border-paper/50"
                >
                  <div className="aspect-[3/4] overflow-hidden bg-ink">
                    <Art src={rc.imageUrl} alt={rc.name} w={500} accent={rc.accent} label={rc.avatar} className="h-full w-full" imgClassName="transition-transform duration-700 ease-expo group-hover:scale-105" />
                  </div>
                  <span className="t-mono mt-3 block text-signal">{label}</span>
                  <h3 className="t-display mt-1 text-2xl text-paper">{rc.name}</h3>
                </Link>
              ) : null,
            )}
          </div>
        </section>
      </div>
    </main>
  );
}
