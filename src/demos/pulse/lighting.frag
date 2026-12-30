varying vec3 beam;
varying vec3 space;
varying vec2 lamp;
uniform float time;
uniform sampler2D haze;

void main() {
  float r = abs(beam.x) / beam.y;
  float d = beam.z;
  vec2 uv = space.xy * vec2(0.38,0.57) + space.z * vec2(0.45,0.21);
  vec2 drift = vec2(-0.013, -0.006) * time;
  float fog = texture2D(haze,uv + drift).r * 0.55
            + texture2D(haze,uv * 3.35 + drift * 1.8).r * 0.3
            + texture2D(haze,uv * 12.5 + drift * 2.6).r * 0.15;
  float grain = texture2D(haze,gl_FragCoord.xy / 128.0).r;
  float density = 0.26 + 1.55 * fog * fog + 0.18 * grain;
  float core = exp(-110.0 * r*r);
  float halo = exp(-5.7 * r*r);
  float bloom = exp(-17.0 * d);
  float falloff = exp(-1.3 * d) * (0.44 + lamp.y * 0.68);
  vec3 tint = mix(vec3(1.0,0.49,0.27),vec3(1.0,0.115,0.025),lamp.x);
  vec3 light = tint * (halo * (0.29 + 0.27 * lamp.x) + core * (1.55 - 1.2 * lamp.x));
  light += vec3(1.0,0.87,0.7) * (bloom + core * 0.32);
  gl_FragColor = vec4(light * density * falloff, 1.0);
}
