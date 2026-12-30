const views = {
  aero: {
    horizon: 0.45,
    center: 0.548,
    driver: 0.423,
    points: [
      [0.376, 0.572],
      [0.5, 0.53],
      [0.5, 0.708],
      [0.622, 0.54],
      [0.948, 0.567],
    ],
  },
  terra: {
    horizon: 0.427,
    center: 0.527,
    driver: 0.426,
    points: [
      [0.379, 0.547],
      [0.5, 0.505],
      [0.5, 0.68],
      [0.618, 0.55],
      [0.948, 0.565],
    ],
  },
  nube: {
    horizon: 0.418,
    center: 0.525,
    driver: 0.436,
    points: [
      [0.389, 0.542],
      [0.51, 0.504],
      [0.503, 0.667],
      [0.62, 0.527],
      [0.958, 0.55],
    ],
  },
  senda: {
    horizon: 0.417,
    center: 0.535,
    driver: 0.425,
    points: [
      [0.379, 0.561],
      [0.507, 0.512],
      [0.503, 0.688],
      [0.62, 0.519],
      [0.955, 0.56],
    ],
  },
};
const wrap = (n) => n - Math.floor(n);
const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, n));

export const arc = Math.PI * 0.365;
export function camera(id, state, width, height, perspective) {
  const { horizon, center, driver, points } = views[id];
  const aspect = width / height;
  const portrait = clamp((1.06 - aspect) / 0.58, 0, 1);
  const front = 0.5 - (0.5 - driver) * portrait;
  const home = center + clamp(aspect - 1.5, 0, 0.4) * 0.042 - 0.017 * portrait;
  const focal = Math.max(width * 1.065, height * (perspective ? 0.936 : 0.985)) * state.scale;
  const half = height / (2 * focal);
  const margin = (perspective ? Math.atan(half) : half) / arc + 0.004;
  const limit = (v) => clamp(v, Math.max(home - 0.265, margin), Math.min(home + 0.24, 1 - margin));
  const y = limit(home + state.pitch);
  const pitch = (y - horizon) * arc;
  const cos = Math.cos(pitch),
    sin = Math.sin(pitch);

  const turn = wrap(state.turn);
  const x = front + turn + (0.5 - front) * (1 - Math.abs(2 * turn - 1));
  function heading(u) {
    const delta = wrap(u - front);
    const t = delta < 1 - front ? (0.5 * delta) / (1 - front) : 1 - (0.5 * (1 - delta)) / front;
    return t + Math.round(state.turn - t);
  }

  function sample(px, py) {
    const a = (px - width / 2) / focal,
      b = (py - height / 2) / focal;
    if (!perspective) return [x + a / (2 * arc), y + b / arc];
    const z = cos - b * sin;
    return [
      x + Math.atan2(a, z) / (2 * arc),
      horizon + Math.atan2(b * cos + sin, Math.hypot(a, z)) / arc,
    ];
  }
  function pan([u, v], px, py) {
    const a = (px - width / 2) / focal,
      b = (py - height / 2) / focal;
    if (!perspective) return { turn: heading(u - a / (2 * arc)), pitch: limit(v - b / arc) - home };
    const latitude = (Math.sin((v - horizon) * arc) * Math.hypot(a, b, 1)) / Math.hypot(b, 1);
    const target = Math.asin(clamp(latitude, -1, 1)) - Math.atan(b);
    const cy = limit(horizon + target / arc);
    const t = (cy - horizon) * arc;
    const offset = Math.atan2(a, Math.cos(t) - b * Math.sin(t));
    return { turn: heading(u - offset / (2 * arc)), pitch: cy - home };
  }
  function project(u, v) {
    const a = (wrap(u - x + 0.5) - 0.5) * 2 * arc;
    if (!perspective) return [width / 2 + focal * a, height / 2 + focal * (v - y) * arc];
    const down = Math.tan((v - horizon) * arc);
    const z = Math.cos(a);
    const depth = z * cos + down * sin;
    if (depth <= 0) return [0, 0];
    return [
      width / 2 + (focal * Math.sin(a)) / depth,
      height / 2 + (focal * (down * cos - z * sin)) / depth,
    ];
  }
  return {
    x: wrap(x),
    y,
    horizon,
    focal,
    cos,
    sin,
    sample,
    pan,
    project,
    points,
    offset: y - home,
  };
}
