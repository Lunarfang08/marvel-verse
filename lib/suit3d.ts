import type { SuitAuraMod, SuitStyleMod } from './personal';
import type { Character, Suit } from './types';

export type EmblemKind = 'spider' | 'arc' | 'star' | 'x' | 'four' | 'skull' | 'bolt' | 'crescent' | 'diamond' | 'none';
export type HeadgearKind = 'mask' | 'helmet' | 'hood' | 'horns' | 'cowl' | 'visor' | 'crown' | 'flame';
export type GearItem = 'cape' | 'iron-arms' | 'shield' | 'claws' | 'hammer' | 'wings' | 'katanas' | 'halo';
export type BodyBuild = 'standard' | 'bulky' | 'agile';

export interface Suit3DSpec {
  primary: string;
  secondary: string;
  accent: string;
  glow: string;
  metalness: number;
  roughness: number;
  emblem: EmblemKind;
  headgear: HeadgearKind;
  gear: GearItem[];
  build: BodyBuild;
  wireframe?: boolean;
}

const BULKY_IDS = new Set([
  'bruce-banner', 'ben-grimm', 'thanos', 'galactus', 'piotr-rasputin', 'wilson-fisk',
  'apocalypse', 'venom', 'groot', 'drax', 'knull', 'ronan-accuser', 'annihilus', 'hulkling', 'ultron',
]);

const AGILE_IDS = new Set([
  'peter-parker', 'miles-morales', 'gwen-stacy', 'cindy-moon', 'jessica-drew', 'pavitr-prabhakar',
  'natasha-romanoff', 'kate-bishop', 'kamala-khan', 'kitty-pryde', 'kurt-wagner', 'black-cat',
  'elektra-natchios', 'janet-van-dyne', 'shuri', 'valeria-richards', 'rocket-raccoon', 'spider-ham',
]);

/**
 * Resolves any character + suit + customizer mods into an exact 3D costume specification
 * (colors, armor materials, chest emblem, headgear, and 3D physical gear attachments).
 */
export function resolveSuit3D(
  c: Character,
  suit: Suit,
  styleMod: SuitStyleMod = 'default',
  accentOverride?: string,
  gearOverrides?: GearItem[],
): Suit3DSpec {
  const id = c.id;
  const sid = suit.id.toLowerCase();
  const sname = suit.name.toLowerCase();
  // Only treat a suit as symbiote by default if its name actually indicates symbiote/black/venom/gwenom/carnage
  const naturalFinish =
    suit.finish === 'symbiote' && !/symbiote|black|venom|gwenom|carnage|knull|abyss/i.test(sname)
      ? 'classic'
      : suit.finish || 'classic';
  const mode = styleMod !== 'default' ? styleMod : naturalFinish;

  // Base palette
  let primary = suit.color || c.accent || '#e6382f';
  let secondary = '#161822';
  let accent = '#ece6da';
  let glow = '#ffffff';
  let metalness = 0.28;
  let roughness = 0.45;
  let emblem: EmblemKind = 'none';
  let headgear: HeadgearKind = 'mask';
  const gear = new Set<GearItem>();
  const build: BodyBuild = BULKY_IDS.has(id) ? 'bulky' : AGILE_IDS.has(id) ? 'agile' : 'standard';

  // --- Character & Suit-specific iconic 3D styling ---
  if (id === 'peter-parker' || id === 'ben-reilly' || id === 'kaine-parker' || id === 'pavitr-prabhakar' || id === 'spider-ham') {
    emblem = 'spider';
    secondary = '#1b3a8a';
    accent = '#111114';
    glow = '#ffffff';
    if (id === 'peter-parker' && sid === 'spider-armor-mk4') {
      primary = '#a9222a'; secondary = '#173763'; accent = '#62ff91'; glow = '#62ff91';
      metalness = 0.82; roughness = 0.24;
    } else if (sid.includes('symbiote') || sname.includes('black')) {
      primary = '#111217'; secondary = '#09090c'; accent = '#f4f4f6'; glow = '#ffffff'; metalness = 0.45; roughness = 0.22;
    } else if (sid.includes('iron') || sname.includes('iron') || sname.includes('armor')) {
      primary = '#b91c1c'; secondary = '#eab308'; accent = '#facc15'; glow = '#38bdf8'; metalness = 0.85; roughness = 0.22;
      gear.add('iron-arms');
    } else if (sid.includes('future') || sname.includes('future')) {
      primary = '#ece6da'; secondary = '#141418'; accent = '#141418'; glow = '#38bdf8'; metalness = 0.35; roughness = 0.28;
    } else if (sid.includes('big-time') || sname.includes('stealth')) {
      primary = '#111418'; secondary = '#0c1116'; accent = '#22ff88'; glow = '#22ff88'; metalness = 0.4; roughness = 0.35;
    }
    if (sname.includes('hoodie')) headgear = 'hood';
  } else if (id === 'miles-morales') {
    emblem = 'spider';
    primary = '#14151b'; secondary = '#e11d48'; accent = '#ff2a55'; glow = '#ff2a55';
    if (sname.includes('hoodie')) { headgear = 'hood'; secondary = '#b91c1c'; }
    if (sname.includes('vibranium') || sname.includes('programmable')) { metalness = 0.72; roughness = 0.26; glow = '#7fe3d6'; accent = '#7fe3d6'; }
  } else if (id === 'gwen-stacy') {
    emblem = 'spider';
    headgear = 'hood';
    primary = '#f1f5f9'; secondary = '#11131a'; accent = '#ec4899'; glow = '#38bdf8';
    if (sname.includes('venom') || sname.includes('gwenom')) {
      primary = '#111116'; secondary = '#9d174d'; accent = '#f43f5e'; glow = '#f43f5e'; metalness = 0.5; roughness = 0.2;
    }
  } else if (id === 'miguel-ohara') {
    emblem = 'spider';
    primary = '#172554'; secondary = '#e11d48'; accent = '#ff2e6c'; glow = '#ff2e6c'; metalness = 0.55; roughness = 0.3;
    gear.add('wings');
    if (sname.includes('white') || sname.includes('all-new')) {
      primary = '#e2e8f0'; secondary = '#1e293b'; accent = '#ef4444'; glow = '#ef4444'; metalness = 0.65; roughness = 0.25;
    }
  } else if (id === 'spider-man-noir') {
    emblem = 'spider'; headgear = 'hood';
    primary = '#1c1d22'; secondary = '#111215'; accent = '#9ca3af'; glow = '#e5e7eb'; roughness = 0.75;
    gear.add('cape');
  } else if (id === 'otto-octavius') {
    emblem = 'spider';
    primary = '#b91c1c'; secondary = '#111216'; accent = '#111216'; glow = '#facc15'; metalness = 0.6; roughness = 0.3;
    gear.add('iron-arms');
    if (sname.includes('white')) { primary = '#e5e7eb'; secondary = '#18181b'; }
  } else if (id === 'jessica-drew' || id === 'cindy-moon') {
    emblem = 'spider';
    if (id === 'jessica-drew') { primary = '#dc2626'; secondary = '#facc15'; accent = '#facc15'; glow = '#facc15'; gear.add('wings'); }
    else { primary = '#ece6da'; secondary = '#18181b'; accent = '#ef4444'; glow = '#ffffff'; }
  } else if (id === 'tony-stark' || id === 'riri-williams') {
    emblem = 'arc'; headgear = 'helmet'; metalness = 0.88; roughness = 0.2; glow = '#38bdf8';
    primary = suit.color; secondary = '#eab308'; accent = '#38bdf8';
    if (sid.includes('mark-1') || sid.includes('mk1')) { primary = '#6b7280'; secondary = '#374151'; accent = '#f97316'; glow = '#fb923c'; roughness = 0.55; }
    else if (sid.includes('endo-sym') || sname.includes('white')) { primary = '#e2e8f0'; secondary = '#94a3b8'; accent = '#38bdf8'; glow = '#38bdf8'; roughness = 0.14; }
  } else if (id === 'steve-rogers' || id === 'sam-wilson' || id === 'bucky-barnes') {
    emblem = 'star'; headgear = 'helmet';
    primary = suit.color; secondary = '#1e293b'; accent = '#ef4444'; glow = '#38bdf8';
    if (id === 'steve-rogers' || sname.includes('captain')) gear.add('shield');
    if (id === 'sam-wilson') gear.add('wings');
    if (sid.includes('stealth') || sid.includes('winter')) { primary = '#1e293b'; secondary = '#0f172a'; accent = '#94a3b8'; }
  } else if (id === 'thor') {
    emblem = 'bolt'; headgear = 'helmet'; metalness = 0.72; roughness = 0.28;
    primary = '#1e293b'; secondary = '#94a3b8'; accent = suit.color; glow = '#60a5fa';
    gear.add('cape'); gear.add('hammer');
    if (sid.includes('herald')) { primary = '#0f172a'; accent = '#38bdf8'; glow = '#38bdf8'; gear.add('halo'); }
  } else if (id === 'logan') {
    emblem = 'x'; headgear = 'cowl';
    primary = suit.color; secondary = '#1d4ed8'; accent = '#111114'; glow = '#ffffff';
    gear.add('claws');
    if (sid.includes('brown')) { primary = '#b45309'; secondary = '#d97706'; accent = '#451a03'; }
    else if (sid.includes('x-force')) { primary = '#334155'; secondary = '#0f172a'; accent = '#ef4444'; glow = '#ef4444'; }
    else if (sid.includes('weapon')) { primary = '#475569'; secondary = '#1e293b'; headgear = 'visor'; glow = '#ef4444'; }
  } else if (id === 'victor-von-doom') {
    emblem = 'none'; headgear = 'hood'; metalness = 0.85; roughness = 0.25;
    primary = '#64748b'; secondary = '#15803d'; accent = '#22c55e'; glow = '#4ade80';
    gear.add('cape');
    if (sid.includes('god-emperor')) { primary = '#e5e7eb'; secondary = '#f8fafc'; accent = '#eab308'; glow = '#facc15'; }
    else if (sid.includes('iron-man')) { primary = '#94a3b8'; secondary = '#15803d'; emblem = 'arc'; glow = '#38bdf8'; }
  } else if (id === 'magneto') {
    headgear = 'helmet'; metalness = 0.65; roughness = 0.3;
    primary = suit.color; secondary = '#581c87'; accent = '#a855f7'; glow = '#c084fc';
    gear.add('cape');
    if (sid.includes('white')) { primary = '#e5e7eb'; secondary = '#cbd5e1'; accent = '#94a3b8'; }
    else if (sid.includes('black')) { primary = '#18181b'; secondary = '#27272a'; accent = '#e5e7eb'; }
  } else if (id === 'stephen-strange' || id === 'wanda-maximoff' || id === 'loki' || id === 'clea' || id === 'hela' || id === 'agatha-harkness') {
    headgear = id === 'loki' || id === 'hela' ? 'horns' : id === 'wanda-maximoff' ? 'crown' : 'mask';
    primary = suit.color; secondary = '#1e1b4b'; accent = '#facc15'; glow = suit.color;
    gear.add('cape');
    if (id === 'stephen-strange' || id === 'wanda-maximoff' || id === 'clea') gear.add('halo');
  } else if (id === 'wade-wilson' || id === 'blade-wesley' || id === 'elektra-natchios' || id === 'clint-barton') {
    emblem = id === 'wade-wilson' ? 'none' : 'none';
    primary = suit.color; secondary = '#111216'; accent = '#111216'; glow = '#ffffff';
    if (id === 'wade-wilson' || id === 'blade-wesley' || sid.includes('ronin') || id === 'elektra-natchios') gear.add('katanas');
    if (id === 'blade-wesley') gear.add('cape');
  } else if (id === 'tchalla' || id === 'shuri' || id === 'black-cat') {
    headgear = 'cowl'; metalness = 0.55; roughness = 0.28;
    primary = '#141418'; secondary = '#1f1f26'; accent = suit.color; glow = suit.color;
    gear.add('claws');
  } else if (id === 'matt-murdock') {
    headgear = 'horns'; primary = suit.color; secondary = '#450a0a'; accent = '#ef4444'; glow = '#ef4444';
  } else if (id === 'frank-castle') {
    emblem = 'skull'; primary = '#141519'; secondary = '#1e293b'; accent = '#f8fafc'; glow = '#f8fafc';
    if (sid.includes('war-machine')) { headgear = 'helmet'; metalness = 0.85; roughness = 0.25; glow = '#ef4444'; }
  } else if (id === 'marc-spector') {
    emblem = 'crescent'; headgear = 'hood'; primary = '#f1f5f9'; secondary = '#cbd5e1'; accent = '#38bdf8'; glow = '#ffffff';
    gear.add('cape');
  } else if (id === 'reed-richards' || id === 'susan-storm' || id === 'johnny-storm' || id === 'ben-grimm' || id === 'valeria-richards' || id === 'franklin-richards') {
    emblem = 'four';
    primary = sid.includes('future') ? '#ece6da' : suit.color;
    secondary = '#11131a'; accent = '#38bdf8'; glow = id === 'johnny-storm' ? '#fb923c' : '#38bdf8';
    if (id === 'johnny-storm') { headgear = 'flame'; gear.add('halo'); }
  } else if (id === 'scott-summers') {
    emblem = 'x'; headgear = 'visor'; primary = suit.color; secondary = '#1e293b'; accent = '#facc15'; glow = '#ef4444';
  } else if (id === 'storm' || id === 'jean-grey' || id === 'vision' || id === 'carol-danvers' || id === 'adam-warlock' || id === 'vision-jonas') {
    emblem = id === 'carol-danvers' ? 'star' : id === 'storm' || id === 'jean-grey' ? 'x' : 'diamond';
    primary = suit.color; secondary = '#18181b'; accent = '#facc15'; glow = suit.color;
    gear.add('cape');
    if (sid.includes('phoenix') || sid.includes('binary') || sid.includes('demiurge')) gear.add('halo');
  } else if (id === 'johnny-blaze' || id === 'dormammu') {
    headgear = 'flame'; primary = '#141418'; secondary = '#27272a'; accent = suit.color; glow = suit.color;
    gear.add('halo');
  } else if (id === 'norrin-radd') {
    metalness = 0.96; roughness = 0.12; primary = sid.includes('black') ? '#1e293b' : '#cbd5e1';
    secondary = '#94a3b8'; accent = '#38bdf8'; glow = '#e0f2fe'; gear.add('halo');
  } else if (id === 'thanos' || id === 'galactus' || id === 'ultron' || id === 'kang' || id === 'apocalypse' || id === 'ronan-accuser' || id === 'annihilus') {
    headgear = 'helmet'; metalness = 0.8; roughness = 0.25;
    primary = suit.color; secondary = '#1e1b4b'; accent = '#facc15'; glow = suit.color;
    if (id === 'galactus' || id === 'thanos') gear.add('halo');
  } else if (id === 'venom' || id === 'carnage' || id === 'knull') {
    emblem = 'spider'; metalness = 0.45; roughness = 0.2;
    primary = id === 'carnage' ? '#991b1b' : '#0f1014'; secondary = '#18181b'; accent = id === 'knull' ? '#dc2626' : '#f8fafc'; glow = accent;
    if (id === 'knull') { gear.add('cape'); gear.add('katanas'); }
  } else {
    // Intelligent fallback for remaining heroes/villains
    if (c.franchise === 'X-Men' || c.franchise === 'New Mutants') emblem = 'x';
    else if (c.franchise === 'Cosmic' || c.franchise === 'Eternals') { emblem = 'star'; gear.add('halo'); }
    else if (c.franchise === 'Supernatural') gear.add('cape');
    if (id === 'janet-van-dyne' || id === 'valkyrie' || id === 'hulkling') gear.add('wings');
    if (id === 'shang-chi') gear.add('halo');
    if (id === 'taskmaster') { headgear = 'hood'; gear.add('shield'); gear.add('cape'); }
    if (id === 'magik' || id === 'gamora' || id === 'valkyrie') gear.add('katanas');
  }

  // --- Apply Suit Finish / User Style Mod transformations ---
  let wireframe = false;
  if (mode === 'symbiote') {
    primary = '#0d0e12';
    secondary = '#070709';
    accent = accentOverride || '#f4f4f6';
    glow = accentOverride || '#ffffff';
    metalness = 0.55;
    roughness = 0.16;
  } else if (mode === 'stealth') {
    primary = '#111922';
    secondary = '#0a1017';
    accent = accentOverride || '#10b981';
    glow = accentOverride || '#34d399';
    metalness = 0.48;
    roughness = 0.36;
  } else if (mode === 'noir') {
    primary = '#27272a';
    secondary = '#111113';
    accent = '#d4d4d8';
    glow = '#e4e4e7';
    metalness = 0.18;
    roughness = 0.72;
  } else if (mode === 'holo') {
    primary = '#0ea5e9';
    secondary = '#082f49';
    accent = accentOverride || '#7dd3fc';
    glow = '#38bdf8';
    metalness = 0.75;
    roughness = 0.18;
    wireframe = true;
  } else if (mode === 'solar') {
    primary = '#d97706';
    secondary = '#451a03';
    accent = '#fef08a';
    glow = '#facc15';
    metalness = 0.82;
    roughness = 0.2;
  } else if (mode === 'battle') {
    metalness = Math.min(0.9, metalness + 0.25);
    roughness = Math.min(0.95, roughness + 0.3);
    glow = accentOverride || '#ef4444';
  } else if (mode === 'armored') {
    metalness = 0.85;
    roughness = 0.22;
  } else if (mode === 'cosmic') {
    primary = '#312e81';
    secondary = '#0f172a';
    accent = accentOverride || '#c084fc';
    glow = '#38bdf8';
    metalness = 0.65;
    roughness = 0.22;
    gear.add('halo');
  }

  // Apply custom user accent override
  if (accentOverride) {
    accent = accentOverride;
    glow = accentOverride;
    if (mode === 'classic' || styleMod === 'default') {
      primary = accentOverride;
    }
  }

  // Apply custom user gear overrides if explicitly toggled
  const finalGear = gearOverrides ? gearOverrides : Array.from(gear);

  return {
    primary,
    secondary,
    accent,
    glow,
    metalness,
    roughness,
    emblem,
    headgear,
    gear: finalGear,
    build,
    wireframe,
  };
}

export function auraColorOf(aura: SuitAuraMod, fallback: string): string {
  switch (aura) {
    case 'energy': return fallback;
    case 'web': return '#ff2a1f';
    case 'cosmic': return '#a855f7';
    case 'ember': return '#f97316';
    case 'scanline': return '#38bdf8';
    default: return fallback;
  }
}
