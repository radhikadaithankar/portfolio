export const vertexSource = `#version 300 es
in vec2 a;
void main() { gl_Position = vec4(a, 0., 1.); }`;

/**
 * Two sets of threads, lit separately. Each thread catches the light along its
 * own direction, so the balance between warp and weft colour changes with the
 * slope of the cloth. That is what makes shot silk change colour.
 *
 * All positions are in CSS pixels, with y pointing down.
 */
export const fragmentSource = `#version 300 es
precision highp float;
uniform vec2 size;        // CSS pixels
uniform float dpr;
uniform float pitch;      // thread width, device pixels
uniform float time;
uniform vec2 light;       // CSS pixels
uniform vec3 warp, weft;
uniform float border;     // zari border height, CSS pixels. 0 for none
uniform sampler2D press;  // slope left behind by the pointer
uniform sampler2D words;  // the text to weave in
out vec4 color;

float hash(float n) { return fract(sin(n * 127.1) * 43758.5453); }

float drape(vec2 p) {
  vec2 q = p / 560.;
  float t = time * .12;
  q += .32 * vec2(sin(q.y * 1.7 + t * 1.3), sin(q.x * 1.3 - t));
  float a = sin(q.x * 1.9 + q.y * 1.05 + 1.3 * sin(q.y * 1.3 + t * .8));
  float b = sin(q.x * -1.1 + q.y * 2.7 + 1.1 * sin(q.x * 1.7 - t * .7));
  float c = sin(q.x * 5.2 + q.y * 2.6 + 2.1 * a + t * .6);
  float d = sin(q.x * 9.5 - q.y * 3.1 + 2.6 * b + 1.4 * c);
  float crease = 1. - sqrt(c * c + .035);
  return a * .52 + b * .34 + c * .11 + crease * crease * .1 + d * .018;
}

// Brightness of a thread lying along T. Silk is shiny along its length.
float sheen(vec3 T, vec3 H, float tight) {
  float d = dot(T, H);
  return pow(max(0., 1. - d * d), tight);
}

void main() {
  vec2 device = vec2(gl_FragCoord.x, size.y * dpr - gl_FragCoord.y);
  vec2 p = device / dpr;

  float e = 2.;
  float h = drape(p);
  vec2 slope = vec2(drape(p + vec2(e, 0.)) - h, drape(p + vec2(0., e)) - h) / e * 190.;
  vec2 push = texture(press, p / size).rg;
  slope += push;

  // Threads drift with the cloth, so the weave bends where it folds.
  vec2 thread = (device + (slope * 2.2 + push * 5.) * dpr) / pitch;
  vec2 id = floor(thread);
  vec2 f = fract(thread) - .5;
  bool warpOnTop = mod(id.x + id.y, 2.) < 1.;

  vec3 N = normalize(vec3(-slope, 1.));
  vec3 L = normalize(vec3(light - p, 620.));
  vec3 H = normalize(L + vec3(0., 0., 1.));
  vec3 warpAlong = normalize(vec3(0., 1., slope.y));
  vec3 weftAlong = normalize(vec3(1., 0., slope.x));
  float lit = max(0., dot(N, L));

  float warpGlow = sheen(warpAlong, H, 9.);
  float weftGlow = sheen(weftAlong, H, 9.);
  float warpGlint = sheen(warpAlong, H, 70.);
  float weftGlint = sheen(weftAlong, H, 70.);

  // Hand-spun thread is never quite even.
  float slub = .9 + .2 * hash(warpOnTop ? id.x : id.y + 311.);
  slub *= .95 + .05 * sin((warpOnTop ? p.y : p.x) * .05 + 40. * hash(warpOnTop ? id.x : id.y));
  float turn = smoothstep(-.42, .42, slope.x * .62 - slope.y * .5 + (weftGlow - warpGlow) * .55);

  vec3 warpColor = warp * (.4 + .76 * lit * warpGlow + .58 * warpGlint * lit) * mix(1.4, .5, turn);
  vec3 weftColor = weft * (.4 + .76 * lit * weftGlow + .58 * weftGlint * lit) * mix(.5, 1.4, turn);
  float round_ = 1. - 1.15 * (warpOnTop ? f.x * f.x : f.y * f.y);
  float dip = 1. - .5 * (warpOnTop ? f.y * f.y : f.x * f.x);
  float weave = round_ * dip * slub * 1.16;
  vec3 cloth = mix(warpColor, weftColor, warpOnTop ? .36 : .64) * weave;
  cloth += mix(warp, weft, turn) * pow(warpGlint * weftGlint, 2.) * .3 * weave;

  // Zari border: gold threads, stepped to the weave, with a row of points.
  if (border > 0.) {
    vec2 q = (id + .5) * pitch / dpr;
    float up = size.y - q.y;
    float unit = border / 6.;
    float period = border * .62;
    float tri = abs(fract(q.x / period) - .5) * 2.;
    float points = step(unit * 1.9, up) * step(up, unit * 1.9 + (1. - tri) * unit * 3.6);
    float inner = step(unit * 1.9 + unit * .55, up) * step(up, unit * 1.9 + (1. - tri) * unit * 3.6 - unit * 1.15);
    float bands = step(unit * .2, up) * step(up, unit * 1.05) + step(unit * 1.3, up) * step(up, unit * 1.52);
    float gold = clamp(points - inner * .82 + bands, 0., 1.);
    vec3 zari = vec3(.80, .60, .28) * (.48 + .55 * lit * (warpOnTop ? warpGlow : weftGlow) + .7 * weftGlint);
    cloth = mix(cloth, zari * weave, gold);
  }

  // The words are raised, so they throw a soft shadow away from the light.
  vec2 drift = slope * 1.1 + push * 5.;
  vec2 away = normalize(p - light + .001) * 3.;
  vec2 at = (p + drift) / size;
  float ink = texture(words, at).r;
  float shadow = texture(words, at - away / size).r * .5 + texture(words, at - 2.4 * away / size).r * .3;
  cloth *= 1. - .62 * clamp(shadow, 0., 1.);
  float gleam = .84 + .1 * lit + .12 * (warpGlint + weftGlint) * lit;
  vec3 ivory = vec3(.985, .965, .92) * gleam * mix(1., weave, .22);
  color = vec4(mix(cloth, ivory, ink), 1.);
}`;
