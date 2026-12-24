"use client";
import { ArrowUpRightIcon } from "@phosphor-icons/react";
import Image from "next/image";
import { useState, type CSSProperties } from "react";
import type { LandingTexts, PagesTexts } from "@/services/uiTexts";
import { getProjects } from "@/services/projects";
import type { Project, ProjectFilters, ProjectResponse } from "@/types/projects";
import { formatProjectDate } from "@/utilis/project-date";
import { Panel } from "../../Landing/stage";
import { ProjectModal } from "./project-modal-view";

const MAX_TECHS = 5;

function Film({ project, language, texts, onOpen }: { project: Project; language: string; texts: LandingTexts; onOpen: () => void }) {
  const { title, description, techs, previewImage, isMostRecent, links, cta } = project;
  const site = links.content.deployment;
  return (
    <article className="reel act">
      <button type="button" className="reel-strip" onClick={onOpen} data-tip={cta} aria-label={`${cta}: ${title}`}>
        <span className="reel-frame">
          {previewImage && <Image src={previewImage} alt="" fill sizes="(min-width: 1024px) 620px, 100vw" className="object-cover object-top" />}
        </span>
      </button>
      <div className="reel-text">
        {isMostRecent.isRecent && <p className="text-sm font-semibold text-[var(--ambar)]">{isMostRecent.text}</p>}
        <h2 className="font-principal text-3xl leading-tight text-foreground">{title}</h2>
        <p className="line-clamp-3 leading-relaxed text-foreground/85">{description.content}</p>
        <p className="text-sm text-roxo100">{techs.content.slice(0, MAX_TECHS).join(", ")}{techs.content.length > MAX_TECHS && ` +${techs.content.length - MAX_TECHS}`}</p>
        <p className="text-sm text-foreground/70">{formatProjectDate(project, language, texts)}</p>
        <div className="mt-2 flex flex-wrap items-center gap-x-5 gap-y-2">
          <button type="button" className="btn btn-outline" onClick={onOpen}>{cta}</button>
          {site?.url && <a href={site.url} target="_blank" rel="noopener noreferrer" className="btn btn-quiet">{new URL(site.url).hostname.replace(/^www\./, "")} <ArrowUpRightIcon aria-hidden="true" /></a>}
        </div>
      </div>
    </article>
  );
}

export function ProjectList({ first, filters, language, texts }: { first: ProjectResponse; filters: ProjectFilters; language: string; texts: LandingTexts & PagesTexts }) {
  const [projects, setProjects] = useState(first.projects);
  const [meta, setMeta] = useState(first.meta);
  const [state, setState] = useState<"idle" | "loading" | "error">("idle");
  const [open, setOpen] = useState<Project | null>(null);

  const more = async () => {
    setState("loading");
    try {
      const next = await getProjects(language, { ...filters, page: String(meta.page + 1) });
      setProjects((all) => [...all, ...next.projects.filter(({ id }) => !all.some((project) => project.id === id))]);
      setMeta(next.meta);
      setState("idle");
    } catch {
      setState("error");
    }
  };

  return (
    <Panel free>
      {projects.length ? (
        <ol className="reels">
          {projects.map((project, index) => (
            <li key={project.id} style={{ "--i": Math.min(index, 3) * 2 } as CSSProperties}>
              <Film project={project} language={language} texts={texts} onOpen={() => setOpen(project)} />
            </li>
          ))}
        </ol>
      ) : (
        <p className="py-16 text-center text-lg text-foreground/85">{texts.noProjects}</p>
      )}
      <p role="alert" className="text-center text-foreground/85 empty:hidden">{state === "error" ? texts.projectsError : ""}</p>
      {meta.hasNextPage && (
        <button type="button" className="btn btn-outline mx-auto" onClick={more} disabled={state === "loading"} aria-busy={state === "loading"}>
          {state === "error" ? texts.retry : texts.loadMore}
        </button>
      )}
      {open && <ProjectModal project={open} open setOpen={() => setOpen(null)} dateLabels={texts} />}
    </Panel>
  );
}
