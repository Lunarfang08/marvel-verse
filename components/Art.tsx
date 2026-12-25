'use client';
import { useEffect, useRef, useState } from 'react';
import { optimized } from '../lib/archive';

/**
 * Artwork with a resilient loading chain: optimised CDN copy (or direct fast CDN) → original → typographic plate.
 * Resets cleanly when `src` changes and handles already-cached images without staying invisible.
 */
export function Art({ src, alt, w = 900, className = '', imgClassName = '', priority = false, label, accent, style, children }: {
  src?: string; alt: string; w?: number; className?: string; imgClassName?: string; priority?: boolean;
  label?: string; accent?: string; style?: React.CSSProperties; children?: React.ReactNode;
}) {
  const [prevSrc, setPrevSrc] = useState(src);
  const [stage, setStage] = useState(0);
  const [loaded, setLoaded] = useState(false);
  const imgRef = useRef<HTMLImageElement>(null);

  if (src !== prevSrc) {
    setPrevSrc(src);
    setStage(0);
    setLoaded(false);
  }

  const primary = src ? optimized(src, w) : '';
  const hasFallback = Boolean(src && primary && primary !== src);
  const maxStage = hasFallback ? 2 : 1;
  const failed = !src || stage >= maxStage;
  const url = !src ? '' : stage === 0 ? primary : src;

  useEffect(() => {
    const img = imgRef.current;
    if (img && img.complete && img.naturalWidth > 0) {
      setLoaded(true);
    }
  }, [url]);

  return (
    <div
      className={`art ${className}`}
      style={{ background: `radial-gradient(circle at 70% 22%, ${accent || '#ff2a1f'}40, transparent 55%), #1a1a1d`, ...style }}
    >
      {(!loaded || failed) && label && (
        <div className="pointer-events-none absolute inset-0 flex items-end overflow-hidden p-[7%]">
          <div className="halftone absolute inset-0 opacity-25" style={{ color: accent || '#ff2a1f' }} />
          <span className="t-mega relative text-[min(22vw,8.5rem)] text-paper/25" style={{ textShadow: `0.05em 0.05em 0 ${accent || '#ff2a1f'}66` }}>{label}</span>
        </div>
      )}
      {!failed && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          ref={imgRef}
          key={url}
          src={url}
          alt={alt}
          loading={priority ? 'eager' : 'lazy'}
          decoding="async"
          fetchPriority={priority ? 'high' : 'auto'}
          referrerPolicy="no-referrer"
          draggable={false}
          onLoad={() => setLoaded(true)}
          onError={() => { setLoaded(false); setStage(s => s + 1); }}
          className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-300 ${loaded ? 'opacity-100' : 'opacity-0'} ${imgClassName}`}
        />
      )}
      {children}
    </div>
  );
}
