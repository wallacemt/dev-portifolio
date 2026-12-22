import { z } from "zod";
import { SKILL_TYPES, STACKS, type Skill } from "@/types/skills";
import { matchOption } from "./shared";

export const skillSchema = z.object({
  title: z.string().trim().min(1, "Informe o título").max(50, "No máximo 50 caracteres"),
  image: z.string().url("Envie a imagem"),
  stack: z.string().min(1, "Escolha a stack"),
  type: z.string().min(1, "Escolha o tipo"),
  subSkils: z
    .array(z.string().min(2, "Cada item precisa de ao menos 2 caracteres").max(100, "Cada item pode ter no máximo 100 caracteres"))
    .min(1, "Adicione ao menos um item"),
});

export type SkillFormData = z.infer<typeof skillSchema>;

export const skillToForm = (skill?: Partial<Skill>): SkillFormData => ({
  title: skill?.title ?? "",
  image: skill?.image ?? "",
  stack: matchOption(STACKS, skill?.stack),
  type: matchOption(SKILL_TYPES, skill?.type),
  subSkils: skill?.subSkils ?? [],
});

export const skillFromJson = (json: Record<string, unknown>): Partial<SkillFormData> => {
  const { subSkils, ...rest } = json as Partial<Skill>;
  return skillToForm({ ...rest, subSkils: Array.isArray(subSkils) ? subSkils.map(String) : [] });
};
