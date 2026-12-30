import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
gsap.registerPlugin(ScrollTrigger);
export const get = <T extends HTMLElement = HTMLElement>(selector: string) =>
  document.querySelector<T>(selector)!;
export const all = <T extends HTMLElement = HTMLElement>(selector: string) =>
  Array.from(document.querySelectorAll<T>(selector));
export const reduced = matchMedia('(prefers-reduced-motion: reduce)');
export const motion = (run: () => void | (() => void)) =>
  gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', run);
export { gsap, ScrollTrigger };
