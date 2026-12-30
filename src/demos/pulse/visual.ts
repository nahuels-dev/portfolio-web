// All three sculptures share one tube mesh, with a different center line for each preset.
interface Frame {
  time: number;
  x: number;
  y: number;
  form: number;
  zoom: number;
  width: number;
  height: number;
}
type Draw = (frame: Frame) => void;
const tau = 2 * Math.PI;
const turns = 288;
const sides = 32;
const { sin, cos, hypot } = Math;

function point(i: number, f: Frame) {
  const u = (i * tau) / turns;
  const t = f.time;
  let x: number, y: number, z: number;
  if (f.form === 0) {
    x = 0.37 * (sin(u) + 2 * sin(2 * u));
    y = 0.27 * (cos(u) - 2 * cos(2 * u));
    z = -0.57 * sin(3 * u);
  } else if (f.form === 1) {
    x = 1.05 * cos(u);
    y = 0.6 * sin(2 * u);
    z = 0.72 * sin(u);
  } else {
    const r = 0.78 + 0.25 * sin(5 * u + 0.35 * t);
    x = r * cos(2 * u);
    y = 0.85 * r * sin(2 * u);
    z = 0.48 * cos(5 * u + 0.35 * t);
  }
  const a = 0.38 + 0.27 * sin(0.39 * t) + 0.4 * f.x;
  const b = 0.19 * cos(0.5 * t) - 0.42 * f.y;
  const twist = z * cos(b) - y * sin(b);
  const lift = y * cos(b) + z * sin(b);
  const across = x * cos(a) - lift * sin(a);
  const up = 0.79 * (x * sin(a) + lift * cos(a));
  const stretch = Math.min(
    1.38,
    Math.sqrt(Math.max(f.width, f.height) / Math.min(f.width, f.height)),
  );
  const vertical = f.width < f.height;
  const radius = 0.335 + 0.046 * sin(7 * u - 0.93 * t) + 0.022 * cos(3 * u + t);
  return {
    x: vertical ? -up : across * stretch,
    y: vertical ? across * stretch : up,
    z: twist,
    radius,
  };
}

const vertex = `
precision mediump float;
attribute vec3 pos;
attribute vec3 norm;
attribute vec2 uv;
uniform vec2 scale;
varying vec3 normal;
varying vec2 textureUV;
varying float depth;
void main(){
  normal=norm;
  textureUV=uv;
  depth=pos.z;
  gl_Position=vec4(scale*pos.xy,-.4*pos.z,1.);
}`;
const fragment = `
precision mediump float;
varying vec3 normal;
varying vec2 textureUV;
varying float depth;
uniform float t;
uniform float form;
void main(){
  vec3 n=normalize(normal);
  float ridge=textureUV.x*6.283185*86.+t*2.2+sin(12.56637*textureUV.y+t)*2.;
  float rib=sin(ridge);
  vec3 view=normalize(n+vec3(.064*rib,.085*cos(ridge),.0));
  float rim=1.-abs(n.z);
  float band=sin(textureUV.x*18.84955+t*.67+view.y*2.5+view.x+depth);
  float glow=.5+.5*dot(view,normalize(vec3(-.7,.64,.3)));
  vec3 plum=vec3(.29,.005,.86);
  vec3 pink=vec3(1.,.02,.56);
  vec3 orange=vec3(1.,.39,.045);
  vec3 gold=vec3(1.,.96,.41);
  if(form>.5&&form<1.5){
    plum=vec3(.05,.08,.56);pink=vec3(.0,.63,.95);orange=vec3(.23,1.,.66); gold=vec3(.99,1.,.62);
  }else if(form>1.5){
    plum=vec3(.65,.04,.55);pink=vec3(.9,.28,1.);orange=vec3(.43,.76,1.);gold=vec3(.96,.99,1.);
  }
  vec3 color=mix(pink,orange,.48+.52*band);
  color=mix(plum,color,smoothstep(.04,.62,glow));
  color=mix(color,gold,smoothstep(.69,1.,glow)*(.83+.2*band));
  color+=vec3(.18,.34,.48)*pow(rim,2.);
  color+=vec3(.43,.4,.24)*pow(max(0.,dot(view,normalize(vec3(-.26,.58,.78)))),32.);
  color+=vec3(.95,.65,.76)*pow(.5+.5*cos(ridge),5.)*.23;
  color*=.86+.18*depth;
  gl_FragColor=vec4(color,1.);
}`;

function webgl(canvas: HTMLCanvasElement): Draw | null {
  const gl = canvas.getContext('webgl', { alpha: true, antialias: true });
  if (!gl) return null;
  const program = gl.createProgram();
  for (const [type, code] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ] as const) {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, code);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) return null;
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);
  gl.enable(gl.DEPTH_TEST);
  const scale = gl.getUniformLocation(program, 'scale');
  const time = gl.getUniformLocation(program, 't');
  const form = gl.getUniformLocation(program, 'form');

  const vertices = new Float32Array((turns + 1) * (sides + 1) * 8);
  const indices = [];
  for (let i = 0; i < turns; i++)
    for (let j = 0; j < sides; j++) {
      const a = i * (sides + 1) + j,
        b = a + sides + 1;
      indices.push(a, b, a + 1, a + 1, b, b + 1);
    }
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(indices), gl.STATIC_DRAW);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  for (const [attribute, length, start] of [
    ['pos', 3, 0],
    ['norm', 3, 3],
    ['uv', 2, 6],
  ] as const) {
    const location = gl.getAttribLocation(program, attribute);
    gl.enableVertexAttribArray(location);
    gl.vertexAttribPointer(location, length, gl.FLOAT, false, 32, start * 4);
  }
  const ring = Array.from({ length: sides + 1 }, (_, j) => [
    cos((j * tau) / sides),
    sin((j * tau) / sides),
  ]);
  return (frame) => {
    const size = Math.min(frame.width, frame.height) * frame.zoom;
    gl.viewport(0, 0, frame.width, frame.height);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.uniform2f(scale, size / frame.width, size / frame.height);
    gl.uniform1f(time, frame.time);
    gl.uniform1f(form, frame.form);
    let k = 0;
    for (let i = 0; i <= turns; i++) {
      const p = point(i, frame),
        next = point(i + 1, frame),
        prev = point(i - 1, frame);
      // Two perpendicular vectors form the local cross section of the tube.
      const a = next.x - prev.x,
        b = next.y - prev.y,
        c = next.z - prev.z;
      const d = Math.max(hypot(a, b), 0.00001),
        l = hypot(a, b, c);
      for (let j = 0; j <= sides; j++) {
        const [s, t] = ring[j];
        const nx = (s * b) / d + (t * a * c) / (d * l),
          ny = (-s * a) / d + (t * b * c) / (d * l),
          nz = (-t * d) / l;
        vertices[k++] = p.x + p.radius * nx;
        vertices[k++] = p.y + p.radius * ny;
        vertices[k++] = p.z + p.radius * nz;
        vertices[k++] = nx;
        vertices[k++] = ny;
        vertices[k++] = nz;
        vertices[k++] = i / turns;
        vertices[k++] = j / sides;
      }
    }
    gl.bufferData(gl.ARRAY_BUFFER, vertices, gl.DYNAMIC_DRAW);
    gl.drawElements(gl.TRIANGLES, indices.length, gl.UNSIGNED_SHORT, 0);
  };
}

function canvasRibbon(canvas: HTMLCanvasElement): Draw {
  const ctx = canvas.getContext('2d')!;
  // Cache the sphere texture once per palette, including on devices with no GPU.
  const spheres = [
    ['#ffed54', '#ff5b1f', '#ff138f', '#5707c8'],
    ['#ecff8c', '#51ffb1', '#00bff2', '#240e9d'],
    ['#fff', '#8fcfff', '#ee75ff', '#ae1751'],
  ].map((colors) => {
    const sphere = document.createElement('canvas');
    sphere.width = sphere.height = 384;
    const image = sphere.getContext('2d')!;
    const gradient = image.createRadialGradient(114, 117, 6, 192, 192, 191);
    colors.forEach((color, i) => gradient.addColorStop(i / 3, color));
    image.beginPath();
    image.arc(192, 192, 191, 0, tau);
    image.fillStyle = gradient;
    image.fill();
    image.strokeStyle = '#ffffff45';
    image.stroke();
    return sphere;
  });
  return (f) => {
    const unit = (Math.min(f.width, f.height) * f.zoom) / 2;
    ctx.clearRect(0, 0, f.width, f.height);
    const points = Array.from({ length: turns }, (_, i) => point(i, f)).sort((a, b) => a.z - b.z);
    for (const p of points) {
      const x = f.width / 2 + p.x * unit,
        y = f.height / 2 - p.y * unit,
        r = p.radius * unit;
      if (r < 1) continue;
      ctx.drawImage(spheres[f.form], x - r, y - r, r * 2, r * 2);
    }
  };
}

export function startVisual() {
  const hero = document.querySelector<HTMLElement>('.festival')!;
  let canvas = document.querySelector<HTMLCanvasElement>('#sculpture')!;
  const pause = document.querySelector<HTMLButtonElement>('#pause')!;
  const switches = hero.querySelectorAll<HTMLButtonElement>('[data-form]');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const frame: Frame = { time: 0, x: 0, y: 0, form: 0, zoom: 1, width: 1, height: 1 };
  const fallback = () => {
    const next = canvas.cloneNode() as HTMLCanvasElement;
    canvas.replaceWith(next);
    canvas = next;
    return canvasRibbon(canvas);
  };
  let draw = webgl(canvas) ?? fallback();
  canvas.addEventListener('webglcontextlost', () => {
    draw = fallback();
    draw(frame);
  });
  let visible = true,
    paused = reduce.matches,
    raf = 0,
    last = 0,
    targetX = 0,
    targetY = 0;
  function resize() {
    const ratio = Math.min(
      devicePixelRatio,
      1.5,
      1700 / Math.max(hero.clientWidth, hero.clientHeight),
    );
    frame.width = canvas.width = Math.round(hero.clientWidth * ratio);
    frame.height = canvas.height = Math.round(hero.clientHeight * ratio);
    draw(frame);
  }
  function animate(now: number) {
    if (now - last >= 1000 / 60 - 1) {
      const step = Math.min(0.05, (now - last) / 1000);
      frame.time += step;
      frame.x += (targetX - frame.x) * step * 5;
      frame.y += (targetY - frame.y) * step * 5;
      frame.zoom += (1 - frame.zoom) * step * 8;
      draw(frame);
      last = now;
    }
    raf = requestAnimationFrame(animate);
  }
  function sync() {
    cancelAnimationFrame(raf);
    if (visible && !paused && !document.hidden) raf = requestAnimationFrame(animate);
    pause.classList.toggle('paused', paused);
    pause.setAttribute('aria-label', paused ? 'Reproducir animación' : 'Pausar animación');
  }
  hero.addEventListener('pointermove', (event) => {
    targetX = (2 * event.clientX) / hero.clientWidth - 1;
    targetY = (2 * event.clientY) / hero.clientHeight - 1;
  });
  switches.forEach(
    (button, i) =>
      (button.onclick = () => {
        if (frame.form === i) return;
        frame.form = i;
        frame.zoom = paused ? 1 : 0.2;
        switches.forEach((b) => b.setAttribute('aria-pressed', String(b === button)));
        draw(frame);
      }),
  );
  pause.onclick = () => {
    paused = !paused;
    sync();
  };
  reduce.addEventListener('change', () => {
    paused = reduce.matches;
    sync();
  });
  document.addEventListener('visibilitychange', sync);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  }).observe(hero);
  new ResizeObserver(resize).observe(hero);
  resize();
  sync();
}
