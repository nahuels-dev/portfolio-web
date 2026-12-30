import { gsap } from 'gsap';
import { artwork } from './artwork';
import { dayId, giftPath, gifts, illustration, palette, type Gift } from './gifts';

const key = 'chispa-v1';
const root = document.querySelector<HTMLElement>('.chispa')!;
const frost = root.querySelector<HTMLButtonElement>('.weather')!;
const warning = root.querySelector<HTMLElement>('.storage-warning')!;
const motion = matchMedia('(prefers-reduced-motion: no-preference)');
const get = <T extends HTMLElement = HTMLElement>(selector: string) =>
  root.querySelector<T>(selector)!;
const all = <T extends HTMLElement = HTMLElement>(selector: string) =>
  Array.from(root.querySelectorAll<T>(selector));
type State = { snow: boolean; opened: number[]; saved: number[]; offsets: Record<number, number> };

function restore(): State {
  const blank: State = { snow: false, opened: [], saved: [], offsets: {} };
  const valid = (item: number) => Number.isInteger(item) && item >= 1 && item <= gifts.length;
  try {
    const data = JSON.parse(localStorage.getItem(key) || 'null');
    if (!data) return blank;
    blank.snow = data.snow === true;
    for (const field of ['saved', 'opened'] as const) {
      if (Array.isArray(data[field]))
        blank[field] = Array.from(new Set<number>(data[field].filter(valid)));
    }
    for (const { day } of gifts) {
      const offset = data.offsets?.[day];
      if (Number.isInteger(offset) && offset >= 0 && offset <= 4) blank.offsets[day] = offset;
    }
  } catch {
    warning.hidden = false;
  }
  return blank;
}
let state = restore();
const offset = (gift: Gift) => state.offsets[gift.day] ?? 0;
const src = (gift: Gift) =>
  'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(artwork(gift, offset(gift)));
function persist() {
  try {
    localStorage.setItem(key, JSON.stringify(state));
  } catch {
    warning.hidden = false;
  }
  get('[data-amount]').textContent = String(state.saved.length);
}

const paintings = all<HTMLImageElement>('img[data-illustration]');
let flakes: HTMLElement[] = [];
function clearFlakes() {
  if (!flakes.length) return;
  gsap.killTweensOf(flakes);
  flakes.forEach((flake) => flake.remove());
  flakes = [];
}
function atmosphere() {
  root.classList.toggle('frost', state.snow);
  frost.setAttribute('aria-pressed', String(state.snow));
  const coat = state.snow ? 'blanco' : 'cobrizo';
  root
    .querySelector('.fox')
    ?.setAttribute('aria-label', 'Zorro de pelaje ' + coat + ' con bufanda roja y un regalo');
  for (const image of paintings) {
    const path = illustration(Number(image.dataset.illustration), state.snow);
    if (image.getAttribute('src') !== path) image.src = path;
  }
  if (present) {
    const day = Number(present.dataset.day);
    const download = get<HTMLAnchorElement>('.print-file');
    download.href = illustration(day, state.snow);
    download.download = 'chispa-' + dayId(day) + (state.snow ? '-nieve.webp' : '-fuego.webp');
  }
  root.dispatchEvent(new Event('chispa:weather'));
}
frost.onclick = () => {
  clearFlakes();
  state.snow = !state.snow;
  atmosphere();
  persist();
  if (!motion.matches) return;
  const snow = state.snow;
  const height = innerHeight;
  const width = innerWidth;
  flakes = Array.from({ length: width < 700 ? 14 : 24 }, () => {
    const flake = document.createElement('i');
    flake.setAttribute('aria-hidden', 'true');
    flake.className = 'snowflake';
    root.append(flake);
    return flake;
  });
  gsap.fromTo(
    flakes,
    {
      x: () => Math.random() * width,
      y: () => (snow ? -10 : height * 0.92),
      scale: () => 0.4 + Math.random(),
      opacity: 0,
    },
    {
      keyframes: {
        y: [snow ? -10 : height * 0.92, snow ? height * 0.87 : -12],
        xPercent: [0, 440, 90, 610],
        opacity: [0, 0.86, 0.65, 0],
        easeEach: 'sine.inOut',
      },
      stagger: { amount: 0.32 },
      duration: 1.25,
      onComplete: clearFlakes,
    },
  );
};

let unwrappedOnly = false;
const letters = all<HTMLAnchorElement>('.envelope');
const unopened = () => gifts.filter((g) => !state.opened.includes(g.day));
function listCalendar() {
  const count = unopened().length;
  letters.forEach((link, i) => {
    const gift = gifts[i];
    const opened = state.opened.includes(gift.day);
    const image = link.querySelector<HTMLImageElement>('.stamp')!;
    link.classList.toggle('open', opened);
    image.hidden = !opened;
    if (opened) image.src = src(gift);
    link.setAttribute(
      'aria-label',
      opened ? 'Día ' + gift.day + ', ' + gift.name + ', abierto' : 'Abrir el día ' + gift.day,
    );
    link.hidden = unwrappedOnly && opened;
  });
  get('#remaining').textContent = String(count);
  get('#tally').textContent =
    'Abriste ' + (gifts.length - count) + ' de ' + gifts.length + ' regalos.';
  get('.all-open').hidden = !(unwrappedOnly && !count);
  get('#all-days').setAttribute('aria-pressed', String(!unwrappedOnly));
  get('#closed-days').setAttribute('aria-pressed', String(unwrappedOnly));
}
function shuffle() {
  const fresh = unopened();
  const pool = fresh.length ? fresh : gifts;
  for (const link of all<HTMLAnchorElement>('[data-random]')) {
    link.href = giftPath(pool[Math.floor(Math.random() * pool.length)].day);
  }
}
// Start each move at the on-screen position, even when the previous filter is still settling.
function reflow(items: HTMLElement[], render: () => void) {
  if (!motion.matches) return render();
  const before = items.map((item) => item.getBoundingClientRect());
  for (const item of items)
    item
      .getAnimations()
      .filter((a) => a.id === 'reflow')
      .forEach((a) => a.cancel());
  render();
  const after = items.map((item) => item.getBoundingClientRect());
  after.forEach((rect, i) => {
    if (!rect.width || rect.top > innerHeight || rect.bottom < 0) return;
    const prev = before[i];
    const x = prev.left - rect.left;
    const y = prev.top - rect.top;
    if (prev.width && Math.abs(x) + Math.abs(y) < 1) return;
    const start = prev.width
      ? { transform: `translate(${x}px, ${y}px)` }
      : { opacity: 0, transform: 'translateY(12px) scale(.96)' };
    items[i].animate([start, { transform: 'none', opacity: 1 }], {
      id: 'reflow',
      duration: 350,
      easing: 'cubic-bezier(.2,.8,.22,1)',
    });
  });
}
if (letters.length) {
  [get('#all-days'), get('#closed-days')].forEach((button, i) => {
    button.onclick = () => {
      if (unwrappedOnly === Boolean(i)) return;
      unwrappedOnly = Boolean(i);
      reflow(letters, listCalendar);
    };
  });
}

const kept = all<HTMLElement>('.kept');
function listCollection() {
  get('#loading').hidden = true;
  get('.empty').hidden = state.saved.length > 0;
  kept.forEach((entry, i) => {
    const gift = gifts[i];
    entry.hidden = !state.saved.includes(gift.day);
    if (entry.hidden) return;
    entry.querySelector('img')!.src = src(gift);
    entry.querySelector('button')!.onclick = () => {
      const current = state.saved.indexOf(gift.day);
      state.saved.splice(current, 1);
      persist();
      reflow(kept, listCollection);
      const next = kept.slice(i).find((row) => !row.hidden) ?? kept.find((row) => !row.hidden);
      (next?.querySelector('button') ?? get('.empty a')).focus();
    };
  });
}

const present = root.querySelector<HTMLElement>('.present');
function detail(gift: Gift) {
  const inkStatus = get('#ink-status');
  const save = get<HTMLButtonElement>('#save');
  const img = get<HTMLImageElement>('.wrapper img');
  const download = get<HTMLAnchorElement>('.download');
  const inks = all<HTMLButtonElement>('.pigments button');
  if (!state.opened.includes(gift.day)) {
    state.opened.push(gift.day);
    persist();
  }
  function repaint() {
    const svg = artwork(gift, offset(gift));
    if (download.protocol === 'blob:') URL.revokeObjectURL(download.href);
    download.href = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml;charset=utf-8' }));
    img.src = download.href;
    get<HTMLImageElement>('.gift-mode img').src = download.href;
    palette(gift, offset(gift)).forEach((ink, i) => {
      inks[i].style.setProperty('--pigment', ink);
      inks[i].title = 'Copiar ' + ink;
      inks[i].setAttribute('aria-label', 'Copiar ' + ink);
      inks[i].onclick = async () => {
        try {
          await navigator.clipboard.writeText(ink);
          inkStatus.textContent = ink + ' copiado.';
        } catch {
          inkStatus.textContent = 'Copiá este código manualmente, ' + ink;
        }
      };
    });
  }
  function mark() {
    const saved = state.saved.includes(gift.day);
    save.setAttribute('aria-pressed', String(saved));
    save.textContent = saved ? 'Quitar de colección' : 'Guardar';
  }
  save.onclick = () => {
    if (state.saved.includes(gift.day)) state.saved = state.saved.filter((day) => day !== gift.day);
    else state.saved.push(gift.day);
    persist();
    mark();
  };
  get('#rotate').onclick = () => {
    state.offsets[gift.day] = (offset(gift) + 1) % gift.inks.length;
    persist();
    repaint();
    inkStatus.textContent = 'Tocá un color para copiarlo.';
    if (motion.matches) {
      gsap.to('#rotate svg', {
        rotation: '+=180',
        duration: 0.38,
        ease: 'power2.out',
        overwrite: true,
      });
      gsap.fromTo(
        inks,
        { y: 6 },
        { y: 0, stagger: 0.045, duration: 0.3, clearProps: 'transform', overwrite: true },
      );
    }
  };
  repaint();
  mark();
}

function refresh() {
  get('[data-amount]').textContent = String(state.saved.length);
  atmosphere();
  shuffle();
  if (letters.length) listCalendar();
  if (kept.length) listCollection();
  if (present) detail(gifts[Number(present.dataset.day) - 1]);
  if (root.classList.contains('campaign')) {
    root.dataset.opened = state.opened.join(',');
    root.dispatchEvent(new Event('chispa:progress'));
  }
}
refresh();
if (present) {
  const unwrap = () => present.removeAttribute('data-opening');
  present.addEventListener('change', unwrap, { once: true });
  get('#rotate').addEventListener('click', unwrap, { once: true });
  if (!motion.matches || !root.classList.contains('arrive')) unwrap();
  else {
    // Wait for the paper and the SVG before opening. An early tap takes priority.
    const ready = all<HTMLImageElement>('.gift-frame img').map((image) => image.decode());
    const delay = (ms: number) => new Promise((done) => setTimeout(done, ms));
    Promise.race([Promise.all([delay(400), ...ready]), delay(1050)]).then(unwrap, unwrap);
  }
}
motion.addEventListener('change', () => {
  if (motion.matches) return;
  clearFlakes();
  present?.removeAttribute('data-opening');
  for (const item of [...letters, ...kept]) item.getAnimations().forEach((a) => a.cancel());
  if (present) {
    gsap.killTweensOf('.pigments button, #rotate svg');
    gsap.set('.pigments button, #rotate svg', { clearProps: 'transform' });
  }
});
window.addEventListener('pageshow', (e) => {
  if (e.persisted) {
    state = restore();
    refresh();
  }
});
window.addEventListener('storage', (e) => {
  if (e.key === key) {
    state = restore();
    refresh();
  }
});
