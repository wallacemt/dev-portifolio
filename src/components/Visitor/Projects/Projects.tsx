import type { CSSProperties } from "react";
import { getRecentProjects } from "@/services/landingExtra";
import { getTechsProject } from "@/services/projects";
import { getPageTexts } from "@/services/uiTexts";
import type { ProjectFilters as Filters } from "@/types/projects";
import { PaintedStage } from "../Landing/_components/painted-stage";
import { SectionRetry } from "../Landing/_components/section-retry";
import { CINEMA } from "../Landing/painted-scenes";
import { Panel } from "../Landing/stage";
import { updateLabel } from "@/utilis/project-date";
import { LatestFilm } from "./_components/latest-film";
import { ProjectFilters } from "./_components/project-filters";
import { ProjectList } from "./_components/project-list";
import "../Page/pages.css";

/** A sala de cinema: em cartaz, o projeto que mudou por último (o mesmo da landing); depois, um filme por tela. */
export default async function Projects({ language, filters = {} }: { language: string; filters?: Filters }) {
  const filtered = Object.values(filters).some(Boolean);
  const [texts, techs, recent, shown] = await Promise.all([
    getPageTexts(language),
    getTechsProject(),
    getRecentProjects(language).catch(() => null),
    filtered ? getRecentProjects(language, filters).catch(() => null) : null,
  ]);
  const list = filtered ? shown : recent;
  if (!list) return <div className="grid min-h-[80svh] place-content-center"><SectionRetry message={texts.projectsError} retryLabel={texts.retry} /></div>;

  const { response, films } = list;
  const onScreen = recent?.films ?? films;
  const [latest] = onScreen;
  const updated = latest && updateLabel(latest, language, texts);

  return (
    <>
      <Panel bleed top cue="cinema">
        <PaintedStage
          scene={CINEMA}
          light={latest?.project.previewImage}
          textSide="left"
          screen={
            latest
              ? <LatestFilm project={latest.project} projects={onScreen.map(({ project }) => project)} updated={updated ?? null} texts={texts} />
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
      <ProjectList key={JSON.stringify(filters)} films={films} language={language} texts={texts} />
    </>
  );
}
