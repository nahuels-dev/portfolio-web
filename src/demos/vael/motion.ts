interface Entrance {
  target?: string;
  anchor?: string;
  ease?: string;
  y?: number;
  delay?: number;
  stagger?: number;
  start?: string;
  duration?: number;
}
export function rise(options: Entrance) {
  return {
    'data-rise': '',
    ...Object.fromEntries(Object.entries(options).map(([key, value]) => ['data-' + key, value])),
  };
}
export function zoom(scale: number, end = 'center center', scrub = 0.45) {
  return { 'data-zoom': scale, 'data-end': end, 'data-scrub': scrub };
}
