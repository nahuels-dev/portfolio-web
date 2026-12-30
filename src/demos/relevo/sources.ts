import { caseLink, suggestion, tickets } from './data';
import { workspace, sourceText, save } from './session';
import { arrive, focusInView } from './motion';
import { bindSelection } from './selection';

const editor = document.querySelector<HTMLTextAreaElement>('#editor')!;
const saved = document.querySelector<HTMLElement>('#saved')!;
const reply = document.querySelector<HTMLElement>('.reply')!;
const invalid = document.querySelector<HTMLElement>('#invalid')!;
const reset = document.querySelector<HTMLButtonElement>('#undo')!;
const preview = document.querySelector<HTMLElement>('.preview')!;
const question = preview.querySelector<HTMLElement>('.question')!;
const policies = [...document.querySelectorAll<HTMLAnchorElement>('.policies a')];
const edits = new Map<string, string>();
let ticket = tickets[0];

function paint() {
  const text = editor.value.trim();
  invalid.hidden = !!text;
  reply.textContent = text
    ? suggestion(text, workspace.tone)
    : 'Escribí una política para ver la sugerencia.';
  reset.disabled = editor.value === ticket.policy;
  const status =
    sourceText(ticket) === text
      ? 'La fuente se usa en los borradores de esta pestaña.'
      : 'Cambios sin guardar.';
  if (saved.textContent !== status) saved.textContent = status;
}

function change() {
  if (editor.value === sourceText(ticket)) edits.delete(ticket.id);
  else edits.set(ticket.id, editor.value);
  paint();
}

editor.addEventListener('input', change);
reset.addEventListener('click', () => {
  editor.value = ticket.policy;
  change();
  focusInView(editor);
  arrive(reply, 0, -8);
});
editor.form!.addEventListener('submit', (event) => {
  event.preventDefault();
  const value = editor.value.trim();
  if (!value) {
    focusInView(editor);
    return;
  }
  workspace.policies[ticket.id] = value;
  edits.delete(ticket.id);
  save();
  editor.value = value;
  paint();
  saved.textContent = 'Fuente actualizada para los próximos borradores.';
  arrive(saved);
});

bindSelection(policies, 'fuente', (next, reason) => {
  if (reason === 'current') return;
  ticket = next;
  policies.forEach((link, i) => {
    if (tickets[i] === ticket) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });
  document.querySelector<HTMLElement>('#loading')!.hidden = true;
  document.querySelector<HTMLElement>('.sandbox')!.hidden = false;
  question.textContent = ticket.question;
  preview.querySelector('a')!.href = caseLink(ticket);
  editor.value = edits.get(ticket.id) ?? sourceText(ticket);
  editor.scrollTop = 0;
  paint();
  if (reason !== 'restore') {
    arrive(question, 0, 9);
    arrive(reply, 90, -9);
  }
});
