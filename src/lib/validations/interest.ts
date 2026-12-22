import { z } from "zod";
import type { Interest, InterestCategory, InterestInput } from "@/types/interest";

export const CATEGORIES: Record<InterestCategory, string> = {
  music: "Música", book: "Livros", game: "Jogos", anime: "Animes", film: "Filmes", series: "Séries", other: "Outros",
};
export const INTEREST_STATUS = { now: "No momento", favorite: "Favorito", done: "Concluído" } as const;

const SPOTIFY =
  /^https:\/\/open\.spotify\.com\/(?:intl-[a-z]{2}(?:-[a-z]{2})?\/)?(?:embed\/)?(playlist|album|track)\/([A-Za-z0-9]{22})(?:[/?].*)?$/;

/** Mesma regra do backend; aqui serve para a prévia e o erro imediato. */
export function spotifyEmbed(url: string): string | null {
  const [, type, id] = SPOTIFY.exec(url.trim()) ?? [];
  return type && id ? `https://open.spotify.com/embed/${type}/${id}` : null;
}

export const interestSchema = z
  .object({
    category: z.enum(["music", "book", "game", "anime", "film", "series", "other"]),
    title: z.string().trim().min(1, "Informe o título").max(120, "Use no máximo 120 caracteres"),
    translateTitle: z.boolean(),
    byline: z.string().trim().max(120, "Use no máximo 120 caracteres"),
    note: z.string().trim().max(140, "Use no máximo 140 caracteres"),
    status: z.enum(["", "now", "favorite", "done"]),
    url: z.union([z.literal(""), z.url({ protocol: /^https?$/, message: "Informe um link completo, com https://" })]),
    embedUrl: z.string(),
    active: z.boolean(),
  })
  .refine((data) => data.category !== "music" || !data.embedUrl || spotifyEmbed(data.embedUrl), {
    path: ["embedUrl"], message: "Use o link de uma playlist, álbum ou faixa do Spotify",
  });

export type InterestFormData = z.infer<typeof interestSchema>;

export const interestToForm = (category: InterestCategory, item?: Interest): InterestFormData => ({
  category: item?.category ?? category,
  title: item?.title ?? "",
  translateTitle: item?.translateTitle ?? false,
  byline: item?.byline ?? "",
  note: item?.note ?? "",
  status: item?.status ?? "",
  url: item?.url ?? "",
  embedUrl: item?.embedUrl ?? "",
  active: item?.active ?? true,
});

export const interestToPayload = (form: InterestFormData): InterestInput => ({
  ...form,
  byline: form.byline || null,
  note: form.note || null,
  status: form.status || null,
  url: form.url || null,
  embedUrl: (form.category === "music" && form.embedUrl) || null,
});
