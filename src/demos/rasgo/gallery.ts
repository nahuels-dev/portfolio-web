// A shared two-layer wipe. Keep the last image painted until the next has decoded.
type GalleryOptions = {
  viewport: HTMLElement;
  frames: HTMLElement[];
  axis?: 'x' | 'y';
  select: (index: number, direction: number) => void;
  tap?: (event: PointerEvent, index: number) => void;
};
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
export function gallery({ viewport, frames, axis = 'x', select, tap }: GalleryOptions) {
  const status = viewport.querySelector<HTMLElement>('[role="status"]')!;
  const count = frames.length;
  let current = 0;
  let requested = 0;
  let revision = 0;
  let transition: Animation | undefined;
  function settle() {
    transition?.cancel();
    transition = undefined;
    for (const frame of frames) frame.removeAttribute('data-outgoing');
  }
  reduced.addEventListener('change', settle);
  async function show(index: number, direction = Math.sign(index - requested)) {
    if (index === requested) return;
    const sequence = ++revision;
    requested = index;
    status.textContent = '';
    if (index === current) {
      viewport.removeAttribute('aria-busy');
      return;
    }
    const incoming = frames[index];
    const image = incoming.querySelector('img')!;
    viewport.setAttribute('aria-busy', 'true');
    image.loading = 'eager';
    try {
      await image.decode();
    } catch {
      if (sequence !== revision) return;
      if (!image.naturalWidth) {
        requested = current;
        viewport.removeAttribute('aria-busy');
        status.textContent = 'No se pudo cargar la foto. Volvé a intentarlo.';
        return;
      }
    }
    if (sequence !== revision) return;
    if (transition) {
      transition.playbackRate = 4;
      await transition.finished.catch(() => {});
      if (sequence !== revision) return;
    }
    settle();
    const previous = frames[current];
    previous.setAttribute('aria-hidden', 'true');
    incoming.setAttribute('aria-hidden', 'false');
    current = index;
    select(index, direction);
    viewport.removeAttribute('aria-busy');
    if (reduced.matches) return;
    previous.setAttribute('data-outgoing', '');
    const start =
      axis === 'x'
        ? direction > 0
          ? 'inset(0 0 0 100%)'
          : 'inset(0 100% 0 0)'
        : direction > 0
          ? 'inset(0 0 100% 0)'
          : 'inset(100% 0 0 0)';
    const wipe = incoming.animate([{ clipPath: start }, { clipPath: 'inset(0% 0% 0% 0%)' }], {
      duration: 440,
      easing: 'cubic-bezier(.55,.01,.22,1)',
    });
    transition = wipe;
    wipe.onfinish = () => {
      if (transition === wipe) settle();
    };
  }
  const step = (by: number) => show((requested + by + count) % count, by);
  let gesture: { id: number; x: number; y: number } | undefined;
  viewport.addEventListener('pointerdown', (e) => {
    if (!e.isPrimary || e.button !== 0) return;
    gesture = { id: e.pointerId, x: e.clientX, y: e.clientY };
    viewport.setPointerCapture(e.pointerId);
  });
  viewport.addEventListener('pointerup', (e) => {
    if (!gesture || gesture.id !== e.pointerId) return;
    const dx = e.clientX - gesture.x;
    const dy = e.clientY - gesture.y;
    gesture = undefined;
    if (Math.abs(dx) > Math.max(38, Math.abs(dy) * 1.3)) void step(dx < 0 ? 1 : -1);
    else if (Math.hypot(dx, dy) < 9) tap?.(e, current);
  });
  viewport.addEventListener('lostpointercapture', () => (gesture = undefined));
  return { show, step };
}
