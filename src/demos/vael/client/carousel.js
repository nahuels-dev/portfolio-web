import { gsap } from 'gsap';
import { cars } from '../cars.mjs';
import { asset } from '../paths.mjs';
import { format, messages } from '../messages.mjs';

const slideSeconds = 6;

export function createCarousel(hero, dialogs, reduced, selectCar) {
  const progress = hero.querySelector('#progress');
  const count = hero.querySelector('.count > span');
  const toggle = hero.querySelector('#autoplay');
  const title = hero.querySelector('.title');
  const modelLinks = hero.querySelectorAll('.model-link, #nav-inside, .drive');
  const menu = hero.querySelector('#model-menu');
  const nav = hero.querySelector('nav');
  const fills = cars.map((car, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.dataset.model = car.id;
    button.setAttribute('aria-label', format(messages.hero.show, car));
    button.onclick = () => selectCar(index);
    const fill = document.createElement('span');
    button.append(fill);
    progress.append(button);
    return fill;
  });

  const preload = new Image();
  preload.fetchPriority = 'low';
  let timer;
  let paused;
  let pressed = false;
  let hoveringLink = false;

  function sync() {
    const blocked =
      document.hidden ||
      window.scrollY > 1 ||
      dialogs.some((dialog) => dialog.open) ||
      !menu.hidden ||
      nav.classList.contains('open');
    timer?.paused(paused || blocked || pressed || hoveringLink);
  }

  function setPaused(value) {
    paused = value;
    toggle.toggleAttribute('data-paused', paused);
    toggle.setAttribute('aria-label', paused ? messages.hero.play : messages.hero.pause);
    title.setAttribute('aria-live', paused ? 'polite' : 'off');
    sync();
  }

  setPaused(reduced.matches);
  toggle.onclick = () => setPaused(!paused);
  reduced.addEventListener('change', () => setPaused(reduced.matches));
  hero.addEventListener('focusin', (event) => {
    if (event.target !== toggle && event.target.matches(':focus-visible')) setPaused(true);
  });
  hero.addEventListener('pointerdown', () => {
    pressed = true;
    sync();
  });
  function release() {
    if (!pressed) return;
    pressed = false;
    sync();
  }
  window.addEventListener('pointerup', release);
  window.addEventListener('pointercancel', release);
  window.addEventListener('blur', release);
  for (const link of modelLinks) {
    link.addEventListener('pointerenter', (event) => {
      hoveringLink = event.pointerType === 'mouse';
      sync();
    });
    link.addEventListener('pointerleave', () => {
      hoveringLink = false;
      sync();
    });
  }
  const observer = new MutationObserver(sync);
  for (const dialog of dialogs) observer.observe(dialog, { attributeFilter: ['open'] });
  observer.observe(menu, { attributeFilter: ['hidden'] });
  observer.observe(nav, { attributeFilter: ['class'] });
  document.addEventListener('visibilitychange', sync);
  window.addEventListener('scroll', sync, { passive: true });

  return function showProgress(index) {
    timer?.kill();
    count.textContent = String(index + 1).padStart(2, '0');
    fills.forEach((fill, i) => fill.parentElement.setAttribute('aria-current', i === index));
    gsap.set(fills, { scaleX: (i) => (i < index ? 1 : 0) });
    const next = (index + 1) % cars.length;
    preload.src = asset('assets/' + cars[next].id + '.webp');
    timer = gsap.to(fills[index], {
      duration: slideSeconds,
      scaleX: 1,
      ease: 'none',
      paused: true,
      onComplete: () => selectCar(next),
    });
    sync();
  };
}
