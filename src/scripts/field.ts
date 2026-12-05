/**
 * Living background for the red/black gradient field.
 * A slow WebGL "liquid" that follows the same shape as the CSS gradient
 * underneath it. If WebGL is missing, or the reader prefers reduced
 * motion, the CSS gradient simply stays as it is.
 */

const FRAG = `
precision mediump float;
uniform vec2 uRes;
uniform float uTime;
uniform vec2 uGlow;      // centre of the main red glow (0..1, top-left origin)
uniform vec2 uSize;      // its radius in x and y
uniform float uSecond;   // strength of the second, lower-left glow

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
float fbm(vec2 p) {
  float v = 0.0, a = 0.5;
  for (int i = 0; i < 5; i++) { v += a * noise(p); p = p * 2.03 + vec2(1.7, 9.2); a *= 0.5; }
  return v;
}

void main() {
  vec2 uv = gl_FragCoord.xy / uRes;
  uv.y = 1.0 - uv.y;
  vec2 p = uv * vec2(uRes.x / uRes.y, 1.0) * 1.5;
  float t = uTime * 0.035;

  // domain-warped noise: slow, folding, liquid
  vec2 q = vec2(fbm(p + t), fbm(p + vec2(5.2, 1.3) - t));
  float f = fbm(p + 2.4 * q + vec2(t * 0.6, -t * 0.4));

  float g = 1.0 - smoothstep(0.0, 1.0, length((uv - uGlow) / uSize));
  float g2 = (1.0 - smoothstep(0.0, 1.0, length((uv - vec2(0.2, 0.9)) / vec2(0.6, 0.7)))) * uSecond;
  float m = g * (0.45 + 1.0 * f) + g2 * f;

  vec3 ink    = vec3(0.043, 0.027, 0.027);
  vec3 dark   = vec3(0.427, 0.027, 0.043);
  vec3 deep   = vec3(0.541, 0.039, 0.059);
  vec3 bright = vec3(0.816, 0.071, 0.102);
  vec3 col = mix(ink, dark, smoothstep(0.02, 0.35, m));
  col = mix(col, deep, smoothstep(0.30, 0.62, m));
  col = mix(col, bright, smoothstep(0.58, 1.0, m));
  gl_FragColor = vec4(col, 1.0);
}`;

const VERT = `attribute vec2 a; void main() { gl_Position = vec4(a, 0.0, 1.0); }`;

function start(field: HTMLElement) {
  const canvas = document.createElement('canvas');
  canvas.className = 'field-canvas';
  canvas.setAttribute('aria-hidden', 'true');
  const gl = canvas.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'low-power' });
  if (!gl) return;

  const compile = (type: number, src: string) => {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, src);
    gl.compileShader(s);
    return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null;
  };
  const vs = compile(gl.VERTEX_SHADER, VERT);
  const fs = compile(gl.FRAGMENT_SHADER, FRAG);
  if (!vs || !fs) return;
  const prog = gl.createProgram()!;
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
  gl.useProgram(prog);

  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, 'a');
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

  const u = (n: string) => gl.getUniformLocation(prog, n);
  const uRes = u('uRes'), uTime = u('uTime'), uGlow = u('uGlow'), uSize = u('uSize'), uSecond = u('uSecond');

  // Match the shape of the CSS gradient this page uses
  const shape = () => {
    const narrow = innerWidth <= 760;
    if (field.classList.contains('field--corner')) return { glow: [0.85, 0.0], size: [0.6, 1.2], second: 0 };
    if (narrow) return { glow: [0.8, 0.1], size: [1.1, 0.7], second: 0 };
    return { glow: [0.75, 0.2], size: [0.7, 0.9], second: 1 };
  };

  const SCALE = 0.5; // render at half resolution; the image is soft anyway
  const resize = () => {
    const w = Math.max(1, Math.round(field.clientWidth * SCALE));
    const h = Math.max(1, Math.round(field.clientHeight * SCALE));
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    gl.viewport(0, 0, w, h);
    gl.uniform2f(uRes, w, h);
    const s = shape();
    gl.uniform2f(uGlow, s.glow[0], s.glow[1]);
    gl.uniform2f(uSize, s.size[0], s.size[1]);
    gl.uniform1f(uSecond, s.second);
  };

  const t0 = performance.now() - Math.random() * 60000; // start mid-flow, not the same frame every load
  let visible = true, last = 0, raf = 0;
  const frame = (now: number) => {
    raf = 0;
    if (!visible || document.hidden) return;
    if (now - last >= 1000 / 30) { // 30fps is plenty for something this slow
      last = now;
      gl.uniform1f(uTime, (now - t0) / 1000);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
    raf = requestAnimationFrame(frame);
  };
  const kick = () => { if (!raf && visible && !document.hidden) raf = requestAnimationFrame(frame); };

  field.prepend(canvas);
  resize();
  new ResizeObserver(resize).observe(field);
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; kick(); }).observe(field);
  document.addEventListener('visibilitychange', kick);
  gl.uniform1f(uTime, (performance.now() - t0) / 1000);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
  requestAnimationFrame(() => canvas.classList.add('is-on')); // fade in over the CSS gradient
  kick();
}

if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  document.querySelectorAll<HTMLElement>('.field').forEach(start);
}
