import { gsap } from 'gsap';

const exhibit = document.querySelector<HTMLElement>('.q-exhibit')!;
const rail = exhibit.querySelector<HTMLElement>('.q-rail')!;
const frames = [...rail.querySelectorAll<HTMLAnchorElement>('.q-frame')];
const caption = exhibit.querySelector<HTMLAnchorElement>('.q-caption a')!;
const entries = [...document.querySelectorAll<HTMLElement>('.q-index li')];
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const total = frames.length;
const wrap = gsap.utils.wrap(-total / 2, total / 2);
const mod = gsap.utils.wrap(0, total);
const state = { offset: 0 };
let step = 0,
  width = 0,
  bend = 0;
let current = -1;
let target = 0;
let wheelTimer = 0;
let paint = 0;
let suppressClick = false;
let pointer: {
  id: number;
  source: Element;
  startX: number;
  startY: number;
  offset: number;
  x: number;
  time: number;
  velocity: number;
  dragging: boolean;
} | null = null;

// The slope of the projected wall sets both the height and the distance
// between photos. A projective transform keeps each building's edges straight.
function project(u: number) {
  return step * (u + (bend * u * u * u) / 3);
}
function position(frame: HTMLElement, u: number) {
  const a = u - 0.477,
    b = u + 0.477;
  const left = project(a),
    right = project(b);
  const height = 1 + bend * a * a;
  const depth = height / (1 + bend * b * b);
  const scale = (right * depth - left) / width;
  frame.style.transform = `matrix3d(${scale},0,0,${(depth - 1) / width},0,${height},0,0,0,0,1,0,${left},0,0,1)`;
}
function draw() {
  if (!width) return;
  frames.forEach((frame, i) => position(frame, wrap(i - state.offset)));
  const index = mod(Math.round(state.offset));
  if (index === current) return;
  current = index;
  const active = frames[current];
  frames.forEach((frame, i) => (frame.tabIndex = i === current ? 0 : -1));
  entries.forEach((entry, i) => entry.classList.toggle('centered', i === current));
  caption.href = active.href;
  caption.querySelector('span')!.textContent = active.dataset.title!;
  caption.querySelector('small')!.textContent = active.dataset.place!;
  if (!pointer && rail.contains(document.activeElement)) active.focus({ preventScroll: true });
}
function scheduleDraw() {
  if (paint) return;
  paint = requestAnimationFrame(() => {
    paint = 0;
    draw();
  });
}
function measure() {
  const size = rail.clientWidth;
  const nextWidth = size * (size < 720 ? 0.584 : 0.18);
  if (!size || nextWidth === width) return;
  width = nextWidth;
  step = width / 0.954;
  bend = size < 720 ? 0.2 : 0.099;
  rail.style.setProperty('--width', width + 'px');
  if (pointer?.dragging) {
    pointer.offset = state.offset;
    pointer.startX = pointer.x;
    pointer.velocity = 0;
  }
  draw();
  rail.classList.add('laid-out');
}
measure();
new ResizeObserver(measure).observe(rail);

function interrupt() {
  clearTimeout(wheelTimer);
  cancelAnimationFrame(paint);
  paint = 0;
  gsap.killTweensOf(state);
}
function moving(active: boolean) {
  rail.classList.toggle('moving', active);
  caption.setAttribute('aria-busy', String(active));
}
function rest() {
  state.offset = target;
  draw();
  moving(false);
  if (rail.contains(document.activeElement)) frames[current].focus({ preventScroll: true });
}
function settle(offset: number) {
  interrupt();
  target = Math.round(offset);
  const distance = Math.abs(target - state.offset);
  if (reduced.matches || distance < 0.001) {
    rest();
    return;
  }
  moving(true);
  gsap.to(state, {
    offset: target,
    duration: Math.min(0.72, 0.2 + 0.3 * Math.sqrt(distance)),
    ease: 'power2.out',
    onUpdate: draw,
    onComplete: rest,
  });
}
function stepBy(direction: number) {
  if (pointer?.dragging) return;
  // Reverse from the visible position, even when several clicks are queued.
  if ((target - state.offset) * direction < 0) {
    settle(direction > 0 ? Math.ceil(state.offset) : Math.floor(state.offset));
  } else {
    settle(target + direction);
  }
}
exhibit.querySelector<HTMLButtonElement>('[data-next]')!.onclick = () => stepBy(1);
exhibit.querySelector<HTMLButtonElement>('[data-prev]')!.onclick = () => stepBy(-1);
exhibit.onkeydown = (e) => {
  if (e.altKey || e.ctrlKey || e.metaKey || pointer?.dragging) return;
  if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
    e.preventDefault();
    const direction = e.key === 'ArrowLeft' ? -1 : 1;
    if (!e.repeat || (target - state.offset) * direction < 1) stepBy(direction);
  }
};

rail.onpointerdown = (e) => {
  if (!e.isPrimary || e.button !== 0 || pointer || !step) return;
  suppressClick = false;
  const source = (e.target as Element).closest('a') || rail;
  pointer = {
    id: e.pointerId,
    source,
    startX: e.clientX,
    startY: e.clientY,
    offset: state.offset,
    x: e.clientX,
    time: e.timeStamp,
    velocity: 0,
    dragging: false,
  };
  // Keep a tap on its original link, including when the strip is in motion.
  source.setPointerCapture(e.pointerId);
};
rail.onpointermove = (e) => {
  if (!pointer || pointer.id !== e.pointerId) return;
  const delta = pointer.startX - e.clientX;
  if (!pointer.dragging) {
    if (Math.abs(delta) < 6 || Math.abs(delta) <= Math.abs(e.clientY - pointer.startY)) return;
    interrupt();
    pointer.offset = state.offset;
    pointer.dragging = suppressClick = true;
    rail.classList.add('dragging');
    moving(true);
  }
  const dt = Math.max(1, e.timeStamp - pointer.time);
  const weight = 1 - Math.exp(-dt / 42);
  pointer.velocity += ((pointer.x - e.clientX) / dt - pointer.velocity) * weight;
  pointer.x = e.clientX;
  pointer.time = e.timeStamp;
  state.offset = pointer.offset + delta / step;
  scheduleDraw();
};
function finish(e: PointerEvent) {
  if (!pointer || pointer.id !== e.pointerId) return;
  if (e.type === 'lostpointercapture' && e.target !== pointer.source) return;
  const drag = pointer;
  pointer = null;
  if (!drag.dragging) return;
  rail.classList.remove('dragging');
  let destination = Math.round(state.offset);
  if (e.type === 'pointerup') {
    state.offset += (drag.x - e.clientX) / step;
    const amount = state.offset - drag.offset;
    const velocity = drag.velocity * Math.exp(-(e.timeStamp - drag.time) / 55);
    const inertia = reduced.matches ? 0 : gsap.utils.clamp(-0.35, 0.35, (velocity * 110) / step);
    // A flick can commit a short swipe, but cannot skip an extra photo.
    const origin = Math.round(drag.offset);
    const limit = Math.max(1, Math.round(Math.abs(amount)));
    destination = gsap.utils.clamp(
      origin - limit,
      origin + limit,
      Math.round(state.offset + inertia),
    );
    if (Math.abs(amount) > 0.22 && destination === origin && amount * velocity >= 0)
      destination = origin + Math.sign(amount);
  }
  settle(destination);
}
rail.onpointerup = rail.onpointercancel = rail.onlostpointercapture = finish;
rail.onclick = (e) => {
  if (suppressClick && e.detail) e.preventDefault();
};
rail.addEventListener(
  'wheel',
  (e) => {
    if (e.ctrlKey || Math.abs(e.deltaX) <= Math.abs(e.deltaY) || pointer || !step) return;
    e.preventDefault();
    interrupt();
    moving(true);
    const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? step : 1;
    state.offset += (e.deltaX * unit) / step;
    target = Math.round(state.offset);
    scheduleDraw();
    wheelTimer = window.setTimeout(() => settle(state.offset), 120);
  },
  { passive: false },
);
reduced.addEventListener('change', () => {
  if (reduced.matches && !pointer?.dragging) settle(target);
});
