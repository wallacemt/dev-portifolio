import type { Notice, NoticeSeverity, NoticeType } from "@/types/notifications";

const SEEN_KEY = "owner:seen-notices";
const ID = /^([^:]+):(.+):(\d+)$/;

export const SEVERITY_LABEL: Record<NoticeSeverity, string> = { error: "Erro", warning: "Atenção", info: "Informação" };

const RANK: Record<NoticeSeverity, number> = { error: 0, warning: 1, info: 2 };

export const sortBySeverity = (notices: readonly Notice[]): Notice[] =>
  [...notices].sort((a, b) => RANK[a.severity] - RANK[b.severity] || b.date.localeCompare(a.date));

/** A API aponta a tela; estes avisos se resolvem numa aba específica dela. */
const TABS: Partial<Record<NoticeType, string>> = { overdue_certifications: "certificacoes", pricing_review_due: "orcamento" };

export const noticeHref = ({ type, href }: Notice) => (TABS[type] ? `${href}?tab=${TABS[type]}` : href);

/** Visto também vale quando o grupo só encolheu: nada chegou depois do que já foi visto. */
export function isSeen({ id }: Notice, seen: readonly string[]): boolean {
  const current = ID.exec(id);
  if (!current) return seen.includes(id);
  const [, type, date, count] = current;
  return seen.some((stored) => {
    const old = ID.exec(stored);
    return old !== null && old[1] === type && old[2] >= date && Number(old[3]) >= Number(count);
  });
}

/** Só sobram os ids da lista atual. */
export const carrySeen = (notices: readonly Notice[], seen: readonly string[]): string[] =>
  notices.filter((notice) => isSeen(notice, seen)).map(({ id }) => id);

export function readSeen(): string[] {
  try {
    const stored: unknown = JSON.parse(localStorage.getItem(SEEN_KEY) ?? "[]");
    return Array.isArray(stored) ? stored.filter((id): id is string => typeof id === "string") : [];
  } catch {
    return [];
  }
}

export function writeSeen(ids: readonly string[]): void {
  try {
    localStorage.setItem(SEEN_KEY, JSON.stringify(ids));
  } catch {
    // Sem armazenamento, o "visto" vale só até recarregar.
  }
}

const relative = new Intl.RelativeTimeFormat("pt-BR", { numeric: "auto" });
const UNITS: [Intl.RelativeTimeFormatUnit, number][] = [
  ["year", 31_536_000_000],
  ["month", 2_592_000_000],
  ["day", 86_400_000],
  ["hour", 3_600_000],
  ["minute", 60_000],
];

export function relativeDate(iso: string, now = Date.now()): string {
  const past = now - Date.parse(iso);
  const unit = UNITS.find(([, size]) => past >= size);
  return unit ? relative.format(-Math.floor(past / unit[1]), unit[0]) : "agora";
}
