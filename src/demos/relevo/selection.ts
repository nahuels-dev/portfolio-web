import { tickets, type Ticket } from './data';
import { onResume } from './session';

export function bindSelection(
  links: HTMLAnchorElement[],
  field: 'caso' | 'fuente',
  render: (ticket: Ticket, reason: 'initial' | 'select' | 'restore' | 'current') => void,
) {
  function read() {
    const value = new URLSearchParams(location.search).get(field);
    return tickets.find((ticket) => ticket.id === value) ?? tickets[0];
  }
  let active = read();
  links.forEach((link, index) => {
    link.addEventListener('click', (event) => {
      if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey)
        return;
      event.preventDefault();
      if (active === tickets[index]) {
        render(active, 'current');
        return;
      }
      active = tickets[index];
      history.pushState(null, '', link.href);
      render(active, 'select');
    });
  });
  window.addEventListener('popstate', () => {
    const selection = read();
    if (active === selection) return;
    active = selection;
    render(active, 'restore');
  });
  onResume(() => {
    active = read();
    render(active, 'restore');
  });
  render(active, 'initial');
}
