import { getProjectGithubLastPush } from "@/lib/github";
import type { Project, ProjectFilters, ProjectResponse } from "@/types/projects";
import { byRecency } from "@/utilis/project-date";
import { getProjects } from "./projects";

export interface DatedProject {
  project: Project;
  /** O que veio por último: um push no GitHub ou uma edição no painel. Nulo em quem só tem a data de criação. */
  updatedAt: Date | null;
}

/** Todos os projetos, do que mudou por último para o mais antigo. Uma ordem escolhida no filtro tem prioridade. */
export async function getRecentProjects(language: string, filters: ProjectFilters = {}): Promise<{ response: ProjectResponse; films: DatedProject[] }> {
  const response = await getProjects(language, { ...filters, page: "1", limit: "100" });
  const films = await Promise.all(
    response.projects.map(async (project) => {
      const dates = [await getProjectGithubLastPush(project.links?.content), project.lastUpdate && new Date(project.lastUpdate)].filter((date): date is Date => date instanceof Date);
      return { project, updatedAt: dates.length ? new Date(Math.max(...dates.map(Number))) : null };
    }),
  );
  return { response, films: filters.orderBy ? films : films.sort(byRecency) };
}
