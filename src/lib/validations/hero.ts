import { z } from "zod";
import type { OwnerHeroUpdate, OwnerResponse } from "@/types/owner";

export const heroSchema = z.object({
  tagline: z.string().trim().max(160, "Use no máximo 160 caracteres"),
  manifesto: z.string().trim().max(200, "Use no máximo 200 caracteres"),
  responseTimeHours: z.number({ message: "Informe um número de horas" }).int("Use horas inteiras").min(1, "Mínimo de 1 hora").max(168, "Máximo de 168 horas"),
  status: z.enum(["available", "limited", "unavailable"]),
  freelance: z.boolean(),
  job: z.boolean(),
});

export type HeroFormData = z.infer<typeof heroSchema>;

export const heroToForm = (owner: OwnerResponse): HeroFormData => ({
  tagline: owner.tagline ?? "",
  manifesto: owner.manifesto ?? "",
  responseTimeHours: owner.responseTimeHours ?? 24,
  status: owner.availability?.status ?? "available",
  freelance: owner.availability?.openTo.includes("freelance") ?? true,
  job: owner.availability?.openTo.includes("job") ?? true,
});

export function heroToPayload(form: HeroFormData, owner: OwnerResponse): OwnerHeroUpdate {
  const original = heroToForm(owner);
  const payload: OwnerHeroUpdate = {};
  if (form.tagline !== original.tagline) payload.tagline = form.tagline || null;
  if (form.manifesto !== original.manifesto) payload.manifesto = form.manifesto || null;
  if (form.responseTimeHours !== original.responseTimeHours) payload.responseTimeHours = form.responseTimeHours;
  if (form.status !== original.status || form.freelance !== original.freelance || form.job !== original.job) {
    payload.availability = { status: form.status, openTo: [] };
    if (form.freelance) payload.availability.openTo.push("freelance");
    if (form.job) payload.availability.openTo.push("job");
    // A API substitui o objeto inteiro; preserve a data antiga ao alterar a disponibilidade.
    if (owner.availability?.availableFrom != null) payload.availability.availableFrom = owner.availability.availableFrom;
  }
  return payload;
}
