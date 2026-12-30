import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

const seconds = document.querySelector<HTMLInputElement>('#seconds')!;
const output = document.querySelector<HTMLOutputElement>('#duration')!;
const average = document.querySelector<HTMLElement>('#average')!;
const speed = document.querySelector<HTMLElement>('#speed')!;
const table = document.querySelector('tbody')!;
const distances = document.querySelectorAll<HTMLInputElement>('[name=race]');
const reduced = matchMedia('(prefers-reduced-motion:reduce)');
const displayDistance = (km: number) =>
  km.toLocaleString('es-UY', { maximumFractionDigits: 4 }) + ' km';

function clock(seconds: number) {
  const total = Math.round(seconds);
  const mins = Math.floor(total / 60);
  const pad = (v: number) => String(v).padStart(2, '0');
  return (
    (mins >= 60 ? Math.floor(mins / 60) + ':' + pad(mins % 60) : String(mins)) +
    ':' +
    pad(total % 60)
  );
}

let distance = 10;
function render() {
  const total = Number(seconds.value);
  const pace = total / distance;
  const ratio = (Number(seconds.max) - total) / (Number(seconds.max) - Number(seconds.min));
  const movement = { duration: reduced.matches ? 0 : 0.55, ease: 'power4.out', overwrite: true };
  gsap.to('#arc', { strokeDashoffset: 1 - ratio, ...movement });
  gsap.to('#needle', { rotation: ratio * 360, svgOrigin: '200 200', ...movement });
  speed.textContent = clock(pace);
  output.value = clock(total);
  seconds.setAttribute('aria-valuetext', clock(total));
  average.textContent =
    displayDistance(distance) + ' en ' + clock(total) + ' a ' + clock(pace) + ' min/km.';
  table.replaceChildren();
  const interval = distance > 20 ? 5 : 1;
  for (let mark = interval; mark < distance + interval; mark += interval) {
    const km = Math.min(distance, mark);
    const row = table.insertRow();
    const label = document.createElement('th');
    label.scope = 'row';
    label.textContent = displayDistance(km);
    row.append(label);
    row.insertCell().textContent = clock(pace * km);
  }
}

function setDistance(km: number) {
  const step = Number(seconds.step);
  const snap = (x: number) => String(Math.round((x * km) / step) * step);
  const pace = seconds.valueAsNumber / distance;
  seconds.min = snap(150);
  seconds.max = snap(540);
  seconds.value = snap(pace);
  distance = km;
  render();
  ScrollTrigger.refresh();
}
gsap.registerPlugin(ScrollTrigger);
distances.forEach((input) => (input.onchange = () => setDistance(Number(input.value))));
seconds.oninput = render;
document.querySelector<HTMLButtonElement>('#print')!.onclick = () => window.print();
render();
gsap.matchMedia().add('(prefers-reduced-motion:no-preference)', () => {
  gsap.from('.face', { rotate: -180, scale: 0.7, duration: 1, ease: 'power4.out' });
  gsap.from('.reading', {
    opacity: 0,
    scale: 0.7,
    duration: 0.65,
    delay: 0.15,
    ease: 'power3.out',
  });
  gsap.from('.pair img', {
    rotation: 22,
    xPercent: -160,
    scrollTrigger: { trigger: '.pair', start: 'top bottom', end: 'center 70%', scrub: 0.3 },
  });
});
