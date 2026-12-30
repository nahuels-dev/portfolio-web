import { gsap } from 'gsap';
import { cabin } from './cabin';
import { points } from './points';
import { messages } from '../messages.mjs';
import turntable from '../turntable.json';

const { columns, rows, sheets, markers } = turntable;
const perSheet = columns * rows;
const frames = sheets * perSheet;
export const spinViews = Array.from({ length: sheets }, (_, index) => 'spin-' + index);
const clamp = gsap.utils.clamp;
const wrap = gsap.utils.wrap(0, 1);
const defaults = (inside) => ({ turn: inside ? 0 : 8 / frames, pitch: 0, scale: 1 });

export function orbit(get, reduced, addPin) {
  const stage = get('#stage'),
    surface = get('#orbit');
  const frame = get('#frame'),
    ctx = frame.getContext('2d');
  frame.width = turntable.width;
  frame.height = turntable.height;
  const panorama = get('#panorama');
  const markerLayer = get('#markers');
  const state = {};
  const slider = get('#heading input');
  slider.oninput = () => {
    if (!images) return;
    gsap.killTweensOf(state);
    state.turn = slider.valueAsNumber / Number(slider.max);
    paint();
  };
  let inside, images, car, drawCabin, lens, drag, previousFrame;
  const controls = [
    '#views',
    '.studio-bottom .tools',
    '#heading',
    '.studio-bottom .tools:last-child',
  ].map(get);
  function blockedAreas() {
    const origin = stage.getBoundingClientRect();
    return controls.flatMap((el) => {
      const r = el.getBoundingClientRect();
      if (!r.width || !r.height) return [];
      return [
        {
          left: r.left - origin.left - 21,
          right: r.right - origin.left + 21,
          top: r.top - origin.top - 21,
          bottom: r.bottom - origin.top + 21,
        },
      ];
    });
  }
  function exterior(width, height, pin) {
    const n = Math.round(wrap(state.turn) * frames) % frames;
    const w = Math.min(width * 1.05, height * 1.62) * state.scale;
    const h = (w * frame.height) / frame.width;
    frame.style.width = w + 'px';
    frame.style.height = h + 'px';
    if (n !== previousFrame) {
      previousFrame = n;
      frame.dataset.frame = n;
      const sheet = images[Math.floor(n / perSheet)];
      const sx = (n % columns) * frame.width;
      const sy = Math.floor((n % perSheet) / columns) * frame.height;
      ctx.drawImage(sheet, sx, sy, frame.width, frame.height, 0, 0, frame.width, frame.height);
    }
    markers[car.id][n].forEach((position, i) => {
      if (!position) return pin(i, 0, 0, false);
      const [x, y] = position;
      pin(i, width / 2 + (x * w) / frame.width, height / 2 + (y * h) / frame.height);
    });
  }
  function paint() {
    const w = stage.clientWidth,
      h = stage.clientHeight;
    if (!images || !w || !h) return;
    const pin = (i, x, y, visible = true) => {
      const el = markerLayer.children[i];
      el.hidden = !visible || x < 21 || x > w - 21 || y < 44 || y > h - 48;
      el.style.left = x + 'px';
      el.style.top = y + 'px';
    };
    if (inside) {
      drawCabin ||= cabin(panorama, paint);
      const blocked = blockedAreas();
      lens = drawCabin(car.id, images[0], state, w, h);
      state.pitch = lens.offset;
      lens.points.forEach(([u, v], i) => {
        const [x, y] = lens.project(u, v);
        const covered = blocked.some((r) => x > r.left && x < r.right && y > r.top && y < r.bottom);
        pin(i, x, y, !covered);
      });
    } else exterior(w, h, pin);
    const angle = wrap(inside ? state.turn : previousFrame / frames);
    const value = Math.round(angle * Number(slider.max));
    if (value || slider.value !== slider.max) slider.value = value;
    slider.setAttribute(
      'aria-valuetext',
      Math.round((slider.valueAsNumber / Number(slider.max)) * 360) + '°',
    );
    get('#less').disabled = state.scale <= 1.01;
    get('#more').disabled = state.scale >= 1.99;
  }
  function animate(props, duration = 0.36) {
    gsap.to(state, {
      ...props,
      ease: 'power2.out',
      duration: reduced ? 0 : duration,
      overwrite: true,
      onUpdate: paint,
    });
  }
  function clear() {
    gsap.killTweensOf(state);
    images = drag = lens = previousFrame = null;
    markerLayer.replaceChildren();
    surface.hidden = true;
  }
  function start(model, mode, files) {
    car = model;
    inside = mode === 'pano';
    slider.max = inside ? 360 : frames;
    slider.value = 0;
    slider.setAttribute(
      'aria-label',
      inside ? messages.viewer.rotateInside : messages.viewer.rotate,
    );
    images = files;
    Object.assign(state, defaults(inside));
    frame.hidden = inside;
    panorama.hidden = !inside;
    surface.style.backgroundImage = '';
    const features = inside
      ? [...points(car, 'dash'), points(car, 'seats')[0]]
      : [...points(car, 'outside'), points(car, 'rear')[2]];
    for (const feature of features)
      addPin(markerLayer, feature.target === 'dash' ? { ...feature, target: 'pano' } : feature);
    surface.hidden = false;
    paint();
  }
  function down(e) {
    gsap.killTweensOf(state);
    if (inside && lens) {
      const { left, top } = stage.getBoundingClientRect();
      drag = { left, top, anchor: lens.sample(e.clientX - left, e.clientY - top) };
      return;
    }
    drag = { x: e.clientX, turn: Math.round(state.turn * frames) / frames };
  }
  function move(e) {
    if (!drag || !images) return;
    if (inside) {
      if (!drag.anchor) return;
      Object.assign(state, lens.pan(drag.anchor, e.clientX - drag.left, e.clientY - drag.top));
    } else {
      const size = Math.min(1140, Math.max(480, stage.clientWidth * 0.94));
      const turn = drag.turn + (drag.x - e.clientX) / size;
      if (Math.abs(turn * frames - Math.round(state.turn * frames)) < 0.58) return;
      state.turn = turn;
    }
    paint();
  }
  return {
    start,
    clear,
    paint,
    down,
    move,
    step(dir) {
      const count = inside ? 8 : frames;
      animate({ turn: (Math.round(state.turn * count) + dir) / count }, inside ? 0.42 : 0);
    },
    reset() {
      const initial = defaults(inside);
      initial.turn += Math.round(state.turn - initial.turn);
      animate(initial, 0.54);
    },
    zoom(by) {
      animate({ scale: clamp(1, 2, state.scale + by / 2) });
    },
  };
}
