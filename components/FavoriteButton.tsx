'use client';
import { toggleFavorite, useDossier } from '../lib/personal';
import { Magnetic } from './motion/Magnetic';

export function FavoriteButton({ id, name, compact = false, className = '' }: {
  id: string; name: string; compact?: boolean; className?: string;
}) {
  const { favorites } = useDossier();
  const saved = favorites.includes(id);

  return (
    <Magnetic strength={0.22}>
      <button
        type="button"
        onClick={e => {
          e.preventDefault();
          e.stopPropagation();
          toggleFavorite(id);
        }}
        aria-pressed={saved}
        aria-label={saved ? `Remove ${name} from your dossier` : `Save ${name} to your dossier`}
        className={`t-mono inline-flex items-center gap-2.5 border px-3.5 py-2 transition-colors duration-300 ${
          saved
            ? 'border-signal bg-signal text-white'
            : 'border-current/30 hover:border-signal hover:text-signal'
        } ${className}`}
      >
        <svg
          width="13"
          height="13"
          viewBox="0 0 24 24"
          fill={saved ? 'currentColor' : 'none'}
          stroke="currentColor"
          strokeWidth="2"
          aria-hidden
        >
          <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
        </svg>
        {!compact && <span suppressHydrationWarning>{saved ? 'In Dossier' : 'Save File'}</span>}
      </button>
    </Magnetic>
  );
}
