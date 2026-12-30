// The hidden select owns the value for FormData, persisted drafts and price calculations.
export function connect(
  field: HTMLElement,
  render?: (option: HTMLOptionElement) => Node[],
  minWidth?: number,
) {
  const select = field.querySelector('select')!;
  const trigger = field.querySelector<HTMLButtonElement>('button[role=combobox]')!;
  const label = trigger.querySelector('span')!;
  const list = field.querySelector<HTMLElement>('[role=listbox]')!;
  let items: HTMLElement[] = [];
  const dialog = field.closest('dialog');
  if (!('showPopover' in HTMLElement.prototype)) (dialog ?? document.body).append(list);

  let active = 0;
  let search = '';
  let lastKey = 0;

  function sync() {
    if (!select.options.length) return;
    if (select.selectedIndex < 0) select.selectedIndex = 0;
    const option = select.selectedOptions[0];
    if (render) label.replaceChildren(...render(option));
    else label.textContent = option.label;
    items.forEach((item, index) =>
      item.setAttribute('aria-selected', String(index === select.selectedIndex)),
    );
  }
  function highlight(index: number) {
    active = index;
    const item = items[index];
    items.forEach((entry) => entry.toggleAttribute('data-active', entry === item));
    trigger.setAttribute('aria-activedescendant', item.id);
    if (item.offsetTop < list.scrollTop) list.scrollTop = item.offsetTop;
    if (item.offsetTop + item.offsetHeight > list.scrollTop + list.clientHeight)
      list.scrollTop = item.offsetTop + item.offsetHeight - list.clientHeight;
  }
  function place() {
    const rect = trigger.getBoundingClientRect();
    const viewport = window.visualViewport;
    const top = viewport?.offsetTop ?? 0;
    const bottom = top + (viewport?.height ?? innerHeight);
    const left = viewport?.offsetLeft ?? 0;
    const width = viewport?.width ?? document.documentElement.clientWidth;
    if (rect.bottom < top || rect.top > bottom) return close();
    const panel = Math.min(
      width - 16,
      Math.max(rect.width, minWidth ?? (field.dataset.brand === 'kairo' ? 258 : 166)),
    );
    list.style.width = panel + 'px';
    list.style.left = Math.max(left + 8, Math.min(rect.left, left + width - panel - 8)) + 'px';
    const above = rect.top - top - 14;
    const below = bottom - rect.bottom - 14;
    const flip = below < list.scrollHeight + 2 && above > below;
    list.classList.toggle('above', flip);
    list.style.maxHeight = Math.max(0, flip ? above : below) + 'px';
    list.style.top = (flip ? rect.top - list.offsetHeight - 6 : rect.bottom + 6) + 'px';
  }
  function outside(e: Event) {
    const target = e.target as Node;
    if (!field.contains(target) && !list.contains(target)) close();
  }
  function open() {
    sync();
    trigger.focus({ preventScroll: true });
    trigger.setAttribute('aria-expanded', 'true');
    list.hidden = false;
    list.showPopover?.();
    place();
    highlight(select.selectedIndex);
    document.addEventListener('pointerdown', outside, true);
    document.addEventListener('focusin', outside);
    window.addEventListener('resize', place);
    window.addEventListener('scroll', place, { passive: true });
    window.visualViewport?.addEventListener('resize', place);
    dialog?.addEventListener('scroll', place, { passive: true });
  }
  function close() {
    if (list.hidden) return;
    trigger.setAttribute('aria-expanded', 'false');
    trigger.removeAttribute('aria-activedescendant');
    list.hidePopover?.();
    list.hidden = true;
    search = '';
    document.removeEventListener('pointerdown', outside, true);
    document.removeEventListener('focusin', outside);
    window.removeEventListener('resize', place);
    window.removeEventListener('scroll', place);
    window.visualViewport?.removeEventListener('resize', place);
    dialog?.removeEventListener('scroll', place);
  }
  function choose(index: number) {
    close();
    if (index === select.selectedIndex) return;
    select.selectedIndex = index;
    select.dispatchEvent(new Event('input', { bubbles: true }));
    select.dispatchEvent(new Event('change', { bubbles: true }));
  }
  trigger.onclick = () => (list.hidden ? open() : close());
  list.onmousedown = (e) => e.preventDefault();
  function refresh() {
    items = Array.from(list.querySelectorAll<HTMLElement>('[role=option]'));
    items.forEach((item, index) => {
      item.onpointermove = (e) => {
        if (e.pointerType === 'mouse' && active !== index) highlight(index);
      };
      item.onclick = () => {
        choose(index);
        trigger.focus({ preventScroll: true });
      };
    });
    sync();
  }
  trigger.onkeydown = (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const key = e.key;
    if (key === 'Tab') {
      if (!list.hidden) choose(active);
      return;
    }
    if (key === 'Escape' && !list.hidden) {
      e.preventDefault();
      close();
      return;
    }
    if (key === 'Enter' || key === ' ') {
      e.preventDefault();
      return list.hidden ? open() : choose(active);
    }
    if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(key) && key.length !== 1) return;
    e.preventDefault();
    if (list.hidden) open();
    if (key === 'ArrowDown') return highlight(Math.min(items.length - 1, active + 1));
    if (key === 'ArrowUp') return highlight(Math.max(0, active - 1));
    if (key === 'Home') return highlight(0);
    if (key === 'End') return highlight(items.length - 1);
    const letter = key.toLowerCase();
    if (e.timeStamp - lastKey > 700 || search === letter) search = '';
    search += letter;
    lastKey = e.timeStamp;
    const offset = search.length === 1 ? active + 1 : active;
    for (let i = 0; i < items.length; i++) {
      const index = (offset + i) % items.length;
      if (select.options[index].label.toLowerCase().startsWith(search)) return highlight(index);
    }
  };
  dialog?.addEventListener('close', close);
  select.addEventListener('change', sync);
  select.form?.addEventListener('reset', () => queueMicrotask(sync));
  // Some forms restore their values in a later module or after bfcache navigation.
  document.addEventListener('DOMContentLoaded', sync);
  window.addEventListener('pageshow', () => requestAnimationFrame(sync));
  window.addEventListener('pagehide', close);
  refresh();
  return refresh;
}
