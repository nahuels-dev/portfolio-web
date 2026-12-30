import vertex from './lighting.vert?raw';
import fragment from './lighting.frag?raw';

interface Frame {
  time: number;
  x: number;
  y: number;
  cues: Float32Array;
}

function createRig(gl: WebGLRenderingContext) {
  const program = gl.createProgram();
  if (!program) return null;
  // WebGL 1 requires matching precision for uniforms shared by both stages.
  const precision = gl.getShaderPrecisionFormat(gl.FRAGMENT_SHADER, gl.HIGH_FLOAT)?.precision
    ? 'highp'
    : 'mediump';
  for (const [type, code] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ] as const) {
    const shader = gl.createShader(type);
    if (!shader) {
      gl.deleteProgram(program);
      return null;
    }
    gl.shaderSource(shader, `precision ${precision} float;\n${code}`);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      gl.deleteShader(shader);
      gl.deleteProgram(program);
      return null;
    }
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return null;
  }
  gl.useProgram(program);

  // The rig stays resident on the GPU. Only cues, direction and time change.
  const vertices = [];
  for (let i = 0; i < 20; i++) {
    vertices.push(-1, 0, i, 1, 0, i, -1, 1, i, -1, 1, i, 1, 0, i, 1, 1, i);
  }
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(vertices), gl.STATIC_DRAW);
  for (const [name, size, offset] of [
    ['corner', 2, 0],
    ['fixture', 1, 8],
  ] as const) {
    const index = gl.getAttribLocation(program, name);
    gl.enableVertexAttribArray(index);
    gl.vertexAttribPointer(index, size, gl.FLOAT, false, 12, offset);
  }
  const noise = new Uint8Array(128 * 128);
  for (let i = 0; i < noise.length; i++) noise[i] = Math.random() * 256;
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.LUMINANCE, 128, 128, 0, gl.LUMINANCE, gl.UNSIGNED_BYTE, noise);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE);
  const aspect = gl.getUniformLocation(program, 'aspect');
  const time = gl.getUniformLocation(program, 'time');
  const aim = gl.getUniformLocation(program, 'aim');
  const cue = gl.getUniformLocation(program, 'cue');

  return (frame: Frame) => {
    gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform1f(aspect, gl.drawingBufferWidth / gl.drawingBufferHeight);
    gl.uniform1f(time, frame.time);
    gl.uniform2f(aim, frame.x, frame.y);
    gl.uniform3fv(cue, frame.cues);
    gl.drawArrays(gl.TRIANGLES, 0, vertices.length / 3);
  };
}

export function startVisual() {
  const canvas = document.querySelector<HTMLCanvasElement>('#lighting')!;
  const hero = document.querySelector<HTMLElement>('.festival')!;
  const controls = hero.querySelector<HTMLElement>('.light-cues')!;
  const buttons = controls.querySelectorAll<HTMLButtonElement>('[data-cue]');
  const pause = hero.querySelector<HTMLButtonElement>('#pause')!;
  const gl = canvas.getContext('webgl', {
    alpha: false,
    antialias: false,
    depth: false,
    powerPreference: 'low-power',
  });
  if (!gl) return;
  let draw = createRig(gl);
  if (!draw) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const frame = { time: 0, x: 0, y: 0, cues: new Float32Array([1, 0, 0]) };
  let visible = true;
  let paused = reduce.matches;
  let active = 0;
  const interval = 1000 / 60;
  let targetX = 0,
    targetY = 0,
    last = 0,
    nextFrame = 0,
    raf = 0;

  function resize() {
    const { clientWidth: width, clientHeight: height } = hero;
    if (!width || !height) return;
    const ratio = Math.min(devicePixelRatio, 2, 1920 / Math.max(width, height));
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    draw?.(frame);
  }
  function tick(now: number) {
    if (now + 0.5 >= nextFrame) {
      const dt = Math.min(0.05, (now - last) / 1000);
      // Preserve the remainder on displays whose refresh rate isn't a multiple of 60.
      nextFrame = (now - nextFrame > interval ? now : nextFrame) + interval;
      const ease = 1 - Math.exp(-6 * dt);
      frame.time += dt;
      frame.x += (targetX - frame.x) * ease;
      frame.y += (targetY - frame.y) * ease;
      for (let i = 0; i < frame.cues.length; i++)
        frame.cues[i] += (Number(i === active) - frame.cues[i]) * ease;
      draw?.(frame);
      last = now;
    }
    raf = requestAnimationFrame(tick);
  }
  function sync() {
    cancelAnimationFrame(raf);
    controls.hidden = !draw;
    pause.classList.toggle('paused', paused);
    pause.setAttribute('aria-label', paused ? 'Reproducir luces' : 'Pausar luces');
    if (draw && visible && !paused && !document.hidden) {
      last = performance.now();
      nextFrame = last + interval;
      raf = requestAnimationFrame(tick);
    }
  }
  function aim(event: PointerEvent) {
    const bounds = hero.getBoundingClientRect();
    targetX = (event.clientX - bounds.left) / bounds.width - 0.5;
    targetY = (event.clientY - bounds.top) / bounds.height - 0.5;
  }
  hero.addEventListener('pointermove', aim);
  hero.addEventListener('pointerdown', aim);
  hero.addEventListener('pointerleave', () => {
    targetX = targetY = 0;
  });
  buttons.forEach((button, i) => {
    button.onclick = () => {
      active = i;
      buttons.forEach((b) => b.setAttribute('aria-pressed', String(b === button)));
      if (paused) {
        frame.cues.fill(0);
        frame.cues[i] = 1;
        draw?.(frame);
      }
    };
  });
  pause.onclick = () => {
    paused = !paused;
    sync();
  };
  reduce.addEventListener('change', () => {
    paused = reduce.matches;
    sync();
  });
  document.addEventListener('visibilitychange', sync);
  canvas.addEventListener('webglcontextlost', (event) => {
    event.preventDefault();
    draw = null;
    sync();
  });
  canvas.addEventListener('webglcontextrestored', () => {
    draw = createRig(gl);
    resize();
    sync();
  });
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  }).observe(hero);
  new ResizeObserver(resize).observe(hero);
  resize();
  sync();
}
