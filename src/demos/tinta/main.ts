import './cart';
import { get, gsap, motion, reduced } from './motion';
const menu = get('.menu');
const navigation = get('#navigation');
function toggle(open: boolean) {
  menu.setAttribute('aria-expanded', String(open));
  menu.textContent = open ? 'Cerrar' : 'Menú';
  if (open && !reduced.matches) {
    gsap.fromTo(
      navigation.children,
      { opacity: 0, y: -16, rotation: -3 },
      {
        opacity: 1,
        y: 0,
        rotation: 0,
        stagger: 0.055,
        ease: 'back.out',
        duration: 0.35,
        overwrite: true,
      },
    );
  }
}
menu.onclick = () => toggle(menu.getAttribute('aria-expanded') !== 'true');
document.addEventListener('click', (e) => {
  const target = e.target as Element;
  if (!menu.contains(target)) toggle(false);
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    toggle(false);
    menu.focus();
  }
});
motion(() => {
  gsap.from('.signature', {
    rotate: -8,
    yPercent: 65,
    ease: 'power2.out',
    scrollTrigger: { trigger: 'footer', start: 'top bottom', end: 'bottom bottom', scrub: 1 },
  });
  gsap.to('.signature svg', {
    rotate: 210,
    ease: 'none',
    scrollTrigger: { trigger: 'footer', start: 'top bottom', end: 'bottom bottom', scrub: 1 },
  });
  gsap.from('header .wordmark svg', {
    rotation: 270,
    scale: 0,
    ease: 'elastic.out(1,0.55)',
    duration: 1.25,
  });
});
