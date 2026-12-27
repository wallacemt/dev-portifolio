import { swell } from "../Living/swell";

/** Efeitos gerados na hora (agulha, violino, gato e controle) e o ambiente de mar e chuva, gravado. */
let ctx: AudioContext | null = null;
const ambience: { sea?: GainNode; rain?: GainNode } = {};
let tide: ReturnType<typeof setInterval> | undefined;

/** Efeitos e ambiente ficam no fundo, abaixo da música. */
const EFFECTS = 0.4;
let exit: { effects: AudioNode; master: GainNode } | null = null;
let volume = 0.35;

function context() {
  ctx ??= new AudioContext();
  void ctx.resume();
  return ctx;
}

/** Um toque da pessoa solta o som que o navegador segurou. */
export const wake = () => void context();

/** Saída única do site: os efeitos passam por um limitador, para nenhum som dar susto, e tudo obedece ao volume escolhido. */
function output(ac: AudioContext) {
  if (exit) return exit;
  const master = ac.createGain();
  master.gain.value = volume;
  master.connect(ac.destination);
  const limiter = ac.createDynamicsCompressor();
  limiter.threshold.value = -22;
  limiter.knee.value = 4;
  limiter.ratio.value = 14;
  limiter.attack.value = 0.002;
  limiter.release.value = 0.2;
  const effects = ac.createGain();
  effects.gain.value = EFFECTS;
  limiter.connect(effects).connect(master);
  exit = { effects: limiter, master };
  return exit;
}

/** Volume do site, de 0 a 1. A curva acompanha o ouvido: metade do controle soa como metade. */
export function setVolume(value: number) {
  volume = value ** 1.5;
  if (exit && ctx) exit.master.gain.setTargetAtTime(volume, ctx.currentTime, 0.05);
}

/** Liga um tocador à saída do site e devolve o volume dele. No iPhone e no iPad, `audio.volume` não tem efeito; isto tem. */
export function musicGain(player: HTMLMediaElement): GainNode {
  const ac = context();
  const gain = ac.createGain();
  gain.gain.value = 0;
  ac.createMediaElementSource(player).connect(gain).connect(output(ac).master);
  return gain;
}

function noise(ac: AudioContext, seconds: number, shape: (t: number) => number = () => 1) {
  const buffer = ac.createBuffer(1, Math.ceil(ac.sampleRate * seconds), ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * shape(i / ac.sampleRate);
  const source = ac.createBufferSource();
  source.buffer = buffer;
  return source;
}

function connect(ac: AudioContext, source: AudioNode, volume: number) {
  const gain = ac.createGain();
  gain.gain.value = volume;
  source.connect(gain).connect(output(ac).effects);
}

let soundOn = false;
/** O visitante ligou o som do site? Efeitos sem clique só tocam nesse caso. */
export const isSoundOn = () => soundOn;

/** Emenda o fim da gravação no começo, para a repetição não dar tranco. */
function seamless(ac: AudioContext, take: AudioBuffer, overlap = 3) {
  const fade = Math.floor(overlap * take.sampleRate);
  const loop = ac.createBuffer(take.numberOfChannels, take.length - fade, take.sampleRate);
  for (let channel = 0; channel < take.numberOfChannels; channel++) {
    const from = take.getChannelData(channel);
    const to = loop.getChannelData(channel);
    to.set(from.subarray(0, loop.length));
    for (let i = 0; i < fade; i++) {
      const angle = ((i / fade) * Math.PI) / 2;
      to[i] = from[i] * Math.sin(angle) + from[loop.length + i] * Math.cos(angle);
    }
  }
  return loop;
}

/** Gravação em repetição, baixada só na primeira vez que o som liga. */
function bed(ac: AudioContext, file: string): GainNode {
  const gain = ac.createGain();
  gain.gain.value = 0;
  gain.connect(output(ac).effects);
  void fetch(`/audio/ambience/${file}.mp3`)
    .then((response) => response.arrayBuffer())
    .then((bytes) => ac.decodeAudioData(bytes))
    .then((take) => {
      const source = ac.createBufferSource();
      source.buffer = seamless(ac, take);
      source.loop = true;
      source.connect(gain);
      source.start();
    })
    // Sem o arquivo, fica o silêncio.
    .catch(() => {});
  return gain;
}

/** Mar com tempo bom; chuva, com o mar ao fundo, quando está chovendo em Salvador. `level` é a distância da janela. */
export function setAmbience(on: boolean, raining: boolean, level = 1) {
  soundOn = on;
  clearInterval(tide);
  if (!on && !ctx) return;
  const ac = context();
  if (!on) return Object.values(ambience).forEach((gain) => gain.gain.setTargetAtTime(0, ac.currentTime, 0.3));
  ambience.sea ??= bed(ac, "mar");
  if (raining) ambience.rain ??= bed(ac, "chuva");
  // A onda da paisagem puxa de leve o volume do mar.
  const move = () => {
    const wave = swell(performance.now() / 1000);
    ambience.sea?.gain.setTargetAtTime((raining ? 0.06 : 0.16 + wave * 0.1) * level, ac.currentTime, 0.5);
    ambience.rain?.gain.setTargetAtTime((raining ? 0.22 : 0) * level, ac.currentTime, 0.5);
  };
  move();
  tide = setInterval(move, 150);
}

/** Entre uma estação e outra: o botão estala, o chiado respira e um apito escorrega junto com o ponteiro. Devolve quem encerra. */
export function tuningStatic(): () => void {
  const ac = context();
  const now = ac.currentTime;
  const click = noise(ac, 0.03, (t) => Math.exp(-t * 260));
  connect(ac, click, 0.22);
  click.start();

  const master = ac.createGain();
  master.gain.setValueAtTime(0, now);
  master.gain.linearRampToValueAtTime(1, now + 0.15);
  // Conexão lenta: depois de uns segundos, o chiado vira fundo.
  master.gain.setTargetAtTime(0.25, now + 4, 1.5);
  master.connect(output(ac).effects);

  const hum = noise(ac, 2);
  hum.loop = true;
  const band = ac.createBiquadFilter();
  band.type = "bandpass";
  band.Q.value = 0.7;
  const breath = ac.createGain();
  breath.gain.value = 0.13;
  hum.connect(band).connect(breath).connect(master);

  const whistle = ac.createOscillator();
  whistle.type = "sine";
  const thin = ac.createGain();
  thin.gain.value = 0.012;
  whistle.connect(thin).connect(master);

  for (let i = 0; i < 40; i++) {
    const at = now + i * 0.23;
    band.frequency.setTargetAtTime(900 + Math.random() * 2600, at, 0.08);
    breath.gain.setTargetAtTime(0.06 + Math.random() * 0.12, at, 0.05);
    whistle.frequency.setTargetAtTime(500 + Math.random() * 1900, at, 0.09);
    thin.gain.setTargetAtTime(Math.random() > 0.45 ? 0.014 : 0, at, 0.05);
  }
  hum.start();
  whistle.start();
  let over = false;
  return () => {
    if (over) return;
    over = true;
    master.gain.cancelScheduledValues(ac.currentTime);
    master.gain.setTargetAtTime(0, ac.currentTime, 0.09);
    for (const node of [hum, whistle]) node.stop(ac.currentTime + 0.6);
  };
}

const STRINGS = [196, 293.66, 440, 659.25]; // sol, ré, lá, mi

/** Pizzicato de uma das quatro cordas soltas do violino. */
export const pluck = (string: number) => pluckNote(STRINGS[string]);

/** Corda beliscada em qualquer nota (Karplus-Strong). */
export function pluckNote(frequency: number, volume = 0.22) {
  const ac = context();
  const period = Math.round(ac.sampleRate / frequency);
  const buffer = ac.createBuffer(1, ac.sampleRate * 1.4, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < period; i++) data[i] = Math.random() * 2 - 1;
  for (let i = period; i < data.length; i++) {
    data[i] = 0.497 * (data[i - period] + data[Math.max(0, i - period - 1)]);
  }
  const source = ac.createBufferSource();
  source.buffer = buffer;
  connect(ac, source, volume);
  source.start();
}

export function powerUp() {
  const ac = context();
  [523.25, 659.25, 783.99, 1046.5].forEach((frequency, i) => {
    const osc = ac.createOscillator();
    osc.type = "square";
    osc.frequency.value = frequency;
    connect(ac, osc, 0.03);
    osc.start(ac.currentTime + i * 0.07);
    osc.stop(ac.currentTime + i * 0.07 + 0.07);
  });
}

/** Interruptor do abajur. */
export function lampClick(on: boolean) {
  const ac = context();
  const tick = noise(ac, 0.02, (t) => Math.exp(-t * (on ? 420 : 300)));
  connect(ac, tick, 0.12);
  tick.start();
}

/** Projetor de slides trocando a imagem: dois estalos. */
export function slideClick() {
  const ac = context();
  [0, 0.11].forEach((delay, i) => {
    const tick = noise(ac, 0.04, (t) => Math.exp(-t * (i ? 130 : 260)));
    connect(ac, tick, i ? 0.16 : 0.09);
    tick.start(ac.currentTime + delay);
  });
}

/** Ronronar: ruído grave que pulsa cerca de 25 vezes por segundo, em duas respirações. */
export function purr() {
  const ac = context();
  const source = noise(ac, 2.6, (t) => {
    const breath = Math.sin((Math.PI * (t % 1.3)) / 1.3) ** 0.7;
    const pulse = Math.max(0, Math.sin(2 * Math.PI * (t % 2.6 < 1.3 ? 25 : 22) * t)) ** 2;
    return breath * pulse;
  });
  const filter = ac.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = 260;
  source.connect(filter);
  connect(ac, filter, 0.5);
  source.start();
}

/** Miado curto: a nota sobe e desce enquanto a "boca" abre e fecha. */
export function meow(strength = 1) {
  const ac = context();
  const now = ac.currentTime;
  const voice = ac.createOscillator();
  voice.type = "sawtooth";
  voice.frequency.setValueAtTime(480, now);
  voice.frequency.exponentialRampToValueAtTime(760, now + 0.16);
  voice.frequency.exponentialRampToValueAtTime(430, now + 0.58);
  const mouth = ac.createBiquadFilter();
  mouth.type = "bandpass";
  mouth.Q.value = 2.2;
  mouth.frequency.setValueAtTime(650, now);
  mouth.frequency.exponentialRampToValueAtTime(1700, now + 0.2);
  mouth.frequency.exponentialRampToValueAtTime(600, now + 0.58);
  const envelope = ac.createGain();
  envelope.gain.setValueAtTime(0, now);
  envelope.gain.linearRampToValueAtTime(1, now + 0.07);
  envelope.gain.setValueAtTime(1, now + 0.26);
  envelope.gain.linearRampToValueAtTime(0, now + 0.6);
  voice.connect(mouth).connect(envelope);
  connect(ac, envelope, 0.07 * strength);
  voice.start(now);
  voice.stop(now + 0.62);
}

/** Nota com começo e fim suaves; base dos sons das seções. */
function tone(type: OscillatorType, frequency: number, volume: number, start: number, seconds: number, attack = 0.01) {
  const ac = context();
  const at = ac.currentTime + start;
  const osc = ac.createOscillator();
  osc.type = type;
  osc.frequency.value = frequency;
  const envelope = ac.createGain();
  envelope.gain.setValueAtTime(0, at);
  envelope.gain.linearRampToValueAtTime(volume, at + attack);
  envelope.gain.exponentialRampToValueAtTime(0.0001, at + seconds);
  osc.connect(envelope).connect(output(ac).effects);
  osc.start(at);
  osc.stop(at + seconds);
  return osc;
}

/** Ruído filtrado: papel, chiado, vento. */
function hiss(kind: BiquadFilterType, frequency: number, volume: number, start: number, seconds: number, shape: (t: number) => number) {
  const ac = context();
  const source = noise(ac, seconds, shape);
  const filter = ac.createBiquadFilter();
  filter.type = kind;
  filter.frequency.value = frequency;
  source.connect(filter);
  connect(ac, filter, volume);
  source.start(ac.currentTime + start);
  return filter;
}

/** Projetor de cinema pegando velocidade e sumindo no fundo. */
export function projector() {
  hiss("bandpass", 1500, 0.34, 0, 2.6, (t) => {
    const speed = 9 + 9 * Math.min(1, t / 0.7);
    return Math.exp(-((t * speed) % 1) * 9) * Math.min(1, t * 3) * Math.max(0, 1 - t / 2.6);
  });
  tone("triangle", 96, 0.05, 0, 2.4, 0.5);
}

/** TV de tubo: estalo do botão, o baque do tubo, o apito agudo e o chiado que some. */
export function televisionOn() {
  const click = noise(context(), 0.03, (t) => Math.exp(-t * 260));
  connect(context(), click, 0.2);
  click.start();
  const thump = tone("sine", 120, 0.2, 0.5, 0.4);
  thump.frequency.exponentialRampToValueAtTime(48, context().currentTime + 0.85);
  const whine = tone("sine", 5200, 0.008, 0.5, 1.3, 0.2);
  whine.frequency.exponentialRampToValueAtTime(9800, context().currentTime + 1.1);
  hiss("highpass", 1800, 0.07, 0.52, 0.95, (t) => Math.exp(-t * 3.2));
}

/** Página de partitura virando. */
export function pageTurn() {
  const filter = hiss("bandpass", 1300, 0.3, 0, 0.55, (t) => Math.sin((Math.PI * t) / 0.55) ** 2 * (0.6 + 0.4 * Math.sin(t * 90)));
  filter.frequency.exponentialRampToValueAtTime(4200, context().currentTime + 0.5);
  hiss("lowpass", 700, 0.22, 0.5, 0.09, (t) => Math.exp(-t * 60));
}

/** A carta se dobra, pousa na água e uma onda a leva. */
export function setSail() {
  pageTurn();
  hiss("lowpass", 900, 0.3, 1.95, 0.3, (t) => Math.exp(-t * 14));
  hiss("lowpass", 620, 0.24, 2.1, 3.4, (t) => Math.sin((Math.PI * t) / 3.4) ** 2);
}

/** Sinos da igreja, ao longe. */
export function churchBells() {
  [[392, 0], [523.25, 0.62], [392, 1.24]].forEach(([note, start]) => {
    // Parciais de um sino de bronze, incluindo a terça menor.
    [[0.5, 0.35], [1, 1], [1.19, 0.5], [1.5, 0.3], [2, 0.4], [2.74, 0.16]].forEach(([ratio, volume]) => {
      tone("sine", note * ratio, 0.032 * volume, start, 3.1 / Math.sqrt(ratio + 0.4), 0.004);
    });
  });
}

/** Uma arcada longa no violino, em lá. */
export function bowNote() {
  const ac = context();
  const now = ac.currentTime;
  const string = ac.createOscillator();
  string.type = "sawtooth";
  string.frequency.setValueAtTime(436, now);
  string.frequency.linearRampToValueAtTime(440, now + 0.25);
  const vibrato = ac.createOscillator();
  vibrato.frequency.value = 5.6;
  const depth = ac.createGain();
  depth.gain.setValueAtTime(0, now + 0.5);
  depth.gain.linearRampToValueAtTime(4, now + 1.1);
  vibrato.connect(depth).connect(string.frequency);
  // Caixa do instrumento: duas ressonâncias.
  const envelope = ac.createGain();
  envelope.gain.setValueAtTime(0, now);
  envelope.gain.linearRampToValueAtTime(1, now + 0.7);
  envelope.gain.linearRampToValueAtTime(0, now + 2.5);
  for (const [frequency, volume] of [[480, 0.05], [1250, 0.022]]) {
    const body = ac.createBiquadFilter();
    body.type = "bandpass";
    body.frequency.value = frequency;
    body.Q.value = 1.1;
    string.connect(body).connect(envelope);
    connect(ac, envelope, volume);
  }
  for (const node of [string, vibrato]) {
    node.start(now);
    node.stop(now + 2.6);
  }
}

/** Arpejo de cordas beliscadas, uma por tecnologia. */
export function arpeggio() {
  [196, 220, 261.63, 293.66, 329.63, 392].forEach((note, i) => setTimeout(() => pluckNote(note, 0.09), 700 + i * 90));
}

/** Vento no varal e dois pregadores. */
export function clothesline() {
  hiss("bandpass", 420, 0.3, 0, 2.4, (t) => Math.sin((Math.PI * t) / 2.4) ** 2 * (0.7 + 0.3 * Math.sin(t * 5)));
  [0.5, 0.95].forEach((start) => hiss("bandpass", 2300, 0.35, start, 0.035, (t) => Math.exp(-t * 170)));
}

/** Grilos da rua de noite. */
export function crickets() {
  [0, 0.75, 1.5].forEach((start) => {
    [0, 0.07, 0.14, 0.21].forEach((beat) => tone("sine", 4350, 0.011, start + beat, 0.055, 0.012));
  });
}

/** Pincel passando na tela, duas vezes. */
export function brushStroke() {
  [0, 0.42].forEach((start) => hiss("bandpass", 2600, 0.13, start, 0.36, (t) => Math.sin((Math.PI * t) / 0.36) ** 1.5));
}
