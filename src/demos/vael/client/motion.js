import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';

const entrance = (trigger, start = 'clamp(top 92%)') => ({ trigger, start, once: true });

function revealTitle(title) {
  ScrollTrigger.create({
    ...entrance(title, 'clamp(top bottom)'),
    onEnter() {
      const { width, bottom } = title.getBoundingClientRect();
      if (bottom <= 0) return;
      title.style.minWidth = `min(100%, ${width}px)`;
      const split = SplitText.create(title, {
        type: 'lines',
        mask: 'lines',
        linesClass: 'reveal-line',
      });
      gsap.from(split.lines, {
        yPercent: 112,
        duration: 0.96,
        stagger: 0.1,
        ease: 'power3.out',
        onComplete() {
          split.revert();
          title.style.removeProperty('min-width');
        },
      });
    },
  });
}

function revealComparison() {
  const photos = document.querySelectorAll('.compare-photos a');
  gsap
    .timeline({ scrollTrigger: entrance('.compare-photos', 'clamp(top 88%)') })
    .from(photos, { opacity: 0, duration: 0.28, clearProps: 'opacity' })
    .fromTo(
      photos,
      {
        clipPath: (i) => (i ? 'inset(0% 94% 0% 0% round 16px)' : 'inset(0% 0% 0% 94% round 16px)'),
      },
      {
        clipPath: 'inset(0% 0% 0% 0% round 0px)',
        duration: 0.9,
        ease: 'power3.out',
        clearProps: 'clipPath',
      },
      0,
    );
  gsap.from('#table thead tr', {
    scrollTrigger: entrance('#table table'),
    opacity: 0,
    duration: 0.55,
    clearProps: 'opacity',
  });
}

export function animateSections() {
  gsap.registerPlugin(SplitText);
  gsap.to('.hero-cover', {
    borderTopLeftRadius: 0,
    borderTopRightRadius: 0,
    ease: 'none',
    scrollTrigger: {
      trigger: '.hero-cover',
      start: 'top 25%',
      end: 'top top',
      scrub: true,
      invalidateOnRefresh: true,
    },
  });
  for (const title of document.querySelectorAll(
    '.brand-story h2, .story-heading h2, #showroom h3, #compare-title, #service-title',
  )) {
    revealTitle(title);
  }
  gsap.fromTo(
    '.service-photo img',
    { scale: 1.085 },
    {
      scale: 1,
      ease: 'none',
      scrollTrigger: {
        trigger: '.service-photo',
        start: 'top bottom',
        end: 'center center',
        scrub: 0.45,
      },
    },
  );
  for (const block of document.querySelectorAll('[data-rise]')) {
    const {
      target,
      anchor,
      y = 30,
      start = 'clamp(top 92%)',
      ease = 'power3.out',
      delay = 0,
      stagger = 0.09,
      duration = 0.86,
    } = block.dataset;
    gsap.from(target ? block.querySelectorAll(target) : block, {
      y: +y,
      opacity: 0,
      ease,
      delay: +delay,
      stagger: +stagger,
      duration: +duration,
      scrollTrigger: entrance(anchor ? block.querySelector(anchor) : block, start),
      clearProps: 'opacity,transform',
    });
  }
  for (const figure of document.querySelectorAll('[data-zoom]')) {
    gsap.from(figure.querySelector('img'), {
      scale: +figure.dataset.zoom,
      ease: 'none',
      scrollTrigger: {
        trigger: figure,
        start: 'top bottom',
        end: figure.dataset.end,
        scrub: +figure.dataset.scrub,
      },
    });
  }
  revealComparison();
  const refresh = gsap.delayedCall(0.16, () => ScrollTrigger.refresh()).pause();
  new ResizeObserver(() => refresh.restart(true)).observe(document.querySelector('main'));
}
