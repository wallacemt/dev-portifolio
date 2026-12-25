/** Um passo da linha do tempo, já traduzido e pronto para mostrar. Datas em "AAAA-MM"; `end` nulo = em andamento. */
export interface TimelineStep {
  id: string;
  /** Chave do filtro. */
  group: string;
  start: string;
  end: string | null;
  title: string;
  place: string | null;
  image: string | null;
  /** Tipo, modalidade, situação. */
  tags: string[];
  description: string;
  highlights: string[];
  techs: string[];
  /** Carga horária e afins. */
  facts: string[];
  links: { label: string; href: string }[];
}

const monthsOf = (date: string) => Number(date.slice(0, 4)) * 12 + Number(date.slice(5, 7)) - 1;
/** Quantos meses o passo durou, contando o primeiro e o último. */
export const lengthOf = ({ start, end }: Pick<TimelineStep, "start" | "end">, now: string) => Math.max(1, monthsOf(end ?? now) - monthsOf(start) + 1);

/** "1 ano e 3 meses", no idioma da página. */
export function durationLabel(months: number, locale: string): string {
  const unit = (value: number, name: "year" | "month") => new Intl.NumberFormat(locale, { style: "unit", unit: name, unitDisplay: "long" }).format(value);
  const years = Math.floor(months / 12);
  const parts = [years && unit(years, "year"), months % 12 && unit(months % 12, "month")].filter((part): part is string => Boolean(part));
  return new Intl.ListFormat(locale, { type: "conjunction" }).format(parts);
}

/** Do mais recente ao mais antigo, juntos pelo ano em que terminaram; o que está em andamento vem no ano atual. */
export function byYear(steps: TimelineStep[], now: string): { year: string; steps: TimelineStep[] }[] {
  const ended = ({ end }: TimelineStep) => end ?? now;
  const sorted = [...steps].sort((a, b) => Number(!b.end) - Number(!a.end) || ended(b).localeCompare(ended(a)) || b.start.localeCompare(a.start));
  const years: { year: string; steps: TimelineStep[] }[] = [];
  for (const step of sorted) {
    const year = ended(step).slice(0, 4);
    const known = years.find((group) => group.year === year);
    if (known) known.steps.push(step);
    else years.push({ year, steps: [step] });
  }
  return years.sort((a, b) => b.year.localeCompare(a.year));
}
