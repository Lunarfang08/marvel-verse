'use client';
import dynamic from 'next/dynamic';
import { useEffect, useRef, useState } from 'react';
import { useCapability } from '../motion/hooks';
import { onIntroReady } from '../Preloader';
import type { NexusStageState } from './NexusScene';

const NexusScene = dynamic(() => import('./NexusScene').then(m => m.NexusScene), {
  ssr: false,
  loading: () => null,
});

/**
 * Full-bleed photorealistic PBR chrome & glass WebGL studio stage.
 * Defers WebGL initialization until after the initial paint / preloader so
 * startup animations stay locked at 60fps with zero shader-compile stutter.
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
  const [shouldMount, setShouldMount] = useState(false);
  const [sceneReady, setSceneReady] = useState(false);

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

  useEffect(() => {
    if (tier !== 'high') return;
    let timerId: number | undefined;
    let rafId: number | undefined;
    const scheduleMount = () => {
      rafId = window.requestAnimationFrame(() => {
        timerId = window.setTimeout(() => setShouldMount(true), 60);
      });
    };
    const off = onIntroReady(scheduleMount);
    return () => {
      off();
      if (rafId !== undefined) window.cancelAnimationFrame(rafId);
      if (timerId !== undefined) window.clearTimeout(timerId);
    };
  }, [tier]);

  return (
    <div ref={hostRef} aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden bg-[#08080A]">
      {/* Instant lightweight studio glow while WebGL warms up or on low-tier devices */}
      <div
        className="absolute inset-0 transition-opacity duration-700"
        style={{
          background: `radial-gradient(circle at 65% 48%, ${accent}26 0%, transparent 55%)`,
          opacity: sceneReady ? 0 : 1,
        }}
      />

      {tier === 'high' && shouldMount ? (
        <div
          className="absolute inset-0 transition-opacity duration-700 ease-out"
          style={{ opacity: sceneReady ? 1 : 0 }}
        >
          <NexusScene stage={stage} active={visible && tabVisible} onReady={() => setSceneReady(true)} />
        </div>
      ) : null}

      {/* Ultra-subtle radial studio vignette for clean text legibility */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse at 62% 50%, transparent 32%, rgba(8,8,10,0.68) 100%), linear-gradient(90deg, rgba(8,8,10,0.72) 0%, rgba(8,8,10,0.22) 45%, transparent 72%)',
        }}
      />
    </div>
  );
}
