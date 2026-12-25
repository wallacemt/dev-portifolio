import type { Project } from "@/types/projects";
import type { Services } from "@/types/services";

const FRONT = ["react", "next.js", "angular", "vue.js", "tailwind css", "bulma css", "html", "css", "vite", "typescript", "javascript"];
const BACK = ["express", "nest.js", "spring boot", "java", "go", "php", "node.js", "postgresql", "mysql", "mongodb", "prisma", "drizzle", "supabase", "redis"];
const MOBILE = ["flutter", "react native", "kotlin", "swift"];
const INFRA = ["terraform", "aws", "google cloud", "github actions", "kubernetes"];
const LINKS = ["ai", "geminiai", "websocket", "supabase", "bullmq", "swagger"];

const hits = (techs: Set<string>, list: string[]) => list.filter((name) => techs.has(name)).length;

/** Quanto um projeto tem a ver com o serviço; zero = nada a mostrar. */
function fit({ sId, category }: Pick<Services, "sId" | "category">, techs: Set<string>): number {
  const [front, back, mobile, infra, links] = [FRONT, BACK, MOBILE, INFRA, LINKS].map((list) => hits(techs, list));
  if (sId.includes("integration")) return links * 3;
  if (category === "mobile") return mobile * 10;
  if (category === "devops") return infra * 5 + (infra ? hits(techs, ["docker"]) : 0);
  if (category === "frontend") return front && !back && !mobile ? front * 2 + 2 : front;
  if (category === "fullstack") return front && back && !mobile ? front + back : 0;
  return back * 2;
}

const MAX = 3;
/** Quanto pesa já ter aparecido em outro serviço: variedade vale mais que um encaixe perfeito. */
const SEEN = 5;

/** Os projetos publicados que melhor mostram cada serviço, evitando repetir o mesmo em todos. */
export function relatedProjects(services: Pick<Services, "id" | "sId" | "category">[], projects: Project[]): Map<string, Project[]> {
  const shown = projects.filter(({ activate, previewImage }) => activate && previewImage).map((project) => ({ project, techs: new Set(project.techs.content.map((tech) => tech.toLowerCase())), seen: 0 }));
  return new Map(
    services.map((service) => {
      const picks = shown
        .map((entry) => ({ entry, score: fit(service, entry.techs) }))
        .filter(({ score }) => score > 0)
        .sort((a, b) => b.score - b.entry.seen * SEEN - (a.score - a.entry.seen * SEEN))
        .slice(0, MAX)
        .map(({ entry }) => entry);
      for (const entry of picks) entry.seen++;
      return [service.id, picks.map(({ project }) => project)];
    }),
  );
}
