import { gsap } from 'gsap';
import { colors, sizes, pairPrice, money } from './catalog';

type Entry = { color: number; size: number; qty: number };
const storage = 'kairo.bag.v1';
const cart = document.querySelector<HTMLDialogElement>('#cart')!;
const bag = document.querySelector<HTMLButtonElement>('.bag')!;
const form = document.querySelector<HTMLFormElement>('#buy')!;
const items = document.querySelector('#lines')!;
const lines = document.querySelector<HTMLTemplateElement>('#bag-item')!;
const empty = document.querySelector<HTMLElement>('#empty')!;
const shipping = form.querySelector('select')!;
const close = cart.querySelector<HTMLButtonElement>('.close')!;
const canMove = matchMedia('(prefers-reduced-motion: no-preference)');
const maxPerSize = 10;

function read(): Entry[] {
  try {
    const list = JSON.parse(localStorage.getItem(storage) || '[]');
    return list.filter(
      (row: Entry) =>
        Number.isInteger(row.color) &&
        colors[row.color] &&
        sizes.includes(row.size) &&
        Number.isInteger(row.qty) &&
        row.qty > 0 &&
        row.qty <= maxPerSize,
    );
  } catch {
    return [];
  }
}

let basket = read();
function total() {
  const subtotal = basket.reduce((sum, row) => sum + row.qty * pairPrice, 0);
  form.querySelector('#sum')!.textContent = money(subtotal + Number(shipping.value));
}

function paint(complete = false) {
  items.replaceChildren();
  const count = basket.reduce((sum, row) => sum + row.qty, 0);
  bag.querySelector('span')!.textContent = String(count);
  bag.setAttribute('aria-label', 'Ver bolsa (' + count + ')');
  empty.hidden = count > 0;
  empty.querySelector('p')!.textContent = complete
    ? 'Compra simulada. No hicimos ningún cobro.'
    : 'Todavía no elegiste tu par.';
  form.hidden = !count;
  for (const item of basket) {
    const row = lines.content.cloneNode(true) as DocumentFragment;
    const color = colors[item.color];
    const name = color.name + ' · Talle ' + item.size;
    row.querySelector('img')!.src = color.src;
    row.querySelector('p')!.textContent = name;
    row.querySelector('span')!.textContent = String(item.qty);
    row.querySelector('strong')!.textContent = money(item.qty * pairPrice);
    row.querySelectorAll('button').forEach((button, i) => {
      button.setAttribute('aria-label', (i ? 'Sumar ' : 'Restar ') + name);
      button.disabled = i === 1 && item.qty === maxPerSize;
      button.onclick = () => {
        const idx = basket.indexOf(item);
        item.qty += i === 1 ? 1 : -1;
        if (!item.qty) basket.splice(idx, 1);
        save();
        const buttons = items.children[idx]?.querySelectorAll('button');
        (buttons?.[i] && !buttons[i].disabled ? buttons[i] : (buttons?.[0] ?? close)).focus();
      };
    });
    items.append(row);
  }
  total();
}

function save(complete = false) {
  try {
    localStorage.setItem(storage, JSON.stringify(basket));
  } catch {
    /* La selección sigue disponible en esta página. */
  }
  paint(complete);
}
function show() {
  cart.showModal();
  if (canMove.matches)
    gsap.fromTo(
      cart,
      { xPercent: 100 },
      { xPercent: 0, duration: 0.55, ease: 'power4.out', overwrite: true },
    );
}
export function add(color: number, size: number) {
  const existing = basket.find((row) => row.color === color && row.size === size);
  if (existing) existing.qty = Math.min(maxPerSize, existing.qty + 1);
  else basket.push({ color, size, qty: 1 });
  save();
  show();
}
paint();
window.addEventListener('pageshow', (event) => {
  if (event.persisted) {
    basket = read();
    paint();
  }
});
window.addEventListener('storage', (event) => {
  if (event.key === storage) {
    basket = read();
    paint();
  }
});
bag.onclick = show;
shipping.onchange = total;
cart.onclick = (e) => {
  if (e.target === cart && e.clientX < cart.getBoundingClientRect().left) cart.close();
};
close.onclick = () => cart.close();
form.onsubmit = (e) => {
  e.preventDefault();
  if (!basket.length) return;
  basket = [];
  form.reset();
  save(true);
  close.focus();
  if (canMove.matches)
    gsap.fromTo(empty, { y: 18, opacity: 0 }, { y: 0, opacity: 1, duration: 0.4 });
};
