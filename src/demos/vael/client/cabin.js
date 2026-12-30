import { arc, camera } from './cabin-camera.mjs';

function projection(gl) {
  const program = gl.createProgram();
  function attach(type, source) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  attach(gl.VERTEX_SHADER, 'attribute vec2 xy; void main() {gl_Position = vec4(xy,0.,1.);}');
  attach(
    gl.FRAGMENT_SHADER,
    `
    precision highp float;
    uniform sampler2D panorama;
    uniform vec2 size,tilt;
    uniform float yaw,horizon,focal,arc;
    void main() {
      vec2 p = (vec2(gl_FragCoord.x,size.y-gl_FragCoord.y) - size * .5) / focal;
      vec3 ray = vec3(p.x, p.y * tilt.x + tilt.y, tilt.x - p.y * tilt.y);
      float u = yaw + atan(ray.x,ray.z) / (2. * arc);
      float v = horizon + atan(ray.y,length(ray.xz)) / arc;
      gl_FragColor = texture2D(panorama, vec2(fract(u), v));
    }`,
  );
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const pos = gl.getAttribLocation(program, 'xy');
  gl.enableVertexAttribArray(pos);
  gl.vertexAttribPointer(pos, 2, gl.FLOAT, false, 0, 0);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  for (const key of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T])
    gl.texParameteri(gl.TEXTURE_2D, key, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  const uniform = (name) => gl.getUniformLocation(program, name);
  const size = uniform('size'),
    focal = uniform('focal'),
    tilt = uniform('tilt'),
    yaw = uniform('yaw'),
    level = uniform('horizon');
  gl.uniform1f(uniform('arc'), arc);
  let loaded;
  return (image, x, horizon, cos, sin, f, w, h) => {
    if (loaded !== image) {
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, image);
      loaded = image;
    }
    gl.viewport(0, 0, w, h);
    gl.uniform2f(size, w, h);
    gl.uniform2f(tilt, cos, sin);
    gl.uniform1f(yaw, x);
    gl.uniform1f(level, horizon);
    gl.uniform1f(focal, f);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
}
export function cabin(canvas, repaint) {
  const gl = canvas.getContext('webgl', { alpha: false, antialias: false });
  let render = gl && projection(gl);
  canvas.onwebglcontextlost = (e) => {
    e.preventDefault();
    render = null;
    repaint();
  };
  canvas.onwebglcontextrestored = () => {
    render = projection(gl);
    repaint();
  };
  return (id, image, state, width, height) => {
    const perspective = render && (location.protocol !== 'file:' || image.src.startsWith('data:'));
    const lens = camera(id, state, width, height, perspective);
    const { x, y, horizon, cos, sin, focal } = lens;
    canvas.hidden = !perspective;
    const surface = canvas.parentElement;
    if (perspective) {
      surface.style.backgroundImage = '';
      const ratio = Math.min(2, devicePixelRatio, 2400 / Math.max(width, height));
      const w = Math.round(width * ratio),
        h = Math.round(height * ratio);
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      render(image, x, horizon, cos, sin, focal * ratio, w, h);
    } else {
      const size = arc * focal;
      surface.style.backgroundImage = 'url("' + image.src + '")';
      surface.style.backgroundSize = 2 * size + 'px ' + size + 'px';
      surface.style.backgroundPosition =
        width / 2 - x * size * 2 + 'px ' + (height / 2 - y * size) + 'px';
    }
    return lens;
  };
}
