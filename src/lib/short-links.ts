import { SITE_PAGES, type SitePage } from "./seo-texts";

/** Endereços curtos, para digitar: `/radio`, `/janela`. O idioma é escolhido como na raiz. */
const NAMES: Record<Exclude<SitePage, "home">, string[]> = {
  radio: ["radio"],
  window: ["janela", "window"],
  drawings: ["desenhos", "drawings"],
  videos: ["tv", "videos"],
  projects: ["projetos", "projects"],
  services: ["servicos", "services"],
  skills: ["habilidades", "skills"],
  experience: ["experiencia", "experience"],
  formation: ["formacao", "formation"],
  reviews: ["recados", "avaliacoes", "reviews"],
  contact: ["contato", "contact"],
  privacy: ["privacidade", "privacy", "termos", "terms"],
};
const PAGES = new Map(Object.entries(NAMES).flatMap(([page, names]) => names.map((name) => [name, page as SitePage] as const)));

/** Caminho da página dentro de `/watch/<idioma>`; maiúscula, acento e barra no fim não atrapalham. */
export function shortLink(pathname: string): string | null {
  let name = pathname;
  try {
    name = decodeURIComponent(pathname);
  } catch {
    // Endereço malformado: fica como veio e não casa com nenhum nome.
  }
  const page = PAGES.get(name.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replace(/^\/|\/$/g, ""));
  return page ? SITE_PAGES[page] : null;
}
