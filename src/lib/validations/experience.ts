import { z } from "zod";
import type { Experience, ExperienceInput } from "@/types/experience";

export const EXPERIENCE_TYPES = { freelance: "Freelance", job: "Emprego", internship: "Estágio", volunteer: "Voluntariado", project: "Projeto" } as const;
export const MODALITIES = { remote: "Remoto", hybrid: "Híbrido", onsite: "Presencial" } as const;

const MONTH = /^\d{4}-(0[1-9]|1[0-2])$/;

export const experienceSchema = z
  .object({
    type: z.enum(["freelance", "job", "internship", "volunteer", "project"]),
    role: z.string().trim().min(2, "Use pelo menos 2 caracteres").max(120, "Use no máximo 120 caracteres"),
    org: z.string().trim().max(120, "Use no máximo 120 caracteres"),
    orgUrl: z.union([z.literal(""), z.url({ protocol: /^https?$/, message: "Informe um link completo, com https://" })]),
    projectId: z.string(),
    modality: z.enum(["", "remote", "hybrid", "onsite"]),
    start: z.string().regex(MONTH, "Informe o mês no formato AAAA-MM"),
    current: z.boolean(),
    end: z.string(),
    description: z.string().trim().min(10, "Use pelo menos 10 caracteres").max(1000, "Use no máximo 1000 caracteres"),
    highlights: z.array(z.string().min(2, "Destaque muito curto").max(300, "Cada destaque vai até 300 caracteres")).max(12, "No máximo 12 destaques"),
    techs: z.array(z.string().max(40, "Nome de tecnologia muito longo")).max(40, "No máximo 40 tecnologias"),
    active: z.boolean(),
    featured: z.boolean(),
  })
  .refine((data) => data.type === "project" || data.org, { path: ["org"], message: "Informe a empresa ou o cliente" })
  .refine((data) => data.current || MONTH.test(data.end), { path: ["end"], message: "Informe o mês no formato AAAA-MM" })
  .refine((data) => data.current || !MONTH.test(data.end) || data.end >= data.start, { path: ["end"], message: "O fim não pode ser antes do início" });

export type ExperienceFormData = z.infer<typeof experienceSchema>;

export const experienceToForm = (item?: Experience): ExperienceFormData => ({
  type: item?.type ?? "freelance",
  role: item?.role ?? "",
  org: item?.org ?? "",
  orgUrl: item?.orgUrl ?? "",
  projectId: item?.projectId ?? "",
  modality: item?.modality ?? "",
  start: item?.start ?? "",
  current: item ? !item.end : true,
  end: item?.end ?? "",
  description: item?.description ?? "",
  highlights: item?.highlights ?? [],
  techs: item?.techs ?? [],
  active: item?.active ?? true,
  featured: item?.featured ?? false,
});

export const experienceToPayload = ({ current, ...form }: ExperienceFormData): ExperienceInput => ({
  ...form,
  org: form.org || null,
  orgUrl: form.orgUrl || null,
  projectId: form.projectId || null,
  modality: form.modality || null,
  end: current ? null : form.end,
});

export function formatPeriod(start: string, end: string | null): string {
  const month = (value: string) =>
    new Date(`${value}-01T00:00:00Z`).toLocaleDateString("pt-BR", { month: "short", year: "numeric", timeZone: "UTC" });
  return `${month(start)} – ${end ? month(end) : "atual"}`;
}
