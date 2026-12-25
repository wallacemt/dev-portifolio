import { publicGet } from "@/lib/public-api";
import { htmlLang } from "@/lib/html-lang";

/** A conta dos desenhos. As postagens chegam pela API, que só lê. */
export const DRAWINGS_PROFILE = "https://www.instagram.com/w_stm_arts/";
const PUBLIC_API = process.env.NEXT_PUBLIC_API_URL || "https://api.wallacedev.com.br";

export interface Drawing {
  id: string;
  /** Primeira linha da legenda; null quando ela só tem hashtags. */
  title: string | null;
  permalink: string;
  postedAt: string;
  image: string;
}
/** O desenho como a galeria mostra: sem legenda, a data vira o título. */
export type LabeledDrawing = Pick<Drawing, "id" | "permalink" | "image"> & { title: string; date: string };

export interface DrawingsTexts {
  title: string;
  technique: string;
  view: string;
  previous: string;
  next: string;
  close: string;
  seePost: string;
  seeAll: string;
  /** Contém o marcador {date}. */
  untitled: string;
}
/** Só aparece se o frontend subir antes do backend que traz estas chaves. */
export const DRAWINGS_FALLBACK: DrawingsTexts = {
  title: "Meus desenhos",
  technique: "Desenho meu, em lápis de cor",
  view: "Ver o desenho inteiro",
  previous: "Desenho anterior",
  next: "Próximo desenho",
  close: "Fechar",
  seePost: "Ver no Instagram",
  seeAll: "Ver todos no Instagram",
  untitled: "Desenho de {date}",
};

/** Os mais recentes do Instagram. Sem a API ou sem o token, a lista vem vazia e o site leva à conta. */
export async function getDrawings(): Promise<Drawing[]> {
  const drawings = await publicGet<Drawing[]>("/utilis/drawings").catch(() => []);
  return drawings.map((drawing) => ({ ...drawing, image: new URL(drawing.image, PUBLIC_API).href }));
}

export function labelDrawings(drawings: Drawing[], texts: DrawingsTexts, language: string): LabeledDrawing[] {
  const format = new Intl.DateTimeFormat(htmlLang(language), { dateStyle: "long", timeZone: "America/Bahia" });
  return drawings.map(({ id, title, permalink, image, postedAt }) => {
    const date = format.format(new Date(postedAt));
    return { id, permalink, image, title: title ?? texts.untitled.replace("{date}", () => date), date: title ? date : "" };
  });
}
