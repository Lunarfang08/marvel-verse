'use client';
import { useSyncExternalStore } from 'react';

export type SuitStyleMod = 'default' | 'symbiote' | 'stealth' | 'noir' | 'holo' | 'solar' | 'battle';
export type SuitAuraMod = 'none' | 'energy' | 'web' | 'cosmic' | 'ember' | 'scanline';
export type SuitGearMod = 'cape' | 'iron-arms' | 'shield' | 'claws' | 'hammer' | 'wings' | 'katanas' | 'halo';

export interface CharacterLoadout {
  suitId: string;
  style: SuitStyleMod;
  aura: SuitAuraMod;
  accent?: string;
  gear?: SuitGearMod[];
}

/** Local-only personalisation: favourites ("dossier"), recently opened files, and equipped suit loadouts. */
type State = {
  favorites: string[];
  recent: string[];
  loadouts: Record<string, CharacterLoadout>;
};

const KEY = 'mv:dossier:v1';
const EMPTY: State = { favorites: [], recent: [], loadouts: {} };
let state: State = EMPTY;
let loaded = false;
let bound = false;
const listeners = new Set<() => void>();

function read(): State {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return EMPTY;
    const p = JSON.parse(raw);
    return {
      favorites: Array.isArray(p.favorites) ? p.favorites : [],
      recent: Array.isArray(p.recent) ? p.recent : [],
      loadouts: p.loadouts && typeof p.loadouts === 'object' ? p.loadouts : {},
    };
  } catch {
    return EMPTY;
  }
}

function load() {
  if (typeof window === 'undefined') return;
  if (!loaded) { state = read(); loaded = true; }
  if (!bound) {
    bound = true;
    window.addEventListener('storage', e => { if (e.key === KEY) { state = read(); emit(); } });
  }
}

const emit = () => listeners.forEach(l => l());

function commit(next: State) {
  state = next;
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* private mode */ }
  emit();
}

function subscribe(l: () => void) { load(); listeners.add(l); return () => { listeners.delete(l); }; }

export function useDossier() {
  return useSyncExternalStore(subscribe, () => { load(); return state; }, () => EMPTY);
}

export function useEquippedLoadout(characterId: string): CharacterLoadout | undefined {
  const dossier = useDossier();
  return dossier.loadouts[characterId];
}

export function toggleFavorite(id: string) {
  load();
  const has = state.favorites.includes(id);
  commit({ ...state, favorites: has ? state.favorites.filter(x => x !== id) : [id, ...state.favorites] });
  return !has;
}

export function recordVisit(id: string) {
  load();
  if (state.recent[0] === id) return;
  commit({ ...state, recent: [id, ...state.recent.filter(x => x !== id)].slice(0, 12) });
}

export function clearRecent() {
  load();
  commit({ ...state, recent: [] });
}

export function equipSuit(characterId: string, loadout: CharacterLoadout) {
  load();
  commit({
    ...state,
    loadouts: {
      ...state.loadouts,
      [characterId]: loadout,
    },
  });
}

export function resetLoadout(characterId: string) {
  load();
  if (!state.loadouts[characterId]) return;
  const next = { ...state.loadouts };
  delete next[characterId];
  commit({ ...state, loadouts: next });
}
