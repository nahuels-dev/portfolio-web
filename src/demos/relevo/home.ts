import { suggestion, tones, tickets } from './data';
import { workspace, save, sourceText, getStatus, onResume } from './session';
import { arrive } from './motion';

const buttons = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-tone]'));
const reply = document.querySelector<HTMLElement>('.reply')!;
const variants = document.querySelectorAll<HTMLElement>('.tone-size');

function updateTone() {
  const selected = tones.indexOf(workspace.tone);
  reply.textContent = variants[selected].textContent;
  buttons.forEach((b, i) => b.setAttribute('aria-pressed', String(i === selected)));
}
function refresh() {
  const policy = sourceText(tickets[0]);
  variants.forEach((item, i) => (item.textContent = suggestion(policy, tones[i])));
  updateTone();
  tickets.forEach((t) => {
    const label = document.querySelector(`[data-status="${t.id}"]`);
    if (label) label.textContent = getStatus(t);
  });
}
buttons.forEach((button, i) => {
  button.addEventListener('click', () => {
    if (workspace.tone === tones[i]) return;
    workspace.tone = tones[i];
    save();
    updateTone();
    arrive(reply, 0, -7);
  });
});
refresh();
onResume(refresh);

const observer = new IntersectionObserver(
  (entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      observer.unobserve(entry.target);
      const panel = entry.target;
      panel.classList.add('visible');
      if (panel.matches('.live'))
        panel.querySelectorAll('a').forEach((link, i) => arrive(link, i * 75, -9));
      if (panel.matches('.preview')) {
        arrive(panel.querySelector<HTMLElement>('.question')!, 0, 10);
        arrive(reply, 160, -10);
      }
    }
  },
  { rootMargin: '0px 0px 38px' },
);
document.querySelectorAll('.gesture,.live,.pass,.human,.preview').forEach((panel) => {
  if (panel.getBoundingClientRect().top < innerHeight) panel.classList.add('visible');
  else observer.observe(panel);
});
