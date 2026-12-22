import { z } from "zod";
import type { OwnerDataOptionalRequest, OwnerResponse } from "@/types/owner";
import { dateFromInput, dateInput, optionalUrl } from "./shared";

export const accountSchema = z.object({
  name: z.string().trim().min(3, "Use ao menos 3 caracteres").max(50, "No máximo 50 caracteres"),
  email: z.string().trim().email("E-mail inválido").max(50, "No máximo 50 caracteres"),
  occupation: z.string().trim().min(3, "Use ao menos 3 caracteres").max(50, "No máximo 50 caracteres"),
  birthDate: z.string().min(1, "Informe a data de nascimento"),
  about: z.string().trim().min(10, "Use ao menos 10 caracteres").max(500, "No máximo 500 caracteres"),
  avatar: optionalUrl("Link da foto inválido"),
  cvLinkPT: optionalUrl("Link inválido"),
  cvLinkEN: optionalUrl("Link inválido"),
  password: z.string().min(8, "Use ao menos 8 caracteres").max(50, "No máximo 50 caracteres").or(z.literal("")),
});

export type AccountFormData = z.infer<typeof accountSchema>;

export const accountToForm = (owner: OwnerResponse): AccountFormData => ({
  name: owner.name ?? "",
  email: owner.email ?? "",
  occupation: owner.occupation ?? "",
  birthDate: dateInput(owner.birthDate),
  about: owner.about ?? "",
  avatar: owner.avatar ?? "",
  cvLinkPT: owner.cvLinkPT ?? "",
  cvLinkEN: owner.cvLinkEN ?? "",
  password: "",
});

export const accountToPayload = ({ password, birthDate, ...data }: AccountFormData): OwnerDataOptionalRequest => ({
  ...data,
  birthDate: dateFromInput(birthDate),
  ...(password && { password }),
});
