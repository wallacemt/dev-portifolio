import { useSyncExternalStore } from "react";
import { musicGain, setAmbience, setVolume, tuningStatic } from "../Hero/scene-audio";
import { FREQUENCY, RADIO_API, STATION, SWEEP_MS } from "./station";
import { isLate, nextCheckMs, retryMs, voiceFor } from "./tuner";

export interface Track {
  id: string;
  title: string;
  artist: string;
}
/** Resposta de `GET /now` da rádio. */
export type OnAir = { onAir: false } | { onAir: true; track: Track; talking?: boolean; listeners?: number; elapsed: number; endsIn: number; played: Track[] };

/**
 * A rádio do site: a API transmite e todo mundo ouve a mesma música ao mesmo tempo. Vive fora do React:
 * trocar de página ou de idioma não interrompe o som, que só para quando a pessoa desliga.
 */
export interface RadioState {
  on: boolean;
  /** `off` é a estação fora do ar (fica só o som do ambiente); `held`, a rádio dando a vez a um vídeo. */
  signal: "tuning" | "live" | "held" | "off";
  track: Track | null;
  /** O locutor está falando: `track` traz o nome dele, e não uma música. */
  talking: boolean;
  /** Quantas pessoas estão ouvindo, contando com esta. */
  listeners: number | null;
  /** O que a estação já tocou, da mais recente para a mais antiga. */
  played: Track[];
  /** O mar (ou a chuva) toca quando a pessoa olha pela janela; vale até ela silenciar lá. */
  sea: boolean;
  /** De 0 a 1; vale para música, ambiente e efeitos. */
  volume: number;
  /** O rádio está aberto em tela cheia. */
  near: boolean;
  /** Língua em que o locutor fala: a do site, até a pessoa escolher no rádio. */
  voice: "pt" | "en";
}

/** Volume de quem nunca mexeu no controle: música de fundo. */
const VOLUME = 0.6;
const VOLUME_KEY = "radio:volume";
const VOICE_KEY = "radio:voice";
const SAVED_KEY = "radio";
const STUCK_MS = 8000;
const OFF: RadioState = { on: false, signal: "tuning", track: null, talking: false, listeners: null, played: [], sea: true, volume: VOLUME, near: false, voice: "pt" };

let state = OFF;
let audio: HTMLAudioElement | null = null;
let music: GainNode | null = null;
let raining = false;
/** Perto da janela o mar é mais alto. */
let nearSea = false;
/** A janela está aberta em tela cheia: o ambiente vem para a frente e a música vira fundo. */
let gazing = false;
/** A pessoa escolheu a voz: a língua do site deixa de mandar nela. */
let chosen = false;
/** Um vídeo está tocando: a rádio espera. */
let waiting = false;
let level = 0;
let goal = 0;
let fader: ReturnType<typeof setInterval> | undefined;
let dipped: ReturnType<typeof setTimeout> | undefined;
let check: ReturnType<typeof setTimeout> | undefined;
let retry: ReturnType<typeof setTimeout> | undefined;
let failures = 0;
/** Som parado: se não voltar sozinho, sintoniza de novo. */
let stuck: ReturnType<typeof setTimeout> | undefined;
/** A procura pela estação: quando a pessoa girou o botão, quem cala o chiado e quando a música entra. */
let searchedAt = 0;
let quietStatic: (() => void) | undefined;
let lock: ReturnType<typeof setTimeout> | undefined;
/** Instante em que o som desta sintonia começou. */
let heardAt = 0;
const listeners = new Set<() => void>();

function set(patch: Partial<RadioState>) {
  state = { ...state, ...patch };
  listeners.forEach((listener) => listener());
}

function save() {
  try {
    if (state.on) sessionStorage.setItem(SAVED_KEY, "on");
    else sessionStorage.removeItem(SAVED_KEY);
  } catch {
    // Armazenamento bloqueado: a rádio só não volta depois de recarregar.
  }
}

/** Leva o volume até o alvo sem degraus. */
function fadeTo(value: number, after?: () => void) {
  goal = value;
  clearInterval(fader);
  fader = setInterval(() => {
    level += Math.sign(goal - level) * Math.min(0.035, Math.abs(goal - level));
    if (music) music.gain.value = level;
    if (level !== goal) return;
    clearInterval(fader);
    after?.();
  }, 50);
}

const ambience = () => setAmbience((state.on || (gazing && state.sea)) && !waiting && !document.hidden, raining, gazing ? 2.2 : nearSea ? 1 : 0.4);
/** Volume normal da música neste momento: já chega nivelada, e a folga de 0,9 deixa o ambiente somar sem estourar. */
const loud = () => (gazing ? 0.25 : 0.9);
const listening = () => state.on && !waiting;

/**
 * Pergunta à estação o que está tocando e marca a próxima pergunta para a troca de música.
 * Sem resposta (rede, API reiniciando) não é o mesmo que fora do ar: devolve `null` e nada muda.
 */
async function ask(): Promise<OnAir | null> {
  clearTimeout(check);
  let now: OnAir | null;
  try {
    const response = await fetch(`${RADIO_API}/now`, { cache: "no-store" });
    if (response.ok) now = (await response.json()) as OnAir;
    else now = response.status < 500 ? { onAir: false } : null;
  } catch {
    now = null;
  }
  if (!state.on) return now;
  clearTimeout(check);
  check = setTimeout(async () => {
    const wasOff = state.signal === "off";
    const again = await ask();
    if (wasOff && again?.onAir && listening()) tune();
  }, nextCheckMs(now, !document.hidden));
  if (!now) return now;
  if (!now.onAir) {
    endSearch();
    set({ signal: "off", track: null, listeners: null });
  }
  else {
    set({ track: now.track, talking: Boolean(now.talking), listeners: now.listeners === undefined ? null : Math.max(1, now.listeners), played: now.played, ...(state.signal === "off" && { signal: "tuning" }) });
    if ("mediaSession" in navigator) navigator.mediaSession.metadata = new MediaMetadata({ title: now.track.title, artist: now.track.artist, album: `${STATION.name}, ${FREQUENCY}`, artwork: [{ src: STATION.cover, sizes: "800x800", type: "image/jpeg" }] });
  }
  return now;
}

/** A API da rádio responde? Fora do ar (`onAir: false`) conta como sim: só some quem não atende. */
export async function reachable() {
  try {
    return (await fetch(`${RADIO_API}/now`, { cache: "no-store" })).status < 500;
  } catch {
    return false;
  }
}

/** O sinal caiu ou a estação saiu do ar. */
async function lost() {
  if (!listening()) return;
  detune();
  set({ signal: "tuning" });
  if ((await ask())?.onAir === false) return;
  clearTimeout(retry);
  retry = setTimeout(() => listening() && tune(), retryMs(failures++));
}

function player(): HTMLAudioElement {
  if (audio) return audio;
  audio = new Audio();
  audio.preload = "none";
  // O som passa pelo Web Audio: sem isto, o navegador entrega silêncio para áudio de outro domínio.
  audio.crossOrigin = "anonymous";
  music = musicGain(audio);
  audio.addEventListener("ended", lost);
  audio.addEventListener("error", () => audio?.hasAttribute("src") && void lost());
  // Conexão cortada no meio nem sempre vira erro: o navegador só fica esperando.
  audio.addEventListener("waiting", () => {
    clearTimeout(stuck);
    stuck = setTimeout(() => void lost(), STUCK_MS);
  });
  audio.addEventListener("playing", () => {
    clearTimeout(stuck);
    if (!listening() || !audio) return;
    if (!heardAt) heardAt = Date.now() - audio.currentTime * 1000;
    // Sempre ao vivo: quem ficou para trás volta para o presente.
    if (isLate(Date.now() - heardAt, audio.currentTime)) return tune();
    failures = 0;
    clearTimeout(lock);
    // O som já chega, mas a estação só "pega" quando o ponteiro teve tempo de procurar.
    lock = setTimeout(() => {
      if (!listening()) return;
      endSearch();
      set({ signal: "live" });
      // Agora a contagem já inclui quem acabou de sintonizar.
      void ask();
      fadeTo(loud());
    }, Math.max(0, searchedAt + SWEEP_MS - Date.now()));
  });
  document.addEventListener("visibilitychange", ambience);
  if ("mediaSession" in navigator) {
    navigator.mediaSession.setActionHandler("play", () => void start());
    navigator.mediaSession.setActionHandler("pause", stop);
  }
  return audio;
}

/** Gira o botão: chiado e ponteiro correndo até a estação aparecer. */
function search() {
  quietStatic?.();
  quietStatic = tuningStatic();
  searchedAt = Date.now();
}
function endSearch() {
  clearTimeout(lock);
  quietStatic?.();
  quietStatic = undefined;
}

/** Sintoniza do ponto atual. Endereço novo a cada vez: transmissão não se retoma de onde parou. */
function tune() {
  clearTimeout(retry);
  clearTimeout(lock);
  // Uma saída suave ainda em curso desligaria a sintonia nova.
  clearInterval(fader);
  const el = player();
  level = 0;
  heardAt = 0;
  if (music) music.gain.value = 0;
  el.src = `${RADIO_API}/stream?lang=${state.voice}&t=${Date.now()}`;
  set({ signal: "tuning" });
  el.play().catch((error: DOMException) => {
    // Só o bloqueio do navegador interessa: queda de sinal chega pelo evento de erro.
    if (error.name === "NotAllowedError") stop();
  });
}

/** Solta a conexão: pausada, ela continuaria recebendo música. */
function detune() {
  clearTimeout(retry);
  clearTimeout(stuck);
  if (!audio?.hasAttribute("src")) return;
  audio.pause();
  audio.removeAttribute("src");
  audio.load();
}

export async function start() {
  if (state.on) return;
  search();
  set({ on: true, signal: "tuning" });
  save();
  ambience();
  if (!waiting) tune();
  await ask();
}

/** Mexer no botão de sintonia: perde a estação e a encontra de novo, ao vivo. */
export function retune() {
  if (!state.on) return void start();
  if (waiting || state.signal === "tuning") return;
  search();
  tune();
  void ask();
}

/** Idioma do site: o áudio reconecta só quando muda a língua do locutor. */
export function followLanguage(language: string) {
  if (!chosen) speak(voiceFor(language));
}

function speak(voice: "pt" | "en") {
  if (voice === state.voice) return;
  set({ voice });
  if (state.on && !waiting) tune();
}

/** Troca a voz no rádio de perto; fica lembrada nas próximas visitas. */
export function chooseVoice(voice: "pt" | "en") {
  chosen = true;
  try {
    localStorage.setItem(VOICE_KEY, voice);
  } catch {
    // Sem armazenamento, vale só nesta visita.
  }
  speak(voice);
}

/** Chega perto do rádio ou volta para a página. */
export const comeNear = (near: boolean) => set({ near });

export function stop() {
  clearTimeout(check);
  endSearch();
  set({ on: false, track: null, listeners: null });
  ambience();
  fadeTo(0, detune);
  save();
}

export const toggle = () => (state.on ? stop() : void start());

/** Volume escolhido pela pessoa, lembrado nas próximas visitas. */
export function changeVolume(volume: number) {
  set({ volume });
  setVolume(volume);
  try {
    localStorage.setItem(VOLUME_KEY, String(volume));
  } catch {
    // Armazenamento bloqueado: vale só nesta página.
  }
}

/** Um vídeo começou ou terminou: a rádio dá a vez e depois volta ao vivo. */
export function yieldTo(video: boolean) {
  if (waiting === video) return;
  waiting = video;
  if (!state.on) return;
  ambience();
  if (video) {
    endSearch();
    set({ signal: "held" });
    return fadeTo(0, detune);
  }
  tune();
  void ask();
}

/** Abaixa a música por um instante, para um som da cena aparecer. */
export function dip(ms = 1600) {
  if (!listening() || state.signal !== "live") return;
  fadeTo(loud() * 0.35);
  clearTimeout(dipped);
  dipped = setTimeout(() => listening() && state.signal === "live" && fadeTo(loud()), ms);
}

/** Abriu ou fechou a janela do quarto. Abrir é um clique, então o som pode tocar mesmo com a rádio desligada. */
export function gaze(open: boolean) {
  if (gazing === open) return;
  gazing = open;
  document.addEventListener("visibilitychange", ambience);
  ambience();
  if (listening() && state.signal === "live") fadeTo(loud());
}

/** O botão de som da janela: cala tudo ou devolve o ambiente. */
export function hush(quiet: boolean) {
  set({ sea: !quiet });
  if (quiet && state.on) stop();
  else ambience();
}

export function setSea(near: boolean, rain?: boolean) {
  nearSea = near;
  raining = rain ?? raining;
  if (state.on || gazing) ambience();
}

export function restoreVolume() {
  let volume = VOLUME;
  try {
    const saved = Number.parseFloat(localStorage.getItem(VOLUME_KEY) ?? "");
    if (saved >= 0 && saved <= 1) volume = saved;
  } catch {
    // Fica o volume padrão.
  }
  setVolume(volume);
  set({ volume });
  try {
    const voice = localStorage.getItem(VOICE_KEY);
    if (voice === "pt" || voice === "en") chooseVoice(voice);
  } catch {
    // Fica a voz do idioma do site.
  }
}

/** Volume atual, para os vídeos começarem na mesma altura. */
export const volumeNow = () => state.volume;

/** Espera o primeiro toque, porque o navegador não deixa tocar antes. Tocar em `except` cancela: ali quem decide é o clique. */
export function onFirstTouch(run: () => void, except: string): () => void {
  const go = (event: Event) => {
    if (event instanceof KeyboardEvent && event.key === "Escape") return;
    leave();
    if (!(event.target instanceof Element && event.target.closest(except))) run();
  };
  const leave = () => {
    removeEventListener("pointerup", go);
    removeEventListener("keydown", go);
  };
  addEventListener("pointerup", go);
  addEventListener("keydown", go);
  return leave;
}

/** Página recarregada com a rádio ligada: volta ao vivo no primeiro toque. */
export function resume(): (() => void) | undefined {
  if (state.on) return;
  try {
    if (!sessionStorage.getItem(SAVED_KEY)) return;
  } catch {
    return;
  }
  return onFirstTouch(() => void start(), ".radio");
}

/** Quem abre o endereço da rádio quer ouvir: toca logo, se o navegador deixar, ou no primeiro toque. */
export function arrive(): () => void {
  void start();
  return onFirstTouch(() => void start(), "button, a, [role='slider']");
}

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => void listeners.delete(listener);
};
export const useRadio = () => useSyncExternalStore(subscribe, () => state, () => OFF);
