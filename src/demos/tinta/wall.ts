import { gsap, all, get, reduced, motion } from './motion';
import { prints, photo } from './data';
import { buy } from './cart';
const frames = all('.frames button');
const swatches = all('.swatches button');
const colors = all('.frame-color button');
const undo = get<HTMLButtonElement>('#undo');
const key = 'tinta.wall.v1';
type Arrangement = { posters: number[]; frame: number };
const changes: Arrangement[] = [];
let frameColor = 0;
let wall = [0, 1, 2];
let slot = 0;
try {
  const saved = JSON.parse(localStorage.getItem(key) ?? 'null');
  if (
    Array.isArray(saved?.posters) &&
    saved.posters.length === frames.length &&
    saved.posters.every((i: number) => Number.isInteger(i) && prints[i]) &&
    Number.isInteger(saved.frame) &&
    colors[saved.frame]
  ) {
    wall = saved.posters;
    frameColor = saved.frame;
  }
} catch {
  /* Browser storage is optional. */
}
const requested = new URLSearchParams(location.search).get('lamina');
const selected = prints.findIndex((p) => p.id === requested);
function highlight() {
  frames.forEach((button, i) => button.setAttribute('aria-pressed', String(i === slot)));
  swatches.forEach((button, i) => button.setAttribute('aria-pressed', String(i === wall[slot])));
  get('.slot-title').textContent =
    frames[slot].getAttribute('aria-label') + ' · ' + prints[wall[slot]].name;
}
function place(next: number[], color = frameColor, remember = true) {
  if (remember && (color !== frameColor || next.some((p, i) => wall[i] !== p))) {
    changes.push({ posters: wall, frame: frameColor });
    if (changes.length > 32) changes.shift();
  }
  frameColor = color;
  colors.forEach((button, i) => button.setAttribute('aria-pressed', String(i === color)));
  get('.frames').style.setProperty('--frame', colors[color].dataset.color!);
  undo.disabled = !changes.length;
  frames.forEach((frame, i) => {
    const poster = frame.querySelector('img')!;
    const print = prints[next[i]];
    poster.src = photo(print);
    poster.alt = print.name;
    if (!reduced.matches && next[i] !== wall[i]) {
      gsap.fromTo(
        poster,
        { clipPath: 'inset(0 0 100% 0)' },
        { clipPath: 'inset(0 0 0% 0)', duration: 0.5, overwrite: true },
      );
      gsap.fromTo(
        frame,
        { rotation: -6, transformOrigin: '50% 0%' },
        { rotation: 0, duration: 0.8, ease: 'elastic.out(1,.42)', overwrite: 'auto' },
      );
    }
  });
  wall = next;
  try {
    localStorage.setItem(key, JSON.stringify({ posters: wall, frame: frameColor }));
  } catch {
    /* In-memory state remains usable. */
  }
  highlight();
}
frames.forEach(
  (button, i) =>
    (button.onclick = () => {
      slot = i;
      highlight();
    }),
);
swatches.forEach(
  (button, i) => (button.onclick = () => place(wall.map((old, j) => (slot === j ? i : old)))),
);
colors.forEach((button, i) => (button.onclick = () => place(wall, i)));
undo.onclick = () => {
  const previous = changes.pop();
  if (previous) place(previous.posters, previous.frame, false);
};
get('#shuffle').onclick = () => {
  const pool = prints.map((_, i) => i);
  const next = wall.map(() => pool.splice(Math.floor(Math.random() * pool.length), 1)[0]);
  if (next.every((p, i) => p === wall[i])) next.reverse();
  place(next);
};
get('#bundle').onclick = () =>
  buy(
    wall.map((i) => prints[i]),
    2,
  );
const previousSlot = wall.indexOf(selected);
if (previousSlot >= 0) slot = previousSlot;
place(selected >= 0 && previousSlot < 0 ? [selected, ...wall.slice(1)] : wall);
motion(() => {
  gsap.from('.frames button', {
    yPercent: -80,
    rotation: -14,
    opacity: 0,
    duration: 0.76,
    ease: 'back.out(1.45)',
    stagger: 0.09,
  });
  gsap.from('.swatches img', {
    opacity: 0,
    y: 24,
    rotation: 10,
    stagger: 0.065,
    duration: 0.6,
    ease: 'back.out',
  });
});
