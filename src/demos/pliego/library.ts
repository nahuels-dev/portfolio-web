import { courses, type Plan } from './courses';
export type Draft = Plan & { id: string };
export interface Library {
  bookmarks: string[];
  plans: Draft[];
}
const key = 'pliego.studio.v1';
let timeout = 0;
export function notify(text: string) {
  const notice = document.querySelector<HTMLElement>('.notice')!;
  clearTimeout(timeout);
  notice.textContent = text;
  notice.classList.add('show');
  timeout = window.setTimeout(() => notice.classList.remove('show'), 2900);
}
export function read(): Library {
  try {
    const obj = JSON.parse(localStorage.getItem(key) ?? 'null') as Library | null;
    if (obj && Array.isArray(obj.bookmarks) && Array.isArray(obj.plans)) return obj;
  } catch {
    notify('El almacenamiento local no está disponible.');
  }
  return { bookmarks: [], plans: [] };
}
export function write(data: Library) {
  try {
    localStorage.setItem(key, JSON.stringify(data));
    document.dispatchEvent(new Event('pliego:change'));
    return true;
  } catch {
    notify('El navegador no pudo guardar los cambios.');
    return false;
  }
}
export function sync() {
  const { bookmarks } = read();
  for (const button of document.querySelectorAll<HTMLButtonElement>('[data-save]')) {
    const course = courses.find((c) => c.slug === button.dataset.save)!;
    const saved = bookmarks.includes(course.slug);
    button.setAttribute('aria-pressed', String(saved));
    button.setAttribute(
      'aria-label',
      saved ? 'Quitar ' + course.title + ' de guardados' : 'Guardar ' + course.title,
    );
  }
}
