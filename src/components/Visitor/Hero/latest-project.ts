import type { Project } from "@/types/projects";

/** O que aparece na tela do computador. */
export interface LatestProject {
  title: string;
  image: string;
  /** Sem link, o computador leva à seção de projetos. */
  url: string | null;
  /** Texto da barra de endereço. */
  address: string;
}

const isWeb = (url?: string | null): url is string => Boolean(url && URL.canParse(url) && /^https?:$/.test(new URL(url).protocol));

/** A landing do projeto vale mais que o app; sem captura dela, entra a capa. */
export function latestProject([project]: Project[]): LatestProject | null {
  if (!project) return null;
  const url = [project.landing, project.links.content.deployment.url].find(isWeb) ?? null;
  const page = url ? new URL(url) : null;
  return {
    title: project.title,
    image: (project.landing && project.landingImage) || project.previewImage,
    url,
    address: page ? `${page.hostname.replace(/^www\./, "")}${page.pathname.replace(/\/$/, "")}` : project.title,
  };
}
