import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { mountWheel } from './wheel';
gsap.registerPlugin(ScrollTrigger);
const root = document.querySelector<HTMLElement>('.campaign')!;
if (root.dataset.opened !== undefined) mountWheel(root);
else root.addEventListener('chispa:progress', () => mountWheel(root), { once: true });

const share = root.querySelector<HTMLButtonElement>('[data-share]')!;
const copied = root.querySelector<HTMLElement>('.copied')!;
const field = root.querySelector<HTMLLabelElement>('.share-field')!;
share.onclick = async () => {
  const url = new URL(share.dataset.share!, location.origin).href;
  const input = field.querySelector('input')!;
  input.value = url;
  field.hidden = false;
  if (navigator.share) {
    try {
      await navigator.share({ title: 'Chispa · Correo de Adviento', url });
      return;
    } catch (error) {
      if (error instanceof Error && error.name === 'AbortError') return;
    }
  }
  try {
    await navigator.clipboard.writeText(url);
    copied.textContent = 'Enlace del calendario copiado.';
  } catch {
    input.select();
    copied.textContent = 'Copiá el enlace para compartirlo.';
  }
};

gsap.matchMedia().add('(prefers-reduced-motion:no-preference)', () => {
  const stage = root.querySelector<HTMLElement>('.overture')!;
  const fox = stage.querySelector<HTMLElement>('.fox')!;
  const tilt = gsap.quickTo(fox, 'rotation', { duration: 0.42, ease: 'power2.out' });
  const follow = gsap.quickTo(fox, 'xPercent', { duration: 0.48, ease: 'power2.out' });
  function respond(event: PointerEvent) {
    if (event.pointerType !== 'mouse') return;
    const amount = event.clientX / innerWidth - 0.5;
    tilt(amount * 6);
    follow(amount * 5);
  }
  const reset = () => {
    tilt(0);
    follow(0);
  };
  stage.addEventListener('pointermove', respond);
  stage.addEventListener('pointerleave', reset);

  gsap
    .timeline({
      scrollTrigger: { trigger: stage, start: 'top top', end: 'bottom top', scrub: 0.16 },
    })
    .to('#advent', { yPercent: 9, ease: 'none' }, 0)
    .to('.film:first-child', { xPercent: -7, ease: 'none' }, 0)
    .to('.film:last-child', { xPercent: 7, ease: 'none' }, 0)
    .to('.hero-fox', { scale: 0.94, ease: 'none' }, 0);
  const route = root.querySelector<SVGPathElement>('#route')!;
  const letter = root.querySelector<SVGGElement>('.letter')!;
  const length = route.getTotalLength();
  const destination = route.getPointAtLength(length);
  // Sample once so scrolling doesn't repeatedly measure the SVG path.
  const last = 240;
  const points = Array.from({ length: last + 1 }, (_, i) =>
    route.getPointAtLength((length * i) / last),
  );
  const flight = { progress: 0 };
  function fly() {
    const t = flight.progress;
    const index = Math.min(last - 1, Math.floor(t * last));
    const a = points[index],
      b = points[index + 1];
    const mix = t * last - index;
    const x = a.x + (b.x - a.x) * mix - destination.x;
    const y = a.y + (b.y - a.y) * mix - destination.y;
    const scale = 0.44 + 0.56 * t;
    const bank = 15 * (b.x - a.x) * (last / length);
    letter.setAttribute('transform', `translate(${x} ${y}) rotate(${bank}) scale(${scale})`);
  }
  fly();
  const passage = gsap.timeline({
    scrollTrigger: { trigger: '.passage', start: 'top bottom', end: 'bottom 32%', scrub: 0.18 },
  });
  passage
    .to(flight, { progress: 1, duration: 1, ease: 'none', onUpdate: fly }, 0)
    .from('.starlight', { y: 85, duration: 1, ease: 'none' }, 0)
    .from('.far-hills', { x: 58, duration: 1, ease: 'none' }, 0)
    .from('.forest', { x: -60, duration: 1, ease: 'none' }, 0);
  gsap
    .timeline({
      scrollTrigger: {
        trigger: '.invitation',
        start: 'top bottom',
        end: 'bottom top',
        scrub: 0.2,
      },
    })
    .fromTo(
      '.tools img',
      { yPercent: 33, rotation: -21, scale: 0.76 },
      { yPercent: -27, scale: 1, rotation: 16, stagger: 0.04, ease: 'none', duration: 1 },
      0,
    );
  gsap.from('.mail img', {
    xPercent: (i) => (1 - i) * 90,
    rotation: (i) => (1 - i) * 16,
    ease: 'power2.out',
    scrollTrigger: { trigger: '.send-off', start: 'top bottom', end: 'top 48%', scrub: 0.2 },
  });
  return () => {
    letter.removeAttribute('transform');
    stage.removeEventListener('pointermove', respond);
    stage.removeEventListener('pointerleave', reset);
  };
});
