const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const transitions = new Map<HTMLElement, Animation>();

function finishAll() {
  for (const animation of transitions.values()) animation.cancel();
  transitions.clear();
}
reduced.addEventListener('change', finishAll);
window.addEventListener('pagehide', finishAll);

// El estado nuevo ya está en el DOM. Interrumpir la entrada nunca descarta texto
// ni deja una opacidad o una posición intermedia al cambiar rápido de caso.
export function arrive(element: HTMLElement, delay = 0, x = 0) {
  const previous = transitions.get(element);
  previous?.cancel();
  transitions.delete(element);
  if (reduced.matches || !element.getClientRects().length) return;
  const animation = element.animate(
    [
      { opacity: previous ? 0.8 : 0.35, translate: x ? x + 'px 0' : '0 9px' },
      { opacity: 1, translate: '0 0' },
    ],
    {
      duration: previous ? 175 : 340,
      delay: previous ? 0 : delay,
      fill: 'backwards',
      easing: 'cubic-bezier(.18,.72,.14,1)',
    },
  );
  transitions.set(element, animation);
  animation.onfinish = () => {
    if (transitions.get(element) === animation) transitions.delete(element);
  };
}

export function focusInView(element: HTMLElement) {
  element.focus({ preventScroll: true });
  const box = element.getBoundingClientRect();
  if (box.top < 12 || box.bottom > innerHeight - 12)
    element.scrollIntoView({ block: 'nearest', behavior: reduced.matches ? 'instant' : 'smooth' });
}
