import { z } from "zod";
import type { Badge, BadgeInput, Certification, CertificationInput } from "@/types/badges";
import { dateInput, optionalUrl } from "./shared";

const title = z.string().trim().min(3, "Use ao menos 3 caracteres");
const description = z.string().trim().min(10, "Use ao menos 10 caracteres");
const issuer = z.string().trim().min(2, "Use ao menos 2 caracteres");

export const badgeSchema = z.object({
  title, description, issuer,
  imageUrl: z.string().url("Envie a imagem do badge"),
  issueDate: z.string().min(1, "Informe a data de emissão"),
  badgeUrl: optionalUrl("Link inválido"),
});
export type BadgeFormData = z.infer<typeof badgeSchema>;

export const badgeToForm = (badge?: Badge): BadgeFormData & BadgeInput => ({
  title: badge?.title ?? "",
  description: badge?.description ?? "",
  issuer: badge?.issuer ?? "",
  imageUrl: badge?.imageUrl ?? "",
  issueDate: dateInput(badge?.issueDate),
  badgeUrl: badge?.badgeUrl ?? "",
});

export const certificationSchema = z.object({
  title, description, issuer,
  status: z.enum(["obtained", "in_progress", "planned"]),
  issueDate: z.string(),
  targetDate: z.string(),
  featured: z.boolean(),
  showInTimeline: z.boolean(),
  expirationDate: z.string(),
  credentialId: z.string(),
  credentialUrl: optionalUrl("Link inválido"),
  badgeImageUrl: optionalUrl("Link da imagem inválido"),
  certificateFile: optionalUrl("Link do PDF inválido"),
}).superRefine((data, ctx) => {
  if (data.status !== "obtained") return;
  if (!data.issueDate) ctx.addIssue({ code: "custom", path: ["issueDate"], message: "Informe a data de emissão" });
  if (!data.credentialUrl) ctx.addIssue({ code: "custom", path: ["credentialUrl"], message: "Informe o link da credencial" });
});
export type CertificationFormData = z.infer<typeof certificationSchema>;

export const certificationToForm = (item?: Certification): CertificationFormData => ({
  title: item?.title ?? "",
  description: item?.description ?? "",
  issuer: item?.issuer ?? "",
  status: item?.status ?? "obtained",
  issueDate: dateInput(item?.issueDate),
  targetDate: dateInput(item?.targetDate),
  featured: item?.featured ?? false,
  showInTimeline: item?.showInTimeline ?? true,
  expirationDate: dateInput(item?.expirationDate),
  credentialId: item?.credentialId ?? "",
  credentialUrl: item?.credentialUrl ?? "",
  badgeImageUrl: item?.badgeImageUrl ?? "",
  certificateFile: item?.certificateFile ?? "",
});

/** Campo que não se aplica à situação vai vazio, para o backend limpar o valor antigo. */
export const certificationToPayload = (data: CertificationFormData): CertificationInput =>
  data.status === "obtained" ? { ...data, targetDate: "" } : { ...data, issueDate: "", expirationDate: "" };
