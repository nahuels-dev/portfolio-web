import { gsap, all, get, reduced, motion } from './motion';
import { prints, detail } from './data';
const deck = all<HTMLImageElement>('.deck img');
let featured = 0;
function fan(direction: number) {
  const prev = featured;
  featured = (featured + direction + prints.length) % prints.length;
  get<HTMLAnchorElement>('.deck').href = detail(prints[featured]);
  get('.deck').setAttribute('aria-label', 'Ver lámina ' + prints[featured].name);
  get('#current').textContent = prints[featured].name;
  deck.forEach((image, i) => {
    const rank = (i - featured + deck.length) % deck.length;
    const position = {
      xPercent: [0, 28, -28][rank] ?? 0,
      yPercent: rank === 0 ? 0 : 5,
      rotation: [-4, 14, -17][rank] ?? 0,
      scale: rank === 0 ? 1 : 0.92,
      opacity: rank < 3 ? 1 : 0,
      zIndex: deck.length - rank,
    };
    gsap.killTweensOf(image);
    if (!direction || reduced.matches) {
      gsap.set(image, position);
      return;
    }
    if (i === prev)
      gsap.to(image, {
        xPercent: -98 * direction,
        rotation: -26 * direction,
        opacity: 0,
        duration: 0.32,
        ease: 'power2.in',
        onComplete: () => gsap.set(image, position),
      });
    else gsap.to(image, { ...position, duration: 0.64, ease: 'power3.out' });
  });
}
fan(0);
get('#before').onclick = () => fan(-1);
get('#after').onclick = () => fan(1);

const stack = get('.deck');
let startX = 0;
stack.addEventListener(
  'touchstart',
  (e) => {
    startX = e.touches[0].clientX;
  },
  { passive: true },
);
stack.addEventListener(
  'touchend',
  (e) => {
    const moved = e.changedTouches[0].clientX - startX;
    if (Math.abs(moved) < 36) return;
    if (e.cancelable) e.preventDefault();
    fan(moved < 0 ? 1 : -1);
  },
  { passive: false },
);
stack.onkeydown = (e) => {
  if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
    e.preventDefault();
    fan(e.key === 'ArrowLeft' ? -1 : 1);
  }
};
motion(() => {
  gsap
    .timeline({ defaults: { ease: 'power4.out' } })
    .from('.headline b', { yPercent: 115, duration: 1, stagger: 0.09 })
    .from('.deck', { scale: 0.7, rotation: -18, opacity: 0, duration: 1 }, 0.06)
    .from(
      deck.slice(0, 3),
      {
        rotation: 0,
        xPercent: 0,
        yPercent: 0,
        duration: 1.05,
        ease: 'back.out(1.3)',
        stagger: 0.06,
      },
      0.21,
    )
    .from(
      '.headline p,.links,.switcher',
      { opacity: 0, y: 18, duration: 0.7, stagger: 0.07 },
      0.35,
    );
  const turnX = gsap.quickTo(stack, 'rotationX', { duration: 0.55 });
  const turnY = gsap.quickTo(stack, 'rotationY', { duration: 0.55 });
  stack.onpointermove = (e) => {
    if (e.pointerType !== 'mouse') return;
    const box = stack.getBoundingClientRect();
    turnX(-24 * ((e.clientY - box.top) / box.height - 0.5));
    turnY(28 * ((e.clientX - box.left) / box.width - 0.5));
  };
  stack.onpointerleave = () => {
    turnX(0);
    turnY(0);
  };
  gsap.to('.showcase', {
    rotation: 15,
    yPercent: 24,
    ease: 'none',
    scrollTrigger: { trigger: '.lead', start: 'top top', end: 'bottom top', scrub: 0.55 },
  });
  gsap.fromTo(
    '.ticker > div',
    { xPercent: -24 },
    {
      xPercent: 0,
      ease: 'none',
      scrollTrigger: { trigger: '.ticker', start: 'top bottom', end: 'bottom top', scrub: 0.5 },
    },
  );
  const rack = get('.rack');
  const spread = gsap.timeline({
    scrollTrigger: {
      trigger: rack,
      start: 'top 96%',
      end: 'center 60%',
      scrub: 0.75,
      invalidateOnRefresh: true,
    },
  });
  const cards = all('.rack a');
  cards.forEach((card, i) => {
    spread.from(
      card,
      {
        x: () => rack.clientWidth / 2 - card.offsetLeft - card.offsetWidth / 2,
        y: () => rack.clientHeight / 2 - card.offsetTop - card.offsetHeight / 2,
        rotation: i * 6 - 12,
        ease: 'power2.out',
        duration: 1,
      },
      i * 0.035,
    );
  });
  gsap
    .timeline({
      scrollTrigger: { trigger: '.hanging', start: 'top 75%', end: 'center 45%', scrub: 0.6 },
    })
    .fromTo(
      '.hanging .room',
      { clipPath: 'inset(12% 24% 12% 24% round 50%)' },
      { clipPath: 'inset(0% 0% 0% 0% round 0%)', ease: 'power3.inOut', duration: 0.6 },
    )
    .from(
      '.frames span',
      {
        scale: 2.75,
        yPercent: -140,
        xPercent: (i) => (i - 1) * 128,
        rotation: (i) => (i - 1) * 23,
        opacity: 0,
        stagger: 0.11,
        ease: 'back.out(1.15)',
        duration: 0.95,
      },
      0.36,
    );
  gsap.from('.workshop img', {
    scale: 1.38,
    scrollTrigger: { trigger: '#taller', start: 'top bottom', end: 'bottom bottom', scrub: 0.45 },
  });
  return () => {
    stack.onpointermove = null;
    stack.onpointerleave = null;
  };
});
