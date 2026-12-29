'use client';
import React from 'react';

/**
 * Full-bleed astronomical observatory background reticle (concentric rings,
 * 360° degree ticks, and radial meridian hairlines).
 */
export function ObservatoryReticleSVG() {
  const majorTicks = Array.from({ length: 72 }, (_, i) => i * 5);
  const minorTicks = Array.from({ length: 180 }, (_, i) => i * 2);
  const radials = [0, 30, 60, 90, 120, 150];

  return (
    <svg
      viewBox="0 0 1600 900"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full select-none"
    >
      <defs>
        <radialGradient id="orrery-bg-red" cx="38%" cy="46%" r="42%">
          <stop offset="0%" stopColor="#FF2A1F" stopOpacity="0.18" />
          <stop offset="55%" stopColor="#7A1019" stopOpacity="0.06" />
          <stop offset="100%" stopColor="#06070D" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="orrery-bg-blue" cx="68%" cy="48%" r="45%">
          <stop offset="0%" stopColor="#2858B8" stopOpacity="0.16" />
          <stop offset="60%" stopColor="#0F1C3A" stopOpacity="0.06" />
          <stop offset="100%" stopColor="#06070D" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="orrery-reticle-fade" cx="50%" cy="50%" r="52%">
          <stop offset="25%" stopColor="#FFFFFF" stopOpacity="1" />
          <stop offset="85%" stopColor="#FFFFFF" stopOpacity="0.45" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.08" />
        </radialGradient>
        <mask id="orrery-reticle-mask">
          <rect width="1600" height="900" fill="url(#orrery-reticle-fade)" />
        </mask>
      </defs>

      <rect width="1600" height="900" fill="#06070D" />
      <rect width="1600" height="900" fill="url(#orrery-bg-red)" />
      <rect width="1600" height="900" fill="url(#orrery-bg-blue)" />

      {/* Subtle observatory star dust */}
      <g fill="#ECE6DA" opacity="0.35">
        <circle cx="240" cy="180" r="1" />
        <circle cx="410" cy="110" r="0.8" />
        <circle cx="1290" cy="210" r="1.1" />
        <circle cx="1410" cy="390" r="0.9" />
        <circle cx="195" cy="560" r="0.9" />
        <circle cx="1170" cy="720" r="1" />
        <circle cx="620" cy="790" r="0.8" />
        <circle cx="1040" cy="135" r="1.1" />
        <circle cx="330" cy="730" r="0.9" />
        <circle cx="1360" cy="640" r="0.8" />
      </g>

      <g mask="url(#orrery-reticle-mask)" stroke="#D9C8A9" fill="none">
        {/* Radial meridian axes */}
        {radials.map(deg => (
          <line
            key={deg}
            x1="800"
            y1="-120"
            x2="800"
            y2="1020"
            strokeWidth="0.7"
            opacity="0.11"
            transform={`rotate(${deg} 800 450)`}
          />
        ))}

        {/* Concentric observatory circles */}
        <circle cx="800" cy="450" r="320" strokeWidth="0.8" opacity="0.16" />
        <circle cx="800" cy="450" r="415" strokeWidth="0.7" opacity="0.13" />
        <circle cx="800" cy="450" r="452" strokeWidth="0.9" opacity="0.2" />
        <circle cx="800" cy="450" r="555" strokeWidth="0.7" opacity="0.11" />
        <circle cx="800" cy="450" r="695" strokeWidth="0.6" opacity="0.08" />

        {/* Fine 360° degree ticks on the outer observatory ring */}
        <g opacity="0.28">
          {minorTicks.map(deg => (
            <line
              key={`mt-${deg}`}
              x1="800"
              y1="-2"
              x2="800"
              y2="4"
              strokeWidth="0.6"
              transform={`rotate(${deg} 800 450)`}
            />
          ))}
          {majorTicks.map(deg => (
            <line
              key={`mj-${deg}`}
              x1="800"
              y1="-6"
              x2="800"
              y2="8"
              strokeWidth="1"
              transform={`rotate(${deg} 800 450)`}
            />
          ))}
        </g>
      </g>
    </svg>
  );
}

/**
 * Generates an SVG gear path centered at (0,0).
 */
function gearPath(teeth: number, innerR: number, outerR: number): string {
  const pts: string[] = [];
  const step = (Math.PI * 2) / teeth;
  for (let i = 0; i < teeth; i++) {
    const a0 = i * step;
    const a1 = a0 + step * 0.22;
    const a2 = a0 + step * 0.34;
    const a3 = a0 + step * 0.66;
    const a4 = a0 + step * 0.78;
    const p = (r: number, a: number) => `${(Math.cos(a) * r).toFixed(2)},${(Math.sin(a) * r).toFixed(2)}`;
    pts.push(`${i === 0 ? 'M' : 'L'}${p(innerR, a0)} L${p(innerR, a1)} L${p(outerR, a2)} L${p(outerR, a3)} L${p(innerR, a4)}`);
  }
  return `${pts.join(' ')} Z`;
}

const GEAR_LARGE = gearPath(22, 34, 42);
const GEAR_SMALL = gearPath(14, 18, 24);
const OUTER_TICKS = Array.from({ length: 180 }, (_, i) => i * 2);
const INNER_TICKS = Array.from({ length: 120 }, (_, i) => i * 3);

/**
 * Hyper-detailed vector Multiverse Orrery centerpiece:
 * Brushed-gold & dark-titanium graduated armillary rings, interlocking
 * watchmaker gears, and a luminous crimson-white quantum singularity core.
 */
export function MultiverseOrrerySVG({
  accent = '#FF2A1F',
  orbitAngle = 0,
}: {
  accent?: string;
  orbitAngle?: number;
}) {
  return (
    <svg
      viewBox="-340 -340 680 680"
      aria-hidden="true"
      className="h-full w-full select-none overflow-visible"
    >
      <defs>
        {/* Brushed gold / antique brass gradients */}
        <linearGradient id="brass-bevel" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#E6C98C" />
          <stop offset="22%" stopColor="#8E7244" />
          <stop offset="50%" stopColor="#2A241B" />
          <stop offset="76%" stopColor="#B89658" />
          <stop offset="100%" stopColor="#4A3C26" />
        </linearGradient>

        <linearGradient id="titanium-ring" x1="15%" y1="5%" x2="85%" y2="95%">
          <stop offset="0%" stopColor="#49453F" />
          <stop offset="30%" stopColor="#1E1E22" />
          <stop offset="55%" stopColor="#5C5242" />
          <stop offset="80%" stopColor="#18181B" />
          <stop offset="100%" stopColor="#3B352B" />
        </linearGradient>

        <linearGradient id="brass-band" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#534227" />
          <stop offset="28%" stopColor="#D7B779" />
          <stop offset="52%" stopColor="#6D5836" />
          <stop offset="78%" stopColor="#E8CE95" />
          <stop offset="100%" stopColor="#3F321E" />
        </linearGradient>

        {/* Singularity vortex core glow */}
        <radialGradient id="singularity-halo" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="1" />
          <stop offset="16%" stopColor="#FFE1CE" stopOpacity="0.95" />
          <stop offset="36%" stopColor={accent} stopOpacity="0.72" />
          <stop offset="68%" stopColor="#7C0B1B" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#06070D" stopOpacity="0" />
        </radialGradient>

        <radialGradient id="singularity-core" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="1" />
          <stop offset="45%" stopColor="#FFF0E6" stopOpacity="0.9" />
          <stop offset="100%" stopColor={accent} stopOpacity="0" />
        </radialGradient>

        <filter id="orrery-glow" x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="8" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>

        <filter id="orrery-shadow" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="14" stdDeviation="16" floodColor="#000000" floodOpacity="0.75" />
        </filter>
      </defs>

      {/* Deep ambient aura behind the mechanism */}
      <circle cx="0" cy="0" r="245" fill="url(#singularity-halo)" opacity="0.45" />

      {/* ================================================================
          OUTER GRADUATED ARMILLARY RING + CARDINAL FINIALS
         ================================================================ */}
      <g filter="url(#orrery-shadow)">
        {/* Cardinal brass mounting finials (N, S, E, W) */}
        {[0, 90, 180, 270].map(deg => (
          <g key={deg} transform={`rotate(${deg})`}>
            <rect x="-10" y="-298" width="20" height="22" rx="2" fill="url(#brass-band)" stroke="#231D13" strokeWidth="1" />
            <rect x="-14" y="-305" width="28" height="8" rx="2" fill="url(#brass-bevel)" />
            <circle cx="0" cy="-311" r="4.5" fill="#D5B678" stroke="#2D2416" strokeWidth="1" />
          </g>
        ))}

        {/* Diagonal adjustment thumbscrews */}
        {[-58, 58, 122, -122].map(deg => (
          <g key={deg} transform={`rotate(${deg})`}>
            <rect x="-14" y="-287" width="28" height="9" rx="1.5" fill="url(#brass-band)" stroke="#1C1812" strokeWidth="1" />
            <rect x="-5" y="-295" width="10" height="8" rx="1" fill="#A98A52" />
          </g>
        ))}

        {/* Primary thick gunmetal/titanium outer frame */}
        <circle cx="0" cy="0" r="264" fill="none" stroke="url(#titanium-ring)" strokeWidth="28" />
        {/* Outer & inner brushed brass bevel rims */}
        <circle cx="0" cy="0" r="278" fill="none" stroke="url(#brass-bevel)" strokeWidth="3.5" />
        <circle cx="0" cy="0" r="250" fill="none" stroke="url(#brass-bevel)" strokeWidth="3" />
        <circle cx="0" cy="0" r="236" fill="none" stroke="url(#titanium-ring)" strokeWidth="12" />
        <circle cx="0" cy="0" r="230" fill="none" stroke="url(#brass-bevel)" strokeWidth="2" />

        {/* Engraved 360° brass degree graduations */}
        <g stroke="#D9BC82" opacity="0.72">
          {OUTER_TICKS.map(deg => {
            const isMajor = deg % 10 === 0;
            const isMid = deg % 5 === 0;
            return (
              <line
                key={deg}
                x1="0"
                y1={isMajor ? -275 : isMid ? -272 : -269}
                x2="0"
                y2="-253"
                strokeWidth={isMajor ? 1.2 : 0.65}
                transform={`rotate(${deg})`}
              />
            );
          })}
        </g>

        {/* Secondary inner dial ticks */}
        <g stroke="#B89B64" opacity="0.5">
          {INNER_TICKS.map(deg => (
            <line
              key={deg}
              x1="0"
              y1="-241"
              x2="0"
              y2={deg % 15 === 0 ? -231 : -235}
              strokeWidth={deg % 15 === 0 ? 1 : 0.6}
              transform={`rotate(${deg})`}
            />
          ))}
        </g>
      </g>

      {/* ================================================================
          PRECISION CLOCKWORK GEARS (UPPER-LEFT MECHANISM)
         ================================================================ */}
      <g transform="translate(-122, -108)">
        <g
          className="orrery-spin-slow"
          style={{ transform: `rotate(${orbitAngle * 1.4}deg)` }}
        >
          <path d={GEAR_LARGE} fill="url(#brass-bevel)" stroke="#1A150E" strokeWidth="1.2" />
          <circle cx="0" cy="0" r="24" fill="#0B0B10" stroke="#A6874E" strokeWidth="2.5" />
          {[0, 60, 120, 180, 240, 300].map(a => (
            <line key={a} x1="0" y1="0" x2="0" y2="-23" stroke="#9B7E49" strokeWidth="2.4" transform={`rotate(${a})`} />
          ))}
          <circle cx="0" cy="0" r="7" fill="#D5B678" stroke="#1E180F" strokeWidth="1.5" />
        </g>

        <g transform="translate(48, 36)">
          <g style={{ transform: `rotate(${-orbitAngle * 2.2}deg)` }}>
            <path d={GEAR_SMALL} fill="url(#brass-band)" stroke="#1A150E" strokeWidth="1" />
            <circle cx="0" cy="0" r="10" fill="#0B0B10" stroke="#B6965A" strokeWidth="2" />
            <circle cx="0" cy="0" r="4" fill="#E3C78C" />
          </g>
        </g>
      </g>

      {/* ================================================================
          NESTED GYROSCOPIC ARMILLARY RINGS (3D TILTED ELLIPSES)
         ================================================================ */}
      {/* Ring A: Equatorial horizontal brass ring */}
      <g transform={`rotate(${orbitAngle * 0.08})`}>
        <ellipse cx="0" cy="4" rx="212" ry="74" fill="none" stroke="#18171B" strokeWidth="18" opacity="0.92" />
        <ellipse cx="0" cy="4" rx="212" ry="74" fill="none" stroke="url(#brass-band)" strokeWidth="12" />
        <ellipse cx="0" cy="4" rx="212" ry="74" fill="none" stroke="#F0D8A3" strokeWidth="1.2" strokeDasharray="3 7" opacity="0.7" />
      </g>

      {/* Ring B: Tilted -42° golden armillary band */}
      <g transform={`rotate(${-42 + orbitAngle * 0.14})`}>
        <ellipse cx="0" cy="0" rx="196" ry="96" fill="none" stroke="#141418" strokeWidth="15" opacity="0.9" />
        <ellipse cx="0" cy="0" rx="196" ry="96" fill="none" stroke="url(#brass-bevel)" strokeWidth="9.5" />
        <ellipse cx="0" cy="0" rx="196" ry="96" fill="none" stroke="#EAD099" strokeWidth="1" strokeDasharray="2 8" opacity="0.65" />
      </g>

      {/* Ring C: Tilted +38° inner obsidian-gold meridian */}
      <g transform={`rotate(${38 - orbitAngle * 0.18})`}>
        <ellipse cx="0" cy="0" rx="164" ry="86" fill="none" stroke="#121216" strokeWidth="12" opacity="0.92" />
        <ellipse cx="0" cy="0" rx="164" ry="86" fill="none" stroke="url(#brass-band)" strokeWidth="7" />
      </g>

      {/* ================================================================
          LUMINOUS QUANTUM SINGULARITY VORTEX CORE
         ================================================================ */}
      <g filter="url(#orrery-glow)">
        <circle cx="0" cy="0" r="108" fill="url(#singularity-halo)" />

        {/* Swirling spiral plasma arms */}
        <g className="orrery-vortex-spin">
          {[0, 60, 120, 180, 240, 300].map(deg => (
            <path
              key={deg}
              d="M 0,0 C 18,-10 34,-34 58,-28 C 78,-22 86,2 72,22"
              fill="none"
              stroke={deg % 120 === 0 ? '#FFD4BE' : accent}
              strokeWidth={deg % 120 === 0 ? 2.4 : 1.7}
              strokeLinecap="round"
              opacity={deg % 120 === 0 ? 0.85 : 0.65}
              transform={`rotate(${deg})`}
            />
          ))}
          {[30, 150, 270].map(deg => (
            <path
              key={`w-${deg}`}
              d="M 0,0 C 14,-6 28,-22 44,-14 C 58,-6 62,14 48,28"
              fill="none"
              stroke="#FFFFFF"
              strokeWidth="1.4"
              strokeLinecap="round"
              opacity="0.72"
              transform={`rotate(${deg})`}
            />
          ))}
        </g>

        {/* Blazing white singularity center */}
        <circle cx="0" cy="0" r="30" fill="url(#singularity-core)" />
        <circle cx="0" cy="0" r="11" fill="#FFFFFF" />
      </g>

      {/* Subtle floating cosmic sparks around the core */}
      <g fill="#FFE4D6" opacity="0.75">
        <circle cx="-64" cy="-38" r="1.4" />
        <circle cx="72" cy="-28" r="1.2" />
        <circle cx="46" cy="54" r="1.5" />
        <circle cx="-52" cy="48" r="1.1" />
        <circle cx="14" cy="-76" r="1.3" />
      </g>
    </svg>
  );
}

/**
 * Illustrated vector cityscape portal artwork for each of the 5 Earths,
 * styled directly after Concept 3's 5 curved glass portals.
 */
export function EarthPortalArtworkSVG({ earthId }: { earthId: string }) {
  if (earthId === '616') {
    // EARTH-616: Classic Crimson Sunset Manhattan Comic Ink Skyline
    return (
      <svg viewBox="0 0 320 190" preserveAspectRatio="xMidYMid slice" className="h-full w-full">
        <defs>
          <linearGradient id="e616-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#D64943" />
            <stop offset="55%" stopColor="#E66C57" />
            <stop offset="100%" stopColor="#5C1A1B" />
          </linearGradient>
        </defs>
        <rect width="320" height="190" fill="url(#e616-sky)" />
        {/* Comic speed/horizon lines */}
        <g stroke="#290D0E" strokeWidth="0.7" opacity="0.22">
          <line x1="0" y1="28" x2="320" y2="18" />
          <line x1="0" y1="54" x2="320" y2="42" />
          <line x1="0" y1="84" x2="320" y2="74" />
        </g>
        {/* Distant red-tinted towers */}
        <path d="M0,190 L0,112 L24,112 L24,96 L48,96 L48,120 L74,120 L74,82 L94,82 L94,115 L146,115 L146,88 L178,88 L178,108 L212,108 L212,78 L244,78 L244,104 L286,104 L286,86 L320,86 L320,190 Z" fill="#7D2322" />
        {/* Empire State spire & midtown silhouette */}
        <path d="M98,190 L98,74 L106,74 L106,56 L112,56 L112,38 L115,12 L118,38 L118,56 L124,56 L124,74 L132,74 L132,190 Z" fill="#2A0F12" />
        <path d="M0,190 L0,132 L36,132 L36,106 L68,106 L68,136 L142,136 L142,98 L176,98 L176,124 L208,124 L208,102 L252,102 L252,126 L292,126 L292,108 L320,108 L320,190 Z" fill="#1C0B0E" />
        {/* Warm comic window grid */}
        <g fill="#F69B78" opacity="0.45">
          <rect x="44" y="114" width="4" height="5" /><rect x="52" y="114" width="4" height="5" />
          <rect x="110" y="64" width="3" height="6" /><rect x="116" y="64" width="3" height="6" />
          <rect x="150" y="108" width="5" height="4" /><rect x="160" y="108" width="5" height="4" />
          <rect x="218" y="112" width="5" height="4" /><rect x="228" y="112" width="5" height="4" />
          <rect x="260" y="134" width="4" height="5" /><rect x="270" y="134" width="4" height="5" />
        </g>
      </svg>
    );
  }

  if (earthId === '1610') {
    // EARTH-1610: Electric Cyan & Cobalt Neon Brooklyn Skyline
    return (
      <svg viewBox="0 0 320 190" preserveAspectRatio="xMidYMid slice" className="h-full w-full">
        <defs>
          <linearGradient id="e1610-sky" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#081C3E" />
            <stop offset="50%" stopColor="#143B7C" />
            <stop offset="100%" stopColor="#071226" />
          </linearGradient>
          <linearGradient id="e1610-glow" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#00F0FF" stopOpacity="0.85" />
            <stop offset="100%" stopColor="#0050FF" stopOpacity="0.1" />
          </linearGradient>
        </defs>
        <rect width="320" height="190" fill="url(#e1610-sky)" />
        {/* Electric cyan skyline aura */}
        <ellipse cx="145" cy="115" rx="130" ry="70" fill="#00E5D4" opacity="0.22" />
        {/* Mid-ground electric blue towers */}
        <path d="M0,190 L0,96 L28,96 L28,72 L56,72 L56,105 L84,105 L84,48 L96,48 L100,18 L104,48 L116,48 L116,90 L148,90 L148,66 L180,66 L180,100 L214,100 L214,54 L236,54 L236,88 L272,88 L272,62 L320,62 L320,190 Z" fill="#0C244E" stroke="#00E5D4" strokeWidth="1.2" opacity="0.9" />
        {/* Foreground neon-lit buildings */}
        <rect x="34" y="88" width="38" height="102" fill="#091632" stroke="#3AF7FF" strokeWidth="1.2" />
        <rect x="136" y="74" width="44" height="116" fill="#0A1A3A" stroke="#00E5D4" strokeWidth="1.4" />
        <rect x="218" y="82" width="42" height="108" fill="#08142C" stroke="#538BFF" strokeWidth="1.2" />
        {/* Bright cyan & magenta window strips */}
        <g fill="url(#e1610-glow)">
          <rect x="42" y="98" width="6" height="44" />
          <rect x="54" y="106" width="6" height="36" />
          <rect x="146" y="86" width="8" height="58" />
          <rect x="160" y="92" width="8" height="52" />
          <rect x="228" y="94" width="6" height="46" />
          <rect x="242" y="102" width="6" height="38" />
        </g>
        <rect x="86" y="128" width="34" height="6" fill="#FF2E88" opacity="0.85" />
        <rect x="190" y="138" width="24" height="5" fill="#00F0FF" opacity="0.9" />
      </svg>
    );
  }

  if (earthId === '65') {
    // EARTH-65: Pastel Watercolor Pink, Blush & Mint-Teal Spider-Gwen Dimension
    return (
      <svg viewBox="0 0 320 190" preserveAspectRatio="xMidYMid slice" className="h-full w-full">
        <defs>
          <linearGradient id="e65-sky" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#9CE8E0" />
            <stop offset="48%" stopColor="#F5DCE8" />
            <stop offset="100%" stopColor="#F9B8CE" />
          </linearGradient>
          <linearGradient id="e65-wash" x1="0" y1="1" x2="0" y2="0">
            <stop offset="0%" stopColor="#3B6E8C" stopOpacity="0.55" />
            <stop offset="60%" stopColor="#E6699A" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
          </linearGradient>
        </defs>
        <rect width="320" height="190" fill="url(#e65-sky)" />
        {/* Soft watercolor sky blooms */}
        <circle cx="72" cy="48" r="68" fill="#63D5C9" opacity="0.45" />
        <circle cx="242" cy="52" r="76" fill="#FF7CA8" opacity="0.4" />
        <circle cx="165" cy="36" r="54" fill="#FFF7F9" opacity="0.65" />
        {/* Watercolor painted skyscrapers */}
        <rect x="12" y="96" width="28" height="94" fill="#7D8AB8" opacity="0.82" />
        <rect x="44" y="76" width="32" height="114" fill="#E36D95" opacity="0.84" />
        <rect x="82" y="92" width="24" height="98" fill="#5CB4B0" opacity="0.85" />
        <rect x="112" y="64" width="30" height="126" fill="#CC5A84" opacity="0.88" />
        {/* Tall center teal spire */}
        <path d="M164,190 L164,54 L172,54 L175,20 L178,54 L186,54 L186,190 Z" fill="#469CB0" opacity="0.92" />
        <rect x="196" y="80" width="32" height="110" fill="#EA7B98" opacity="0.85" />
        <rect x="234" y="68" width="28" height="122" fill="#8B6F9E" opacity="0.86" />
        <rect x="268" y="94" width="38" height="96" fill="#54ABA4" opacity="0.82" />
        {/* Subtle watercolor drip wash at bottom */}
        <rect y="110" width="320" height="80" fill="url(#e65-wash)" />
        <g fill="#FFF5F8" opacity="0.65">
          <rect x="52" y="86" width="5" height="6" /><rect x="62" y="86" width="5" height="6" />
          <rect x="120" y="76" width="5" height="7" /><rect x="130" y="76" width="5" height="7" />
          <rect x="204" y="92" width="6" height="6" /><rect x="242" y="82" width="5" height="7" />
        </g>
      </svg>
    );
  }

  if (earthId === '928') {
    // EARTH-928: Nueva York 2099 Futuristic Amber & Crimson Megastructure Canyon
    return (
      <svg viewBox="0 0 320 190" preserveAspectRatio="xMidYMid slice" className="h-full w-full">
        <defs>
          <linearGradient id="e928-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#260A18" />
            <stop offset="52%" stopColor="#C94524" />
            <stop offset="100%" stopColor="#FFB85C" />
          </linearGradient>
        </defs>
        <rect width="320" height="190" fill="url(#e928-sky)" />
        {/* Glowing central futuristic horizon */}
        <ellipse cx="160" cy="120" rx="85" ry="52" fill="#FFD17A" opacity="0.55" />
        {/* Left megastructure canyon */}
        <polygon points="0,0 112,48 112,190 0,190" fill="#280D16" stroke="#FF6B35" strokeWidth="1.2" />
        <polygon points="0,24 88,64 88,190 0,190" fill="#3D131D" />
        {/* Right megastructure canyon */}
        <polygon points="320,0 208,48 208,190 320,190" fill="#280D16" stroke="#FF6B35" strokeWidth="1.2" />
        <polygon points="320,24 232,64 232,190 320,190" fill="#3D131D" />
        {/* Distant 2099 spires */}
        <rect x="134" y="54" width="14" height="136" fill="#631C22" />
        <rect x="156" y="34" width="12" height="156" fill="#8C2924" />
        <rect x="174" y="62" width="14" height="128" fill="#5C1A20" />
        {/* Sky-highway light trails */}
        <path d="M96,190 Q158,125 162,118 Q166,125 224,190" fill="none" stroke="#FFE194" strokeWidth="3" opacity="0.85" />
        <g fill="#FF9642" opacity="0.8">
          <rect x="24" y="72" width="44" height="5" />
          <rect x="24" y="88" width="44" height="5" />
          <rect x="252" y="72" width="44" height="5" />
          <rect x="252" y="88" width="44" height="5" />
        </g>
      </svg>
    );
  }

  // EARTH-90214: Rain-Soaked Monochrome 1933 Noir Alley & Art-Deco Shadows
  return (
    <svg viewBox="0 0 320 190" preserveAspectRatio="xMidYMid slice" className="h-full w-full">
      <defs>
        <linearGradient id="e90214-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1B1D20" />
          <stop offset="60%" stopColor="#464A50" />
          <stop offset="100%" stopColor="#0E0F11" />
        </linearGradient>
        <radialGradient id="e90214-lamp" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.9" />
          <stop offset="45%" stopColor="#D6D8DC" stopOpacity="0.3" />
          <stop offset="100%" stopColor="#000000" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="320" height="190" fill="url(#e90214-sky)" />
      {/* Rainy wet street perspective */}
      <polygon points="96,190 156,118 168,118 242,190" fill="#2A2D31" />
      <polygon points="140,190 160,124 166,124 190,190" fill="#B5B8BD" opacity="0.28" />
      {/* Art-deco noir buildings */}
      <polygon points="0,0 116,44 116,162 0,190" fill="#131417" />
      <polygon points="320,0 202,48 202,162 320,190" fill="#16171A" />
      {/* Glowing vintage streetlamp */}
      <line x1="88" y1="176" x2="88" y2="76" stroke="#09090B" strokeWidth="4" />
      <path d="M88,78 Q98,68 110,74" fill="none" stroke="#09090B" strokeWidth="3" />
      <circle cx="110" cy="76" r="34" fill="url(#e90214-lamp)" />
      <circle cx="110" cy="76" r="4" fill="#FFFFFF" />
      {/* Diagonal noir rain streaks */}
      <g stroke="#E6E8EC" strokeWidth="0.8" opacity="0.35">
        <line x1="40" y1="10" x2="28" y2="62" />
        <line x1="92" y1="24" x2="78" y2="86" />
        <line x1="158" y1="8" x2="144" y2="74" />
        <line x1="214" y1="28" x2="200" y2="96" />
        <line x1="274" y1="14" x2="258" y2="84" />
        <line x1="184" y1="92" x2="170" y2="152" />
      </g>
    </svg>
  );
}

/**
 * Bottom-right Observatory Compass Dial SVG with live rotating needle.
 */
export function ObservatoryCompassSVG({
  angleDeg = 0,
  needleRef,
}: {
  angleDeg?: number;
  needleRef?: React.RefObject<SVGGElement | null>;
}) {
  const ticks = Array.from({ length: 36 }, (_, i) => i * 10);
  return (
    <svg viewBox="-64 -64 128 128" aria-hidden="true" className="h-24 w-24 select-none md:h-28 md:w-28">
      <circle cx="0" cy="0" r="48" fill="none" stroke="rgba(236,230,218,0.28)" strokeWidth="0.9" />
      <circle cx="0" cy="0" r="42" fill="none" stroke="rgba(236,230,218,0.14)" strokeWidth="0.6" />
      <circle cx="0" cy="0" r="24" fill="none" stroke="rgba(236,230,218,0.12)" strokeWidth="0.6" strokeDasharray="2 3" />
      <line x1="-52" y1="0" x2="52" y2="0" stroke="rgba(236,230,218,0.14)" strokeWidth="0.6" />
      <line x1="0" y1="-52" x2="0" y2="52" stroke="rgba(236,230,218,0.14)" strokeWidth="0.6" />
      {ticks.map(d => (
        <line
          key={d}
          x1="0"
          y1={d % 30 === 0 ? -48 : -46}
          x2="0"
          y2="-42"
          stroke="rgba(236,230,218,0.45)"
          strokeWidth={d % 90 === 0 ? 1.2 : 0.65}
          transform={`rotate(${d})`}
        />
      ))}
      <g fill="rgba(236,230,218,0.65)" fontFamily="var(--f-mono)" fontSize="6.5" textAnchor="middle">
        <text x="0" y="-53">N</text>
        <text x="0" y="59">S</text>
        <text x="56" y="2.5">E</text>
        <text x="-56" y="2.5">W</text>
      </g>
      {/* Live rotating orbital needle */}
      <g ref={needleRef} transform={`rotate(${angleDeg})`}>
        <line x1="0" y1="22" x2="0" y2="-36" stroke="#ECE6DA" strokeWidth="1" opacity="0.9" />
        <polygon points="0,-40 -3.2,-31 3.2,-31" fill="#2BFF93" />
        <circle cx="0" cy="0" r="2.8" fill="#ECE6DA" />
      </g>
    </svg>
  );
}
