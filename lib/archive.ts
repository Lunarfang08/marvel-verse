// Derived archive helpers. Reads from lib/data.ts without mutating the seed dataset.
import { characters, franchises, relationships, storylines, universes } from './data';
import type { Character, Storyline, Suit, Universe } from './types';

export const byId = (id: string) => characters.find(c => c.id === id);
/** Resolves either an id or a slug — the seed data uses both interchangeably. */
export const resolve = (key: string) => characters.find(c => c.id === key || c.slug === key);
export const byName = (name: string) => {
  const n = name.toLowerCase().replace(/\s*\(.*\)\s*/g, '').trim();
  return characters.find(c =>
    c.name.toLowerCase() === n || c.identity.toLowerCase() === n || c.aliases.some(a => a.toLowerCase() === n),
  );
};

export const heroes = characters.filter(c => c.alignment === 'hero');
export const villains = characters.filter(c => c.alignment === 'villain');
export const antiheroes = characters.filter(c => c.alignment === 'antihero');
export const withArt = (list: Character[]) => list.filter(c => !!c.imageUrl);

export const pad = (n: number, len = 3) => String(n).padStart(len, '0');

/* ----------------------------------------------------------- imagery */
/** Hosts that serve fast/sized images directly or reject third-party image proxies. */
const DIRECT_IMAGE_HOST = /^https?:\/\/(?:cdn\.marvel\.com|i\.annihil\.us|media\.mycomicshop\.com|upload\.wikimedia\.org)\//i;
/** Sized, re-encoded copy via an image CDN when appropriate; components fall back to the original URL on error. */
export const optimized = (url: string | undefined, w = 900) => {
  if (!url) return '';
  if (url.startsWith('/') || DIRECT_IMAGE_HOST.test(url)) return url;
  return `https://images.weserv.nl/?url=${encodeURIComponent(url.replace(/^https?:\/\//, ''))}&w=${w}&output=webp&q=78`;
};

/* ----------------------------------------------------------- universes */
export interface UniversePalette { bg: string; fg: string; accent: string; mood: string }
const palettes: Record<string, UniversePalette> = {
  '616': { bg: '#ECE6DA', fg: '#0B0B0C', accent: '#FF2A1F', mood: 'Prime continuity' },
  '65': { bg: '#F7E3EA', fg: '#111014', accent: '#E8578C', mood: 'Loud, pink, rebellious' },
  '1610': { bg: '#0D1113', fg: '#E9F6F4', accent: '#7FE3D6', mood: 'Electric legacy' },
  '928': { bg: '#0A0F2A', fg: '#E8ECFF', accent: '#FF2E6C', mood: 'Corporate neon future' },
  '90214': { bg: '#161616', fg: '#D9D9D9', accent: '#9A9A9A', mood: 'Monochrome pulp' },
  '8311': { bg: '#FFD54A', fg: '#1A1206', accent: '#E6382F', mood: 'Elastic physics' },
  '2149': { bg: '#11150A', fg: '#DDE8C4', accent: '#9BC53D', mood: 'Infected reality' },
  '295': { bg: '#1D0E08', fg: '#F0D9C6', accent: '#E0662A', mood: 'Apocalyptic timeline' },
  '807128': { bg: '#C9B48F', fg: '#1E170D', accent: '#7A3B1A', mood: 'Dust-bowl future' },
  '982': { bg: '#E7EEF5', fg: '#0E1620', accent: '#2F6BFF', mood: 'Next generation' },
  '838': { bg: '#0E0E10', fg: '#EDE7DA', accent: '#D9B26F', mood: 'Mirror council' },
};
export const paletteFor = (id: string): UniversePalette => palettes[id] || { bg: '#141416', fg: '#ECE6DA', accent: '#FF2A1F', mood: 'Uncharted' };
export const universeFor = (c: Character): Universe | undefined => universes.find(u => u.id === c.universe);
export const residentsOf = (u: Universe) => {
  const set = new Map<string, Character>();
  u.featured.forEach(k => { const c = resolve(k); if (c) set.set(c.id, c); });
  characters.filter(c => c.universe === u.id).forEach(c => set.set(c.id, c));
  return [...set.values()];
};

/* ----------------------------------------------------------- franchise themes */
export type Texture = 'web' | 'halftone' | 'grid' | 'stars' | 'scan' | 'flame' | 'lines';
export interface Theme { accent: string; texture: Texture; label: string; dark: boolean; motto: string }
const franchiseThemes: Record<string, Omit<Theme, 'accent' | 'dark'>> = {
  'Spider-Verse': { texture: 'web', label: 'Spider-Verse', motto: 'Every thread is a choice.' },
  Avengers: { texture: 'lines', label: 'Avengers', motto: 'Assembled across generations.' },
  'X-Men': { texture: 'halftone', label: 'X-Men', motto: 'Feared and hated. Still here.' },
  'New Mutants': { texture: 'halftone', label: 'New Mutants', motto: 'The next class.' },
  'Fantastic Four': { texture: 'grid', label: 'Fantastic Four', motto: 'Explorers of the unknown.' },
  Cosmic: { texture: 'stars', label: 'Cosmic', motto: 'Beyond the edge of the map.' },
  Guardians: { texture: 'stars', label: 'Guardians', motto: 'A found family among stars.' },
  Eternals: { texture: 'stars', label: 'Eternals', motto: 'Older than the story.' },
  Inhumans: { texture: 'scan', label: 'Inhumans', motto: 'Terrigen-born.' },
  'Street-Level': { texture: 'scan', label: 'Street-Level', motto: 'One block at a time.' },
  Supernatural: { texture: 'flame', label: 'Supernatural', motto: 'Past the edge of reason.' },
  'Young Avengers': { texture: 'lines', label: 'Young Avengers', motto: 'Legacy, rewritten.' },
};
export const themeFor = (c: Character): Theme => {
  const f = franchiseThemes[c.franchise || 'Spider-Verse'] || franchiseThemes['Spider-Verse'];
  return { ...f, accent: c.accent || '#FF2A1F', dark: c.alignment !== 'hero' };
};

/* ----------------------------------------------------------- relationships */
export type LinkKind = 'variant' | 'rival' | 'team' | 'family' | 'successor' | 'clone' | 'ally' | 'enemy';
export interface Connection { name: string; character?: Character; kind: LinkKind; label: string }
export const connectionsOf = (c: Character): Connection[] => {
  const out = new Map<string, Connection>();
  relationships.filter(r => r.from === c.id || r.to === c.id).forEach(r => {
    const other = resolve(r.from === c.id ? r.to : r.from);
    if (other) out.set(other.id, { name: other.name, character: other, kind: r.kind, label: r.label });
  });
  (c.allies || []).forEach(n => { const o = byName(n); const k = o?.id || n; if (!out.has(k)) out.set(k, { name: n, character: o, kind: 'ally', label: 'Ally' }); });
  (c.enemies || []).forEach(n => { const o = byName(n); const k = o?.id || n; if (!out.has(k)) out.set(k, { name: n, character: o, kind: 'enemy', label: 'Adversary' }); });
  if (c.franchise) {
    const team = franchises.find(f => f.tone === c.franchise || f.name === c.franchise);
    team?.members.forEach(n => {
      const o = byName(n);
      if (o && o.id !== c.id && !out.has(o.id) && out.size < 12) out.set(o.id, { name: o.name, character: o, kind: 'team', label: team.name });
    });
  }
  return [...out.values()].filter(x => x.character?.id !== c.id);
};

export const teamsOf = (c: Character) => franchises.filter(f => f.members.some(m => byName(m)?.id === c.id));
export const storiesOf = (c: Character): Storyline[] => storylines.filter(s => s.characters.some(k => resolve(k)?.id === c.id));

export const neighbours = (c: Character) => {
  const i = characters.findIndex(x => x.id === c.id);
  return { prev: characters[(i - 1 + characters.length) % characters.length], next: characters[(i + 1) % characters.length], index: i };
};

/** A "threat class" derived from published power ratings. Used for villain presentation. */
export const threatOf = (c: Character) => {
  const avg = c.powers.reduce((a, p) => a + p.rating, 0) / Math.max(1, c.powers.length);
  return Math.max(1, Math.min(5, Math.round(avg / 20)));
};

export interface SuitEntry { suit: Suit; character: Character }
export const allSuits: SuitEntry[] = characters.flatMap(c => c.suits.map(suit => ({ suit, character: c })));
/** Curated museum selection — distinct artwork, first suit per Spider-family member plus signature pieces. */
export const museumSuits: SuitEntry[] = (() => {
  const seen = new Set<string>();
  return allSuits.filter(e => {
    const img = e.suit.imageUrl || '';
    if (!img || seen.has(img)) return false;
    seen.add(img);
    return true;
  });
})();

/** Deterministic "of the day" selection; computed on the client so it rolls over at UTC midnight. */
export const daySeed = (date = new Date()) => Number(`${date.getUTCFullYear()}${String(date.getUTCMonth() + 1).padStart(2, '0')}${String(date.getUTCDate()).padStart(2, '0')}`);
export const dailyPick = <T,>(list: T[], salt = 0, date = new Date()) => list[(daySeed(date) * 31 + salt * 7919) % list.length];

export const prettyPath = (href: string) => {
  const path = href.split('#')[0].split('?')[0];
  if (path === '/' || path === '') return 'The Nexus';
  const seg = path.split('/').filter(Boolean);
  const map: Record<string, string> = { characters: 'The Archive', portal: 'Multiverse Portal', compare: 'Variant Collision', stories: 'Reading Room', suits: 'Suit Museum', variants: 'Refraction', dossier: 'Your Dossier', villains: 'Villain Archive' };
  if (seg.length === 1) return map[seg[0]] || seg[0];
  const last = seg[seg.length - 1];
  const c = resolve(last);
  if (seg[0] === 'suits' && seg.length === 3) {
    const owner = resolve(seg[1]);
    const s = owner?.suits.find(x => x.id === last);
    if (s) return s.name;
  }
  return c ? c.name : last.replace(/-/g, ' ');
};
