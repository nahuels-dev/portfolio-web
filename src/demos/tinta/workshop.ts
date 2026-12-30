import { gsap, motion, get, all, reduced } from './motion';
import { prints, photo, detail } from './data';

const progress = get<HTMLInputElement>('#press');
const screen = get('.screen');
const pigment = all('.pigments span');
const play = get('#play');
const shots = all('.swatches button');
const link = get<HTMLAnchorElement>('#print-link');
let animation: gsap.core.Tween | undefined;
function paint() {
  const amount = progress.valueAsNumber;
  const index = Math.min(Math.floor(amount / 100), 2);
  screen.style.setProperty('--position', String(amount));
  screen.style.setProperty('--bar', (amount === 300 ? 100 : amount % 100) + '%');
  const value =
    amount === 300
      ? 'Impresión completa'
      : pigment[index].textContent + ' al ' + (amount % 100) + '%';
  progress.setAttribute('aria-valuetext', value);
  pigment.forEach((element, i) => element.classList.toggle('wet', i === index));
  play.textContent = animation?.isActive()
    ? 'Pausar'
    : amount === 300
      ? 'Volver a imprimir'
      : 'Completar impresión';
}
function pause() {
  animation?.kill();
  animation = undefined;
  paint();
}
progress.oninput = pause;
play.onclick = () => {
  if (animation?.isActive()) {
    pause();
    return;
  }
  if (reduced.matches) {
    progress.value = progress.value === '300' ? '0' : '300';
    paint();
    return;
  }
  if (progress.value === '300') progress.value = '0';
  animation = gsap.to(progress, {
    value: 300,
    duration: (300 - progress.valueAsNumber) * 0.014,
    ease: 'none',
    onUpdate: paint,
    onComplete: () => {
      animation = undefined;
      paint();
    },
  });
};
shots.forEach(
  (button, index) =>
    (button.onclick = () => {
      const print = prints[index];
      shots.forEach((other) => other.setAttribute('aria-pressed', String(button === other)));
      all<HTMLImageElement>('.layer img').forEach((image) => (image.src = photo(print)));
      screen.setAttribute('aria-label', 'Separación de tintas de ' + print.name);
      link.href = detail(print);
      link.textContent = 'Ver ' + print.name + ' ↗';
      if (!reduced.matches)
        gsap.fromTo(
          screen,
          { rotation: -7, yPercent: -6 },
          { rotation: 0, yPercent: 0, ease: 'back.out', duration: 0.5, overwrite: true },
        );
    }),
);
paint();
motion(() => {
  gsap.fromTo(
    '.table',
    { clipPath: 'inset(100% 0 0 0)' },
    { clipPath: 'inset(0% 0 0 0)', duration: 0.7, ease: 'power3.inOut' },
  );
  gsap.from('.workshop img', {
    scale: 1.45,
    scrollTrigger: { trigger: '#taller', start: 'top bottom', end: 'bottom bottom', scrub: 0.5 },
  });
});
