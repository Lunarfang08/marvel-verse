'use client';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
  gsap.defaults({ ease: 'expo.out', duration: 1 });
  ScrollTrigger.config({ ignoreMobileResize: true });
}

export const EASE = {
  out: 'expo.out',
  inOut: 'expo.inOut',
  quart: 'power4.inOut',
  soft: 'power2.out',
} as const;

export { gsap, ScrollTrigger };
