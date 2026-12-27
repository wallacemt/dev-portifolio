import type { OnAir } from "./radio";

/** Quanto esperar para tentar de novo: 1 s, 2 s, 4 s… até meio minuto. */
export const retryMs = (failures: number) => Math.min(30_000, 1000 * 2 ** failures);

/** Número por extenso até 9.999; daí em diante, resumido ("12,3 mil"), para caber no visor. */
export const shortCount = (count: number, language: string) =>
  new Intl.NumberFormat(language, count < 10_000 ? {} : { notation: "compact", maximumFractionDigits: 1 }).format(count);

/** Com a página à vista, o número de ouvintes se atualiza neste intervalo. */
const COUNT_MS = 20_000;

/** Quando perguntar de novo o que está tocando: logo depois da troca de música, nunca sem parar. */
export const nextCheckMs = (now: OnAir | null, inSight = false) =>
  now?.onAir ? Math.min(inSight ? COUNT_MS : Number.POSITIVE_INFINITY, Math.max(2000, now.endsIn * 1000 + 300)) : 60_000;

/** O som ficou para trás (rede ruim, aparelho suspenso)? Então vale sintonizar de novo. */
export const isLate = (listeningMs: number, heardSeconds: number) => listeningMs / 1000 - heardSeconds > 10;

/** O locutor fala português para quem lê em português; para os outros idiomas, inglês. */
export const voiceFor = (language: string): "pt" | "en" => (language.toLowerCase().startsWith("pt") ? "pt" : "en");
