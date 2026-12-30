import { gsap } from 'gsap';
import { dayId, gifts, giftPath } from './gifts';

export function mountWheel(root: HTMLElement) {
  const wheel = root.querySelector<HTMLElement>('.wheel')!;
  const track = wheel.querySelector<HTMLElement>('.turntable')!;
  const cards = [...track.querySelectorAll<HTMLAnchorElement>('.postcard')];
  const open = wheel.querySelector<HTMLAnchorElement>('.unwrap')!;
  const title = wheel.querySelector('h3')!;
  const type = wheel.querySelector('.day-type')!;
  const count = wheel.querySelector('.progress-link span')!;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const size = gifts.length;
  const wrap = gsap.utils.wrap(0, size);
  const nearest = gsap.utils.wrap(-size / 2, size / 2);
  const requested = Number(new URLSearchParams(location.search).get('dia'));
  const date = new Date();
  const today = date.getMonth() === 11 && date.getDate() <= size ? date.getDate() : 0;
  let opened = new Set<number>();
  let current = -1;
  let target = 0;
  let width = 0;
  let wheelTimer = 0;
  let frame = 0;
  let drag:
    | {
        id: number;
        x: number;
        y: number;
        start: number;
        last: number;
        time: number;
        velocity: number;
      }
    | undefined;
  let moved = false;
  const state = { angle: 0 };

  function label() {
    const gift = gifts[current];
    const seen = opened.has(gift.day);
    title.textContent = gift.name;
    type.textContent = gift.kind + (seen ? ' · Abierto' : '');
    open.href = giftPath(gift.day);
    open.textContent = seen ? 'Volver a abrir' : 'Abrir regalo';
    open.setAttribute('aria-label', open.textContent + ' · Día ' + dayId(gift.day));
    if (root.dataset.day !== String(gift.day)) {
      root.dataset.day = String(gift.day);
      root.dispatchEvent(new Event('chispa:day'));
    }
  }
  function progress() {
    opened = new Set((root.dataset.opened || '').split(',').filter(Boolean).map(Number));
    count.textContent = '· ' + opened.size + (opened.size === 1 ? ' abierto' : ' abiertos');
    cards.forEach((card, i) => card.toggleAttribute('data-opened', opened.has(i + 1)));
    if (current >= 0) label();
  }
  progress();
  root.addEventListener('chispa:progress', progress);
  const pending = gifts.find((gift) => !opened.has(gift.day));
  const exact = gifts.find((gift) => gift.day === requested);
  target = state.angle = (exact?.day ?? (today || pending?.day || 1)) - 1;
  cards[0].removeAttribute('aria-current');
  cards[0].tabIndex = -1;

  function draw() {
    frame = 0;
    const next = wrap(Math.round(state.angle));
    const radius = width * 3.1;
    for (let i = 0; i < size; i++) {
      const card = cards[i];
      const delta = nearest(i - state.angle);
      const distance = Math.abs(delta);
      const visible = distance <= 3.4;
      if (visible !== card.hasAttribute('data-visible'))
        card.toggleAttribute('data-visible', visible);
      if (!visible) continue;
      const angle = (delta * Math.PI) / 9;
      const scale = 1 - Math.min(distance * 0.09, 0.15);
      const x = radius * Math.sin(angle);
      const y = radius * (1 - Math.cos(angle));
      card.style.transform =
        'translate3d(' + x + 'px,' + y + 'px,0) rotate(' + angle + 'rad) scale(' + scale + ')';
    }
    if (next === current) return;
    const previous = cards[current];
    const focused = previous === document.activeElement && !drag;
    if (previous) {
      previous.tabIndex = -1;
      previous.removeAttribute('aria-current');
    }
    current = next;
    cards[current].tabIndex = 0;
    cards[current].setAttribute('aria-current', 'true');
    if (focused) cards[current].focus({ preventScroll: true });
    label();
  }
  function resize() {
    const measured = cards[0].offsetWidth;
    if (width === measured || !measured) return;
    width = measured;
    if (drag && moved) {
      drag.x = drag.last;
      drag.start = state.angle;
      drag.velocity = 0;
    }
    cancelAnimationFrame(frame);
    draw();
  }
  resize();
  new ResizeObserver(resize).observe(track);

  function stop() {
    clearTimeout(wheelTimer);
    cancelAnimationFrame(frame);
    frame = 0;
    gsap.killTweensOf(state);
  }
  function requestDraw() {
    if (!frame) frame = requestAnimationFrame(draw);
  }
  function settle(to: number) {
    stop();
    target = Math.round(to);
    const url = new URL(location.href);
    url.searchParams.set('dia', dayId(wrap(target) + 1));
    url.hash = 'regalos';
    if (url.href !== location.href) history.replaceState(history.state, '', url);
    const distance = Math.abs(target - state.angle);
    if (reduce.matches || distance < 0.002) {
      state.angle = target;
      draw();
    } else {
      gsap.to(state, {
        angle: target,
        duration: Math.min(0.54, 0.22 + distance * 0.2),
        ease: 'power2.out',
        onUpdate: draw,
      });
    }
  }
  reduce.addEventListener('change', () => {
    if (reduce.matches && !drag && target !== state.angle) settle(target);
  });
  function turn(by: number) {
    if (drag) return;
    if ((target - state.angle) * by < 0) {
      settle(by > 0 ? Math.ceil(state.angle) : Math.floor(state.angle));
    } else settle(target + by);
  }
  wheel.querySelectorAll<HTMLButtonElement>('[data-turn]').forEach((button) => {
    button.onclick = () => turn(Number(button.dataset.turn));
  });
  wheel.onkeydown = (event) => {
    if (
      event.altKey ||
      event.metaKey ||
      event.ctrlKey ||
      (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight')
    )
      return;
    event.preventDefault();
    const by = event.key === 'ArrowLeft' ? -1 : 1;
    if (!event.repeat || (target - state.angle) * by < 1) turn(by);
  };
  track.ondragstart = () => false;
  track.onpointerdown = (e) => {
    if (!e.isPrimary || e.button !== 0 || drag) return;
    drag = {
      id: e.pointerId,
      x: e.clientX,
      y: e.clientY,
      start: state.angle,
      last: e.clientX,
      time: e.timeStamp,
      velocity: 0,
    };
    moved = false;
  };
  track.onpointermove = (e) => {
    if (drag?.id !== e.pointerId) return;
    const dx = drag.x - e.clientX;
    if (!moved) {
      if (Math.abs(dx) < 6 || Math.abs(dx) < Math.abs(e.clientY - drag.y)) return;
      stop();
      drag.start = state.angle;
      track.setPointerCapture(e.pointerId);
      track.classList.add('dragging');
      moved = true;
    }
    const dt = Math.max(10, e.timeStamp - drag.time);
    drag.velocity = drag.velocity * 0.4 + ((drag.last - e.clientX) / dt) * 0.6;
    drag.last = e.clientX;
    drag.time = e.timeStamp;
    state.angle = drag.start + dx / (width * 1.08);
    requestDraw();
  };
  function finish(e: PointerEvent) {
    if (!drag || e.pointerId !== drag.id) return;
    const momentum =
      !reduce.matches && e.type === 'pointerup' && e.timeStamp - drag.time < 90
        ? gsap.utils.clamp(-0.48, 0.48, (drag.velocity * 95) / width)
        : 0;
    drag = undefined;
    track.classList.remove('dragging');
    if (moved) settle(state.angle + momentum);
  }
  window.addEventListener('pointerup', finish);
  window.addEventListener('pointercancel', finish);
  // A touch can transfer implicit capture from a child link to the track.
  track.onlostpointercapture = (e) => {
    if (e.target === track) finish(e);
  };
  track.onclick = (e) => {
    const card = (e.target as Element).closest<HTMLAnchorElement>('.postcard');
    if (!card || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    if (moved && e.detail) {
      e.preventDefault();
      return;
    }
    const index = Number(card.dataset.index);
    if (index === current && wrap(target) === current) return;
    e.preventDefault();
    settle(state.angle + nearest(index - state.angle));
  };
  track.addEventListener(
    'wheel',
    (e) => {
      if (e.ctrlKey || Math.abs(e.deltaX) <= Math.abs(e.deltaY) || drag) return;
      e.preventDefault();
      clearTimeout(wheelTimer);
      gsap.killTweensOf(state);
      const pixels = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? width : 1;
      state.angle += (e.deltaX * pixels) / (width * 1.08);
      target = Math.round(state.angle);
      requestDraw();
      wheelTimer = window.setTimeout(() => settle(state.angle), 90);
    },
    { passive: false },
  );
}
