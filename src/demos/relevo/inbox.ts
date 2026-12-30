import { tickets, sourceLink, type Ticket } from './data';
import { draftFor, sourceText, workspace, save, getStatus } from './session';
import { arrive, focusInView } from './motion';
import { bindSelection } from './selection';

const get = <T extends HTMLElement = HTMLElement>(query: string) =>
  document.querySelector<T>(query)!;
const links = Array.from(document.querySelectorAll<HTMLAnchorElement>('[data-ticket]'));
const filter = get('#count').parentElement!;
const respond = get<HTMLFormElement>('#respond');
const result = get('#result');
const draft = get<HTMLTextAreaElement>('#draft');
const note = get<HTMLTextAreaElement>('#note');
const dialog = get<HTMLDialogElement>('#handoff');
const restoreDraft = get<HTMLButtonElement>('#restore-draft');
const stacked = matchMedia('(max-width: 720px)');
let ticket = tickets[0];

function filterList() {
  const only = filter.getAttribute('aria-pressed') === 'true';
  let pending = 0;
  links.forEach((link, i) => {
    const status = getStatus(tickets[i]);
    link.querySelector('span')!.textContent = status;
    if (status === 'Pendiente') pending++;
    link.hidden = only && status !== 'Pendiente';
    if (tickets[i].id === ticket.id) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });
  get('#count').textContent = String(pending);
  get('#empty').hidden = !only || pending > 0;
  const hidden = only && getStatus(ticket) !== 'Pendiente';
  get('#case').hidden = hidden;
  get('#choose').hidden = !hidden;
  get('#choose').textContent = pending
    ? 'Seleccioná una consulta para ver sus mensajes.'
    : 'Bandeja al día. Podés reabrir un caso desde la lista completa.';
}

function display(next: Ticket) {
  ticket = next;
  get('#loading').hidden = true;
  get('#subject').textContent = ticket.title;
  get('.question').textContent = ticket.question;
  get('#policy').textContent = sourceText(ticket);
  const source = get<HTMLAnchorElement>('#source');
  source.href = sourceLink(ticket);
  source.textContent = 'Fuente · ' + ticket.source;
  const entry = workspace.cases[ticket.id];
  respond.hidden = !!entry;
  result.hidden = !entry;
  get('#invalid').hidden = true;
  if (entry) {
    const handed = entry.status === 'Derivada';
    get('#state').textContent = handed
      ? 'Nota para ' + ticket.team
      : 'Respuesta enviada en la demo';
    get('.reply').textContent = entry.text;
    get('#notice').textContent = handed
      ? 'El equipo recibe la nota y la pregunta original en esta simulación.'
      : 'El mensaje quedó registrado solo en esta pestaña.';
  } else {
    draft.value = workspace.drafts[ticket.id] ?? draftFor(ticket);
    draft.scrollTop = 0;
    showDraftStatus();
  }
  filterList();
}
function showDraftStatus() {
  const edited = draft.value !== draftFor(ticket);
  restoreDraft.hidden = !edited;
  const label = edited ? 'Editada' : workspace.tone;
  if (get('#tone').textContent !== label) get('#tone').textContent = label;
}
function complete(status: 'Derivada' | 'Respondida', text: string) {
  if (workspace.cases[ticket.id]) return;
  workspace.cases[ticket.id] = { status, text };
  delete workspace.drafts[ticket.id];
  save();
  filter.setAttribute('aria-pressed', 'false');
  display(ticket);
  focusInView(get('#reset'));
  arrive(get('#result .reply'), 0, -10);
  arrive(get('#notice'), 70);
}

bindSelection(links, 'caso', (next, reason) => {
  if (reason !== 'current') {
    if (dialog.open) dialog.close();
    if (getStatus(next) !== 'Pendiente') filter.setAttribute('aria-pressed', 'false');
    display(next);
    if (reason !== 'restore') {
      arrive(get('.question'), 0, 10);
      arrive(get('.evidence'), 55);
      arrive(respond.hidden ? result : respond, 105);
    }
  }
  if (stacked.matches && (reason === 'current' || reason === 'select')) {
    get('#subject').focus({ preventScroll: true });
    get('.thread').scrollIntoView({ block: 'start' });
  }
});
filter.addEventListener('click', () => {
  const wasHidden = get('#case').hidden;
  filter.setAttribute('aria-pressed', String(filter.getAttribute('aria-pressed') !== 'true'));
  filterList();
  if (wasHidden !== get('#case').hidden) arrive(get(wasHidden ? '#case' : '#choose'));
});
draft.addEventListener('input', () => {
  get('#invalid').hidden = true;
  if (draft.value === draftFor(ticket)) delete workspace.drafts[ticket.id];
  else workspace.drafts[ticket.id] = draft.value;
  showDraftStatus();
  save();
});
restoreDraft.addEventListener('click', () => {
  draft.value = draftFor(ticket);
  draft.dispatchEvent(new Event('input'));
  focusInView(draft);
  arrive(get('#tone'));
});
respond.addEventListener('submit', (event) => {
  event.preventDefault();
  if (!draft.value.trim()) {
    get('#invalid').hidden = false;
    focusInView(draft);
    return;
  }
  complete('Respondida', draft.value.trim());
});
get('#pass').addEventListener('click', () => {
  if (dialog.open || respond.hidden) return;
  get('#team').textContent = ticket.team;
  note.value = '';
  get('#invalid-note').hidden = true;
  dialog.showModal();
  arrive(dialog);
});
note.addEventListener('input', () => (get('#invalid-note').hidden = true));
dialog.querySelector('form')!.addEventListener('submit', (event) => {
  event.preventDefault();
  if (!dialog.open) return;
  if (!note.value.trim()) {
    get('#invalid-note').hidden = false;
    note.focus();
    return;
  }
  dialog.close();
  complete('Derivada', note.value.trim());
});
get('#reset').addEventListener('click', () => {
  const entry = workspace.cases[ticket.id];
  if (!entry) return;
  if (entry.status === 'Respondida' && entry.text !== draftFor(ticket))
    workspace.drafts[ticket.id] = entry.text;
  delete workspace.cases[ticket.id];
  save();
  display(ticket);
  focusInView(draft);
  arrive(respond);
});
