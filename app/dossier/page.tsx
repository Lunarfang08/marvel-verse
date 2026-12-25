'use client';
import Link from 'next/link';
import { Art } from '../../components/Art';
import { FavoriteButton } from '../../components/FavoriteButton';
import { RevealText } from '../../components/motion/Split';
import { SuitPreviewStage } from '../../components/SuitPreviewStage';
import { resolve } from '../../lib/archive';
import { clearRecent, resetLoadout, useDossier } from '../../lib/personal';

export default function DossierPage() {
  const { favorites, recent, loadouts } = useDossier();
  const savedChars = favorites.map(id => resolve(id)).filter((c): c is NonNullable<typeof c> => Boolean(c));
  const recentChars = recent.map(id => resolve(id)).filter((c): c is NonNullable<typeof c> => Boolean(c));
  const equippedEntries = Object.entries(loadouts)
    .map(([charId, loadout]) => {
      const c = resolve(charId);
      const suit = c?.suits.find(s => s.id === loadout.suitId) || c?.suits[0];
      return c && suit ? { character: c, suit, loadout } : null;
    })
    .filter((x): x is NonNullable<typeof x> => Boolean(x));

  return (
    <main className="ground-ink min-h-screen pb-28 pt-[calc(var(--nav-h)+40px)]">
      <div className="shell">
        <div className="border-b border-paper/15 pb-12">
          <span className="t-mono text-signal">Local Personalization // Private Vault</span>
          <RevealText
            as="h1"
            text="YOUR DOSSIER."
            mode="chars"
            className="t-mega mt-4 text-[clamp(4rem,12vw,11rem)] leading-[0.78]"
          />
          <p className="t-body mt-7 max-w-xl text-base text-paper/60">
            Saved character files, equipped suit loadouts, and your recent multiverse jumps are stored locally in your browser — no account required.
          </p>
        </div>

        {/* Equipped Suit Loadouts */}
        <section className="mt-14">
          <div className="flex items-center justify-between border-b border-paper/15 pb-4">
            <span className="t-mono text-signal">Equipped Suit Loadouts ({equippedEntries.length})</span>
            <Link href="/suits" className="t-mono u-link text-paper/60 hover:text-paper">Suit Museum ↗</Link>
          </div>

          {equippedEntries.length === 0 ? (
            <div className="mt-8 border border-paper/15 bg-ink-2 p-10 text-center">
              <p className="t-serif-i text-2xl text-paper/75">No custom suits equipped yet.</p>
              <p className="t-mono mt-2 text-paper/45">Open any character or variant and use their Suit Locker to equip a suit &amp; customizer style.</p>
            </div>
          ) : (
            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {equippedEntries.map(({ character: c, suit, loadout }) => (
                <div key={c.id} className="border border-paper/15 bg-ink-2 p-3">
                  <Link href={`/characters/${c.slug}#suits`} className="block">
                    <SuitPreviewStage
                      character={c}
                      suit={suit}
                      styleMod={loadout.style}
                      auraMod={loadout.aura}
                      accentColor={loadout.accent}
                      equipped
                    />
                  </Link>
                  <div className="mt-3 flex items-center justify-between px-1">
                    <div>
                      <p className="t-display text-2xl text-paper">{c.name}</p>
                      <span className="t-mono text-paper/50">{suit.name} · {loadout.style}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => resetLoadout(c.id)}
                      className="t-mono border border-paper/20 px-2.5 py-1.5 text-paper/55 hover:border-signal hover:text-signal"
                    >
                      Reset
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Saved Favorites */}
        <section className="mt-20">
          <div className="flex items-center justify-between border-b border-paper/15 pb-4">
            <span className="t-mono text-signal">Saved Files ({savedChars.length})</span>
            <Link href="/characters" className="t-mono u-link text-paper/60 hover:text-paper">Browse Archive ↗</Link>
          </div>

          {savedChars.length === 0 ? (
            <div className="mt-8 border border-paper/15 bg-ink-2 p-12 text-center">
              <p className="t-serif-i text-3xl text-paper/75">Your dossier is currently empty.</p>
              <p className="t-mono mt-3 text-paper/45">Click &ldquo;Save File&rdquo; on any character to pin them here.</p>
              <Link href="/characters" className="btn-x mt-7">
                <span>Explore Characters</span>
                <span className="arrow">→</span>
              </Link>
            </div>
          ) : (
            <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {savedChars.map(c => (
                <Link
                  key={c.id}
                  href={`/characters/${c.slug}`}
                  className="group border border-paper/15 bg-ink-2 p-3 transition-all duration-300 hover:-translate-y-1 hover:border-paper/50"
                >
                  <div className="relative aspect-[3/4] overflow-hidden bg-ink">
                    <Art src={c.imageUrl} alt={c.name} w={560} accent={c.accent} label={c.avatar} className="h-full w-full" imgClassName="transition-transform duration-700 ease-expo group-hover:scale-105" />
                    <div className="absolute right-3 top-3">
                      <FavoriteButton id={c.id} name={c.name} compact />
                    </div>
                  </div>
                  <div className="px-1 pt-4">
                    <span className="t-mono" style={{ color: c.accent }}>Earth-{c.universe}</span>
                    <h2 className="t-display mt-1 text-3xl text-paper">{c.name}</h2>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>

        {/* Recently Opened */}
        <section className="mt-20">
          <div className="flex items-center justify-between border-b border-paper/15 pb-4">
            <span className="t-mono text-signal">Recently Opened ({recentChars.length})</span>
            {recentChars.length > 0 && (
              <button type="button" onClick={clearRecent} className="t-mono text-paper/45 hover:text-signal">
                Clear History
              </button>
            )}
          </div>

          {recentChars.length === 0 ? (
            <p className="t-serif-i mt-8 text-2xl text-paper/50">No recent transmissions recorded yet.</p>
          ) : (
            <div className="mt-6 divide-y divide-paper/12 border-b border-paper/12">
              {recentChars.map(c => (
                <Link
                  key={c.id}
                  href={`/characters/${c.slug}`}
                  className="group flex items-center justify-between gap-4 py-4 transition-all hover:pl-3"
                >
                  <div>
                    <h3 className="t-display text-3xl text-paper transition-colors group-hover:text-signal">{c.name}</h3>
                    <span className="t-mono text-paper/45">{c.identity} · Earth-{c.universe}</span>
                  </div>
                  <span className="t-mono text-signal">Reopen ↗</span>
                </Link>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
