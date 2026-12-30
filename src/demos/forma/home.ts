import { gsap } from 'gsap';
import { Flip } from 'gsap/Flip';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { works, path } from './works';
gsap.registerPlugin(Flip, ScrollTrigger);
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const edition = document.querySelector<HTMLElement>('.edition')!;
const shots = Array.from(document.querySelectorAll<HTMLElement>('.plate'));
const thumbs = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-frame]'));
const title = document.querySelector<HTMLAnchorElement>('h1 a')!;
const caption = document.querySelector<HTMLElement>('.location')!;
const play = document.querySelector<HTMLButtonElement>('.playback')!;
let current = 0,
  active = true,
  paused = reduced.matches;
const cycle = gsap.fromTo(
  '.timeline i',
  { scaleX: 0 },
  {
    scaleX: 1,
    duration: 8,
    ease: 'none',
    paused: true,
    repeat: -1,
    onRepeat: () => change(current + 1),
  },
);
function playback() {
  play.classList.toggle('paused', paused);
  play.setAttribute('aria-label', paused ? 'Reproducir presentación' : 'Pausar presentación');
  caption.parentElement!.setAttribute('aria-live', paused ? 'polite' : 'off');
  cycle.paused(paused || !active || document.hidden);
}
title.onfocus = () => {
  paused = true;
  playback();
};
play.onclick = () => {
  paused = !paused;
  playback();
};
document.addEventListener('visibilitychange', playback);
reduced.addEventListener('change', () => {
  paused = reduced.matches;
  playback();
});
new IntersectionObserver(
  ([entry]) => {
    active = entry.isIntersecting;
    playback();
  },
  { threshold: 0.45 },
).observe(edition);
function change(index: number, manual = false) {
  if (manual) {
    paused = true;
    cycle.progress(0);
    playback();
  }
  const next = (index + shots.length) % shots.length;
  if (next === current) return;
  const previous = current;
  current = next;
  const work = works[next];
  title.href = path(work);
  title.querySelector('span')!.textContent = work.name;
  caption.textContent = work.place + '   /   ' + work.year;
  document.querySelector('#sequence')!.textContent = '0' + (next + 1);
  shots.forEach((el, i) => {
    el.setAttribute('aria-hidden', String(i !== next));
    el.style.zIndex = i === next ? '2' : i === previous ? '1' : '0';
    thumbs[i].setAttribute('aria-pressed', String(i === next));
  });
  if (reduced.matches) return;
  gsap.killTweensOf(shots);
  gsap.set(shots[previous], { clipPath: 'none' });
  gsap.fromTo(
    shots[next],
    { clipPath: 'polygon(100% 0, 100% 0, 100% 100%, 100% 100%)' },
    { clipPath: 'polygon(0% 0, 100% 0, 100% 100%, 0% 100%)', duration: 0.95, ease: 'expo.inOut' },
  );
  gsap.fromTo(
    shots[next].firstElementChild,
    { scale: 1.17, xPercent: 5 },
    { scale: 1, xPercent: 0, duration: 1.6, ease: 'power3.out', overwrite: true },
  );
  gsap.fromTo(
    [caption, title],
    { yPercent: 100, opacity: 0 },
    { opacity: 1, yPercent: 0, duration: 0.78, stagger: 0.09, ease: 'power4.out', overwrite: true },
  );
}
thumbs.forEach((button, i) => (button.onclick = () => change(i, true)));
document
  .querySelectorAll<HTMLButtonElement>('.step')
  .forEach((button, i) => (button.onclick = () => change(current + (i ? 1 : -1), true)));
edition.onkeydown = (e) => {
  if (e.key === 'ArrowRight' || e.key === 'ArrowLeft')
    change(current + (e.key === 'ArrowLeft' ? -1 : 1), true);
};
let origin = 0;
edition.onpointerdown = (e) => {
  origin = e.clientX;
};
edition.onpointerup = (e) => {
  if (e.pointerType !== 'mouse' && Math.abs(e.clientX - origin) > 60)
    change(current + Math.sign(origin - e.clientX), true);
};
const gallery = document.querySelector('.prints')!;
const modes = document.querySelectorAll<HTMLButtonElement>('[data-mode]');
const prints = gsap.utils.toArray<HTMLElement>('.print');
for (const button of modes)
  button.onclick = () => {
    const state = Flip.getState(prints);
    modes.forEach((mode) => mode.setAttribute('aria-pressed', String(button === mode)));
    gallery.classList.toggle('listed', button.dataset.mode === 'list');
    if (!reduced.matches)
      Flip.from(state, { duration: 0.77, ease: 'power3.inOut', stagger: 0.06, scale: true });
    ScrollTrigger.refresh();
  };
gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
  gsap
    .timeline({ defaults: { ease: 'power4.out' } })
    .from('.plates', { clipPath: 'inset(18% 25%)', duration: 1.3 })
    .from(shots[0].firstElementChild, { scale: 1.18, duration: 1.85 }, 0)
    .from([caption, title], { opacity: 0, yPercent: 110, stagger: 0.08, duration: 1 }, 0.3)
    .from(
      '.strip button',
      { scale: 0.68, opacity: 0, rotate: -9, stagger: 0.09, duration: 0.8 },
      0.54,
    );
  gsap.to('.plates', {
    yPercent: 21,
    scale: 1.07,
    ease: 'none',
    scrollTrigger: { trigger: edition, start: 'top top', end: 'bottom top', scrub: true },
  });
  prints.forEach((card, i) => {
    gsap.from(card.firstElementChild, {
      clipPath: 'inset(0 0 100% 0)',
      duration: 1.05,
      delay: i * 0.08,
      ease: 'power4.inOut',
      scrollTrigger: { trigger: card, start: 'top 96%', once: true },
    });
  });
});
