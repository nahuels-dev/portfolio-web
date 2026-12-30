import { courses, currency, calculate, studioURL, photo } from './courses';
const stage = document.querySelector<HTMLElement>('.stage')!;
const art = stage.querySelector<HTMLElement>('.artwork')!;
const pickers = stage.querySelectorAll<HTMLButtonElement>('[data-craft]');
const thumbs = stage.querySelectorAll<HTMLImageElement>('.thumbs img');
const slides = stage.querySelectorAll<HTMLElement>('[data-slide]');
const faces = stage.querySelectorAll<HTMLAnchorElement>('[data-face]');
const seats = stage.querySelector<HTMLInputElement>('#capacity')!;
const amount = stage.querySelector<HTMLOutputElement>('#monthly')!;
const count = stage.querySelector<HTMLOutputElement>('#seats')!;
const link = stage.querySelector<HTMLAnchorElement>('#simulate')!;
const chart = stage.querySelector<HTMLElement>('.dots div')!;
const position = stage.querySelector<HTMLElement>('#position')!;
const capacities = courses.map((c) => c.seats);
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let index = 0;
let requested = 0;

function update() {
  const c = courses[index];
  const total = seats.valueAsNumber;
  capacities[index] = total;
  amount.value = currency(calculate({ ...c, seats: total }).net);
  count.value = String(total);
  chart.style.transform = 'scaleX(' + total / Number(seats.max) + ')';
  seats.style.setProperty('--val', ((total - 1) / (Number(seats.max) - 1)) * 100 + '%');
  link.href = studioURL(c) + '&cupos=' + total;
}

// Keep the current work visible while the next pair of photos decodes. Several
// successive gestures can share the same pending decode without queuing slides.
const ready = courses.map((_, i) =>
  Promise.allSettled([
    slides[i].querySelector('img')!.decode(),
    faces[i].querySelector('img')!.decode(),
  ]),
);
async function choose(id: number) {
  const next = (id + courses.length) % courses.length;
  requested = next;
  if (next === index) return;
  await ready[next];
  if (requested !== next || index === next) return;

  const focus = document.activeElement;
  const focusInSlide = focus && slides[index].contains(focus);
  const focusOnFace = focus === faces[index];
  index = next;
  for (const group of [slides, faces, thumbs]) {
    group.forEach((el, i) => (el.inert = i !== index));
  }
  pickers.forEach((button, i) => button.setAttribute('aria-pressed', String(i === index)));
  position.textContent = index + 1 + ' / ' + courses.length;
  seats.value = String(capacities[index]);
  update();
  if (focusOnFace) faces[index].focus({ preventScroll: true });
  if (focus && focusInSlide) {
    const selector = focus.matches('[data-save]')
      ? '[data-save]'
      : focus.matches('[data-expand]')
        ? '[data-expand]'
        : '.ticket';
    slides[index].querySelector<HTMLElement>(selector)!.focus({ preventScroll: true });
  }
}

seats.oninput = update;
pickers.forEach((button, i) => (button.onclick = () => choose(i)));
stage.querySelectorAll<HTMLButtonElement>('[data-step]').forEach((button) => {
  button.onclick = () => choose(requested + Number(button.dataset.step));
});
stage.addEventListener('keydown', (e) => {
  if (e.metaKey || e.ctrlKey || e.altKey || !(e.target instanceof Element)) return;
  if (!e.target.closest('.dial,.artwork,.faces')) return;
  const target = {
    ArrowLeft: requested - 1,
    ArrowRight: requested + 1,
    Home: 0,
    End: courses.length - 1,
  };
  if (!Object.hasOwn(target, e.key)) return;
  e.preventDefault();
  const next = target[e.key as keyof typeof target];
  if (e.target.closest('.dial'))
    pickers[(next + courses.length) % courses.length].focus({ preventScroll: true });
  void choose(next);
});

const dialog = document.querySelector<HTMLDialogElement>('#enlarge')!;
const enlarged = dialog.querySelector('img')!;
stage.querySelectorAll<HTMLButtonElement>('[data-expand]').forEach((button, i) => {
  button.onclick = () => {
    enlarged.src = photo(courses[i].art);
    enlarged.alt = courses[i].alt;
    dialog.showModal();
  };
});

let start: PointerEvent | undefined;
let dragWidth = 1;
function release() {
  start = undefined;
  art.classList.remove('dragging');
  art.style.removeProperty('--drag');
  art.style.removeProperty('--zoom');
}
art.onpointerdown = (e) => {
  if (!e.isPrimary || e.button !== 0 || (e.target as Element).closest('button,a')) return;
  art.setPointerCapture(e.pointerId);
  dragWidth = art.clientWidth;
  start = e;
};
art.onpointermove = (e) => {
  if (!start || start.pointerId !== e.pointerId || reduced.matches) return;
  const dx = e.clientX - start.clientX;
  if (
    !art.classList.contains('dragging') &&
    (Math.abs(dx) < 5 || Math.abs(dx) < Math.abs(e.clientY - start.clientY))
  )
    return;
  const offset = Math.max(-0.055, Math.min(0.055, (dx * 0.22) / dragWidth));
  art.classList.add('dragging');
  art.style.setProperty('--drag', offset * 100 + '%');
  art.style.setProperty('--zoom', String(1 + 2 * Math.abs(offset)));
};
art.onpointerup = (e) => {
  if (!start || start.pointerId !== e.pointerId) return;
  const dx = e.clientX - start.clientX;
  if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(e.clientY - start.clientY))
    void choose(requested - Math.sign(dx));
  release();
};
art.onlostpointercapture = (e) => {
  if (start?.pointerId === e.pointerId) release();
};
art.onpointercancel = (e) => {
  if (start?.pointerId === e.pointerId) release();
};
update();
window.addEventListener('pageshow', update);
