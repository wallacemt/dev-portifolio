import type { ContainerState, HealthCheck, ProjectOperation, Situation } from "@/types/operations";

export const SITUATION_LABEL: Record<Situation, string> = {
  online: "No ar",
  degraded: "Instável",
  offline: "Fora do ar",
  unknown: "Sem leitura",
};

export const CONTAINER_LABEL: Record<ContainerState, string> = {
  running: "Rodando",
  stopped: "Parado",
  restarting: "Reiniciando",
  unhealthy: "Com falha",
  starting: "Iniciando",
};

export const HEALTH_LABEL: Record<HealthCheck, string> = {
  passing: "Respondendo",
  failing: "Sem resposta válida",
  not_configured: "Não configurado",
};

export const FILTERS = [
  { value: "all", label: "Todos" },
  { value: "problem", label: "Com problema" },
  { value: "unknown", label: "Sem leitura" },
  { value: "online", label: "No ar" },
] as const;

export type SituationFilter = (typeof FILTERS)[number]["value"];

export const parseFilter = (value: string | null): SituationFilter =>
  FILTERS.find((filter) => filter.value === value)?.value ?? "all";

const RANK: Record<Situation, number> = { offline: 0, degraded: 1, unknown: 2, online: 3 };

export const sortBySituation = <T extends { status: Situation; title: string }>(items: readonly T[]): T[] =>
  [...items].sort((a, b) => RANK[a.status] - RANK[b.status] || a.title.localeCompare(b.title, "pt-BR"));

const matches = (status: Situation, filter: SituationFilter) =>
  filter === "all" || (filter === "problem" ? status === "offline" || status === "degraded" : status === filter);

// Em laço, sem função interna: o minificador do Next embutia a antiga `count` e deixava `items` sem renomear,
// e a Central caía em produção com "items is not defined". Só o build mostra; o teste roda o código sem minificar.
export function countSituations(items: readonly { status: Situation }[]): Record<SituationFilter, number> {
  const totals = { all: 0, problem: 0, unknown: 0, online: 0 };
  for (const { status } of items) {
    for (const { value } of FILTERS) if (matches(status, value)) totals[value]++;
  }
  return totals;
}

const plain = (text: string) => text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

export function filterProjects(items: readonly ProjectOperation[], filter: SituationFilter, search: string) {
  const wanted = plain(search.trim());
  return items.filter(({ status, title, stackName }) =>
    matches(status, filter) && plain(`${title} ${stackName ?? ""}`).includes(wanted));
}

/** O panorama não informa os containers esperados: sem stack, endereço nem container achado, falta configurar. */
const isUnmonitored = ({ status, stackName, containers, missingContainers, health }: ProjectOperation) =>
  status === "unknown" && stackName === null && !containers.length && !missingContainers.length && health === "not_configured";

export function containersSummary(operation: ProjectOperation, inventoryRead: boolean): string {
  const { containers, missingContainers } = operation;
  if (!inventoryRead) return "Containers sem leitura";
  if (isUnmonitored(operation)) return "Sem monitoramento configurado";
  const total = containers.length + missingContainers.length;
  if (!total) return "Nenhum container ligado";
  const running = containers.filter(({ state }) => state === "running").length;
  return `${running} de ${total} ${total === 1 ? "container rodando" : "containers rodando"}`;
}

/** Por que o projeto está na situação atual, em frases para o dono. */
export function situationReasons(operation: ProjectOperation, inventoryRead: boolean): string[] {
  const { status, containers, missingContainers, health, alerts } = operation;
  if (inventoryRead && isUnmonitored(operation)) {
    return [
      "Este projeto não tem stack, containers nem endereço de verificação.",
      "Informe a stack ou o endereço de verificação em Editar projeto.",
    ];
  }
  if (status === "unknown") {
    return [
      inventoryRead ? "Nenhum container ligado a este projeto." : "O Portainer não foi lido.",
      health === "not_configured" ? "Não há endereço de verificação." : "O endereço de verificação não respondeu.",
    ];
  }
  const stopped = containers.filter(({ state }) => state !== "running");
  const reasons = [
    ...missingContainers.map((name) => `Container esperado não encontrado: ${name}.`),
    ...stopped.map(({ names, state }) => `${names[0]}: ${CONTAINER_LABEL[state].toLowerCase()}.`),
    health === "failing" && "O endereço de verificação não respondeu.",
    alerts.length > 0 && `${alerts.length} ${alerts.length === 1 ? "alerta ativo" : "alertas ativos"}.`,
  ].filter((reason): reason is string => Boolean(reason));
  if (reasons.length) return reasons;
  return [containers.length ? "Nenhum problema encontrado." : "O endereço de verificação respondeu."];
}

/** Painel do site no Umami, no mesmo endereço do script configurado na API. */
export function umamiDashboardUrl(snippet: string | null, websiteId: string | null): string | null {
  const script = snippet?.match(/ src="([^"]+)"/)?.[1];
  if (!script || !websiteId || !URL.canParse(script)) return null;
  return new URL(`websites/${encodeURIComponent(websiteId)}`, script).href;
}
