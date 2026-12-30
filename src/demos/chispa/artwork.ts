import { palette, type Gift } from './gifts';

function times(count: number, make: (i: number) => string) {
  return Array.from({ length: count }, (_, i) => make(i)).join('');
}
const circle = (x: number, y: number, r: number, ink: string) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${ink}"/>`;
const rect = (x: number, y: number, w: number, h: number, ink: string) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${ink}"/>`;
const path = (d: string, ink: string) => `<path d="${d}" fill="${ink}"/>`;
const turn = (angle: number, shape: string) =>
  `<g transform="rotate(${angle} 300 300)">${shape}</g>`;
const radial = (n: number, shape: (i: number) => string) =>
  times(n, (i) => turn((i * 360) / n, shape(i)));

function sticker(day: number, [a, b, c, d, e]: string[]) {
  switch (day) {
    case 1:
      return (
        radial(8, () => path('M300 300V36L396 154Z', b) + path('M300 300V36L246 172Z', d)) +
        circle(300, 300, 45, a) +
        circle(300, 300, 25, e)
      );
    case 5:
      return (
        path('M305 210L162 485L138 411L57 438L267 169Z', a) +
        path('M299 211L377 540L432 461L510 501L321 174Z', d) +
        path(
          'M300 230C210 12 33 62 42 207S221 297 300 230C390 12 567 62 558 207S379 297 300 230',
          b,
        ) +
        path('M283 232Q88 114 83 211Q85 291 283 232M317 232Q512 114 517 211Q515 291 317 232', a) +
        circle(300, 223, 52, c)
      );
    case 9:
      return (
        circle(300, 300, 256, a) +
        circle(300, 300, 239, d) +
        circle(300, 300, 215, e) +
        radial(8, (i) => path('M302 276L229 119Q300 85 371 119Z', i % 2 ? b : d)) +
        radial(4, () => path('M300 207Q283 174 300 155Q317 174 300 207', e))
      );
    case 13:
      return (
        radial(4, (i) =>
          path(
            'M300 300C222 210 139 96 226 65Q273 45 300 105Q327 45 374 65C461 96 378 210 300 300',
            i % 2 ? c : b,
          ),
        ) +
        circle(300, 300, 57, a) +
        circle(300, 300, 33, d)
      );
    case 17:
      return turn(
        -28,
        path('M190 300L26 169V431Z M410 300L574 169V431Z', d) +
          path('M184 300L26 270V330Z M416 300L574 270V330Z', a) +
          circle(300, 300, 151, b) +
          radial(6, () => path('M300 300Q300 188 245 160L315 150Q344 206 300 300', e)),
      );
    default:
      return (
        radial(18, () => circle(300, 92, 47, b)) +
        circle(300, 300, 217, b) +
        circle(300, 300, 190, a) +
        circle(300, 300, 180, d) +
        radial(18, () => circle(300, 141, 7, a)) +
        circle(300, 300, 133, e)
      );
  }
}

function pattern(day: number, [a, b, c, d, e]: string[]) {
  const tile = (i: number) => {
    const x = i % 4,
      y = Math.floor(i / 4),
      swap = (x + y) % 2;
    let art = '';
    switch (day) {
      case 2:
        art =
          rect(0, 0, 150, 150, swap ? a : b) +
          path('M17 150V87A58 58 0 0 1 133 87V150Z', swap ? d : c) +
          circle(75, 99, 26, swap ? a : b);
        break;
      case 6:
        art =
          path('M0 150Q0 0 150 0Q150 150 0 150Z', swap ? a : b) +
          path('M0 150L150 0Q150 150 0 150Z', swap ? d : c);
        break;
      case 10:
        art =
          rect(0, 0, 150, 150, a) +
          rect(28, 0, 94, 150, b) +
          rect(0, 28, 150, 94, d) +
          rect(0, 65, 150, 20, b);
        break;
      case 14:
        art = times(5, (n) => circle(0, 0, 150 - 30 * n, [a, b, c, d, a][n]));
        break;
      case 18:
        art =
          rect(0, 0, 150, 150, swap ? a : d) +
          path('M75 0L150 75L75 150L0 75Z', swap ? b : e) +
          rect(47, 47, 56, 56, swap ? c : a);
        break;
      default:
        art =
          path('M16 16L103 33A51 51 0 1 1 33 103Z', swap ? b : a) +
          circle(84, 84, 29, swap ? c : d);
    }
    const angle = day === 14 ? (y % 2 ? (x % 2 ? 180 : 270) : swap ? 90 : 0) : swap ? 90 : 0;
    return `<g transform="translate(${x * 150} ${y * 150}) rotate(${angle} 75 75)">${art}</g>`;
  };
  return rect(0, 0, 600, 600, e) + times(16, tile);
}

function poster(day: number, [a, b, c, d, e]: string[]) {
  switch (day) {
    case 4:
      return (
        rect(0, 0, 600, 600, a) +
        circle(300, 251, 170, e) +
        path('M0 306Q82 198 453 417L600 448V600H0Z', b) +
        path('M600 298Q470 277 0 534V600H600Z', c) +
        path('M0 400Q166 321 600 584V600H0Z', d)
      );
    case 8:
      return (
        rect(0, 0, 600, 600, e) +
        circle(300, 300, 212, b) +
        rect(0, 300, 600, 300, a) +
        times(8, (i) => rect(90 + i * 24, 303 + i * 32, 420 - i * 48, 26 - i * 3, i % 2 ? c : d))
      );
    case 12:
      return (
        rect(0, 0, 600, 600, b) +
        circle(300, 300, 215, d) +
        rect(85, 300, 430, 300, d) +
        circle(300, 300, 148, e) +
        rect(152, 300, 296, 300, e) +
        times(9, (i) => rect(i * 67, 90 + i * 60, 67, 520, i % 2 ? a : c))
      );
    case 16:
      return (
        rect(0, 0, 600, 600, e) +
        turn(
          25,
          rect(295, 110, 10, 500, a) +
            times(
              4,
              (i) =>
                `<g transform="translate(0 ${i * 115})">${path('M300 193Q119 193 119 65Q300 65 300 193Z', i % 2 ? c : b) + path('M300 193Q481 193 481 65Q300 65 300 193Z', i % 2 ? b : a)}</g>`,
            ) +
            circle(300, 74, 58, d),
        )
      );
    case 20:
      return (
        rect(0, 0, 600, 600, a) +
        circle(300, 300, 236, d) +
        times(
          13,
          (i) =>
            `<path d="M0 ${113 + i * 32} q75 -68 150 0t150 0t150 0t150 0" fill="none" stroke="${i % 2 ? b : c}" stroke-width="16"/>`,
        )
      );
    default:
      return (
        rect(0, 0, 600, 600, a) +
        times(
          2,
          (i) =>
            `<g transform="translate(${i * 600} 0) scale(${i ? -1 : 1} 1) rotate(17 164 318)">${path('M65 156H266V260A100.5 100.5 0 0 1 65 260Z', i ? c : b) + rect(153, 355, 24, 134, e) + rect(89, 487, 152, 19, e) + rect(65, 156, 201, 28, d)}</g>`,
        ) +
        circle(300, 90, 27, d) +
        circle(224, 62, 12, c) +
        circle(371, 57, 16, e)
      );
  }
}

export function artwork(gift: Gift, offset = 0) {
  const inks = palette(gift, offset);
  const content = [
    sticker,
    pattern,
    (_day: number, colors: string[]) =>
      colors.map((ink, i) => rect(i * 120, 0, 120, 600, ink)).join(''),
    poster,
  ][(gift.day - 1) % 4](gift.day, inks);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="1200" viewBox="0 0 600 600"><title>${gift.name}</title>${content}</svg>`;
}
