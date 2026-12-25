import type { CSSProperties } from "react";
import { attachGithubRecency } from "@/services/landingExtra";
import { getProjects, getTechsProject } from "@/services/projects";
import { getPageTexts } from "@/services/uiTexts";
import type { ProjectFilters as Filters } from "@/types/projects";
import { PaintedStage } from "../Landing/_components/painted-stage";
import { SectionRetry } from "../Landing/_components/section-retry";
import { CINEMA } from "../Landing/painted-scenes";
import { Panel } from "../Landing/stage";
import { formatProjectDate, formatRelativeUpdate } from "@/utilis/project-date";
import { LatestFilm } from "./_components/latest-film";
import { ProjectFilters } from "./_components/project-filters";
import { ProjectList } from "./_components/project-list";
import "../Page/pages.css";

/** A sala de cinema: em cartaz, o projeto que mudou por último (o mesmo da landing); depois, um filme por tela. */
export default async function Projects({ language, filters = {} }: { language: string; filters?: Filters }) {
  const [texts, techs, response, recent] = await Promise.all([
    getPageTexts(language),
    getTechsProject(),
    getProjects(language, { ...filters, page: "1" }).catch(() => null),
    attachGithubRecency(language).catch(() => []),
  ]);
  if (!response) return <div className="grid min-h-[80svh] place-content-center"><SectionRetry message={texts.projectsError} retryLabel={texts.retry} /></div>;

  const [latest] = recent;
  const updated = latest && (latest.githubLastPush ? formatRelativeUpdate(latest.githubLastPush, language, texts.updated) : formatProjectDate(latest.project, language, texts));

  return (
    <>
      <Panel bleed top cue="cinema">
        <PaintedStage
          scene={CINEMA}
          light={latest?.project.previewImage}
          textSide="left"
          screen={
            latest
              ? <LatestFilm project={latest.project} projects={recent.map(({ project }) => project)} updated={updated ?? null} texts={texts} />
              : <div className="film title-card"><span className="film-leader" aria-hidden="true" /></div>
          }
        >
          <h1 className="panel-title font-principal text-foreground">
            <span className="mask"><span className="act act-title block origin-bottom-left">{response.texts.title}</span></span>
          </h1>
          <p className="act text-pretty text-lg text-foreground/90" style={{ "--i": 3 } as CSSProperties}>{response.texts.description}</p>
          <div className="act" style={{ "--i": 5 } as CSSProperties}>
            <ProjectFilters techs={techs} texts={texts} />
          </div>
        </PaintedStage>
      </Panel>
      <ProjectList key={JSON.stringify(filters)} first={response} filters={filters} language={language} texts={texts} />
    </>
  );
}
