/** Mês "AAAA-MM" (ou data ISO) como número contínuo, para medir distâncias no tempo. */
export function monthIndex(date: string): number {
  const [year, month] = date.split("-").map(Number);
  return year * 12 + month - 1;
}

/** "set. de 2025", no idioma da página. As datas são gravadas à meia-noite UTC. */
export function monthLabel(date: string, locale: string): string {
  return new Date(`${date.slice(0, 7)}-01T00:00:00Z`).toLocaleDateString(locale, { month: "short", year: "numeric", timeZone: "UTC" });
}
