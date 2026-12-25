'use client';
import { useEffect, useLayoutEffect, useState, useSyncExternalStore } from 'react';

export const useIsoLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;

function mediaStore(query: string) {
  return {
    subscribe(cb: () => void) {
      if (typeof window === 'undefined') return () => {};
      const mq = window.matchMedia(query);
      mq.addEventListener('change', cb);
      return () => mq.removeEventListener('change', cb);
    },
    get: () => (typeof window === 'undefined' ? false : window.matchMedia(query).matches),
  };
}
const stores = new Map<string, ReturnType<typeof mediaStore>>();
export function useMediaQuery(query: string) {
  let s = stores.get(query);
  if (!s) { s = mediaStore(query); stores.set(query, s); }
  return useSyncExternalStore(s.subscribe, s.get, () => false);
}
export const useReducedMotion = () => useMediaQuery('(prefers-reduced-motion: reduce)');
export const useFinePointer = () => useMediaQuery('(hover: hover) and (pointer: fine)');

/** Rough device capability tier used to decide whether to mount WebGL scenes. */
export function useCapability() {
  const [tier, setTier] = useState<'unknown' | 'low' | 'high'>('unknown');
  useEffect(() => {
    const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
    const coarse = window.matchMedia('(pointer: coarse)').matches;
    const small = window.innerWidth < 768;
    const cores = nav.hardwareConcurrency || 4;
    const mem = nav.deviceMemory || 8;
    let gl = false;
    try { const c = document.createElement('canvas'); gl = !!(c.getContext('webgl2') || c.getContext('webgl')); } catch { gl = false; }
    const low = !gl || nav.connection?.saveData || cores <= 2 || mem <= 2 || (coarse && small && cores <= 4);
    setTier(low ? 'low' : 'high');
  }, []);
  return tier;
}

export function useMounted() {
  const [m, setM] = useState(false);
  useEffect(() => setM(true), []);
  return m;
}
