// Each fixture emits a cone through the haze. Project its axis and the
// silhouette of its opening from stage space into the audience's view.
attribute vec2 corner;
attribute float fixture;
uniform float aspect;
uniform float time;
uniform vec2 aim;
uniform vec3 cue;
varying vec3 beam;
varying vec3 space;
varying vec2 lamp;

void main() {
  float side = fixture < 10.0 ? -1.0 : 1.0;
  float rank = mod(fixture,10.0) / 9.0;
  float offset = rank - 0.5;
  float t = time;
  float phase = t * 0.87 + rank * 1.35;
  float reach = clamp(aspect * 0.62, 0.42, 1.4);

  // Fixture positions are pinned to the horizon, even when the image is cropped.
  float source = dot(cue,vec3(0.035 + rank * 0.12, 0.22 + offset * 0.15, 0.025 + rank * 0.29));
  vec3 base = vec3(side * reach * source, 0.0, 1.0);
  float fan = 0.05 + rank * (1.52 + 0.42 * sin(phase)) + 0.16 * sin(phase + side);
  float cross = -1.22 + 1.18 * offset + 0.57 * sin(t * 1.24 + side * 0.36);
  float sweep = side * (1.16 * sin(1.12*t) + 0.36 * offset) - 0.1;
  float slope = side * dot(cue, vec3(fan,cross,sweep)) * reach + aim.x * 0.96;
  float pitch = 0.88 + 0.29 * aim.y + sin(phase + side) * 0.08;
  float depth = 0.52 + 0.24 * cos(phase + 0.7 * side);
  vec3 dir = normalize(vec3(slope, pitch, -depth));
  float lengthToEdge = 1.06 / (dir.y - dir.z * 1.06);
  float distance = lengthToEdge * corner.y;
  vec3 pos = base + distance * dir;

  float broad = step(1.5,mod(fixture,3.0));
  float aperture = mix(0.019,0.083,broad) * (1.0 + cue.z * 0.45);
  float radius = 0.0025 + aperture * distance;
  vec2 normal = normalize(vec2(-dir.y,dir.x - base.x*dir.z));
  vec2 edge = pos.xy + normal * corner.x * radius;
  // Perspective interpolation keeps texture and light density attached to the cone.
  gl_Position = vec4(edge.x * 2.0 / aspect, edge.y * 2.0 - 0.46 * pos.z, 0.0, pos.z);
  beam = vec3(corner.x * radius, radius, distance);
  space = vec3(edge,pos.z);
  lamp = vec2(broad, 0.62 + 0.38 * sin(t * 2.8 - 5.9 * rank + side * 0.39));
}
