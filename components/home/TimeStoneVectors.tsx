'use client';
import React from 'react';

const RUNE_TICKS = Array.from({ length: 36 }, (_, i) => i * 10);
const FINE_TICKS = Array.from({ length: 72 }, (_, i) => i * 5);

/**
 * Spinning Doctor Strange Kamar-Taj Eldritch Emerald Mandala Rings.
 * Built with layered translucent strokes & radial gradients (zero feGaussianBlur
 * filter overhead) so rotation and scaling stay locked at 60fps.
 */
export function EldritchMandalaSVG({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="-360 -360 720 720"
      aria-hidden="true"
      className={`pointer-events-none select-none overflow-visible ${className}`}
    >
      <defs>
        <radialGradient id="ts-mandala-wash" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#00FF7B" stopOpacity="0.22" />
          <stop offset="52%" stopColor="#009E4F" stopOpacity="0.08" />
          <stop offset="100%" stopColor="#004D26" stopOpacity="0" />
        </radialGradient>
      </defs>

      <circle cx="0" cy="0" r="335" fill="url(#ts-mandala-wash)" />

      {/* Outer clockwise rotating arcane spell circle */}
      <g className="ts-mandala-cw" stroke="#24FF8A" fill="none">
        {/* Soft outer aura stroke (replaces costly feGaussianBlur) */}
        <circle cx="0" cy="0" r="312" stroke="#00FF7B" strokeWidth="7" opacity="0.16" />
        <circle cx="0" cy="0" r="312" strokeWidth="1.7" opacity="0.88" />
        <circle cx="0" cy="0" r="298" strokeWidth="0.9" strokeDasharray="10 6 3 6" opacity="0.68" />
        <circle cx="0" cy="0" r="270" strokeWidth="1.3" opacity="0.72" />

        {/* Twin rotated sacred squares forming an 8-point Kamar-Taj star */}
        <rect x="-210" y="-210" width="420" height="420" stroke="#00FF7B" strokeWidth="4.5" opacity="0.14" />
        <rect x="-210" y="-210" width="420" height="420" strokeWidth="1.4" opacity="0.78" />
        <rect
          x="-210"
          y="-210"
          width="420"
          height="420"
          stroke="#00FF7B"
          strokeWidth="4.5"
          opacity="0.14"
          transform="rotate(45)"
        />
        <rect
          x="-210"
          y="-210"
          width="420"
          height="420"
          strokeWidth="1.4"
          opacity="0.78"
          transform="rotate(45)"
        />

        {RUNE_TICKS.map(deg => (
          <g key={deg} transform={`rotate(${deg})`}>
            <line x1="0" y1="-311" x2="0" y2="-298" strokeWidth={deg % 30 === 0 ? 1.8 : 0.85} opacity="0.85" />
            {deg % 30 === 0 && (
              <>
                <circle cx="0" cy="-284" r="4.5" strokeWidth="1.1" />
                <path d="M-7,-284 L7,-284 M0,-291 L0,-277" strokeWidth="0.9" opacity="0.75" />
              </>
            )}
          </g>
        ))}

        {[15, 75, 135, 195, 255, 315].map(deg => (
          <g key={`g-${deg}`} transform={`rotate(${deg})`}>
            <path d="M-15,-287 L0,-277 L15,-287" strokeWidth="1.1" opacity="0.8" />
            <line x1="-9" y1="-282" x2="9" y2="-282" strokeWidth="0.85" opacity="0.65" />
          </g>
        ))}
      </g>

      {/* Inner counter-clockwise rotating temporal seal */}
      <g className="ts-mandala-ccw" stroke="#7DFFC0" fill="none">
        <circle cx="0" cy="0" r="232" stroke="#00FF7B" strokeWidth="6" opacity="0.16" />
        <circle cx="0" cy="0" r="232" strokeWidth="1.4" opacity="0.84" />
        <circle cx="0" cy="0" r="220" strokeWidth="0.8" strokeDasharray="4 6" opacity="0.62" />
        <polygon
          points="0,-218 189,-109 189,109 0,218 -189,109 -189,-109"
          strokeWidth="1.2"
          opacity="0.74"
        />
        <polygon
          points="0,-218 189,-109 189,109 0,218 -189,109 -189,-109"
          strokeWidth="1"
          opacity="0.58"
          transform="rotate(30)"
        />
        {FINE_TICKS.map(deg => (
          <line
            key={`f-${deg}`}
            x1="0"
            y1="-232"
            x2="0"
            y2={deg % 15 === 0 ? '-220' : '-225'}
            strokeWidth={deg % 15 === 0 ? 1.2 : 0.6}
            opacity="0.72"
            transform={`rotate(${deg})`}
          />
        ))}
      </g>
    </svg>
  );
}

/**
 * Photorealistic MCU-style Doctor Strange Eye of Agamotto & Time Stone Vector.
 * Zero heavy SVG pixel filters (no feTurbulence / feGaussianBlur / feDisplacementMap)
 * so scrolling and zooming stay buttery 60fps on every GPU while preserving the
 * weathered antique bronze patina, stacked mechanical eyelids, perforated glowing
 * eye-corners, and plasma-veined circular emerald Time Stone.
 */
export function EyeOfAgamottoSVG({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="-310 -245 620 490"
      aria-hidden="true"
      className={`select-none overflow-visible ${className}`}
    >
      <defs>
        {/* Weathered antique dark-bronze metallic gradients (matching MCU prop) */}
        <linearGradient id="mcu-bronze-body" x1="8%" y1="12%" x2="92%" y2="88%">
          <stop offset="0%" stopColor="#9E8C4D" />
          <stop offset="18%" stopColor="#5D5128" />
          <stop offset="44%" stopColor="#262413" />
          <stop offset="68%" stopColor="#4F4924" />
          <stop offset="86%" stopColor="#2D2B16" />
          <stop offset="100%" stopColor="#16170D" />
        </linearGradient>

        <linearGradient id="mcu-bronze-cheek-l" x1="0%" y1="20%" x2="100%" y2="80%">
          <stop offset="0%" stopColor="#B5A15C" />
          <stop offset="26%" stopColor="#726432" />
          <stop offset="62%" stopColor="#353118" />
          <stop offset="100%" stopColor="#172414" />
        </linearGradient>

        <linearGradient id="mcu-bronze-cheek-r" x1="100%" y1="20%" x2="0%" y2="80%">
          <stop offset="0%" stopColor="#695E30" />
          <stop offset="38%" stopColor="#3D391C" />
          <stop offset="76%" stopColor="#222714" />
          <stop offset="100%" stopColor="#152414" />
        </linearGradient>

        <radialGradient id="mcu-bronze-sheen" cx="28%" cy="24%" r="62%">
          <stop offset="0%" stopColor="#E6D38E" stopOpacity="0.28" />
          <stop offset="45%" stopColor="#8E7D42" stopOpacity="0.08" />
          <stop offset="100%" stopColor="#090A06" stopOpacity="0.45" />
        </radialGradient>

        <linearGradient id="mcu-blade-top" x1="50%" y1="0%" x2="50%" y2="100%">
          <stop offset="0%" stopColor="#524C26" />
          <stop offset="38%" stopColor="#2D2E1A" />
          <stop offset="74%" stopColor="#1C2819" />
          <stop offset="100%" stopColor="#0E2E1C" />
        </linearGradient>

        <linearGradient id="mcu-blade-bot" x1="50%" y1="100%" x2="50%" y2="0%">
          <stop offset="0%" stopColor="#524C26" />
          <stop offset="38%" stopColor="#2D2E1A" />
          <stop offset="74%" stopColor="#1C2819" />
          <stop offset="100%" stopColor="#0E2E1C" />
        </linearGradient>

        <linearGradient id="mcu-rim-ring" x1="15%" y1="0%" x2="85%" y2="100%">
          <stop offset="0%" stopColor="#C4B168" />
          <stop offset="32%" stopColor="#5B5C30" />
          <stop offset="62%" stopColor="#223D25" />
          <stop offset="100%" stopColor="#868348" />
        </linearGradient>

        {/* Deep recessed circular chamber */}
        <radialGradient id="mcu-chamber-bg" cx="50%" cy="50%" r="55%">
          <stop offset="0%" stopColor="#095E2E" />
          <stop offset="48%" stopColor="#042916" />
          <stop offset="85%" stopColor="#05130C" />
          <stop offset="100%" stopColor="#020705" />
        </radialGradient>

        {/* Real MCU Time Stone volumetric emerald energy core */}
        <radialGradient id="mcu-stone-core" cx="50%" cy="48%" r="52%">
          <stop offset="0%" stopColor="#EAFFF4" />
          <stop offset="22%" stopColor="#6BFFAE" />
          <stop offset="50%" stopColor="#09E86D" />
          <stop offset="80%" stopColor="#028C40" />
          <stop offset="100%" stopColor="#013D1B" />
        </radialGradient>

        <radialGradient id="mcu-stone-bloom-grad" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#94FFC5" stopOpacity="0.95" />
          <stop offset="28%" stopColor="#00EE6B" stopOpacity="0.58" />
          <stop offset="58%" stopColor="#009E46" stopOpacity="0.18" />
          <stop offset="100%" stopColor="#004D22" stopOpacity="0" />
        </radialGradient>

        <radialGradient id="mcu-corner-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#E2FFEF" />
          <stop offset="42%" stopColor="#14FF7A" />
          <stop offset="100%" stopColor="#026E32" />
        </radialGradient>

        <linearGradient id="mcu-seam-glow" x1="0%" y1="50%" x2="100%" y2="50%">
          <stop offset="0%" stopColor="#00E86B" stopOpacity="0" />
          <stop offset="20%" stopColor="#2BFF8F" stopOpacity="0.95" />
          <stop offset="50%" stopColor="#EAFFF4" stopOpacity="1" />
          <stop offset="80%" stopColor="#2BFF8F" stopOpacity="0.95" />
          <stop offset="100%" stopColor="#00E86B" stopOpacity="0" />
        </linearGradient>

        {/* Circular recessed mechanism clip */}
        <clipPath id="mcu-recess-clip">
          <circle cx="0" cy="0" r="168" />
        </clipPath>
        {/* Central circular lens clip */}
        <clipPath id="mcu-lens-clip">
          <circle cx="0" cy="0" r="78" />
        </clipPath>
      </defs>

      {/* Atmospheric green volumetric mist behind the medallion */}
      <ellipse
        data-emerald-bounce
        cx="0"
        cy="0"
        rx="295"
        ry="230"
        fill="url(#mcu-stone-bloom-grad)"
        opacity="0.32"
      />

      {/* Soft grounded drop shadow ellipse (zero SVG filter cost) */}
      <ellipse cx="0" cy="18" rx="268" ry="192" fill="#000000" opacity="0.58" />

      {/* ================================================================
          OUTER WEATHERED BRONZE EYE OF AGAMOTTO HOUSING (MCU SHAPE)
         ================================================================ */}
      <g>
        {/* Wide organic ancient-bronze eye silhouette */}
        <path
          d="M-278,0 C-258,-96 -166,-184 0,-196 C166,-184 258,-96 278,0 C258,96 166,184 0,196 C-166,184 -258,96 -278,0 Z"
          fill="url(#mcu-bronze-body)"
          stroke="#14130A"
          strokeWidth="4"
        />

        {/* Sculpted left & right ancient carved bronze side cheeks */}
        <path
          d="M-274,0 C-254,-88 -190,-158 -118,-178 C-160,-128 -182,-68 -182,0 C-182,68 -160,128 -118,178 C-190,158 -254,88 -274,0 Z"
          fill="url(#mcu-bronze-cheek-l)"
          stroke="#1B190C"
          strokeWidth="2.5"
        />
        <path
          d="M274,0 C254,-88 190,-158 118,-178 C160,-128 182,-68 182,0 C182,68 160,128 118,178 C190,158 254,88 274,0 Z"
          fill="url(#mcu-bronze-cheek-r)"
          stroke="#1B190C"
          strokeWidth="2.5"
        />

        {/* Directional metallic sheen & aged bronze vignette overlay */}
        <path
          d="M-278,0 C-258,-96 -166,-184 0,-196 C166,-184 258,-96 278,0 C258,96 166,184 0,196 C-166,184 -258,96 -278,0 Z"
          fill="url(#mcu-bronze-sheen)"
        />

        {/* Carved Kamar-Taj ancient relief glyphs & weathered pitting on the bronze cheeks */}
        <g fill="none" stroke="#15140B" strokeLinecap="round" opacity="0.84">
          <path d="M-254,-18 C-238,-56 -208,-98 -174,-126" strokeWidth="3.8" />
          <path d="M-246,16 C-232,56 -204,96 -170,124" strokeWidth="3.8" />
          <path d="M-234,-42 L-206,-14 M-226,-8 C-240,10 -224,38 -198,28" strokeWidth="3.2" />
          <path d="M-212,-66 C-196,-54 -198,-32 -214,-24" strokeWidth="2.6" />
          <path d="M-210,64 C-194,52 -196,34 -212,26" strokeWidth="2.6" />
          <path d="M254,-18 C238,-56 208,-98 174,-126" strokeWidth="3.8" />
          <path d="M246,16 C232,56 204,96 170,124" strokeWidth="3.8" />
          <path d="M234,-42 L206,-14 M226,-8 C240,10 224,38 198,28" strokeWidth="3.2" />
          <path d="M212,-66 C196,-54 198,-32 214,-24" strokeWidth="2.6" />
          <path d="M210,64 C194,52 196,34 212,26" strokeWidth="2.6" />
        </g>
        {/* Burnished metallic highlight ridges along the carved reliefs */}
        <g fill="none" stroke="#C4AF66" strokeLinecap="round" opacity="0.42">
          <path d="M-252,-16 C-236,-54 -206,-96 -172,-124" strokeWidth="1.2" />
          <path d="M-224,-6 C-238,12 -222,40 -196,30" strokeWidth="1.2" />
          <path d="M-232,-40 L-204,-12" strokeWidth="1" />
          <path d="M252,-16 C236,-54 206,-96 172,-124" strokeWidth="1" />
          <path d="M224,-6 C238,12 222,40 196,30" strokeWidth="1" />
        </g>
        {/* Hammered antique patina pits */}
        <g fill="#121108" opacity="0.45">
          <circle cx="-244" cy="-36" r="2.2" /><circle cx="-218" cy="48" r="2.6" />
          <circle cx="-196" cy="-84" r="2" /><circle cx="-238" cy="6" r="1.8" />
          <circle cx="242" cy="-32" r="2.2" /><circle cx="216" cy="52" r="2.4" />
          <circle cx="198" cy="-82" r="2" /><circle cx="236" cy="10" r="1.8" />
        </g>

        {/* Deep circular stepped bevel ring framing the inner mechanism */}
        <circle cx="0" cy="0" r="184" fill="#17190E" stroke="url(#mcu-rim-ring)" strokeWidth="6" />
        <circle cx="0" cy="0" r="174" fill="none" stroke="#0C0E08" strokeWidth="5" />

        {/* ================================================================
            INNER CIRCULAR MECHANISM (CLIPPED TO RECESSED CHAMBER)
           ================================================================ */}
        <g clipPath="url(#mcu-recess-clip)">
          <circle cx="0" cy="0" r="170" fill="url(#mcu-chamber-bg)" />

          {/* Radiant volumetric emerald rays & glowing perforated eye-corners */}
          <g data-stone-rays opacity="0.2">
            <circle cx="0" cy="0" r="158" fill="url(#mcu-stone-bloom-grad)" />
            {/* Glowing perforated triangular eye-corners (iconic MCU detail) */}
            <path d="M-136,0 L-80,-38 L-74,0 L-80,38 Z" fill="#00FF7B" opacity="0.28" />
            <path d="M136,0 L80,-38 L74,0 L80,38 Z" fill="#00FF7B" opacity="0.28" />
            <path d="M-130,0 L-82,-32 L-76,0 L-82,32 Z" fill="url(#mcu-corner-glow)" opacity="0.95" />
            <path d="M130,0 L82,-32 L76,0 L82,32 Z" fill="url(#mcu-corner-glow)" opacity="0.95" />
            <g fill="#0A3A1E" opacity="0.65">
              <circle cx="-104" cy="-6" r="2.5" /><circle cx="-94" cy="5" r="2.2" />
              <circle cx="-114" cy="2" r="2" /><circle cx="-96" cy="-12" r="1.8" />
              <circle cx="104" cy="-6" r="2.5" /><circle cx="94" cy="5" r="2.2" />
              <circle cx="114" cy="2" r="2" /><circle cx="96" cy="-12" r="1.8" />
            </g>
          </g>

          {/* ==============================================================
              THE REAL MCU TIME STONE — CIRCULAR PLASMA-VEINED EMERALD CORE
             ============================================================== */}
          <g data-time-stone>
            {/* Multi-layered radial optical halo (zero blur filter cost) */}
            <circle cx="0" cy="0" r="118" fill="url(#mcu-stone-bloom-grad)" />

            {/* Recessed bronze lens housing bezel */}
            <circle cx="0" cy="0" r="85" fill="#0B2D18" stroke="url(#mcu-rim-ring)" strokeWidth="5.5" />
            <circle cx="0" cy="0" r="80" fill="none" stroke="#6BFFB5" strokeWidth="1.6" opacity="0.78" />

            {/* Swirling luminous emerald plasma energy inside the circular lens */}
            <g clipPath="url(#mcu-lens-clip)">
              <circle cx="0" cy="0" r="79" fill="url(#mcu-stone-core)" />

              {/* Hand-sculpted luminous horizontal temporal plasma filaments */}
              <g fill="none" strokeLinecap="round">
                {/* Soft glowing under-ribbons */}
                <path d="M-84,-30 Q-38,-44 4,-26 T84,-32" stroke="#9DFFC8" strokeWidth="10" opacity="0.28" />
                <path d="M-84,-6 Q-28,6 18,-16 T84,-4" stroke="#C8FFE2" strokeWidth="12" opacity="0.34" />
                <path d="M-84,18 Q-30,32 22,10 T84,22" stroke="#9DFFC8" strokeWidth="10" opacity="0.3" />
                {/* Crisp white-hot core energy veins */}
                <path d="M-84,-30 Q-38,-44 4,-26 T84,-32" stroke="#E4FFF0" strokeWidth="3.5" opacity="0.78" />
                <path d="M-84,-6 Q-28,6 18,-16 T84,-4" stroke="#FFFFFF" strokeWidth="4.2" opacity="0.88" />
                <path d="M-82,6 Q-22,-6 24,12 T82,2" stroke="#FFFFFF" strokeWidth="2.4" opacity="0.92" />
                <path d="M-84,18 Q-30,32 22,10 T84,22" stroke="#D4FFE8" strokeWidth="3.6" opacity="0.8" />
                <path d="M-80,38 Q-28,28 28,44 T80,34" stroke="#7BFFB8" strokeWidth="2.8" opacity="0.65" />
              </g>

              {/* Soft inner spherical depth shadow around the rim */}
              <circle cx="0" cy="0" r="77" fill="none" stroke="#014720" strokeWidth="13" opacity="0.46" />
              {/* Bright specular lens arc */}
              <path d="M-56,-46 A72,72 0 0,1 54,-48" fill="none" stroke="#FFFFFF" strokeWidth="2.4" opacity="0.58" />
            </g>
          </g>

          {/* ==============================================================
              CONCENTRIC STACKED MECHANICAL BRONZE EYELID BLADES
             ============================================================== */}
          <g data-eye-top>
            <path
              d="M-180,-180 L180,-180 L180,2 C110,2 55,2 0,2 C-55,2 -110,2 -180,2 Z"
              fill="url(#mcu-blade-top)"
              stroke="#12140B"
              strokeWidth="2.5"
            />
            <path d="M-162,-6 C-102,-58 102,-58 162,-6" fill="none" stroke="#73703B" strokeWidth="5.5" />
            <path d="M-162,-6 C-102,-58 102,-58 162,-6" fill="none" stroke="#12150B" strokeWidth="1.5" />
            <path d="M-150,-28 C-90,-82 90,-82 150,-28" fill="none" stroke="#5B5B30" strokeWidth="6.5" />
            <path d="M-150,-28 C-90,-82 90,-82 150,-28" fill="none" stroke="#0F130A" strokeWidth="1.8" />
            <path d="M-134,-54 C-74,-104 74,-104 134,-54" fill="none" stroke="#746E3A" strokeWidth="5" />
            <path d="M-142,-1 L142,-1" stroke="#3BFF9B" strokeWidth="1.4" opacity="0.48" />
          </g>

          <g data-eye-bottom>
            <path
              d="M-180,180 L180,180 L180,-2 C110,-2 55,-2 0,-2 C-55,-2 -110,-2 -180,-2 Z"
              fill="url(#mcu-blade-bot)"
              stroke="#12140B"
              strokeWidth="2.5"
            />
            <path d="M-162,6 C-102,58 102,58 162,6" fill="none" stroke="#73703B" strokeWidth="5.5" />
            <path d="M-162,6 C-102,58 102,58 162,6" fill="none" stroke="#12150B" strokeWidth="1.5" />
            <path d="M-150,28 C-90,82 90,82 150,28" fill="none" stroke="#5B5B30" strokeWidth="6.5" />
            <path d="M-150,28 C-90,82 90,82 150,28" fill="none" stroke="#0F130A" strokeWidth="1.8" />
            <path d="M-134,54 C-74,104 74,104 134,54" fill="none" stroke="#746E3A" strokeWidth="5" />
            <path d="M-142,1 L142,1" stroke="#3BFF9B" strokeWidth="1.4" opacity="0.48" />
          </g>

          {/* Glowing emerald energy seam leaking while the Eye is sealed (zero blur filter) */}
          <g data-eye-seam>
            <line x1="-144" y1="0" x2="144" y2="0" stroke="url(#mcu-seam-glow)" strokeWidth="10" opacity="0.32" />
            <line x1="-144" y1="0" x2="144" y2="0" stroke="url(#mcu-seam-glow)" strokeWidth="2.6" opacity="0.95" />
          </g>
        </g>

        {/* Final inner circular bronze bevel ring overlapping the mechanical recess */}
        <circle cx="0" cy="0" r="168" fill="none" stroke="url(#mcu-rim-ring)" strokeWidth="5" />
        <circle cx="0" cy="0" r="164" fill="none" stroke="#0D120A" strokeWidth="2" />
      </g>
    </svg>
  );
}
