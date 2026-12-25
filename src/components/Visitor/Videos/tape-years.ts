import type { YoutubeVideo } from "@/types/youtube";

/** O mesmo fuso no servidor e no navegador, para a data não mudar quando a página acorda. */
const TIME_ZONE = "America/Bahia";

export interface TapeYear {
  year: string;
  /** `channel` é a posição do vídeo na TV. */
  tapes: { video: YoutubeVideo; channel: number }[];
}

/** Um vão da estante por ano, do mais novo para o mais antigo, com as fitas também nessa ordem. */
export function tapesByYear(videos: YoutubeVideo[]): TapeYear[] {
  const years = new Map<string, TapeYear["tapes"]>();
  const tapes = videos.map((video, channel) => ({ video, channel })).sort((a, b) => Date.parse(b.video.publishedAt) - Date.parse(a.video.publishedAt));
  for (const tape of tapes) {
    const year = new Date(tape.video.publishedAt).toLocaleDateString("en", { year: "numeric", timeZone: TIME_ZONE });
    years.set(year, [...(years.get(year) ?? []), tape]);
  }
  return [...years].map(([year, items]) => ({ year, tapes: items }));
}

/** Dia e mês da etiqueta da fita. */
export const tapeDate = (publishedAt: string, language: string) =>
  new Date(publishedAt).toLocaleDateString(language, { day: "numeric", month: "short", timeZone: TIME_ZONE });
