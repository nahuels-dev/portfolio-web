import type { Work } from './works';

// The outlines and furnishings share a grid in metres with the area calculations.
const furniture = {
  dining:
    'M-1.8 -0.65 h3.6 v1.3 h-3.6Z M-1.6 -.65 v-.55 h.64 v.55 m.64 0 v-.55 h.64 v.55 m.64 0 v-.55 h.64 v.55 M-1.6 .65 v.55 h.64 v-.55 m.64 0 v.55 h.64 v-.55 m.64 0 v.55 h.64 v-.55',
  bed: 'M-1 -1.2h2v2.4h-2ZM-1 -.5h2 M-.8 -.65v-.4h.7v.4z M.1 -.65v-.4h.7v.4z M-1 -1.2h-.6v.6h.6 M1 -1.2h.6v.6H1',
  seating:
    'M-1.7 -1h3.4v1h-3.4ZM-1.7 -.8h3.4m-.2 0v.8m-1 0v-.8m-1 0v.8m-1 0v-.8 M0 .42a.5 .5 0 1 0 .01 0',
  plant: 'M0 -1a1 1 0 1 1 -.001 0 M0 -1.3v2.6 M-1.3 0h2.6 M-.9 -.9l1.8 1.8 M.9 -.9l-1.8 1.8',
  kiln: 'M-1.1 -1.1h2.2v2.2h-2.2ZM0 -.8a.8 .8 0 1 0 .01 0M0 -.6a.6 .6 0 1 1 -.01 0',
  counter: 'M-1.45 -.4h2.9v.8h-2.9ZM-.4 -.3h.8v.6h-.8ZM-1.45 0h2.9',
};
export function plan(work: Work) {
  const [a, b, c, h] = work.measure;
  const width = a + b + c;
  const breaks = [0, a, a + b];
  const symbols = {
    loma: ['seating', 'dining', 'counter', 'counter', 'bed', 'bed'],
    taller: ['plant', 'seating', 'dining', 'dining', 'kiln', 'kiln'],
    costa: ['plant', 'counter', 'counter', 'dining', 'bed', 'counter'],
  }[work.id] as (keyof typeof furniture)[];
  const elements = symbols.map((key, i) => {
    const zone = Math.floor(i / 2);
    return {
      x: breaks[zone] + work.measure[zone] / 2,
      y: h * (i % 2 ? 0.77 : 0.23),
      d: furniture[key],
    };
  });
  const walls = [a, a + b].map((x) => `M${x} 0V${h / 2 - 0.8}m0 1.6V${h}`).join(' ');
  const outer =
    work.id === 'taller' ? `M0 ${h}V2Q0 0 2 0 H${width}V${h}Z` : `M0 0H${width}V${h}H0Z`;
  return { width, h, breaks, elements, walls, outer };
}
