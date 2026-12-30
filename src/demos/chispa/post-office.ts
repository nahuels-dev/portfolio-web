import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { dayId, gifts, illustration } from './gifts';

const section = document.querySelector<HTMLElement>('#correo')!;
const root = section.closest<HTMLElement>('.campaign')!;
const canvas = section.querySelector('canvas')!;
const ctx = canvas.getContext('2d')!;
const text = section.querySelector('textarea')!;
const button = section.querySelector('button')!;
const date = section.querySelector<HTMLElement>('[data-post-day]')!;
const counter = section.querySelector('#letters-left')!;
const status = section.querySelector('.status')!;
const image = new Image();
const colors = getComputedStyle(root);
const idle = 'La dedicatoria queda en tu dispositivo.';
const dateValue = () => gifts[Number(root.dataset.day) - 1]?.day ?? 1;

function lineBreaks(message: string, maxWidth: number) {
  const lines: string[] = [];
  let line = '';
  for (const word of message.split(/\s+/)) {
    const candidate = line ? line + ' ' + word : word;
    if (ctx.measureText(candidate).width <= maxWidth) {
      line = candidate;
      continue;
    }
    if (line) lines.push(line);
    line = '';
    for (const letter of word) {
      if (ctx.measureText(line + letter).width > maxWidth) {
        lines.push(line);
        line = '';
      }
      line += letter;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function stamp(day: number, paper: string, ink: string) {
  ctx.save();
  ctx.translate(847, 923);
  ctx.rotate(-0.16);
  ctx.fillStyle = paper;
  ctx.beginPath();
  ctx.arc(0, 0, 98, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = ctx.strokeStyle = ink;
  ctx.lineWidth = 4;
  for (const radius of [89, 79]) {
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.font = 'italic 400 98px ' + colors.getPropertyValue('--display');
  ctx.fillText(dayId(day), -4, 20);
  ctx.font = '700 22px "DM Sans Variable", sans-serif';
  ctx.fillText('DIC', 0, 52);
  ctx.restore();
}

function paint(day: number) {
  const { width, height } = canvas;
  const ink = colors.getPropertyValue('--ribbon').trim();
  const paper = colors.getPropertyValue('--desk').trim();
  const message = text.value.trim();
  const paragraphs = message.split(/\n+/);
  ctx.fillStyle = paper;
  ctx.fillRect(0, 0, width, height);
  ctx.drawImage(image, 40, 40, 920, 920);
  ctx.fillStyle = ink;
  // El ribete del correo aéreo enmarca el mensaje incluso después de la descarga.
  for (let i = 0; i < 40; i++) {
    const x = 6 + i * 25;
    ctx.beginPath();
    ctx.moveTo(x, height);
    ctx.lineTo(x + 8, height - 15);
    ctx.lineTo(x + 21, height - 15);
    ctx.lineTo(x + 13, height);
    ctx.fill();
  }
  ctx.textAlign = 'center';
  stamp(day, paper, ink);
  ctx.fillStyle = colors.getPropertyValue('--night').trim();
  let lines: string[] = [];
  const family = colors.getPropertyValue('--display');
  let size = 84;
  for (; size >= 36; size -= 2) {
    ctx.font = 'italic 400 ' + size + 'px ' + family;
    lines =
      paragraphs.length <= 3
        ? paragraphs.flatMap((line) => lineBreaks(line.trim(), 855))
        : lineBreaks(message, 855);
    if (lines.length * size * 1.05 <= 235) break;
  }
  const step = size * 1.05;
  const start = 1140 + size * 0.29 - ((lines.length - 1) * step) / 2;
  lines.forEach((line, i) => ctx.fillText(line, width / 2, start + i * step));
  canvas.setAttribute(
    'aria-label',
    'Postal del día ' + day + ', ' + gifts[day - 1].name + '. ' + message,
  );
}

let ready = false;
let active = false;
let pending: number | undefined;
let source = '';
let exporting = false;

function update() {
  counter.textContent = text.value.length + ' / ' + text.maxLength;
  button.disabled = !ready || exporting;
  if (!ready) return;
  paint(dateValue());
  if (!exporting && status.textContent !== idle) status.textContent = idle;
}

function loadDay() {
  const day = dateValue();
  date.textContent = 'Día ' + dayId(day) + ' · Cambiar ilustración';
  if (!active) return;
  const next = illustration(day, root.classList.contains('frost'));
  if (next === source) return;
  source = next;
  ready = false;
  button.disabled = true;
  status.textContent = 'Preparando la postal…';
  window.clearTimeout(pending);
  // La rueda puede atravesar varias fechas seguidas. Solo pedimos la última.
  pending = window.setTimeout(() => {
    image.src = source;
  }, 120);
}

image.onload = () => {
  if (image.getAttribute('src') !== source) return;
  ready = true;
  update();
};
image.onerror = () => {
  if (image.getAttribute('src') !== source) return;
  ready = false;
  button.disabled = true;
  status.textContent = 'No pudimos cargar la ilustración. Probá con otro día.';
};

text.addEventListener('input', update);
text.addEventListener('focus', () => text.select(), { once: true });
button.onclick = () => {
  if (!text.value.trim()) {
    status.textContent = 'Escribí una dedicatoria antes de descargar.';
    text.focus();
    return;
  }
  if (!ready || exporting) return;
  exporting = true;
  button.disabled = true;
  status.textContent = 'Preparando el PNG…';
  const day = dayId(dateValue());
  canvas.toBlob((blob) => {
    exporting = false;
    button.disabled = !ready;
    if (!blob) {
      status.textContent = 'No pudimos preparar el PNG. Volvé a intentarlo.';
      return;
    }
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = 'chispa-postal-' + day + '.png';
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(link.href), 30000);
    status.textContent = 'Postal preparada para descargar.';
  }, 'image/png');
};

update();
loadDay();
root.addEventListener('chispa:day', loadDay);
root.addEventListener('chispa:weather', loadDay);
document.fonts.ready.then(update);
const observer = new IntersectionObserver(
  (entries) => {
    if (!entries[0].isIntersecting) return;
    observer.disconnect();
    active = true;
    loadDay();
  },
  { rootMargin: '350px' },
);
observer.observe(section);
gsap.registerPlugin(ScrollTrigger);
gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
  gsap.from(section.querySelector('.print'), {
    yPercent: 10,
    rotation: -10,
    duration: 1.15,
    ease: 'power3.out',
    scrollTrigger: { trigger: section, start: 'top 80%', once: true },
  });
});
