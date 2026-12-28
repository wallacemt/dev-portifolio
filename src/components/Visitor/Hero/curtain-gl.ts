import { compileProgram } from "@/lib/shader-program";

/**
 * Cortina de veludo da abertura. O pano é uma fila de pontos do trilho à barra, ligados por molas:
 * o alto é puxado, o resto vem atrás, balança e assenta. As dobras apertam conforme o pano se recolhe.
 */

const NODES = 13;
const STEP_S = 1 / 240;
/** Tensão entre pontos vizinhos, peso que os devolve à vertical e atrito do ar. */
const TENSION = 620;
const WEIGHT = 16;
const DRAG = 5.5;
const OPEN_S = 1.75;
const MAX_WIDTH = 1700;

const VERTEX = `attribute vec2 p; varying vec2 uv; void main() { uv = vec2(p.x * .5 + .5, .5 - p.y * .5); gl_Position = vec4(p, 0., 1.); }`;

const FRAGMENT = `
precision highp float;
varying vec2 uv;
uniform vec2 size;
uniform float time, glow, lift, away;
uniform float edge[${NODES}];
uniform vec4 touch;

float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
float edgeAt(float y) {
  float f = clamp(y, 0., .9999) * ${NODES - 1}.;
  float r = edge[0];
  for (int i = 0; i < ${NODES - 1}; i++) {
    float t = f - float(i);
    if (t >= 0. && t < 1.) r = mix(edge[i], edge[i + 1], t);
  }
  return r;
}
/* Relevo do pano: dobras grandes, irregulares, com uma menor dentro de cada uma. */
float cloth(float u, float y, float side) {
  float w = u * 9.2 + side * 2.3 + .55 * noise(vec2(u * 4. + side * 9., y * 1.1)) + .22 * noise(vec2(u * 11., y * 2.6 + side * 4.));
  w += .05 * sin(y * 5. - time * 1.1 + side) * y;
  float big = .5 + .5 * cos(w * 6.2832);
  float small = .5 + .5 * cos(w * 15.1 + 1.3 + y * 1.4);
  return pow(big, .75) * .82 + small * .18 * (.4 + .6 * big);
}
vec3 velvet(float height, vec2 slope, vec2 at, float grain) {
  vec3 n = normalize(vec3(-slope, 1.));
  vec3 key = normalize(vec3(.5 - at.x, -.75, .85));
  float light = max(dot(n, key), 0.);
  /* O fio do veludo brilha de lado e escurece de frente. */
  float sheen = pow(1. - n.z, 1.6);
  float hollow = smoothstep(-.05, .75, height);
  vec3 color = vec3(.23, .075, .43) * (.16 + .95 * light) * mix(.3, 1., hollow);
  color += vec3(.5, .27, .86) * sheen * light * .85 * hollow;
  vec3 low = normalize(vec3((at.x - .5) * .6, .9, .55));
  color += vec3(1., .46, .2) * max(dot(n, low), 0.) * smoothstep(.45, 1.05, at.y) * (.1 + .3 * glow) * mix(.35, 1., hollow);
  return color * (.9 + .2 * grain);
}
vec3 gold(float thread, float light) {
  return mix(vec3(.38, .17, .07), vec3(1., .74, .38), thread) * (.35 + .75 * light);
}

void main() {
  float ratio = size.x / size.y;
  float side = step(.5, uv.x);
  float x = abs(uv.x - .5) * 2.;
  float y = uv.y;
  vec4 color = vec4(0.);
  float px = 1. / size.y;
  float grain = noise(uv * size * vec2(.9, .22)) * .6 + hash(floor(uv * size)) * .4;

  float e = edgeAt(y), outer = 1.02 + away;
  if (x >= e && x <= outer) {
    float wide = max(outer - e, .001), u = (x - e) / wide;
    float h = cloth(u, y, side);
    float reach = .5 * ratio * wide / 9.2;
    /* Recolhido, o mesmo pano faz dobras mais fundas. */
    float depth = mix(.020, .036, smoothstep(1., .25, wide));
    float d = .004;
    float hu = (cloth(u + d, y, side) - h) / (d * .5 * ratio * wide);
    float hy = (cloth(u, y + .012, side) - h) / .012;
    vec2 slope = vec2(hu * (side > .5 ? 1. : -1.), hy) * depth * clamp(reach / .045, .55, 1.);
    /* O ponteiro empurra o pano. */
    vec2 to = (uv - touch.xy) * vec2(ratio, 1.);
    float push = touch.z * exp(-dot(to, to) * 26.);
    slope += to * push * 7.;
    color = vec4(velvet(h, slope, uv, grain), 1.);
    /* Barra bordada na beira que abre e franja no chão. */
    float inch = u * wide * .5 * ratio;
    float braid = smoothstep(.0125, .0110, inch) * smoothstep(.0035, .0050, inch);
    float twist = .5 + .5 * sin(y * 520. + inch * 900.);
    color.rgb = mix(color.rgb, gold(twist, .25 + .5 * h), braid);
    float hem = .945 + .006 * h;
    float strand = .5 + .5 * sin((u * wide * ratio * .5) * 900. + sin(y * 60. + time) * .6);
    float fringe = smoothstep(hem, hem + .003, y);
    color.rgb = mix(color.rgb, gold(strand * strand, .2 + .7 * h) * mix(1., .55, smoothstep(hem, 1., y)), fringe);
    float band = smoothstep(hem - .014, hem - .012, y) * (1. - fringe);
    color.rgb = mix(color.rgb, gold(.5 + .5 * sin(y * 900.), .4 + .6 * h), band);
    /* Onde as duas metades se encontram. */
    color.rgb *= mix(.45, 1., smoothstep(0., .03, inch));
    /* Penumbra atrás do nome, que some quando a cortina abre. */
    vec2 name = (uv - vec2(.5, .72)) * vec2(ratio * .72, 1.5);
    color.rgb *= mix(1., .3, exp(-dot(name, name) * 9.) * smoothstep(1., .5, glow));
    color.a = smoothstep(0., px * 2., inch);
  } else if (x < e) {
    /* Sombra do pano no quarto. */
    color.a = .5 * smoothstep(.09, 0., e - x) * step(.001, e);
  }

  /* Bandô: gomos drapeados com franja, à frente de tudo. */
  float cells = max(3., floor(ratio * 3.2 + .5)) ;
  float c = uv.x * cells, k = floor(c), t = fract(c) * 2. - 1.;
  float up = y + lift;
  float drop = .085 + .075 * sqrt(max(0., 1. - t * t));
  float tail = .022;
  float shade = smoothstep(drop + tail + .07, drop + tail, up);
  color.rgb *= 1. - .55 * shade;
  if (up < drop + tail) {
    /* As dobras acompanham a curva do gomo. */
    float curve = up / drop;
    float w = curve * 4.6 + .35 * noise(vec2(t * 2. + k * 5., curve * 3.)) - t * t * .5;
    float h = pow(.5 + .5 * cos(w * 6.2832), .8);
    float d = .004;
    float w2 = (up + d) / drop * 4.6 + .35 * noise(vec2(t * 2. + k * 5., (up + d) / drop * 3.)) - t * t * .5;
    float sy = (pow(.5 + .5 * cos(w2 * 6.2832), .8) - h) / d;
    vec3 swag = velvet(h, vec2(t * .7 + sy * .004 * t, sy * .010), vec2(uv.x, .1), grain) * (1.15 - .5 * t * t);
    float strand = .5 + .5 * sin(uv.x * size.x * 1.15);
    float fringe = smoothstep(drop - .001, drop + .001, up);
    swag = mix(swag, gold(strand * strand, .75) * mix(1., .5, (up - drop) / tail), fringe);
    float cord = smoothstep(.007, .003, abs(up - drop));
    swag = mix(swag, gold(.5 + .5 * sin(uv.x * size.x * .7 + up * 700.), 1.), cord);
    color = vec4(swag, 1.);
  }
  gl_FragColor = vec4(min(color.rgb, 1.) * color.a, color.a);
}`;

export interface Curtain {
  open: () => void;
  stop: () => void;
}

const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

/**
 * Desenha a cortina no canvas e chama `onReady` quando ela aparece. `null` sem WebGL ou sem placa de vídeo: vale a versão em CSS
 * que está por baixo. Se a abertura começar antes de o desenho ficar pronto, também é a de CSS que abre.
 */
export function raiseCurtain(canvas: HTMLCanvasElement, onReady: () => void): Curtain | null {
  const gl = canvas.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: false, failIfMajorPerformanceCaveat: true });
  if (!gl) return null;
  let cloth: Curtain | null = null;
  let late = false;
  void compileProgram(gl, VERTEX, FRAGMENT, () => late).then((program) => {
    if (!program || late) return;
    cloth = hang(canvas, gl, program);
    onReady();
  });
  return {
    open: () => {
      late = true;
      cloth?.open();
    },
    stop: () => {
      late = true;
      if (!cloth) return;
      cloth.stop();
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    },
  };
}

function hang(canvas: HTMLCanvasElement, gl: WebGLRenderingContext, program: WebGLProgram): Curtain {
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const corner = gl.getAttribLocation(program, "p");
  gl.enableVertexAttribArray(corner);
  gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0);
  const at = Object.fromEntries(["size", "time", "glow", "lift", "away", "edge", "touch"].map((name) => [name, gl.getUniformLocation(program, name)]));

  const fit = () => {
    canvas.width = Math.min(MAX_WIDTH, Math.round(innerWidth * Math.min(devicePixelRatio, 1.5)));
    canvas.height = Math.round((canvas.width * innerHeight) / innerWidth);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform2f(at.size, canvas.width, canvas.height);
  };
  fit();
  addEventListener("resize", fit);

  // As metades nascem um pouco sobrepostas.
  const place = new Float32Array(NODES).fill(-0.012);
  const speed = new Float32Array(NODES);
  const touch = { x: 0.5, y: 0.5, power: 0 };
  const move = (event: PointerEvent) => {
    const x = event.clientX / innerWidth;
    const y = event.clientY / innerHeight;
    touch.power = Math.min(1, touch.power + Math.hypot(x - touch.x, y - touch.y) * 4);
    touch.x = x;
    touch.y = y;
  };
  addEventListener("pointermove", move, { passive: true });

  let frame = 0;
  let last = 0;
  let opened = 0;
  let glow = 0;
  const draw = (now: number) => {
    frame = requestAnimationFrame(draw);
    const elapsed = Math.min(0.05, last ? (now - last) / 1000 : 0);
    last = now;
    const since = opened ? (now - opened) / 1000 : 0;
    // Antes de abrir, o cordão estica: o pano cede um pouco para o centro.
    const pull = opened ? ease(Math.min(1, since / OPEN_S)) : 0;
    const goal = -0.012 + pull * 0.86 - (opened ? 0.014 * Math.sin(Math.min(1, since / 0.3) * Math.PI) : 0);
    for (let t = 0; t < elapsed; t += STEP_S) {
      place[0] = goal;
      for (let i = 1; i < NODES; i++) {
        const below = i + 1 < NODES ? place[i + 1] - place[i] : 0;
        speed[i] += (TENSION * (place[i - 1] - place[i] + below) + WEIGHT * (place[0] - place[i]) - DRAG * speed[i]) * STEP_S;
      }
      for (let i = 1; i < NODES; i++) place[i] += speed[i] * STEP_S;
    }
    glow += ((opened ? 1 : 0.35) - glow) * Math.min(1, elapsed * 3);
    touch.power *= Math.exp(-elapsed * 2.6);
    // Recolhidas, as metades saem de cena e o bandô sobe.
    const leave = Math.max(0, since - 1.25) / 1.05;
    gl.uniform1f(at.time, now / 1000);
    gl.uniform1f(at.glow, glow);
    gl.uniform1f(at.lift, ease(Math.min(1, Math.max(0, since - 0.85) / 1.2)) * 0.3);
    gl.uniform1f(at.away, leave * leave * 0.5);
    gl.uniform1fv(at.edge, leave ? place.map((value) => value + leave * leave * 0.62) : place);
    gl.uniform4f(at.touch, touch.x, touch.y, touch.power, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  frame = requestAnimationFrame(draw);
  return {
    open: () => {
      opened = performance.now();
    },
    stop: () => {
      cancelAnimationFrame(frame);
      removeEventListener("resize", fit);
      removeEventListener("pointermove", move);
    },
  };
}
