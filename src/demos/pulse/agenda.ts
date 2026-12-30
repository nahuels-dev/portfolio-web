import { shows, type Show } from './program';

const key = 'pulse.agenda.2027';
const selections = new Set<string>();
const message = document.querySelector<HTMLElement>('.feedback')!;
const saveButtons = document.querySelectorAll<HTMLButtonElement>('[data-save]');
const itinerary = document.querySelector<HTMLElement>('[data-itinerary]');
let timeout = 0;

function announce(text: string) {
  clearTimeout(timeout);
  message.textContent = text;
  message.classList.add('active');
  timeout = window.setTimeout(() => message.classList.remove('active'), 3000);
}

function restore() {
  try {
    const stored: unknown = JSON.parse(localStorage.getItem(key) ?? '[]');
    selections.clear();
    if (Array.isArray(stored))
      for (const show of shows) if (stored.includes(show.id)) selections.add(show.id);
  } catch {
    announce('El almacenamiento local no está disponible en este navegador.');
  }
  render();
}

const selected = () => shows.filter((show) => selections.has(show.id));

function render() {
  document.querySelector<HTMLElement>('[data-count]')!.textContent = String(selections.size);
  for (const button of saveButtons) {
    const show = shows.find((s) => s.id === button.dataset.save)!;
    const isSaved = selections.has(show.id);
    button.setAttribute('aria-pressed', String(isSaved));
    button.setAttribute(
      'aria-label',
      isSaved
        ? 'Quitar a ' + show.name + ' de mi agenda'
        : 'Guardar a ' + show.name + ' en mi agenda',
    );
    const label = button.querySelector('span');
    if (label) label.textContent = isSaved ? 'Quitar de mi agenda' : 'Guardar en mi agenda';
  }
  if (!itinerary) return;
  const list = selected();
  itinerary.hidden = !list.length;
  document.querySelector<HTMLElement>('[data-empty]')!.hidden = !!list.length;
  document.querySelector<HTMLElement>('[data-summary]')!.textContent =
    list.length === 1 ? 'Tenés un show guardado.' : 'Tenés ' + list.length + ' shows guardados.';
  for (const section of itinerary.querySelectorAll<HTMLElement>('[data-group]')) {
    section.hidden = !list.some((show) => show.day.id === section.dataset.group);
  }
  for (const entry of itinerary.querySelectorAll<HTMLElement>('[data-entry]')) {
    const show = list.find((s) => s.id === entry.dataset.entry);
    entry.hidden = !show;
    if (!show) continue;
    const overlap = list.find(
      (s) => s !== show && s.day === show.day && s.start < show.end && s.end > show.start,
    );
    entry.querySelector<HTMLElement>('[data-conflict]')!.textContent = overlap
      ? 'Se superpone con ' + overlap.name
      : '';
  }
}

for (const button of saveButtons) {
  button.onclick = () => {
    const id = button.dataset.save!;
    const show = shows.find((s) => s.id === id)!;
    const added = !selections.delete(id);
    if (added) selections.add(id);
    const shouldMoveFocus = button.closest('.entry,.suggestions');
    render();
    if (shouldMoveFocus) {
      document
        .querySelector<HTMLElement>(
          '.entry:not([hidden]) button, [data-empty]:not([hidden]) button',
        )
        ?.focus({ preventScroll: true });
    }
    try {
      localStorage.setItem(key, JSON.stringify([...selections]));
      announce(show.name + (added ? ' se agregó a tu agenda' : ' se quitó de tu agenda'));
    } catch {
      announce('Tu selección se perderá cuando salgas de esta página.');
    }
  };
}
restore();
window.addEventListener('pageshow', (event) => {
  if (event.persisted) restore();
});
window.addEventListener('storage', (event) => {
  if (event.key === key || !event.key) restore();
});

// Midnight belongs to the following date. Compute both ends relative to local festival midnight.
const icsDate = (date: Date) =>
  date
    .toISOString()
    .replace(/[-:]/g, '')
    .replace(/\.\d+Z$/, 'Z');
function eventLines(show: Show, now: string) {
  const start = Date.parse(show.day.date + 'T00:00:00-03:00');
  return [
    'BEGIN:VEVENT',
    'UID:' + show.id + '-2027@pulse.invalid',
    'DTSTAMP:' + now,
    'DTSTART:' + icsDate(new Date(start + show.start * 60000)),
    'DTEND:' + icsDate(new Date(start + show.end * 60000)),
    'SUMMARY:Pulse (demo) · ' + show.name,
    'LOCATION:Escenario ' + show.stage + ' · Punta Brava',
    'END:VEVENT',
  ];
}
document.getElementById('calendar')?.addEventListener('click', () => {
  const now = icsDate(new Date());
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Pulse//Agenda Demo//ES',
    ...selected().flatMap((show) => eventLines(show, now)),
    'END:VCALENDAR',
    '',
  ];
  const file = new Blob([lines.join('\r\n')], { type: 'text/calendar;charset=utf-8' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(file);
  a.download = 'pulse-2027.ics';
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
});
