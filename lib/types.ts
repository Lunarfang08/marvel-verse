export type Continuity = 'established' | 'disputed' | 'retconned' | 'alternate';
export type EntityKind = 'character' | 'suit' | 'power' | 'universe' | 'storyline';
export interface Source { label: string; url: string; note?: string; }
export interface MediaAsset { src: string; alt: string; kind: 'licensed' | 'original'; credit?: string; }
export interface Power { id: string; name: string; summary: string; detail: string; rating: number; source: Source; }
export type SuitFinish = 'classic' | 'stealth' | 'symbiote' | 'armored' | 'cosmic' | 'noir' | 'holo' | 'solar';
export interface Suit { id: string; name: string; era: string; description: string; color: string; source: Source; imageUrl?: string; suitPower?: string; traits?: string[]; finish?: SuitFinish; }
export interface Universe { id: string; designation: string; name: string; blurb: string; traits: string[]; featured: string[]; }
export interface Appearance { title: string; year: string; type: 'debut' | 'event' | 'arc' | 'milestone'; note: string; source: Source; }
export interface Storyline { id: string; title: string; year: string; summary: string; characters: string[]; universe: string; }
export interface Relationship { from: string; to: string; kind: 'variant' | 'rival' | 'team' | 'family' | 'successor' | 'clone'; label: string; }
export interface Character { id: string; name: string; slug: string; identity: string; aliases: string[]; eyebrow: string; classification: string; universe: string; alignment: 'hero' | 'villain' | 'antihero'; intro: string; biography: string; creator: string; firstAppearance: string; quote: string; accent: string; avatar: string; imageUrl?: string; imageCredit?: string; powers: Power[]; suits: Suit[]; appearances: Appearance[]; tags: string[]; sources: Source[]; franchise?: string; affiliations?: string[]; weaknesses?: string; equipment?: string[]; variants?: string[]; allies?: string[]; enemies?: string[]; continuityNote?: string; }
