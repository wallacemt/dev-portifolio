import type { CSSProperties } from "react";
import { getProjects, getTechsProject } from "@/services/projects";
import { getPageTexts } from "@/services/uiTexts";
import type { ProjectFilters as Filters } from "@/types/projects";
import { PaintedStage } from "../Landing/_components/painted-stage";
import { SectionRetry } from "../Landing/_components/section-retry";
import { CINEMA } from "../Landing/painted-scenes";
import { Panel } from "../Landing/stage";
import { ProjectFilters } from "./_components/project-filters";
import { ProjectList } from "./_components/project-list";
import "../Page/pages.css";

/** A sala de cinema: o título está em cartaz e os projetos são os filmes. */
export default async function Projects({ language, filters = {} }: { language: string; filters?: Filters }) {
  const [texts, techs, response] = await Promise.all([
    getPageTexts(language),
    getTechsProject(),
    getProjects(language, { ...filters, page: "1" }).catch(() => null),
  ]);
  if (!response) return <div className="grid min-h-[80svh] place-content-center"><SectionRetry message={texts.projectsError} retryLabel={texts.retry} /></div>;

  return (
    <>
      <Panel bleed free cue="cinema">
        <PaintedStage
          scene={CINEMA}
          light={response.projects[0]?.previewImage}
          textSide="left"
          screen={
            <div className="film title-card">
              <h1 className="font-principal">{response.texts.title}</h1>
              <span className="film-leader" aria-hidden="true" />
            </div>
          }
        >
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
