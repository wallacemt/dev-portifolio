import { z } from "zod";

export const AUDIO_MAX_MB = 40;
export const AUDIO_ACCEPT = ".mp3,.m4a,.wav,.flac,.ogg";

/** "1:05" → 65. Vazio quer dizer que a API escolhe. */
export function secondsOf(text: string): number | undefined {
  const [, minutes = "0", seconds] = /^(?:(\d{1,3}):)?(\d{1,4})$/.exec(text.trim()) ?? [];
  return seconds === undefined ? undefined : Number(minutes) * 60 + Number(seconds);
}
export const clockOf = (seconds: number) => `${Math.floor(seconds / 60)}:${String(Math.round(seconds) % 60).padStart(2, "0")}`;

/** "Artista - Título.mp3", o nome mais comum dos arquivos, já preenche os dois campos. */
export function creditOf(filename: string): { title: string; artist: string } {
  const name = filename.replace(/\.[^.]+$/, "").replace(/[_\s]+/g, " ").trim();
  const [artist, ...title] = name.split(" - ");
  return title.length ? { artist: artist.trim(), title: title.join(" - ").trim() } : { artist: "", title: name };
}

const credit = {
  title: z.string().trim().min(1, "Informe o título").max(120, "Use até 120 letras"),
  artist: z.string().trim().min(1, "Informe o artista").max(160, "Use até 160 letras"),
};
export const trackSchema = z.object({ ...credit, start: z.string(), file: z.custom<File>().nullable() });
export const newTrackSchema = trackSchema.extend({
  start: z.string().refine((value) => !value.trim() || secondsOf(value) !== undefined, "Use minutos e segundos, como 1:05"),
  file: z
    .custom<File | null>()
    .refine((file) => Boolean(file), "Escolha o arquivo da música")
    .refine((file) => !file || file.size <= AUDIO_MAX_MB * 1024 * 1024, `Use um arquivo de até ${AUDIO_MAX_MB} MB`),
});
export type TrackFormData = z.infer<typeof trackSchema>;
