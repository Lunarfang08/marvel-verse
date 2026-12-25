import Link from 'next/link';
import { Art } from '../../components/Art';
import { FavoriteButton } from '../../components/FavoriteButton';
import { RevealText } from '../../components/motion/Split';
import { pad, threatOf, villains } from '../../lib/archive';

export default function VillainsPage() {
  return (
    <main className="ground-blood min-h-screen pb-28 pt-[calc(var(--nav-h)+40px)]">
      <div className="tex-scan pointer-events-none fixed inset-0 text-signal opacity-[0.04]" />

      <div className="shell relative">
        <div className="border-b border-signal/25 pb-12">
          <div className="flex items-center gap-3">
            <span className="live-dot" />
            <span className="t-mono text-signal">Restricted Access // Adversary Vault</span>
          </div>
          <RevealText
            as="h1"
            text="THE VILLAIN ARCHIVE."
            mode="chars"
            className="t-mega mt-4 text-[clamp(4rem,12vw,11.5rem)] leading-[0.78] text-paper"
          />
          <p className="t-body mt-8 max-w-2xl text-base text-paper/65 md:text-lg">
            Every hero is measured by the forces aligned against them. Inspect {villains.length} classified adversary files across Earth-616 and cosmic space.
          </p>
        </div>

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {villains.map((v, i) => {
            const threat = threatOf(v);
            return (
              <Link
                key={v.id}
                href={`/characters/${v.slug}`}
                data-cursor="view"
                data-cursor-label="Inspect"
                className="group flex flex-col justify-between border border-signal/25 bg-ink/85 p-4 transition-all duration-500 ease-expo hover:-translate-y-1.5 hover:border-signal"
              >
                <div className="relative aspect-[3/4] overflow-hidden bg-ink">
                  <Art
                    src={v.imageUrl}
                    alt={v.name}
                    w={720}
                    accent="#FF2A1F"
                    label={v.avatar}
                    className="h-full w-full"
                    imgClassName="contrast-125 grayscale-[30%] transition-all duration-700 ease-expo group-hover:scale-105 group-hover:grayscale-0"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0d0302] via-transparent to-transparent" />
                  <div className="absolute left-3 right-3 top-3 flex items-center justify-between">
                    <span className="t-mono bg-signal px-2 py-0.5 text-white">THREAT {threat}/5</span>
                    <FavoriteButton id={v.id} name={v.name} compact />
                  </div>
                  <div className="absolute bottom-3 left-3 right-3">
                    <span className="t-mono text-signal">FILE {pad(i + 1, 2)} · E-{v.universe}</span>
                    <h2 className="t-mega mt-1 text-4xl text-paper">{v.name}</h2>
                  </div>
                </div>

                <div className="mt-4">
                  <p className="t-body line-clamp-2 text-sm text-paper/65">{v.intro}</p>
                  <div className="mt-4 flex items-center justify-between border-t border-signal/15 pt-3">
                    <span className="t-mono text-paper/45">{v.franchise || 'Marvel Prime'}</span>
                    <span className="t-mono text-signal">Open Dossier ↗</span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </main>
  );
}
