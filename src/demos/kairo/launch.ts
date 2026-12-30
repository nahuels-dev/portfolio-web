import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
gsap.registerPlugin(ScrollTrigger);

const motion = gsap.matchMedia();
motion.add('(prefers-reduced-motion:no-preference)', () => {
  gsap
    .timeline({ defaults: { ease: 'power4.out' } })
    .from('.exposure img', { duration: 1.5, xPercent: -12, scale: 1.23 })
    .from('.hero h1 span', { duration: 0.95, xPercent: -120, skewX: -25, stagger: 0.1 }, 0.08)
    .from(
      ['.intro p', '.intro a', '.down'],
      { duration: 0.65, y: 25, opacity: 0, stagger: 0.08 },
      0.42,
    );
  gsap
    .timeline({
      scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true },
    })
    .to('.exposure', { yPercent: 26, scale: 1.15, ease: 'none' })
    .to('.intro', { xPercent: -95, opacity: 0 }, 0);
  const watch = document.querySelector<HTMLElement>('.watch')!;
  const time = { seconds: 0 };
  gsap
    .timeline({
      scrollTrigger: { trigger: '.clock', start: 'top bottom', end: 'center 60%', scrub: 0.35 },
    })
    .from('.tape i', { yPercent: 110, stagger: 0.08 }, 0)
    .from(watch, { xPercent: 100, skewX: -32 }, 0)
    .to(
      time,
      {
        seconds: 3000,
        duration: 1,
        onUpdate() {
          const s = Math.round(time.seconds);
          watch.textContent =
            String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
        },
      },
      0,
    );
});

motion.add(
  {
    animate: '(prefers-reduced-motion:no-preference) and (min-height:610px)',
    compact: '(max-width:800px)',
  },
  ({ conditions }) => {
    if (!conditions?.animate) return;
    const { compact } = conditions;
    const story = document.querySelector<HTMLElement>('.story')!;
    story.classList.add('active-story');
    gsap.set('.trainer', { xPercent: -50, yPercent: -50 });
    const timeline = gsap.timeline({
      scrollTrigger: { trigger: story, start: 'top top', end: 'bottom bottom', scrub: 0.42 },
    });
    const shots = [
      { rotation: -13, xPercent: -50, scale: 1 },
      { rotation: 9, xPercent: compact ? -50 : -40, scale: compact ? 1.09 : 1.16 },
      { rotation: -24, xPercent: -54, scale: 1.03 },
    ];
    const articles = document.querySelectorAll('.parts article');
    const labels = document.querySelectorAll('.labels span');
    const marks = document.querySelectorAll('.mark');
    gsap.from('.trainer img', {
      xPercent: -105,
      rotation: -34,
      scale: 0.65,
      ease: 'power2.out',
      scrollTrigger: { trigger: story, start: 'top 80%', end: 'top top', scrub: 0.28 },
    });
    const duration = shots.length * 2;
    shots.forEach((shot, i) => {
      timeline.to(
        '.trainer',
        { ...shot, duration: i === 0 ? 0.01 : 0.95, ease: 'power3.inOut' },
        i === 0 ? 0 : i * 2 - 0.475,
      );
    });
    timeline
      .to('.stripes', { xPercent: 95, duration, ease: 'none' }, 0)
      .from('.progress', { scaleX: 0, duration, ease: 'none' }, 0);

    // Let each caption finish entering even when scrolling stops between shots.
    let current = -1;
    function updateCaption() {
      const index = Math.min(shots.length - 1, Math.floor(timeline.progress() * shots.length));
      if (index === current) return;
      for (const group of [articles, labels, marks]) {
        group[current]?.classList.remove('is-current');
        group[index]?.classList.add('is-current');
      }
      current = index;
    }
    timeline.eventCallback('onUpdate', updateCaption);
    updateCaption();
    ScrollTrigger.refresh();
    return () => {
      story.classList.remove('active-story');
      story.querySelectorAll('.is-current').forEach((node) => node.classList.remove('is-current'));
    };
  },
);
