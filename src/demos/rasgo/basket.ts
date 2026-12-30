import { products, image, money, type Garment } from './data';
type Line = { id: string; size: string; quantity: number };
const basket = document.querySelector<HTMLDialogElement>('.basket')!;
const storage = basket.querySelector<HTMLElement>('.storage')!;
const receipt = basket.querySelector<HTMLElement>('#receipt')!;
const lines = basket.querySelector('#lines')!;
const template = basket.querySelector<HTMLTemplateElement>('#line-template')!;
const key = 'rasgo.bag.v1';
function read(): Line[] {
  try {
    const saved = JSON.parse(localStorage.getItem(key) ?? '[]');
    return saved.filter(
      (line: Line) =>
        products.find((item) => item.id === line.id)?.sizes.includes(line.size) &&
        Number.isSafeInteger(line.quantity) &&
        line.quantity > 0,
    );
  } catch {
    storage.hidden = false;
    return [];
  }
}
let bag = read();
function itemFor(line: Line) {
  return products.find((item) => item.id === line.id)!;
}
function total() {
  const cost = Number(basket.querySelector<HTMLInputElement>('input:checked')!.value);
  const amount = bag.reduce((sum, line) => sum + itemFor(line).price * line.quantity, cost);
  basket.querySelector('.total strong')!.textContent = money(amount);
  return amount;
}
function render(message = 'Tu bolsa está vacía.') {
  const empty = !bag.length;
  const count = bag.reduce((sum, line) => sum + line.quantity, 0);
  document.querySelectorAll('[data-count]').forEach((node) => (node.textContent = String(count)));
  basket.querySelector<HTMLElement>('#empty-link')!.hidden = !empty;
  basket.querySelector<HTMLElement>('#purchase')!.hidden = empty;
  receipt.hidden = !empty;
  receipt.textContent = message;
  // Reuse the focused row when changing quantity. Removing and recreating
  // every button would also reset keyboard focus and the drawer scroll.
  const previous = new Map(
    Array.from(lines.querySelectorAll<HTMLElement>('.line'), (row) => [row.dataset.key!, row]),
  );
  const focused = document.activeElement;
  const focusedRow = focused?.closest('.line');
  const position = focusedRow ? Array.from(lines.children).indexOf(focusedRow) : -1;
  for (const line of bag) {
    const item = itemFor(line);
    const id = item.id + '-' + line.size;
    const existing = previous.get(id);
    const row = existing ?? (template.content.firstElementChild!.cloneNode(true) as HTMLElement);
    previous.delete(id);
    row.dataset.key = id;
    if (!existing) row.querySelector('img')!.src = image(item.id, true);
    row.querySelector('strong')!.textContent = item.name;
    row.querySelector('p')!.textContent = 'Talle ' + line.size;
    row.querySelector('span')!.textContent = String(line.quantity);
    row.querySelector('b')!.textContent = money(item.price * line.quantity);
    row.querySelectorAll('button').forEach((button, i) => {
      button.setAttribute(
        'aria-label',
        ['Restar', 'Sumar', 'Quitar'][i] + ' ' + item.name + ' talle ' + line.size,
      );
      button.onclick = () => {
        line.quantity += [-1, 1, -line.quantity][i];
        bag = bag.filter((entry) => entry.quantity > 0);
        save();
      };
    });
    if (!existing) lines.append(row);
  }
  previous.forEach((row) => row.remove());
  if (position >= 0 && !focused?.isConnected && basket.open) {
    const next = lines.children[Math.min(position, lines.children.length - 1)];
    (next?.querySelector('button') ?? basket.querySelector<HTMLElement>('#empty-link')!).focus({
      preventScroll: true,
    });
  }
  total();
}
function save(message?: string) {
  try {
    localStorage.setItem(key, JSON.stringify(bag));
    storage.hidden = true;
  } catch {
    storage.hidden = false;
  }
  render(message);
}
function openBasket(index = 0) {
  basket.showModal();
  basket.scrollTop = 0;
  const row = lines.children[index];
  if (row && row.getBoundingClientRect().bottom > basket.getBoundingClientRect().bottom)
    basket.scrollTop = row.getBoundingClientRect().top - basket.getBoundingClientRect().top - 16;
}
export function add(item: Garment, size: string) {
  const line = bag.find((entry) => entry.id === item.id && entry.size === size);
  if (line) line.quantity++;
  else bag.push({ id: item.id, size, quantity: 1 });
  save();
  openBasket(line ? bag.indexOf(line) : bag.length - 1);
}
basket.querySelectorAll('input').forEach((option) => (option.onchange = total));
basket.querySelector<HTMLButtonElement>('#finish')!.onclick = () => {
  const bill = total();
  bag = [];
  save(
    'Simulación completa por ' +
      money(bill) +
      ' UYU. No se registró un pedido ni se realizó ningún cobro.',
  );
  basket.querySelector<HTMLElement>('#empty-link')!.focus();
};
document.querySelectorAll<HTMLButtonElement>('[data-open-cart]').forEach(
  (button) =>
    (button.onclick = () => {
      render();
      openBasket();
    }),
);
function sync() {
  if (storage.hidden) {
    bag = read();
    render();
  }
}
window.addEventListener('pageshow', (e) => {
  if (e.persisted) sync();
});
window.addEventListener('storage', (e) => {
  if (e.key === key) sync();
});
render();
