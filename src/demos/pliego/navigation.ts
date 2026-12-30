import { read, write, sync, notify } from './library';
const button = document.querySelector<HTMLButtonElement>('.toggle')!;
const header = document.querySelector('header')!;
const nav = header.querySelector('nav')!;
const mobile = matchMedia('(max-width: 700px)');
function toggle(open: boolean) {
  button.setAttribute('aria-expanded', String(open));
  header.classList.toggle('open', open);
  nav.inert = mobile.matches && !open;
}
toggle(false);
mobile.addEventListener('change', () => toggle(false));
window.addEventListener('pagehide', () => toggle(false));
button.onclick = (event) => {
  const open = !header.classList.contains('open');
  toggle(open);
  if (open && event.detail === 0) nav.querySelector('a')?.focus({ preventScroll: true });
};
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && header.classList.contains('open')) {
    toggle(false);
    button.focus({ preventScroll: true });
  }
});
document.addEventListener('click', (e) => {
  if (header.classList.contains('open') && !button.contains(e.target as Node)) toggle(false);
});
document.addEventListener('focusin', (e) => {
  if (header.classList.contains('open') && !header.contains(e.target as Node)) toggle(false);
});
document.querySelectorAll<HTMLButtonElement>('[data-save]').forEach((btn) => {
  btn.onclick = () => {
    const data = read();
    const slug = btn.dataset.save!;
    const saved = data.bookmarks.includes(slug);
    data.bookmarks = saved ? data.bookmarks.filter((id) => id !== slug) : [...data.bookmarks, slug];
    if (write(data))
      notify(saved ? 'Taller quitado de tu colección' : 'Taller guardado en este dispositivo');
  };
});
sync();
document.addEventListener('pliego:change', sync);
window.addEventListener('pageshow', sync);
window.addEventListener('storage', () => document.dispatchEvent(new Event('pliego:change')));
const motion = matchMedia('(prefers-reduced-motion: no-preference)');
if (motion.matches && 'IntersectionObserver' in window) {
  // Leave everything already on screen visible, including after scroll restoration.
  const pending = Array.from(document.querySelectorAll('.print, .next-work')).filter(
    (el) => el.getBoundingClientRect().top >= innerHeight,
  );
  const reveal = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.remove('waiting');
        reveal.unobserve(entry.target);
      }
    },
    { rootMargin: '0px 0px 60px' },
  );
  for (const el of pending) {
    el.classList.add('waiting');
    reveal.observe(el);
  }
  motion.addEventListener(
    'change',
    () => {
      reveal.disconnect();
      for (const el of pending) el.classList.remove('waiting');
    },
    { once: true },
  );
}
