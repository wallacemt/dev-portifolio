import { z } from "zod";
import type { OwnerResponse } from "@/types/owner";
import { optionalUrl } from "./shared";

export const accountSchema = z.object({
  name: z.string().trim().min(3, "Use ao menos 3 caracteres").max(50, "No máximo 50 caracteres"),
  email: z.string().trim().email("E-mail inválido").max(50, "No máximo 50 caracteres"),
  occupation: z.string().trim().min(3, "Use ao menos 3 caracteres").max(50, "No máximo 50 caracteres"),
  about: z.string().trim().min(10, "Use ao menos 10 caracteres").max(500, "No máximo 500 caracteres"),
  avatar: optionalUrl("Link da foto inválido"),
  cvLinkPT: optionalUrl("Link inválido"),
  cvLinkEN: optionalUrl("Link inválido"),
});

export const passwordSchema = z.object({
  password: z.string().min(8, "Use ao menos 8 caracteres").max(50, "No máximo 50 caracteres"),
});

export type AccountFormData = z.infer<typeof accountSchema>;
export type PasswordFormData = z.infer<typeof passwordSchema>;

export const accountToForm = (owner: OwnerResponse): AccountFormData => ({
  name: owner.name ?? "",
  email: owner.email ?? "",
  occupation: owner.occupation ?? "",
  about: owner.about ?? "",
  avatar: owner.avatar ?? "",
  cvLinkPT: owner.cvLinkPT ?? "",
  cvLinkEN: owner.cvLinkEN ?? "",
});

export function accountToPayload(form: AccountFormData, original: AccountFormData): Partial<AccountFormData> {
  const payload: Partial<AccountFormData> = {};
  for (const field of Object.keys(accountSchema.shape) as (keyof AccountFormData)[]) {
    if (form[field] !== original[field]) payload[field] = form[field];
  }
  return payload;
}
