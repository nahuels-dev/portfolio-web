import { suggestion, tones, statuses, type Ticket, type Tone } from './data';

interface Resolution {
  status: 'Respondida' | 'Derivada';
  text: string;
}
interface Workspace {
  tone: Tone;
  cases: Record<string, Resolution>;
  drafts: Record<string, string>;
  policies: Record<string, string>;
}

const key = 'relevo-sesion-1';
const warning = document.querySelector<HTMLElement>('#storage-warning')!;
function load(): Workspace {
  try {
    const saved = sessionStorage.getItem(key);
    if (saved) {
      const data = JSON.parse(saved) as Workspace;
      if (tones.includes(data.tone) && data.cases && data.policies)
        return { ...data, drafts: data.drafts ?? {} };
    }
  } catch {
    warning.hidden = false;
  }
  return { tone: 'Cercano', cases: {}, policies: {}, drafts: {} };
}
export const workspace = load();
export function save() {
  try {
    sessionStorage.setItem(key, JSON.stringify(workspace));
    warning.hidden = true;
  } catch {
    warning.hidden = false;
  }
}
export function sourceText(ticket: Ticket) {
  const policy = workspace.policies[ticket.id];
  return typeof policy === 'string' && policy.trim() ? policy : ticket.policy;
}
export function getStatus(ticket: Ticket) {
  const status = workspace.cases[ticket.id]?.status;
  return statuses.includes(status) ? status : 'Pendiente';
}
export function draftFor(ticket: Ticket) {
  return suggestion(sourceText(ticket), workspace.tone);
}
export function onResume(render: () => void) {
  window.addEventListener('pageshow', (event) => {
    if (!event.persisted) return;
    Object.assign(workspace, load());
    render();
  });
}
