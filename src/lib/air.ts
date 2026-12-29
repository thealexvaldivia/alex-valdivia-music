/**
 * Air: clouds, mist and sunlight that move over the photographs.
 *
 * The photographs themselves are never altered. A transparent canvas sits on
 * top. Clouds and mist show only behind the people: each mask in assets/masks
 * is white where the air may show and black where it may not. Sunlight also
 * falls on the people, more softly.
 */
import cover from '../assets/masks/cover.webp?inline';
import live from '../assets/masks/duo-live.webp?inline';
import portrait from '../assets/masks/duo-portrait.webp?inline';
import solo from '../assets/masks/solo.webp?inline';

/** `tint` and `strength` match the mist or the sun to the light in each photograph. */
const SCENES = {
  cover: { mask: cover, tint: [0, 0, 0], strength: 0 },
  portrait: { mask: portrait, tint: [1, 0.74, 0.3], strength: 0.62 },
  live: { mask: live, tint: [1, 0.76, 0.3], strength: 0.5 },
  solo: { mask: solo, tint: [0.62, 0.7, 0.7], strength: 0.42 },
};
export type Scene = keyof typeof SCENES;

const NOISE = 256;
const STILL = 40;

const VERTEX = `
attribute vec2 p;
varying vec2 at;
void main() { at = vec2(p.x * 0.5 + 0.5, 0.5 - p.y * 0.5); gl_Position = vec4(p, 0.0, 1.0); }`;

const SHARED = `
precision highp float;
varying vec2 at;
uniform sampler2D noise, mask;
uniform vec4 crop;   /* canvas position to photograph position: offset, scale */
uniform float ratio; /* photograph width / height */
uniform float t;
uniform vec3 tint;
uniform float strength;

float n(vec2 p) { return texture2D(noise, p).r; }

/* A grain of noise hides the steps between greys. */
vec4 grained(vec4 paint) {
  float grain = (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) / 160.0;
  return paint + vec4(vec3(grain), 0.0) * paint.a;
}
`;

const CLOUDS = `
/* Broad shapes, then finer ones that move a little faster and pull them apart. */
float cloud(vec2 p) {
  vec2 pull = vec2(n(p * 0.55 + vec2(t * 0.0011, 0.3)), n(p * 0.55 + vec2(0.7, t * 0.0013))) - 0.5;
  p += pull * 0.22;
  float d = n(p * 0.5) * 0.56;
  d += n(p * 1.35 + vec2(t * 0.0016, 0.17)) * 0.27;
  d += n(p * 3.4 + vec2(t * 0.0030, 0.61)) * 0.12;
  d += n(p * 8.1 + vec2(t * 0.0052, 0.43)) * 0.05;
  return d;
}

void main() {
  vec2 q = crop.xy + at * crop.zw;
  float sky = texture2D(mask, q).r;
  vec4 paint = vec4(0.0);

  if (sky > 0.004) {
    /* Clouds flatten and crowd together towards the horizon. */
    float far = 1.0 / (0.98 - q.y);
    vec2 p = vec2((q.x - 0.5) * ratio * far * 0.33, far * 0.52) + vec2(-t * 0.0080, 0.0);
    float d = cloud(p);
    float body = smoothstep(0.47, 0.70, d);
    /* Lit from the upper right: compare with the density a step that way. */
    float lit = clamp((d - cloud(p + vec2(0.030, -0.045))) * 5.0 + 0.62, 0.0, 1.0);
    vec3 tone = mix(vec3(0.50, 0.52, 0.53), vec3(0.87, 0.885, 0.885), lit);
    float a = body * 0.88 * sky;
    paint = vec4(tone * a, a);
  }

  /* Mist: long, low and faster, thickest along the ridge. */
  float band = smoothstep(0.42, 0.60, q.y) * (1.0 - smoothstep(0.60, 0.84, q.y));
  if (band > 0.0) {
    vec2 m = vec2(q.x * 0.42 * ratio - t * 0.0085, q.y * 1.15 + t * 0.0009);
    float drift = n(m + (n(m * 1.7 + vec2(0.0, t * 0.002)) - 0.5) * 0.16) * 0.7 + n(m * 2.6 - vec2(t * 0.004, 0.2)) * 0.3;
    float a = smoothstep(0.44, 0.78, drift) * band * 0.48;
    paint = paint * (1.0 - a) + vec4(vec3(0.80, 0.82, 0.82) * a, a);
  }

  gl_FragColor = grained(paint);
}`;

const MIST = `
void main() {
  vec2 q = crop.xy + at * crop.zw;
  float open = texture2D(mask, q).r;
  vec2 p = vec2(q.x * ratio, q.y) * 0.34;
  vec2 pull = vec2(n(p * 1.1 + vec2(t * 0.0021, 0.3)), n(p * 1.1 + vec2(0.7, -t * 0.0017))) - 0.5;
  /* Two sheets at different speeds, both rising a little as they pass. */
  float d = n(p * vec2(0.8, 1.25) + pull * 0.24 + vec2(-t * 0.0070, t * 0.0016)) * 0.62;
  d += n(p * vec2(2.1, 2.9) + pull * 0.40 + vec2(-t * 0.0125, t * 0.0040)) * 0.26;
  d += n(p * vec2(5.2, 6.4) + pull * 0.55 + vec2(-t * 0.0190, t * 0.0075)) * 0.12;
  float a = smoothstep(0.42, 0.86, d) * strength * open;
  gl_FragColor = grained(vec4(tint * a, a));
}`;

const SUN = `
void main() {
  vec2 q = crop.xy + at * crop.zw;
  /* The sun sits just outside the top left corner; everything fans out from it. */
  vec2 d = vec2((q.x + 0.10) * ratio, q.y + 0.22);
  float far = length(d);
  float angle = atan(d.y, d.x);

  /* One wide ray that swings right across the photograph and back, about every 18 seconds. */
  float aim = 0.80 + 0.40 * sin(t * 0.35);
  float ray = exp(-pow((angle - aim) / 0.17, 2.0));
  /* Finer shafts inside it, drifting at their own pace. */
  float shafts = n(vec2(angle * 0.62 + t * 0.0130, 0.31)) * 0.6 + n(vec2(angle * 1.7 - t * 0.0210, 0.73)) * 0.4;
  ray *= mix(0.45, 1.25, smoothstep(0.25, 0.80, shafts));
  float side = exp(-pow((angle - aim + 0.44) / 0.09, 2.0)) * 0.42;

  float fade = 1.0 - smoothstep(0.35, 1.75, far);
  float glare = exp(-far * far * 3.4) * (0.80 + 0.20 * sin(t * 0.52));
  float light = ((ray + side) * fade + glare) * strength * mix(0.55, 1.0, texture2D(mask, q).r);
  /* Light adds to the photograph; the alpha takes some of its own light away, so the sun stays golden on white too. */
  gl_FragColor = vec4(grained(vec4(tint * light, 1.0)).rgb * step(0.002, light), min(light * 0.62, 1.0));
}`;

const paintings: Record<Scene, string> = { cover: CLOUDS, portrait: SUN, live: SUN, solo: MIST };

let noise: Uint8Array | undefined;

/** A square of soft noise whose edges meet, so it can repeat without a seam. */
function makeNoise() {
  /* Seeded, so every visitor gets the same sky that was checked by eye. */
  let seed = 7;
  const random = () => {
    seed = (seed * 48271) % 2147483647;
    return seed / 2147483647;
  };
  const sum = new Float32Array(NOISE * NOISE);
  let weight = 0.5;
  for (let cells = 4; cells <= 64; cells *= 2, weight /= 2) {
    const grid = Float32Array.from({ length: cells * cells }, random);
    const step = cells / NOISE;
    for (let y = 0; y < NOISE; y++) {
      const gy = Math.floor(y * step);
      const fy = y * step - gy;
      const v = fy * fy * fy * (fy * (fy * 6 - 15) + 10);
      const r0 = gy * cells;
      const r1 = ((gy + 1) % cells) * cells;
      for (let x = 0; x < NOISE; x++) {
        const gx = Math.floor(x * step);
        const fx = x * step - gx;
        const u = fx * fx * fx * (fx * (fx * 6 - 15) + 10);
        const nx = (gx + 1) % cells;
        const top = grid[r0 + gx] + (grid[r0 + nx] - grid[r0 + gx]) * u;
        const low = grid[r1 + gx] + (grid[r1 + nx] - grid[r1 + gx]) * u;
        sum[y * NOISE + x] += (top + (low - top) * v) * weight;
      }
    }
  }
  /* Stretch to the full range, so every visit gets the same amount of cloud. */
  const sorted = Float32Array.from(sum).sort();
  const lo = sorted[Math.floor(sorted.length * 0.01)];
  const hi = sorted[Math.floor(sorted.length * 0.99)];
  return Uint8Array.from(sum, (v) => Math.max(0, Math.min(255, ((v - lo) / (hi - lo)) * 255)));
}

async function start(photo: HTMLImageElement, canvas: HTMLCanvasElement, scene: Scene) {
  const { tint, strength } = SCENES[scene];
  const mask = new Image();
  mask.src = SCENES[scene].mask;
  try {
    await mask.decode();
  } catch {
    return;
  }
  const gl = canvas.getContext('webgl', { antialias: false, depth: false, powerPreference: 'low-power' });
  /* Without WebGL the visitor simply sees the photograph. */
  if (!gl) return;

  let uniforms: Record<'crop' | 'ratio' | 't', WebGLUniformLocation | null>;
  const setUp = () => {
    const program = gl.createProgram()!;
    for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, SHARED + paintings[scene]]] as const) {
      const shader = gl.createShader(type)!;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
    }
    gl.bindAttribLocation(program, 0, 'p');
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return false;
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

    const texture = (unit: number, wrap: number) => {
      gl.activeTexture(gl.TEXTURE0 + unit);
      gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    };
    texture(0, gl.REPEAT);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.LUMINANCE, NOISE, NOISE, 0, gl.LUMINANCE, gl.UNSIGNED_BYTE, (noise ??= makeNoise()));
    texture(1, gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, mask);
    gl.uniform1i(gl.getUniformLocation(program, 'noise'), 0);
    gl.uniform1i(gl.getUniformLocation(program, 'mask'), 1);
    gl.uniform3f(gl.getUniformLocation(program, 'tint'), tint[0], tint[1], tint[2]);
    gl.uniform1f(gl.getUniformLocation(program, 'strength'), strength);
    uniforms = {
      crop: gl.getUniformLocation(program, 'crop'),
      ratio: gl.getUniformLocation(program, 'ratio'),
      t: gl.getUniformLocation(program, 't'),
    };
    return true;
  };
  if (!setUp()) return;

  /* Visitors who ask their device for less motion get a still sky. */
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let visible = false;
  let frame = 0;
  let last = 0;
  let clock = STILL;

  const draw = () => {
    if (!canvas.clientWidth || gl.isContextLost()) return;
    gl.uniform1f(uniforms.t, clock);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };

  /* Follow the same crop the browser gives the photograph (object-fit: cover). */
  const resize = () => {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (!w || !h) return;
    const dense = Math.min(devicePixelRatio || 1, 1.5, 1920 / Math.max(w, h));
    canvas.width = Math.round(w * dense);
    canvas.height = Math.round(h * dense);
    gl.viewport(0, 0, canvas.width, canvas.height);
    const ratio = mask.naturalWidth / mask.naturalHeight;
    const width = Math.max(w, h * ratio);
    const height = width / ratio;
    const [px, py] = getComputedStyle(photo).objectPosition.split(' ').map((v) => parseFloat(v) / 100);
    gl.uniform4f(uniforms.crop, ((width - w) * px) / width, ((height - h) * py) / height, w / width, h / height);
    gl.uniform1f(uniforms.ratio, ratio);
    draw();
  };

  const tick = (now: number) => {
    frame = requestAnimationFrame(tick);
    /* The first frame can be stamped slightly before `last`. */
    clock += Math.max(0, Math.min((now - last) / 1000, 0.05));
    last = now;
    draw();
  };

  const update = () => {
    cancelAnimationFrame(frame);
    if (visible && !reduced.matches && !document.hidden) {
      last = performance.now();
      frame = requestAnimationFrame(tick);
    }
  };

  reduced.addEventListener('change', update);
  document.addEventListener('visibilitychange', update);
  canvas.addEventListener('webglcontextlost', (e) => e.preventDefault());
  canvas.addEventListener('webglcontextrestored', () => {
    if (setUp()) resize();
  });
  new ResizeObserver(resize).observe(canvas);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    update();
  }).observe(canvas);
}

/** Sets up a photograph's air just before it first scrolls into view. */
export function startAir(photo: HTMLImageElement, canvas: HTMLCanvasElement) {
  const watcher = new IntersectionObserver(
    ([entry]) => {
      if (!entry.isIntersecting) return;
      watcher.disconnect();
      start(photo, canvas, canvas.dataset.air as Scene);
    },
    { rootMargin: '300px' },
  );
  watcher.observe(canvas);
}
