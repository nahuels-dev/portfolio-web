import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { cabins, cabinPath } from './data';
import { setupBooking } from './booking';

gsap.registerPlugin(ScrollTrigger);
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const all = <T extends HTMLElement = HTMLElement>(selector: string) =>
  Array.from(document.querySelectorAll<T>(selector));

const menu = document.querySelector<HTMLButtonElement>('.menu')!;
menu.onclick = () =>
  menu.setAttribute('aria-expanded', String(menu.getAttribute('aria-expanded') !== 'true'));
document.addEventListener('click', (event) => {
  if (!menu.contains(event.target as Node)) menu.setAttribute('aria-expanded', 'false');
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    menu.setAttribute('aria-expanded', 'false');
    menu.focus();
  }
});

function setupCarousel() {
  const scenes = all('.scenery');
  const title = document.querySelector<HTMLAnchorElement>('#scene-title')!;
  const control = document.querySelector<HTMLButtonElement>('#autoplay')!;
  let slide = 0;
  function move(direction: number) {
    const previous = scenes[slide];
    previous.classList.remove('current');
    slide = (slide + direction + scenes.length) % scenes.length;
    const next = scenes[slide];
    next.classList.add('current');
    title.textContent = 'Cabaña ' + cabins[slide].name + ' ↗';
    title.href = cabinPath(cabins[slide]);
    if (reduced.matches) return;
    gsap.fromTo(
      next,
      {
        clipPath: direction === 1 ? 'inset(0% 0% 0% 100%)' : 'inset(0% 100% 0% 0%)',
        scale: 1.2,
      },
      {
        clipPath: 'inset(0% 0% 0% 0%)',
        scale: 1,
        duration: 1.15,
        ease: 'power3.inOut',
        overwrite: true,
      },
    );
    gsap.fromTo(
      title,
      { opacity: 0, y: 10 },
      { opacity: 1, y: 0, duration: 0.55, overwrite: true },
    );
  }
  let playing = !reduced.matches;
  const timer = gsap.fromTo(
    '#autoplay circle',
    { strokeDashoffset: 1 },
    {
      strokeDashoffset: 0,
      duration: 8,
      repeat: -1,
      ease: 'none',
      paused: true,
      onRepeat: () => move(1),
    },
  );
  function update() {
    control.hidden = reduced.matches;
    control.classList.toggle('paused', !playing);
    title.setAttribute('aria-live', playing ? 'off' : 'polite');
    control.setAttribute('aria-label', playing ? 'Pausar presentación' : 'Reproducir presentación');
    timer.paused(!playing || document.hidden || !ScrollTrigger.isInViewport(control));
  }
  function pause() {
    playing = false;
    timer.progress(0);
    update();
  }
  reduced.addEventListener('change', pause);
  document.addEventListener('visibilitychange', update);
  ScrollTrigger.create({
    trigger: control,
    start: 'top bottom',
    end: 'bottom top',
    onToggle: update,
  });
  title.onfocus = pause;
  control.onclick = () => {
    playing = !playing;
    update();
  };
  document.querySelector<HTMLButtonElement>('#prev')!.onclick = () => {
    pause();
    move(-1);
  };
  document.querySelector<HTMLButtonElement>('#next')!.onclick = () => {
    pause();
    move(1);
  };
  update();
}

const pins = all('.pin button');
function togglePin(active?: HTMLElement) {
  pins.forEach((pin) => {
    const open = active === pin && pin.getAttribute('aria-expanded') !== 'true';
    pin.setAttribute('aria-expanded', String(open));
    (pin.nextElementSibling as HTMLElement).hidden = !open;
  });
}
pins.forEach((pin) => (pin.onclick = () => togglePin(pin)));
document.querySelector('.panorama')?.addEventListener('keydown', (event) => {
  if (event instanceof KeyboardEvent && event.key === 'Escape') togglePin();
});

const mapPoints = all('.chart button');
const trails = Array.from(document.querySelectorAll<SVGPathElement>('.route'));
mapPoints.forEach((point, i) => {
  point.onclick = () => {
    mapPoints.forEach((other, j) => {
      other.setAttribute('aria-pressed', String(i === j));
      const info = document.getElementById(other.getAttribute('aria-controls')!)!;
      info.hidden = i !== j;
      trails[j].classList.toggle('active', i === j);
    });
    if (!reduced.matches)
      gsap.fromTo(
        trails[i],
        { strokeDashoffset: 1 },
        { strokeDashoffset: 0, duration: 1.25, ease: 'power2.out', overwrite: true },
      );
  };
});

function setupDay() {
  const photos = all('.album img');
  const links = all('.sky a');
  const stops = all('.stop');
  const sun = document.querySelector<SVGGElement>('.sundial')!;
  let current = 0;
  function show(index: number) {
    if (current === index) return;
    const forward = index > current;
    current = index;
    links.forEach((link, i) => {
      photos[i].classList.toggle('active', index === i);
      if (i === index) link.setAttribute('aria-current', 'step');
      else link.removeAttribute('aria-current');
    });
    if (!reduced.matches)
      gsap.fromTo(
        photos[index],
        {
          clipPath: forward ? 'inset(100% 0% 0% 0%)' : 'inset(0% 0% 100% 0%)',
          scale: 1.18,
        },
        {
          clipPath: 'inset(0% 0% 0% 0%)',
          scale: 1,
          duration: 1.05,
          ease: 'power3.inOut',
          overwrite: true,
        },
      );
  }
  const mm = gsap.matchMedia();
  mm.add({ mobile: '(max-width: 850px)', desktop: '(min-width: 851px)' }, (ctx) => {
    const target = ctx.conditions!.mobile ? '67%' : '50%';
    stops.forEach((stop, i) => {
      ScrollTrigger.create({
        trigger: stop,
        start: 'top ' + target,
        end: 'bottom ' + target,
        onEnter: () => show(i),
        onEnterBack: () => show(i),
      });
    });
    ScrollTrigger.create({
      trigger: stops[0],
      endTrigger: stops.at(-1),
      start: 'center ' + target,
      end: 'center ' + target,
      onUpdate: (self) => {
        const t = reduced.matches ? Math.round(self.progress * 2) / 2 : self.progress;
        sun.setAttribute('transform', `translate(${24 + 352 * t} ${108 - 368 * t * (1 - t)})`);
      },
    });
  });
}

setupBooking();
window.addEventListener('pageshow', (event) => {
  if (event.persisted) setupBooking();
});
if (document.querySelector('.slider')) setupCarousel();
if (document.querySelector('.day')) setupDay();

gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
  const intro = gsap.timeline({ defaults: { ease: 'power3.out' } });
  intro.from(
    'header .logo path',
    { strokeDasharray: 300, strokeDashoffset: 300, duration: 1.7 },
    0,
  );
  if (document.querySelector('.hero')) {
    intro
      .from('.landscapes', { scale: 1.2, duration: 2.6 }, 0)
      .from('.intro h1 b', { yPercent: 118, rotation: 2, stagger: 0.18, duration: 1.2 }, 0.12)
      .from(
        all('.intro p,.intro a,.slider,.hero #reserva'),
        {
          y: 25,
          opacity: 0,
          duration: 0.8,
          stagger: 0.09,
        },
        0.2,
      );
    gsap.to('.landscapes', {
      yPercent: 25,
      ease: 'none',
      scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true },
    });
    gsap.to('.intro', {
      yPercent: -28,
      opacity: 0,
      ease: 'none',
      scrollTrigger: { trigger: '.hero', start: 'top top', end: '65% top', scrub: true },
    });
  }
  if (document.querySelector('.day')) {
    intro
      .from('.sky h1', { y: 44, opacity: 0, duration: 1 }, 0)
      .from('.sky nav a', { y: 20, opacity: 0, duration: 0.65, stagger: 0.13 }, 0.4);
    all('.stop>div').forEach((panel) =>
      gsap.from(panel.children, {
        y: 36,
        opacity: 0,
        stagger: 0.09,
        duration: 0.7,
        scrollTrigger: { trigger: panel, start: 'top 90%', once: true },
      }),
    );
  }
  if (document.querySelector('.list')) {
    gsap.from('.crop', {
      clipPath: 'inset(0% 0% 100% 0%)',
      stagger: 0.18,
      duration: 1.15,
      ease: 'power3.inOut',
      scrollTrigger: { trigger: '.list', start: 'top 94%', once: true },
    });
    gsap.fromTo(
      '.postcard',
      {
        x: 0,
        y: 0,
        rotation: (i: number) => 8 - i * 10,
        xPercent: 0,
        yPercent: 30,
      },
      {
        xPercent: (i: number) => (i - 1) * 78,
        rotation: (i: number) => (i - 1) * 13,
        yPercent: (i: number) => (i === 1 ? -7 : 6),
        ease: 'power2.out',
        scrollTrigger: { trigger: '.postcards', start: 'top 96%', end: 'center 49%', scrub: 0.6 },
      },
    );
  }
  if (pins.length) {
    gsap.from('.panorama', {
      clipPath: 'inset(18% 28% round 28vw)',
      scrollTrigger: { trigger: '#refugio', start: 'top 96%', end: 'top 22%', scrub: 0.55 },
    });
    gsap.from('.panorama > img', {
      scale: 1.23,
      scrollTrigger: { trigger: '#refugio', start: 'top bottom', end: 'bottom top', scrub: true },
    });
    gsap.from('.pin button', {
      scale: 0,
      stagger: 0.16,
      ease: 'back.out(2)',
      duration: 0.6,
      scrollTrigger: { trigger: '.panorama', start: 'top 46%', once: true },
    });
  }
  if (mapPoints.length) {
    gsap.from('.description dl > *', {
      y: 24,
      opacity: 0,
      duration: 0.7,
      stagger: 0.08,
      scrollTrigger: { trigger: '.description dl', start: 'top 90%', once: true },
    });
    gsap.from('.route.active', {
      strokeDashoffset: 1,
      duration: 1.5,
      ease: 'power2.inOut',
      scrollTrigger: { trigger: '.chart', start: 'top 72%', once: true },
    });
    gsap.from(mapPoints, {
      scale: 0,
      stagger: 0.2,
      ease: 'back.out(1.8)',
      scrollTrigger: { trigger: '.chart', start: 'top 72%', once: true },
    });
  }
  gsap
    .timeline({
      scrollTrigger: { trigger: 'footer', start: 'top bottom', end: 'bottom bottom', scrub: 0.5 },
    })
    .from('.sun', { y: 170, ease: 'power2.out' }, 0)
    .from('.summits', { y: 60 }, 0);
});
