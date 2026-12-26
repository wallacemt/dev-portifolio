import { formatDistanceToNow } from "date-fns";
import { dateLocale } from "@/lib/date-locale";
import { Project } from "@/types/projects";

type Dated = { project: Project; updatedAt: Date | null };

/** Quem mudou por último primeiro; sem mudança registrada, vale a data de criação. */
export const byRecency = (a: Dated, b: Dated) => lastSeen(b) - lastSeen(a);
const lastSeen = ({ project, updatedAt }: Dated) => Number(updatedAt ?? new Date(project.createdAt ?? 0));

const FRESH_DAYS = 30;
/** Mudou há pouco: ganha destaque. */
export const isFresh = ({ updatedAt }: Dated, now = Date.now()) => updatedAt !== null && now - Number(updatedAt) < FRESH_DAYS * 86_400_000;

/** "Atualizado há 3 dias" quando houve mudança; senão, a data em que entrou. */
export const updateLabel = ({ project, updatedAt }: Dated, language: string, labels: { updated: string; updatedAt: string; addedAt: string }) =>
  updatedAt ? formatRelativeUpdate(updatedAt, language, labels.updated) : formatProjectDate(project, language, labels);

// ponytail: only 2 labels, no dictionary system exists on the frontend yet — add real i18n keys here if one shows up.
const DATE_LABELS: Record<NonNullable<Project["dateLabelKey"]>, { pt: string; en: string }> = {
  updatedAt: { pt: "Ultima Atualização", en: "Last Update" },
  addedAt: { pt: "Adicionado Em", en: "Added On" },
};

/**
 * Builds the "label + formatted date" string shown on project cards/modals.
 * Falls back to the legacy pre-formatted `lastUpdateText` when the backend
 * hasn't sent `lastUpdate`/`dateLabelKey` yet.
 */
export function formatProjectDate(project: Project, language: string, labels?: { updatedAt: string; addedAt: string }): string | null {
  const rawDate = project.lastUpdate ?? project.createdAt;

  if (!project.dateLabelKey || !rawDate) {
    return project.lastUpdateText ?? null;
  }

  const formattedDate = new Intl.DateTimeFormat(language, {
    day: "2-digit",
    month: "long",
    year: "numeric",
  }).format(new Date(rawDate));

  const label = labels?.[project.dateLabelKey] ?? DATE_LABELS[project.dateLabelKey][language === "pt" ? "pt" : "en"];
  return `${label} ${formattedDate}`;
}

/**
 * "atualizado há 3 dias" / "updated 3 days ago" — used for the GitHub-driven
 * recency badge on Featured Projects, distinct from formatProjectDate's
 * absolute-date label.
 */
export function formatRelativeUpdate(date: Date, language: string, updatedLabel?: string): string {
  const distance = formatDistanceToNow(date, {
    addSuffix: true,
    locale: dateLocale(language),
  });
  return `${updatedLabel ?? (language === "pt" ? "Atualizado" : "Updated")} ${distance}`;
}
