import { monthIndex } from "@/lib/months";
import type { TimelineExperience } from "@/services/timeline";
import type { Formation } from "@/types/formations";

export interface JourneyStep {
  id: string;
  kind: "work" | "study";
  title: string;
  place: string;
  /** Tipo e modalidade do trabalho. */
  detail: string;
  /** Carga horária do curso. */
  hours: number | null;
  /** Logo da instituição. */
  logo: string | null;
  start: string;
  /** `null` = em andamento. */
  end: string | null;
  description: string;
  highlights: string[];
  link: string | null;
}

/** Linhas que cabem em uma tela de celular. */
const MAX_STEPS = 8;

/** Trabalhos primeiro na escolha; na partitura, do mais recente (em cima) ao mais antigo. */
export function journeySteps(
  experiences: TimelineExperience[],
  formations: Formation[],
  label: (experience: TimelineExperience) => string,
): JourneyStep[] {
  const work = experiences.map((item): JourneyStep => ({
    id: item.id,
    kind: "work",
    title: item.title.trim(),
    place: item.subtitle?.trim() ?? "",
    // "Freelancer, Freelance" não diz nada a mais.
    detail: item.subtitle?.toLowerCase().startsWith(label(item).toLowerCase()) ? "" : label(item),
    hours: null,
    logo: null,
    start: item.start,
    end: item.end,
    description: item.description,
    highlights: item.highlights ?? [],
    link: null,
  }));
  const study = formations.map((item): JourneyStep => ({
    id: item.id,
    kind: "study",
    title: item.title.trim(),
    place: item.institution.trim(),
    detail: "",
    hours: item.workload || null,
    logo: item.image || null,
    start: item.initialDate.slice(0, 7),
    end: item.concluded ? item.endDate.slice(0, 7) : null,
    description: item.description,
    highlights: [],
    link: item.certificationUrl || null,
  }));
  const recent = (a: JourneyStep, b: JourneyStep) => b.start.localeCompare(a.start);
  return [...work.sort(recent), ...study.sort(recent)].slice(0, MAX_STEPS).sort(recent);
}

/** Onde cada etapa começa e quanto dura, em % da partitura, e as barras de cada ano. */
export function journeyScore(steps: JourneyStep[], now: string) {
  const first = Math.min(...steps.map(({ start }) => monthIndex(start)));
  // O mês atual conta inteiro.
  const last = Math.max(monthIndex(now), ...steps.map(({ start }) => monthIndex(start))) + 1;
  const at = (month: number) => ((month - first) / (last - first)) * 100;
  const notes = steps.map(({ start, end }) => {
    const from = at(monthIndex(start));
    const to = end ? Math.min(100, at(monthIndex(end) + 1)) : 100;
    return { from, length: Math.max(0, to - from) };
  });
  const years: { year: number; at: number }[] = [];
  for (let year = Math.ceil(first / 12); year * 12 < last; year++) years.push({ year, at: at(year * 12) });
  return { notes, years };
}
