import { z } from "zod";
import { isYoutubeUrl } from "@/utilis/youtube";
import type { AdminProject } from "@/types/projectInsights";
import type { ProjectAdd } from "@/types/projects";
import { optionalUrl } from "./shared";

export const MAX_VIDEOS = 5;

/** Mesma regra da API. */
function isHealthUrl(value: string) {
  if (!URL.canParse(value)) return false;
  const { protocol, username, password } = new URL(value);
  return (protocol === "http:" || protocol === "https:") && !username && !password;
}

export const projectFormSchema = z.object({
  title: z.string().trim().min(3, "Use ao menos 3 caracteres").max(50, "No máximo 50 caracteres"),
  description: z.string().trim().min(10, "Use ao menos 10 caracteres").max(500, "No máximo 500 caracteres"),
  techs: z.array(z.string().min(2, "Tecnologia muito curta").max(50, "Tecnologia muito longa")).min(1, "Adicione ao menos uma tecnologia"),
  previewImage: z.string().url("Envie a imagem de capa"),
  logoUrl: optionalUrl("Link do logo inválido"),
  screenshots: z.array(z.string().url("Link de captura inválido")),
  deployment: optionalUrl("Link inválido"),
  landing: optionalUrl("Link inválido"),
  frontend: optionalUrl("Link inválido"),
  backend: optionalUrl("Link inválido"),
  videos: z.array(z.string().refine(isYoutubeUrl, "Use links do YouTube")).max(MAX_VIDEOS, `No máximo ${MAX_VIDEOS} vídeos`),
  stackName: z.string().trim(),
  containerNames: z.array(z.string().trim().min(1, "Informe o nome do container")),
  healthUrl: z.string().trim().refine((value) => !value || isHealthUrl(value), "Use um endereço http ou https, sem usuário e senha"),
});

export type ProjectFormData = z.infer<typeof projectFormSchema>;

export const projectToForm = (project?: AdminProject): ProjectFormData => ({
  title: project?.title ?? "",
  description: project?.description ?? "",
  techs: project?.techs ?? [],
  previewImage: project?.previewImage ?? "",
  logoUrl: project?.logoUrl ?? "",
  screenshots: project?.screenshots ?? [],
  deployment: project?.deployment ?? "",
  landing: project?.landing ?? "",
  frontend: project?.frontend ?? "",
  backend: project?.backend ?? "",
  videos: project?.videos ?? [],
  stackName: project?.stackName ?? "",
  containerNames: project?.containerNames ?? [],
  healthUrl: project?.healthUrl ?? "",
});

/** "" limpa os links, a stack e a verificação no backend; lista vazia limpa os containers. */
export const projectToPayload = (data: ProjectFormData): ProjectAdd => data;

const text = (value: unknown) => (typeof value === "string" && value.trim() ? value.trim() : undefined);
const list = (value: unknown) => (Array.isArray(value) ? value.filter((item): item is string => typeof item === "string") : undefined);

export const projectFromJson = (json: Record<string, unknown>): Partial<ProjectFormData> => ({
  title: text(json.nome),
  description: text(json.descricao),
  techs: list(json.technologys)?.map((tech) => tech.toLowerCase()),
  previewImage: text(json.previewImage),
  logoUrl: text(json.logoUrl),
  screenshots: list(json.screenshots),
  deployment: text(json.deployment),
  landing: text(json.landing),
  frontend: text(json.frontend),
  backend: text(json.backend),
});
