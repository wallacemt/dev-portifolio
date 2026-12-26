import { z } from "zod";
import type { OwnerPortrait, PortraitInput } from "@/types/portrait";

const cropSchema = z.object({ x: z.number(), y: z.number(), width: z.number(), height: z.number() });

export const portraitSchema = z.object({
  /** `blob:` enquanto a foto escolhida ainda não subiu. */
  url: z.string().min(1, "Escolha uma foto"),
  crop: cropSchema.nullable(),
  alt: z.string().trim().min(5, "Descreva a foto em pelo menos 5 caracteres").max(200, "Use até 200 caracteres"),
});
export type PortraitForm = z.infer<typeof portraitSchema>;

export const portraitToForm = (photo?: OwnerPortrait): PortraitForm => ({ url: photo?.url ?? "", crop: photo?.crop ?? null, alt: photo?.alt ?? "" });

/** Foto escolhida agora, ou foto do próprio site com recorte novo: as duas precisam ir para o Cloudinary, que é quem corta. */
export const needsUpload = ({ url, crop }: PortraitForm) => url.startsWith("blob:") || (url.startsWith("/") && crop !== null);

export const portraitToPayload = ({ url, crop, alt }: PortraitForm): PortraitInput => ({ url, crop, alt: alt.trim() });
