import { gsap } from 'gsap';
import { asset } from '../paths.mjs';
import { orbit, spinViews } from './orbit';
import { points } from './points';
import { format, messages } from '../messages.mjs';

const { views: labels, viewer: text } = messages;
const links = {
  pano: text.enter,
  cargo: text.openTrunk,
  dash: text.enter,
  seats: text.viewSeats,
};
const limit = (value, extent) => Math.max(-extent, Math.min(extent, value));
export function createViewer(root, reduced, car) {
  const get = (sel) => root.querySelector(sel);
  const stage = get('#stage'),
    plane = get('#photo-plane'),
    photo = get('#photo'),
    pins = get('#pins');
  const tabs = [...root.querySelectorAll('[data-view]')],
    modes = ['outside', 'rear', 'dash', 'seats', 'cargo'];
  const card = get('#feature'),
    close = get('#feature .circle'),
    more = get('#feature .link');
  const state = { x: 0, y: 0, scale: 1 };
  const duration = reduced ? 0 : 0.46;
  let mode = 'spin',
    ready = false,
    selected = null,
    request = 0,
    drag;
  let width = 0,
    height = 0;
  const interactive = () => mode === 'spin' || mode === 'pano';
  const rotation = orbit(get, reduced, addPin);
  const path = (view) =>
    asset('assets/' + car.id + (view === 'outside' ? '' : '-' + view) + '.webp');
  const thumbs = modes.map((view) => {
    const button = document.createElement('button');
    button.tabIndex = -1;
    button.dataset.photo = view;
    button.setAttribute('aria-label', labels[view]);
    button.onclick = () => selectView(view);
    button.append(new Image());
    get('#thumbnails').append(button);
    return button;
  });
  function hide(focus = false) {
    if (!selected) return;
    selected.setAttribute('aria-expanded', 'false');
    if (focus) selected.focus({ preventScroll: true });
    if (!interactive() && state.scale <= 1.18)
      gsap.to(state, { scale: 1, x: 0, y: 0, duration, onUpdate: paint, overwrite: true });
    selected = null;
    card.hidden = true;
  }
  function openFromPin(target) {
    selectView(target);
    stage.focus({ preventScroll: true });
  }
  function show(pin, title, copy, target) {
    if (pin === selected) return hide(true);
    hide();
    selected = pin;
    pin.setAttribute('aria-expanded', 'true');
    get('#feature-title').textContent = title;
    get('#feature p').textContent = copy;
    more.hidden = !target;
    more.textContent = links[target] || '';
    more.onclick = () => openFromPin(target);
    card.hidden = false;
    const x = parseFloat(pin.style.left) / 100 - 0.5;
    const y = parseFloat(pin.style.top) / 100 - 0.5;
    if (!interactive() && state.scale <= 1.18 && !reduced && stage.clientWidth >= 780) {
      const scale = 1.11;
      gsap.to(state, {
        scale,
        x: -x * width * 0.24,
        y: -y * height * 0.24,
        duration: 0.58,
        ease: 'power3.out',
        onUpdate: paint,
        overwrite: true,
      });
    }
    gsap.fromTo(
      card,
      { opacity: 0, y: 10 },
      { opacity: 1, y: 0, duration: duration * 0.6, overwrite: true },
    );
    close.focus({ preventScroll: true });
  }
  function addPin(layer, { id, title, copy, target }) {
    const pin = document.createElement('button');
    pin.dataset.point = id;
    pin.className = 'pin';
    pin.setAttribute('aria-label', title);
    pin.innerHTML = '<svg aria-hidden="true"><use href="#plus"/></svg>';
    if (target && !copy) {
      pin.setAttribute('aria-controls', 'photo-plane');
      pin.setAttribute('aria-description', links[target]);
      pin.onclick = () => openFromPin(target);
    } else {
      pin.setAttribute('aria-controls', 'feature');
      pin.setAttribute('aria-expanded', 'false');
      pin.onclick = () => show(pin, title, copy, target);
    }
    layer.append(pin);
    return pin;
  }
  function placePins() {
    for (const point of points(car, mode)) {
      const [x, y] = point.position;
      const pin = addPin(pins, point);
      pin.style.left = x + '%';
      pin.style.top = y + '%';
    }
  }
  function paint() {
    const { scale } = state;
    const maxX = Math.max(0, (width * scale - stage.clientWidth) / 2);
    const maxY = Math.max(0, (height * scale - stage.clientHeight) / 2);
    state.x = limit(state.x, maxX);
    state.y = limit(state.y, maxY);
    plane.style.transform =
      'translate3d(' + state.x + 'px,' + state.y + 'px,0) scale(' + scale + ')';
    plane.style.setProperty('--pin', 1 / scale);
    get('#more').disabled = scale >= 2.99;
    get('#less').disabled = scale <= 1.01;
    root.classList.toggle('zoomed', scale > 1.01);
  }
  function fit() {
    if (interactive()) return rotation.paint();
    if (!photo.naturalWidth || !stage.clientWidth) return;
    const w = stage.clientWidth,
      h = stage.clientHeight;
    const ratio = photo.naturalWidth / photo.naturalHeight;
    const maxCrop = { outside: 1.31, rear: 1.18, dash: 1.49, seats: 1.25, cargo: 1.23 }[mode];
    width = Math.min(
      Math.max(w, h * ratio),
      maxCrop * w,
      h * ratio * (mode === 'outside' ? 1.12 : 1),
    );
    height = width / ratio;
    plane.style.width = width + 'px';
    plane.style.height = height + 'px';
    plane.classList.toggle('portrait', h > height + 1);
    plane.style.setProperty('--frame', height + 'px');
    plane.style.setProperty('--extra', Math.max(0, (h - height) / 2) + 'px');
    paint();
  }
  function move(scale = 1, x = 0, y = 0) {
    hide();
    gsap.to(state, { scale, x, y, duration, ease: 'power3.out', onUpdate: paint, overwrite: true });
  }
  function zoom(by) {
    if (interactive()) return rotation.zoom(by);
    const next = Math.max(1, Math.min(3, state.scale + by));
    move(next, (state.x * next) / state.scale, (state.y * next) / state.scale);
  }
  async function selectView(next, instant = false) {
    if (!next) return;
    mode = next;
    hide();
    if (!ready) return;
    const token = ++request;
    gsap.killTweensOf(state);
    Object.assign(state, { x: 0, y: 0, scale: 1 });
    rotation.clear();
    root.classList.remove('zoomed', 'dragging');
    drag = null;
    pins.replaceChildren();
    tabs.forEach((tab) => tab.setAttribute('aria-pressed', tab.dataset.view === mode));
    thumbs.forEach((thumb, i) => thumb.classList.toggle('active', modes[i] === mode));
    root.dataset.mode = mode;
    plane.hidden = true;
    get('#thumbnails').hidden = interactive();
    get('#heading').hidden = true;
    get('#version').textContent = interactive() ? `${text.rotateHint} · ${text.hint}` : text.hint;
    get('.hint').textContent = text.loading;
    const views = mode === 'spin' ? spinViews : [mode];
    const images = views.map((v) => {
      const image = new Image();
      image.src = path(v);
      return image;
    });
    try {
      await Promise.all(images.map((image) => image.decode()));
    } catch {
      if (token === request) get('.hint').textContent = text.error;
      return;
    }
    if (token !== request) return;
    if (interactive()) {
      get('.hint').textContent = mode === 'spin' ? text.rotateHint : text.lookHint;
      get('#heading').hidden = false;
      rotation.start(car, mode, images);
      return;
    }
    get('.hint').textContent =
      labels[mode] + ' · ' + (modes.indexOf(mode) + 1) + ' / ' + modes.length;
    const src = images[0].src;
    photo.src = src;
    photo.alt = format(text.photoAlt, { view: labels[mode], name: car.name });
    stage.style.setProperty('--backdrop', 'url("' + src + '")');
    plane.hidden = false;
    placePins();
    fit();
    if (!instant)
      gsap.fromTo(
        plane,
        { opacity: 0.25 },
        { opacity: 1, duration, ease: 'power2.out', overwrite: true },
      );
  }
  function step(dir) {
    if (interactive()) return rotation.step(dir);
    selectView(modes[(modes.indexOf(mode) + dir + modes.length) % modes.length]);
  }
  function load() {
    if (ready) return;
    ready = true;
    thumbs.forEach((thumb, i) => (thumb.firstChild.src = path(modes[i])));
    selectView(mode, true);
  }
  photo.onload = fit;
  new ResizeObserver(fit).observe(stage);
  for (const tab of tabs) tab.onclick = () => selectView(tab.dataset.view);
  get('#backward').onclick = () => step(-1);
  get('#forward').onclick = () => step(1);
  get('#less').onclick = () => zoom(-0.5);
  get('#more').onclick = () => zoom(0.5);
  get('#reset-view').onclick = () => (interactive() ? rotation.reset() : move());
  close.onclick = () => hide(true);
  stage.onpointerdown = (e) => {
    if (!e.isPrimary || e.button !== 0) return;
    const marker = e.target.closest('.pin');
    if (marker && !interactive()) return;
    if (!marker) stage.setPointerCapture(e.pointerId);
    if (selected && !marker) {
      hide();
      return;
    }
    gsap.killTweensOf(state);
    if (interactive()) rotation.down(e);
    drag = { marker, id: e.pointerId, x: e.clientX, y: e.clientY, ox: state.x, oy: state.y };
  };
  stage.onpointermove = (e) => {
    if (e.pointerId !== drag?.id) return;
    if (interactive()) {
      if (drag.marker && !stage.hasPointerCapture(e.pointerId)) {
        if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 6) return;
        stage.setPointerCapture(e.pointerId);
      }
      root.classList.add('dragging');
      return rotation.move(e);
    }
    if (state.scale <= 1.01) return;
    state.x = drag.ox + e.clientX - drag.x;
    state.y = drag.oy + e.clientY - drag.y;
    root.classList.add('dragging');
    paint();
  };
  stage.onpointerup = (e) => {
    if (e.pointerId !== drag?.id) return;
    const { x, y } = drag;
    drag = null;
    root.classList.remove('dragging');
    if (interactive() || mode === 'cargo' || state.scale > 1.01) return;
    const dx = e.clientX - x;
    if (Math.abs(dx) > 46 && Math.abs(dx) > Math.abs(e.clientY - y) * 1.3) step(-Math.sign(dx));
  };
  stage.onpointercancel = stage.onlostpointercapture = (e) => {
    if (e.target !== stage && e.type !== 'pointercancel') return;
    drag = null;
    root.classList.remove('dragging');
  };
  stage.onkeydown = (e) => {
    const key = {
      ArrowLeft: '#backward',
      ArrowRight: '#forward',
      '+': '#more',
      '=': '#more',
      '-': '#less',
      Home: '#reset-view',
    }[e.key];
    if (key) {
      e.preventDefault();
      e.stopPropagation();
      get(key).click();
    }
  };
  root.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && selected) {
      e.preventDefault();
      e.stopPropagation();
      hide(true);
    }
  });
  root.addEventListener('pointerdown', (e) => {
    if (!e.target.closest('#feature,.pin')) hide();
  });
  return { load, view: selectView };
}
