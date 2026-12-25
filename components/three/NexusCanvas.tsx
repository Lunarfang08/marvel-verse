'use client';
import dynamic from 'next/dynamic';
import { useEffect, useRef, useState } from 'react';
import { useCapability } from '../motion/hooks';
import type { NexusStageState } from './NexusScene';

const NexusScene = dynamic(() => import('./NexusScene').then(m => m.NexusScene), {
  ssr: false,
  loading: () => null,
});

/**
 * Full-bleed 3D WebGL Multiverse Tunnel & Singularity stage.
 * Mounts immediately on capable devices so the 3D scene is alive on frame 1,
 * with a clean SVG geometric fallback for low-power / reduced-motion devices.
 */
export function NexusCanvas({
  stage,
  accent = '#FF2A1F',
}: {
  stage: React.MutableRefObject<NexusStageState>;
  accent?: string;
}) {
  const tier = useCapability();
  const hostRef = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(true);
  const [tabVisible, setTabVisible] = useState(true);

  useEffect(() => {
    const el = hostRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: 0.01 });
    io.observe(el);
    const onVis = () => setTabVisible(document.visibilityState === 'visible');
    document.addEventListener('visibilitychange', onVis);
    return () => {
      io.disconnect();
      document.removeEventListener('visibilitychange', onVis);
    };
  }, []);

  return (
    <div ref={hostRef} aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      {/* Dramatic editorial atmospheric glow */}
      <div
        className="absolute inset-0 transition-[background] duration-700"
        style={{
          background: `radial-gradient(circle at 60% 48%, ${accent}3D 0%, ${accent}14 34%, transparent 66%), radial-gradient(circle at 18% 82%, rgba(236,230,218,0.08) 0%, transparent 48%)`,
        }}
      />

      {tier === 'high' ? (
        <div className="absolute inset-0">
          <NexusScene stage={stage} active={visible && tabVisible} />
        </div>
      ) : (
        <div className="absolute inset-0 flex items-center justify-center">
          <svg
            viewBox="0 0 600 600"
            className="h-[84vw] w-[84vw] max-h-[620px] max-w-[620px] text-paper/20"
            fill="none"
          >
            <circle cx="300" cy="300" r="270" stroke="currentColor" strokeWidth="1" strokeDasharray="3 9" />
            <circle cx="300" cy="300" r="205" stroke={accent} strokeOpacity="0.75" strokeWidth="1.5" />
            <circle cx="300" cy="300" r="140" stroke="currentColor" strokeWidth="1" />
            <ellipse cx="300" cy="300" rx="265" ry="98" transform="rotate(-24 300 300)" stroke={accent} strokeOpacity="0.55" />
            <ellipse cx="300" cy="300" rx="265" ry="98" transform="rotate(24 300 300)" stroke="currentColor" strokeOpacity="0.4" />
          </svg>
        </div>
      )}
    </div>
  );
}
