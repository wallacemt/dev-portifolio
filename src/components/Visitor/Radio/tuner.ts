import type { OnAir } from "./radio";

/** Quanto esperar para tentar de novo: 1 s, 2 s, 4 s… até meio minuto. */
export const retryMs = (failures: number) => Math.min(30_000, 1000 * 2 ** failures);

/** Quando perguntar de novo o que está tocando: logo depois da troca de música, nunca sem parar. */
export const nextCheckMs = (now: OnAir | null) => (now?.onAir ? Math.max(2000, now.endsIn * 1000 + 300) : 60_000);

/** O som ficou para trás (rede ruim, aparelho suspenso)? Então vale sintonizar de novo. */
export const isLate = (listeningMs: number, heardSeconds: number) => listeningMs / 1000 - heardSeconds > 10;
