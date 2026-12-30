import { gsap, all, get, reduced, motion, ScrollTrigger } from './motion';
import { Flip } from 'gsap/Flip';
import { prints } from './data';
gsap.registerPlugin(Flip);
const cards = all('.print');
const filters = all('.filters button');
filters.forEach(
  (filter, index) =>
    (filter.onclick = () => {
      const state = reduced.matches ? null : Flip.getState(cards);
      filters.forEach((b) => b.setAttribute('aria-pressed', String(b === filter)));
      cards.forEach(
        (card, i) =>
          (card.hidden = index !== 0 && prints[i].category !== filter.textContent!.trim()),
      );
      get('#matches').textContent = '(' + cards.filter((c) => !c.hidden).length + ')';
      if (state)
        Flip.from(state, {
          duration: 0.56,
          ease: 'power3.inOut',
          absoluteOnLeave: true,
          onEnter: (elements) =>
            gsap.fromTo(
              elements,
              { scale: 0.88, opacity: 0 },
              { scale: 1, opacity: 1, duration: 0.42 },
            ),
        });
      ScrollTrigger.refresh();
    }),
);

motion(() => {
  gsap.fromTo(
    '.catalog h1',
    { clipPath: 'inset(0 100% 0 0)' },
    { clipPath: 'inset(0 0% 0 0)', duration: 0.85, ease: 'power3.inOut' },
  );
  gsap.fromTo(
    '.paper',
    { clipPath: 'inset(0 0 100% 0)' },
    { clipPath: 'inset(0 0 0% 0)', stagger: 0.075, duration: 0.85, ease: 'power3.out' },
  );
  for (const card of cards) {
    const sheet = card.querySelector('.paper')!;
    const tiltX = gsap.quickTo(sheet, 'rotationX', { duration: 0.35 });
    const tiltY = gsap.quickTo(sheet, 'rotationY', { duration: 0.35 });
    card.onpointermove = (e) => {
      if (e.pointerType !== 'mouse' || reduced.matches) return;
      const rect = card.getBoundingClientRect();
      tiltX(-16 * ((e.clientY - rect.top) / rect.height - 0.5));
      tiltY(16 * ((e.clientX - rect.left) / rect.width - 0.5));
    };
    card.onpointerleave = () => {
      tiltX(0);
      tiltY(0);
    };
  }
  return () => {
    cards.forEach((card) => {
      card.onpointerleave = null;
      card.onpointermove = null;
    });
  };
});
