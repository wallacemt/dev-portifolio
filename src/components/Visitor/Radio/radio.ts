import { useSyncExternalStore } from "react";
import { TRACK_SETS, type Track } from "../Hero/scene.config";
import { musicGain, needleDrop, setAmbience, setVolume } from "../Hero/scene-audio";
import { periodOf, pickSet, salvadorHour } from "../Hero/scene-time";
import { nextTracks, remember } from "./queue";

/**
 * A rádio do site. Vive fora do React: trocar de página ou de idioma não interrompe a música,
 * que só para quando a pessoa desliga.
 */
export interface RadioState {
  on: boolean;
  track: Track | null;
  /** Da mais recente para a mais antiga. */
  played: Track[];
  /** O mar (ou a chuva) toca quando a pessoa olha pela janela; vale até ela silenciar lá. */
  sea: boolean;
  /** De 0 a 1; vale para música, ambiente e efeitos. */
  volume: number;
}

/** Volume de quem nunca mexeu no controle: música de fundo. */
const VOLUME = 0.6;
const VOLUME_KEY = "radio:volume";
const SAVED_KEY = "radio";
const SET_KEY = "hero:track-set";
const TRACKS = TRACK_SETS.flatMap((set) => Object.values(set));
const OFF: RadioState = { on: false, track: null, played: [], sea: true, volume: VOLUME };

let state = OFF;
let audio: HTMLAudioElement | null = null;
let music: GainNode | null = null;
let queue: Track[] = [];
let raining = false;
/** Perto da janela o mar é mais alto. */
let nearSea = false;
/** A janela está aberta em tela cheia: o ambiente vem para a frente e a música vira fundo. */
let gazing = false;
/** Um vídeo está tocando: a rádio espera. */
let waiting = false;
let level = 0;
let goal = 0;
let fader: ReturnType<typeof setInterval> | undefined;
let dipped: ReturnType<typeof setTimeout> | undefined;
let failures = 0;
const listeners = new Set<() => void>();
/** Faixas já baixadas pela cortina de abertura. */
const ready = new Map<string, string>();

function set(patch: Partial<RadioState>) {
  state = { ...state, ...patch };
  listeners.forEach((listener) => listener());
}

function save() {
  try {
    if (state.on && state.track) sessionStorage.setItem(SAVED_KEY, JSON.stringify({ src: state.track.src, at: audio?.currentTime ?? 0 }));
    else sessionStorage.removeItem(SAVED_KEY);
  } catch {
    // Armazenamento bloqueado: a música só não volta depois de recarregar.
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

const ambience = () => setAmbience((state.on || (gazing && state.sea)) && !waiting && !document.hidden, raining, gazing ? 2.2 : nearSea ? 1 : 0.4, gazing);
/** Volume normal da música neste momento: cada faixa é nivelada para soar como as outras. */
const loud = () => (state.track?.gain ?? 1) * (gazing ? 0.25 : 1);

/** Conjunto da visita: diferente do último que a pessoa ouviu. */
function setOfVisit(): number {
  try {
    const current = sessionStorage.getItem(SET_KEY);
    if (current !== null && TRACK_SETS[Number(current)]) return Number(current);
    const last = localStorage.getItem(SET_KEY);
    const next = pickSet(TRACK_SETS.length, last === null ? null : Number(last));
    sessionStorage.setItem(SET_KEY, String(next));
    localStorage.setItem(SET_KEY, String(next));
    return next;
  } catch {
    return 0;
  }
}

/** A primeira faixa combina com a hora em Salvador; depois, todas se revezam. */
export const openingTrack = () => TRACK_SETS[setOfVisit()][periodOf(salvadorHour())];

export const keepTrack = (src: string, url: string) => ready.set(src, url);
export const hasTrack = (src: string) => ready.has(src);

function player(): HTMLAudioElement {
  if (audio) return audio;
  audio = new Audio();
  audio.preload = "none";
  music = musicGain(audio);
  audio.addEventListener("ended", next);
  audio.addEventListener("error", () => {
    // Sem nenhum arquivo, fica só o som do ambiente.
    if (state.on && ++failures < TRACKS.length) next();
    else set({ track: null });
  });
  document.addEventListener("visibilitychange", ambience);
  addEventListener("pagehide", save);
  if ("mediaSession" in navigator) {
    navigator.mediaSession.setActionHandler("play", () => void start());
    navigator.mediaSession.setActionHandler("pause", stop);
    navigator.mediaSession.setActionHandler("nexttrack", next);
  }
  return audio;
}

async function play(track: Track, at = 0): Promise<boolean> {
  const el = player();
  el.src = ready.get(track.src) ?? track.src;
  if (at) el.currentTime = at;
  level = 0;
  if (music) music.gain.value = 0;
  set({ track, played: remember(state.played, track) });
  if (waiting) return true;
  try {
    await el.play();
  } catch (error) {
    // Troca rápida de faixa cancela a anterior; só o bloqueio do navegador interessa.
    return (error as DOMException).name !== "NotAllowedError";
  }
  failures = 0;
  fadeTo(loud());
  if ("mediaSession" in navigator) navigator.mediaSession.metadata = new MediaMetadata({ title: track.title, artist: track.artist });
  return true;
}

export async function start() {
  if (state.on) return;
  needleDrop();
  set({ on: true });
  ambience();
  if (state.track && audio?.src) {
    void audio.play().catch(() => {});
    return fadeTo(waiting ? 0 : loud());
  }
  await play(openingTrack());
}

export function stop() {
  set({ on: false });
  ambience();
  fadeTo(0, () => audio?.pause());
  save();
}

export const toggle = () => (state.on ? stop() : void start());

export function next() {
  if (!state.on) return;
  if (!queue.length) queue = nextTracks(TRACKS, state.track);
  const track = queue.shift();
  if (track) void play(track);
}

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

/** Volta a uma faixa que já tocou, mesmo com a rádio pausada. */
export function choose(track: Track) {
  queue = queue.filter((item) => item !== track);
  if (!state.on) {
    needleDrop();
    set({ on: true });
    ambience();
  }
  void play(track);
}

/** Um vídeo começou ou terminou: a rádio dá a vez e depois volta de onde parou. */
export function yieldTo(video: boolean) {
  if (waiting === video) return;
  waiting = video;
  if (!state.on) return;
  ambience();
  if (video) return fadeTo(0, () => audio?.pause());
  void audio?.play().catch(() => {});
  fadeTo(loud());
}

/** Abaixa a música por um instante, para um som da cena aparecer. */
export function dip(ms = 1600) {
  if (!state.on || waiting) return;
  fadeTo(loud() * 0.35);
  clearTimeout(dipped);
  dipped = setTimeout(() => state.on && !waiting && fadeTo(loud()), ms);
}

/** Abriu ou fechou a janela do quarto. Abrir é um clique, então o som pode tocar mesmo com a rádio desligada. */
export function gaze(open: boolean) {
  if (gazing === open) return;
  gazing = open;
  document.addEventListener("visibilitychange", ambience);
  ambience();
  if (state.on && !waiting) fadeTo(loud());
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
  if (state.on) ambience();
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
}

/** Volume atual, para os vídeos começarem na mesma altura. */
export const volumeNow = () => state.volume;

/** Página recarregada com a rádio ligada: continua de onde estava, no primeiro toque se o navegador exigir. */
export function resume(): (() => void) | undefined {
  if (state.on) return;
  let saved: { src: string; at: number } | null = null;
  try {
    saved = JSON.parse(sessionStorage.getItem(SAVED_KEY) ?? "null");
  } catch {
    return;
  }
  const track = TRACKS.find(({ src }) => src === saved?.src);
  if (!saved || !track) return;
  const { at } = saved;
  const go = ({ target }: Event) => {
    // No próprio disco, quem decide é o clique: aqui ligaria e o clique desligaria em seguida.
    if (target instanceof Element && target.closest(".radio")) return;
    removeEventListener("pointerup", go);
    removeEventListener("keydown", go);
    if (state.on) return;
    set({ on: true });
    ambience();
    void play(track, at);
  };
  addEventListener("pointerup", go);
  addEventListener("keydown", go);
  return () => {
    removeEventListener("pointerup", go);
    removeEventListener("keydown", go);
  };
}

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => void listeners.delete(listener);
};
export const useRadio = () => useSyncExternalStore(subscribe, () => state, () => OFF);
