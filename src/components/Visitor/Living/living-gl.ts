import { compileProgram } from "@/lib/shader-program";
import { swell } from "./swell";

/** O que se move em cada pintura, além do que a máscara marca. Posições de 0 a 1 sobre a arte. */
export interface LivingMotion {
  /** Rodas que giram: centro x, centro y, raio (em altura da arte) e voltas por segundo. */
  wheels?: [number, number, number, number][];
  /** Bicho respirando: centro x, linha onde ele se apoia, meia largura e altura. */
  breath?: [number, number, number, number];
  /** Quanto as luzes quentes oscilam, de 0 a 1. */
  flicker?: number;
  /** Multiplica vento e mar; chuva pede mais. */
  wind?: number;
}

const VERTEX = `attribute vec2 p; varying vec2 uv; void main() { uv = vec2(p.x * .5 + .5, .5 - p.y * .5); gl_Position = vec4(p, 0., 1.); }`;

/** Máscara: vermelho = nuvens, verde = água, azul = folhagem. */
const FRAGMENT = `
precision highp float;
varying vec2 uv;
uniform sampler2D art, mask;
uniform float time, swell, wind, flicker, aspect;
uniform vec4 wheels[2];
uniform vec4 breath;

float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
/* Duas cópias da pintura escorregam na mesma direção e se revezam: parece um movimento sem fim. */
vec3 flow(vec2 at, vec2 way, float period, float sky) {
  float a = fract(time / period), b = fract(a + .5);
  vec2 da = way * (a - .5), db = way * (b - .5);
  vec3 ma = texture2D(mask, at - da).rgb, mb = texture2D(mask, at - db).rgb;
  /* Perto da borda, a pintura fica no lugar: palmeira e farol não são arrastados. */
  da *= sky > .5 ? ma.r : ma.g; db *= sky > .5 ? mb.r : mb.g;
  return mix(texture2D(art, at - da).rgb, texture2D(art, at - db).rgb, abs(2. * a - 1.));
}
void main() {
  vec3 m = texture2D(mask, uv).rgb;
  vec2 at = uv;

  /* Folhas: a brisa passa em rajadas. */
  float gust = .55 + .45 * sin(time * .37 + uv.x * 3.);
  at.x += m.b * wind * gust * .006 * sin(time * 1.25 + uv.y * 9. + uv.x * 5.);
  at.y += m.b * wind * gust * .003 * sin(time * 1.6 + uv.x * 14.);

  if (breath.z > 0.) {
    float rise = clamp((breath.y - at.y) / breath.w, 0., 1.);
    float inside = exp(-pow((at.x - breath.x) / breath.z, 2.) * 1.6) * step(at.y, breath.y) * (1. - smoothstep(.95, 1.5, (breath.y - at.y) / breath.w));
    at.y += inside * rise * breath.w * .045 * (.5 + .5 * sin(time * 1.5));
  }
  for (int i = 0; i < 2; i++) {
    vec2 d = (uv - wheels[i].xy) * vec2(aspect, 1.);
    if (length(d) < wheels[i].z) {
      float t = time * wheels[i].w * 6.2832;
      at = wheels[i].xy + mat2(cos(t), sin(t), -sin(t), cos(t)) * d / vec2(aspect, 1.);
    }
  }

  vec3 color = texture2D(art, at).rgb;
  if (m.r > .01) color = mix(color, flow(at, vec2(.05, -.005) * wind, 24., 1.), m.r);
  if (m.g > .01) {
    /* Longe é miúdo; perto da areia, a onda sobe e desce com o som. */
    float near = smoothstep(.62, .95, uv.y);
    vec2 wave = vec2(sin(uv.y * mix(420., 130., near) - time * 1.7 + sin(uv.x * 17.) * 2.) * mix(.0018, .0048, near), sin(uv.x * 34. + uv.y * 60. - time * 1.1) * .0024 * near);
    wave += vec2(-.01, .02) * near * (swell - .4);
    vec3 water = flow(at + wave * wind * m.g, vec2(-.006, .014) * (.35 + near), 7., 0.);
    float shine = smoothstep(.45, .95, dot(water, vec3(.33)));
    water *= 1. + shine * .55 * (noise(vec2(uv.x * 170., uv.y * 420. - time * 2.2)) - .42);
    water += near * swell * .11 * vec3(1., .95, .9) * smoothstep(.4, .8, dot(water, vec3(.33)));
    color = mix(color, water, m.g);
  }
  float warm = smoothstep(.3, .65, color.r - color.b) * smoothstep(.55, .9, color.r);
  color *= 1. + flicker * warm * .3 * (noise(vec2(time * 2.6, floor(uv.x * 14.) * 7.)) - .5);
  gl_FragColor = vec4(color, 1.);
}`;

const FRAME_MS = 1000 / 30;
/** Celular tem mais pontos por polegada e menos GPU: ali, menos pixels não se notam. */
const maxWidth = () => (matchMedia("(pointer: coarse)").matches ? 1280 : 1920);

/**
 * Desenha a pintura viva no canvas. Devolve a limpeza, ou `null` sem WebGL: a imagem parada continua por baixo.
 * Sem placa de vídeo também: desenhar no processador 30 vezes por segundo trava a página.
 */
export function animatePainting(canvas: HTMLCanvasElement, art: HTMLImageElement, mask: HTMLImageElement, motion: LivingMotion, onFirstFrame: () => void): (() => void) | null {
  const gl = canvas.getContext("webgl", { alpha: false, antialias: false, powerPreference: "low-power", failIfMajorPerformanceCaveat: true });
  if (!gl) return null;
  let rest: (() => void) | null = null;
  let gone = false;
  void compileProgram(gl, VERTEX, FRAGMENT, () => gone).then((program) => {
    if (program && !gone) rest = paint(canvas, gl, program, art, mask, motion, onFirstFrame);
  });
  return () => {
    gone = true;
    rest?.();
    gl.getExtension("WEBGL_lose_context")?.loseContext();
  };
}

function paint(canvas: HTMLCanvasElement, gl: WebGLRenderingContext, program: WebGLProgram, art: HTMLImageElement, mask: HTMLImageElement, motion: LivingMotion, onFirstFrame: () => void): () => void {
  gl.useProgram(program);

  // A pintura cobre a caixa (`object-fit: cover`) e costuma ser mais larga que ela: vale a largura da pintura, não a da caixa.
  // `naturalWidth` vem dividido pela densidade da imagem responsiva; daqui só serve a proporção.
  const shape = art.naturalWidth / art.naturalHeight;
  const covered = Math.max(canvas.offsetWidth, canvas.offsetHeight * shape);
  canvas.width = Math.min(maxWidth(), Math.round(covered * 1.07 * Math.min(devicePixelRatio, 2)));
  canvas.height = Math.round(canvas.width / shape);
  gl.viewport(0, 0, canvas.width, canvas.height);

  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const corner = gl.getAttribLocation(program, "p");
  gl.enableVertexAttribArray(corner);
  gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0);

  const at = (name: string) => gl.getUniformLocation(program, name);
  [art, mask].forEach((image, unit) => {
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, image);
    for (const side of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, side, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  });
  gl.uniform1i(at("art"), 0);
  gl.uniform1i(at("mask"), 1);
  gl.uniform1f(at("aspect"), canvas.width / canvas.height);
  gl.uniform1f(at("wind"), motion.wind ?? 1);
  gl.uniform1f(at("flicker"), motion.flicker ?? 0);
  gl.uniform4fv(at("wheels"), [0, 1].flatMap((i) => motion.wheels?.[i] ?? [0, 0, 0, 0]));
  gl.uniform4fv(at("breath"), motion.breath ?? [0, 0, 0, 0]);
  const time = at("time");
  const tide = at("swell");

  let frame = 0;
  let last = 0;
  let drawn = false;
  const draw = (now: number) => {
    frame = requestAnimationFrame(draw);
    if (now - last < FRAME_MS - 2) return;
    last = now;
    // O tempo dá a volta a cada 26 min: a precisão do shader não se perde em abas esquecidas.
    gl.uniform1f(time, (now / 1000) % 1560);
    gl.uniform1f(tide, swell(now / 1000));
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (drawn) return;
    drawn = true;
    onFirstFrame();
  };
  const observer = new IntersectionObserver(([entry]) => {
    cancelAnimationFrame(frame);
    if (entry.isIntersecting) frame = requestAnimationFrame(draw);
  });
  observer.observe(canvas);
  return () => {
    observer.disconnect();
    cancelAnimationFrame(frame);
  };
}
