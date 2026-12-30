import { gsap, motion, get, all, reduced } from './motion';
import { prints } from './data';
import { buy } from './cart';
const print = prints[Number(get('.piece').dataset.index)];
const zoom = get('.zoom');
const image = get('.zoom img');
let size = 0;
let enlarged = false;
function setZoom(value: boolean) {
  enlarged = value;
  zoom.setAttribute('aria-pressed', String(value));
  zoom.setAttribute('aria-label', value ? 'Ver lámina completa' : 'Ampliar ilustración');
  get('.zoom span').textContent = value ? '−' : '+';
  if (!value) image.style.transformOrigin = 'center';
  gsap.to(image, {
    scale: value ? 2.45 : 1 + size * 0.08,
    duration: reduced.matches ? 0 : 0.48,
    ease: 'power3.out',
    overwrite: true,
  });
}
zoom.onpointermove = (e) => {
  if (!enlarged) return;
  const rect = zoom.getBoundingClientRect();
  image.style.transformOrigin = `${(100 * (e.clientX - rect.left)) / rect.width}% ${(100 * (e.clientY - rect.top)) / rect.height}%`;
};
zoom.onclick = () => setZoom(!enlarged);
zoom.onkeydown = (e) => {
  if (e.key === 'Escape') setZoom(false);
};
const options = all('.sizes button');
options.forEach(
  (option, i) =>
    (option.onclick = () => {
      size = i;
      options.forEach((other) => other.setAttribute('aria-pressed', String(other === option)));
      setZoom(false);
    }),
);
get('#purchase').onclick = () => buy([print], size);
motion(() => {
  gsap.from('.selection > *', {
    y: 24,
    opacity: 0,
    stagger: 0.055,
    duration: 0.65,
    ease: 'power3.out',
  });
  gsap.from('.pair img', {
    rotation: -20,
    yPercent: 50,
    scrollTrigger: { trigger: '.pair', start: 'top bottom', end: 'center 60%', scrub: 0.5 },
  });
});
