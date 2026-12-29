/** A estação do site. Nome, frequência e capa mudam só aqui. */
export const STATION = {
  name: "Rádio Olavo",
  /** Fictícia: 71 é o DDD de Salvador, e nenhuma emissora FM do Brasil fica nesta faixa. */
  mhz: 71.1,
  cover: "/radio/capa.jpg",
};
export const FREQUENCY = `${STATION.mhz.toFixed(1)} FM`;

export const RADIO_SITE = "https://radio.wallacedev.com.br";

export function radioPage(language: string, search = "") {
  const url = new URL("/", RADIO_SITE);
  url.searchParams.set("lang", language.split("-")[0]);
  const weather = new URLSearchParams(search).get("clima");
  if (weather === "chuva" || weather === "limpo") url.searchParams.set("clima", weather);
  return url.href;
}

/** A rádio é um app à parte, com API própria. */
export const RADIO_API = process.env.NEXT_PUBLIC_RADIO_API_URL || `${RADIO_SITE}/api`;

/** O que o mostrador alcança. */
export const BAND = { from: 66, to: 108 };
/** Posição no mostrador, de 0 a 100. */
export const dialAt = (mhz: number) => ((mhz - BAND.from) / (BAND.to - BAND.from)) * 100;

/** Tempo mínimo procurando a estação: menos que isso, ninguém vê o ponteiro correr. */
export const SWEEP_MS = 1900;
/** Por onde o ponteiro passa enquanto procura. */
const STOPS = [STATION.mhz, 98.3, 84.5, 104.6, 92.1, 78.8, 101.2, 88.4];
const STOP_S = 0.46;

/** Onde o ponteiro está depois de `seconds` procurando. Depois da primeira volta, não passa mais pela estação. */
export function sweep(seconds: number) {
  const step = Math.max(0, seconds) / STOP_S;
  const index = Math.floor(step);
  const t = step - index;
  const stop = (i: number) => (i < STOPS.length ? STOPS[i] : STOPS[1 + ((i - 1) % (STOPS.length - 1))]);
  return stop(index) + (stop(index + 1) - stop(index)) * t * t * (3 - 2 * t);
}

const SETTLE_S = 1.2;
/** Achou: passa um pouco do ponto, volta e para na estação. */
export const settle = (from: number, seconds: number) =>
  seconds >= SETTLE_S ? STATION.mhz : Math.max(BAND.from, STATION.mhz + (from - STATION.mhz) * Math.exp(-seconds * 5.5) * Math.cos(seconds * 8));
