import { z } from "zod";
import { FORMATION_TYPES, type Formation } from "@/types/formations";
import { dateFromInput, dateInput, matchOption, optionalUrl } from "./shared";

/** Tipos que entram na linha do tempo quando o dono não escolhe (mesma regra do backend). */
export const TIMELINE_TYPES = ["technologist", "technical", "posGraduation"];

export const formationSchema = z
  .object({
    title: z.string().trim().min(1, "Informe o título"),
    institution: z.string().trim().min(1, "Informe a instituição"),
    type: z.string().min(1, "Escolha o tipo"),
    workload: z.number({ message: "Informe a carga horária" }).int("Use horas inteiras").positive("Informe a carga horária"),
    initialDate: z.string().min(1, "Informe o início"),
    endDate: z.string().min(1, "Informe o término ou a previsão"),
    description: z.string().trim().min(10, "Use ao menos 10 caracteres"),
    image: z.string().url("Envie a imagem"),
    certificationUrl: optionalUrl("Link inválido"),
    concluded: z.boolean(),
    showInTimeline: z.boolean().optional(),
  })
  .refine(({ initialDate, endDate }) => !initialDate || !endDate || endDate >= initialDate, {
    path: ["endDate"], message: "O término precisa ser depois do início",
  });

export type FormationFormData = z.infer<typeof formationSchema>;

export const formationToForm = (formation?: Formation): FormationFormData => ({
  title: formation?.title ?? "",
  institution: formation?.institution ?? "",
  type: matchOption(FORMATION_TYPES, formation?.type),
  workload: formation?.workload ?? Number.NaN,
  initialDate: dateInput(formation?.initialDate),
  endDate: dateInput(formation?.endDate),
  description: formation?.description ?? "",
  image: formation?.image ?? "",
  certificationUrl: formation?.certificationUrl ?? "",
  concluded: formation?.concluded ?? false,
  showInTimeline: formation?.showInTimeline,
});

export const formationToPayload = (data: FormationFormData) => ({
  ...data,
  initialDate: dateFromInput(data.initialDate),
  endDate: dateFromInput(data.endDate),
});
export type FormationPayload = ReturnType<typeof formationToPayload>;

const text = (value: unknown) => (typeof value === "string" && value.trim() ? value.trim() : undefined);

export const formationFromJson = (json: Record<string, unknown>): Partial<FormationFormData> => ({
  title: text(json.nome),
  institution: text(json.instituicao),
  type: matchOption(FORMATION_TYPES, text(json.tipo)) || undefined,
  workload: Number(json.cargahoraria) || undefined,
  initialDate: dateInput(text(json.dataInicio)) || undefined,
  endDate: dateInput(text(json.dataTermino)) || undefined,
  description: text(json.descricao),
  image: text(json.imagePreview),
});
