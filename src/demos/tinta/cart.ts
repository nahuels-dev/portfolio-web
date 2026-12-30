import { gsap, get, all, reduced } from './motion';
import { prints, sizes, money, photo, type Item, type Print } from './data';
const drawer = get<HTMLDialogElement>('.drawer');
const key = 'tinta.cart.v1';
function readCart(): Item[] {
  try {
    const data = JSON.parse(localStorage.getItem(key) ?? '[]');
    return data.flatMap((item: Item) => {
      const print = prints.find((p) => p.id === item.print.id);
      if (
        !print ||
        !Number.isInteger(item.size) ||
        !sizes[item.size] ||
        !Number.isSafeInteger(item.quantity) ||
        item.quantity < 1
      )
        return [];
      return [{ ...item, print }];
    });
  } catch {
    return [];
  }
}
let cart = readCart();
function refreshCart(done = false) {
  const container = get('#items');
  container.replaceChildren();
  const count = cart.reduce((sum, i) => sum + i.quantity, 0);
  all('[data-count]').forEach((el) => (el.textContent = String(count)));
  get('#status').textContent = done
    ? '¡Compra simulada! No se realizó ningún cobro.'
    : 'Tu bolsa está vacía. Elegí una lámina para empezar.';
  get('#status').hidden = count > 0;
  get('#checkout').hidden = count === 0;
  get('.total strong').textContent = money(
    cart.reduce((sum, i) => sum + i.quantity * sizes[i.size].price, 0),
  );
  for (const item of cart) {
    const row = get<HTMLTemplateElement>('#line').content.cloneNode(true) as DocumentFragment;
    row.querySelector('img')!.src = photo(item.print);
    row.querySelector('strong')!.textContent = item.print.name;
    row.querySelector('small')!.textContent = sizes[item.size].label;
    row.querySelector('.quantity span')!.textContent = String(item.quantity);
    row.querySelector('article > div:last-child span')!.textContent = money(
      sizes[item.size].price * item.quantity,
    );
    row.querySelectorAll('button').forEach((button, index) => {
      button.setAttribute('aria-label', ['Restar ', 'Sumar ', 'Quitar '][index] + item.print.name);
      button.onclick = () => {
        item.quantity += [-1, 1, -item.quantity][index];
        cart = cart.filter((i) => i.quantity > 0);
        save();
        const newIndex = cart.indexOf(item);
        (newIndex < 0
          ? get('.drawer .close')
          : all('#items article')[newIndex].querySelectorAll('button')[index]
        ).focus();
      };
    });
    container.append(row);
  }
}
function save(done = false) {
  try {
    localStorage.setItem(
      key,
      JSON.stringify(cart.map(({ print, ...item }) => ({ ...item, print: { id: print.id } }))),
    );
  } catch {
    /* Storage may be disabled. */
  }
  refreshCart(done);
}
function add(print: Print, format: number) {
  const entry = cart.find((i) => i.print.id === print.id && i.size === format);
  if (entry) entry.quantity++;
  else cart.push({ print, size: format, quantity: 1 });
}
function showBag() {
  refreshCart();
  drawer.showModal();
  if (!reduced.matches)
    gsap.fromTo(
      drawer,
      { xPercent: 100 },
      { xPercent: 0, ease: 'power3.out', duration: 0.54, overwrite: true },
    );
}

export function buy(items: Print[], size: number) {
  items.forEach((item) => add(item, size));
  save();
  showBag();
}
get('#checkout .action').onclick = () => {
  cart = [];
  save(true);
  get('.continue').focus();
};
get('.bag').onclick = showBag;
all('[data-shipping]').forEach(
  (button) => (button.onclick = () => get<HTMLDialogElement>('#shipping').showModal()),
);
refreshCart();

function sync() {
  cart = readCart();
  refreshCart();
}
window.addEventListener('pageshow', (event) => {
  if (event.persisted) sync();
});
window.addEventListener('storage', (event) => {
  if (event.key === key) sync();
});
