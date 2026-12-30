import { gsap } from 'gsap';
import Lenis from 'lenis';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { specRows } from '../specifications.mjs';
import { cars } from '../cars.mjs';
import { asset } from '../paths.mjs';
import { createViewer } from './viewer';
import { enhanceSelect, modelOption } from './select';
import { createComparison } from './compare';
import { animateSections } from './motion';
import { createCarousel } from './carousel';
import { format, messages } from '../messages.mjs';
import publicUrls from '../public-urls.json' with { type: 'json' };

const $ = (selector) => document.querySelector(selector);
const all = (selector) => [...document.querySelectorAll(selector)];
const detail = document.body.dataset.page !== 'lineup';
let current = detail ? cars.findIndex((car) => car.slug === document.body.dataset.page) : 0;
const hero = $('.hero');
const cover = $('.hero-cover');
const booking = $('#booking');
const dialogs = all('dialog');
const hasOpenDialog = () => dialogs.some((dialog) => dialog.open);
const menu = $('#model-menu');
const nav = $('nav');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const compareWith = createComparison($('#compare'), menu, reduced);
const showProgress = detail ? null : createCarousel(hero, dialogs, reduced, selectCar);
const viewer = detail ? createViewer($('#studio'), reduced.matches, cars[current]) : null;
gsap.registerPlugin(ScrollTrigger);
const lenis = reduced.matches
  ? null
  : new Lenis({ lerp: 0.105, prevent: (node) => node.tagName === 'DIALOG' });
if (lenis) {
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((time) => lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);
}
if (!reduced.matches) {
  gsap.from('header,.title,.hero-bar,.model-bar', {
    opacity: 0,
    y: 14,
    duration: 0.86,
    stagger: 0.115,
    ease: 'power3.out',
  });
  gsap.fromTo('.scene.active>div', { scale: 1.065 }, { scale: 1, duration: 2, ease: 'power3.out' });
  animateSections();
}
if (detail) setupViewer();

function scrollToSection(target, options = {}) {
  if (!lenis) return target.scrollIntoView();
  lenis.resize();
  lenis.scrollTo(target, { duration: 0.85, ...options });
}

function resolveLegacyAnchor() {
  const hash = publicUrls.legacyAnchors[location.hash];
  if (hash && document.getElementById(hash.slice(1))) location.replace(hash);
}
window.addEventListener('hashchange', resolveLegacyAnchor);
resolveLegacyAnchor();

for (const link of all('a[href^="#"]')) {
  link.addEventListener('click', (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    const target = document.getElementById(link.hash.slice(1));
    if (!target) return;
    e.preventDefault();
    if (location.hash !== link.hash) history.pushState(null, '', link.hash);
    if (target.dataset.view) viewer.view(target.dataset.view);
    target.focus({ preventScroll: true });
    scrollToSection(target);
  });
}
function setupViewer() {
  const studio = $('#studio');
  const followHash = () => {
    const tab = document.getElementById(location.hash.slice(1));
    if (tab?.dataset.view) viewer.view(tab.dataset.view);
  };
  if (location.hash) followHash();
  window.addEventListener('hashchange', followHash);
  for (const button of all('[data-open]')) {
    button.onclick = () => {
      viewer.view(button.dataset.open);
      $('#stage').focus({ preventScroll: true });
      scrollToSection(studio);
    };
  }
  const observer = new IntersectionObserver(
    ([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      viewer.load();
    },
    { rootMargin: '200px' },
  );
  observer.observe(studio);
}
let photoRequest = 0;
function setScene(id) {
  const request = ++photoRequest;
  const img = new Image();
  img.onload = () => {
    if (request !== photoRequest) return;
    const next = $('.scene:not(.active)');
    next.style.setProperty('--photo', 'url("' + img.src + '")');
    $('.scene.active').classList.remove('active');
    next.classList.add('active');
    if (!reduced.matches)
      gsap.fromTo(
        next.firstElementChild,
        { scale: 1.055 },
        { scale: 1, duration: 1.4, ease: 'power3.out', overwrite: true },
      );
  };
  img.src = asset('assets/' + id + '.webp');
}
function selectCar(index, initial = false) {
  const nextIndex = (index + cars.length) % cars.length;
  showProgress(nextIndex);
  if (!initial && current === nextIndex) return;
  current = nextIndex;
  const car = cars[current];
  if (!initial) {
    setScene(car.id);
    compareWith(car);
    if (!reduced.matches)
      gsap.fromTo(
        '.title>*',
        { y: 15, opacity: 0 },
        { y: 0, opacity: 1, stagger: 0.08, duration: 0.56, ease: 'power3.out', overwrite: true },
      );
  }
  $('h1').textContent = $('.name').textContent = car.name;
  $('.price').textContent = car.price;
  const url = menu.querySelector('[data-model="' + car.id + '"]').href;
  for (const link of all('.model-link, a[href$="#exterior"], #nav-inside'))
    link.href = url + link.hash;
  const preview = $('#model-preview img');
  preview.src = asset('assets/' + car.id + '-rear.webp');
  preview.alt = format(messages.hero.previewAlt, car);
  $('#description').textContent = car.description;
  const values = all('#specs dd');
  specRows(car, false).forEach(([, value], i) => {
    values[i].textContent = value;
  });
}
if (!detail) {
  selectCar(current, true);
  let start;
  hero.addEventListener(
    'touchstart',
    (e) => {
      start = e.touches.length === 1 && e.touches[0];
    },
    { passive: true },
  );
  hero.addEventListener('touchend', (e) => {
    if (!start || e.target.closest('header, .hero-bar')) return;
    const x = e.changedTouches[0].clientX - start.clientX,
      y = e.changedTouches[0].clientY - start.clientY;
    if (Math.abs(x) > 55 && Math.abs(y) < Math.abs(x) * 0.65) selectCar(current - Math.sign(x));
  });
}
function closeMenu() {
  menu.hidden = true;
  $('#models').setAttribute('aria-expanded', 'false');
  $('#mobile-menu').setAttribute('aria-expanded', 'false');
  $('#mobile-menu use').setAttribute('href', '#menu');
  nav.classList.remove('open');
}
function revealHeroControl(control, immediate = false) {
  if (lenis && control.getBoundingClientRect().bottom > cover.getBoundingClientRect().top) {
    scrollToSection($('#home'), { immediate, duration: 0.42 });
  }
}
hero.addEventListener('focusin', (event) => {
  if (event.target.matches(':focus-visible')) revealHeroControl(event.target, true);
});
$('#models').onclick = () => {
  menu.hidden = !menu.hidden;
  $('#models').setAttribute('aria-expanded', !menu.hidden);
  if (!menu.hidden) revealHeroControl(menu);
};
$('#mobile-menu').onclick = () => {
  if (nav.classList.contains('open')) return closeMenu();
  nav.classList.add('open');
  $('#mobile-menu').setAttribute('aria-expanded', 'true');
  $('#mobile-menu use').setAttribute('href', '#close');
  revealHeroControl(nav);
};
document.addEventListener('click', (e) => {
  if (!e.target.closest('#models,#mobile-menu,#model-menu')) closeMenu();
});
document.addEventListener('keydown', (e) => {
  if (hasOpenDialog()) return;
  if (e.key === 'Escape') closeMenu();
  if (
    !detail &&
    window.scrollY < hero.offsetHeight / 2 &&
    menu.hidden &&
    !nav.classList.contains('open') &&
    !e.target.closest('select')
  ) {
    if (e.key === 'ArrowLeft') selectCar(current - 1);
    if (e.key === 'ArrowRight') selectCar(current + 1);
  }
});
if (lenis) {
  const syncScroll = () => (hasOpenDialog() ? lenis.stop() : lenis.start());
  const observer = new MutationObserver(syncScroll);
  for (const dialog of dialogs) observer.observe(dialog, { attributeFilter: ['open'] });
}
const form = $('#booking-form');
const modelField = $('#book-model');
const topic = $('#visit-topic');
const bookingText = messages.booking;
function updateAppointment() {
  const remote = !topic.disabled && topic.value === 'video';
  const visitTitle = remote ? bookingText.consultation : bookingText.visit;
  $('#booking-title').textContent = topic.disabled ? bookingText.testDrive : visitTitle;
  $('#visit-description').textContent = messages.visitNotes[topic.value];
  $('#appointment-place').textContent = remote ? bookingText.remote : bookingText.location;
}
topic.addEventListener('change', updateAppointment);
cars.forEach((car, index) => modelField.add(modelOption(car, index)));
const refreshSelects = all('#booking-form select').map(enhanceSelect);
all('.drive, [data-visit]').forEach(
  (button) =>
    (button.onclick = () => {
      const visit = button.dataset.visit;
      form.hidden = false;
      $('#result').hidden = true;
      modelField.disabled = Boolean(visit);
      modelField.closest('.field').hidden = Boolean(visit);
      topic.disabled = !visit;
      topic.closest('.field').hidden = !visit;
      topic.value = visit || 'purchase';
      updateAppointment();
      modelField.value = current;
      $('#hour').selectedIndex = 0;
      $('#date').replaceChildren();
      const day = new Date(new Date().toLocaleString('en-US', { timeZone: 'America/Montevideo' }));
      while ($('#date').options.length < 7) {
        day.setDate(day.getDate() + 1);
        if (day.getDay() % 6)
          $('#date').add(
            new Option(
              day.toLocaleDateString('es-UY', {
                weekday: 'short',
                day: 'numeric',
                month: 'short',
              }),
            ),
          );
      }
      refreshSelects.forEach((refresh) => refresh());
      booking.showModal();
    }),
);
form.onsubmit = (e) => {
  e.preventDefault();
  form.hidden = true;
  $('#booking-title').textContent = bookingText.confirmed;
  const appointment = topic.disabled ? cars[modelField.value].name : topic.selectedOptions[0].label;
  const place = $('#appointment-place').textContent.replace('\n', ', ');
  $('#result p').textContent = format(bookingText.summary, {
    appointment,
    date: $('#date').value,
    time: $('#hour').value,
    place,
  });
  $('#result').hidden = false;
  $('#result button').focus();
};
for (const dialog of dialogs) {
  dialog.querySelectorAll('.close').forEach((button) => (button.onclick = () => dialog.close()));
  dialog.onclick = (e) => {
    if (e.target !== dialog) return;
    const r = dialog.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
      dialog.close();
  };
}

function showDemoNotice() {
  const notice = $('#demo-notice');
  const key = 'vael.demoNoticeDismissed';
  try {
    if (sessionStorage.getItem(key)) return;
  } catch {}
  notice.onclose = () => {
    try {
      sessionStorage.setItem(key, '1');
    } catch {}
  };
  notice.showModal();
  if (location.hash) {
    const restoreFocus = () => {
      if (notice.open && !notice.contains(document.activeElement))
        $('#demo-title').focus({ preventScroll: true });
    };
    window.addEventListener('pageshow', () => requestAnimationFrame(restoreFocus), {
      once: true,
    });
  }
  if (!reduced.matches)
    gsap.from(notice, { opacity: 0, y: 12, duration: 0.35, ease: 'power3.out' });
}
showDemoNotice();
