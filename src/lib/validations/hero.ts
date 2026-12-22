import { z } from "zod";
import type { OwnerHeroUpdate, OwnerResponse } from "@/types/owner";

export const heroSchema = z
  .object({
    tagline: z.string().trim().max(160, "Use no máximo 160 caracteres"),
    manifesto: z.string().trim().max(200, "Use no máximo 200 caracteres"),
    responseTimeHours: z.number({ message: "Informe um número de horas" }).int("Use horas inteiras").min(1, "Mínimo de 1 hora").max(168, "Máximo de 168 horas"),
    status: z.enum(["available", "limited", "unavailable"]),
    freelance: z.boolean(),
    job: z.boolean(),
    availableFrom: z.string(),
    before: z.string().trim().max(30, "Use no máximo 30 caracteres"),
    after: z.string().trim().max(30, "Use no máximo 30 caracteres"),
    projectId: z.string(),
    caption: z.string().trim().max(120, "Use no máximo 120 caracteres"),
  })
  .refine((data) => Boolean(data.before) === Boolean(data.after), { path: ["after"], message: "Preencha o antes e o depois, ou deixe os dois vazios" })
  .refine((data) => data.after || !(data.caption || data.projectId), { path: ["before"], message: "A legenda e o projeto só aparecem com o antes e o depois" });

export type HeroFormData = z.infer<typeof heroSchema>;

export const heroToForm = (owner: OwnerResponse): HeroFormData => ({
  tagline: owner.tagline ?? "",
  manifesto: owner.manifesto ?? "",
  responseTimeHours: owner.responseTimeHours ?? 24,
  status: owner.availability?.status ?? "available",
  freelance: owner.availability?.openTo.includes("freelance") ?? true,
  job: owner.availability?.openTo.includes("job") ?? true,
  availableFrom: owner.availability?.availableFrom?.slice(0, 10) ?? "",
  before: owner.heroHighlight?.before ?? "",
  after: owner.heroHighlight?.after ?? "",
  projectId: owner.heroHighlight?.projectId ?? "",
  caption: owner.heroHighlight?.caption ?? "",
});

export const heroToPayload = (form: HeroFormData): OwnerHeroUpdate => ({
  tagline: form.tagline || null,
  manifesto: form.manifesto || null,
  responseTimeHours: form.responseTimeHours,
  availability: {
    status: form.status,
    openTo: [...(form.freelance ? (["freelance"] as const) : []), ...(form.job ? (["job"] as const) : [])],
    // Com agenda aberta a data não se aplica: não deixar uma antiga gravada.
    availableFrom: form.status === "available" ? null : form.availableFrom || null,
  },
  heroHighlight: form.before ? { before: form.before, after: form.after, projectId: form.projectId || null } : null,
  heroHighlightCaption: form.caption || null,
});
