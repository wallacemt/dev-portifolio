"use client";
import { ArrowUpRightIcon } from "@phosphor-icons/react";
import Image from "next/image";
import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import type { LandingTexts, PagesTexts } from "@/services/uiTexts";
import { getProjects } from "@/services/projects";
import type { Project, ProjectFilters, ProjectResponse } from "@/types/projects";
import { formatProjectDate } from "@/utilis/project-date";
import { Panel } from "../../Landing/stage";
import { moveFilm } from "../film-transition";
import { ProjectModal } from "./project-modal-view";

const MAX_TECHS = 5;
/** Quadros do trailer: mais que isso, cada um passa rápido demais. */
const MAX_FRAMES = 6;
const STEP_MS = 1500;

/** O trailer: o mouse percorre as telas da esquerda para a direita; no toque, elas passam sozinhas quando o filme está no centro. */
function Trailer({ project, onOpen }: { project: Project; onOpen: () => void }) {
  const { id, title, cta, previewImage, screenshots } = project;
  const frames = [...new Set([previewImage, ...screenshots].filter(Boolean))].slice(0, MAX_FRAMES);
  const root = useRef<HTMLButtonElement>(null);
  const [at, setAt] = useState(0);
  const [loaded, setLoaded] = useState(1);

  useEffect(() => {
    const el = root.current;
    if (!el || frames.length < 2 || !matchMedia("(hover: none) and (prefers-reduced-motion: no-preference)").matches) return;
    let timer: ReturnType<typeof setInterval> | undefined;
    const observer = new IntersectionObserver(([entry]) => {
      clearInterval(timer);
      if (!entry.isIntersecting) return setAt(0);
      setLoaded(frames.length);
      timer = setInterval(() => setAt((now) => (now + 1) % frames.length), STEP_MS);
    }, { rootMargin: "-35% 0px -35% 0px" });
    observer.observe(el);
    return () => {
      clearInterval(timer);
      observer.disconnect();
    };
  }, [frames.length]);

  const scrub = (event: PointerEvent<HTMLElement>) => {
    if (event.pointerType !== "mouse" || frames.length < 2) return;
    const box = event.currentTarget.getBoundingClientRect();
    setLoaded(frames.length);
    setAt(Math.max(0, Math.min(frames.length - 1, Math.floor(((event.clientX - box.left) / box.width) * frames.length))));
  };
  return (
    <button ref={root} type="button" className="reel-strip" onClick={onOpen} onPointerMove={scrub} onPointerLeave={() => setAt(0)} data-tip={cta} aria-label={`${cta}: ${title}`}>
      <span className="reel-frame" data-film={id}>
        {frames.slice(0, loaded).map((src, index) => (
          <Image key={src} src={src} alt="" fill sizes={CARD_SIZES} data-showing={index === at} className="reel-image" />
        ))}
      </span>
      {frames.length > 1 && <span className="reel-ticks" aria-hidden="true">{frames.map((src, index) => <i key={src} data-now={index === at || undefined} />)}</span>}
    </button>
  );
}

const CARD_SIZES = "(min-width: 1024px) 62vw, 100vw";

function Film({ project, language, texts, onOpen }: { project: Project; language: string; texts: LandingTexts; onOpen: () => void }) {
  const { title, description, techs, isMostRecent, links, cta } = project;
  const site = links.content.deployment;
  return (
    <article className="reel">
      <div className="act"><Trailer project={project} onOpen={onOpen} /></div>
      <div className="reel-text act" style={{ "--i": 3 } as CSSProperties}>
        {isMostRecent.isRecent && <p className="font-semibold text-[var(--ambar)]">{isMostRecent.text}</p>}
        <h2 className="font-principal text-foreground">{title}</h2>
        <p className="line-clamp-3 leading-relaxed text-foreground/85">{description.content}</p>
        <p className="text-roxo100">{techs.content.slice(0, MAX_TECHS).join(", ")}{techs.content.length > MAX_TECHS && ` +${techs.content.length - MAX_TECHS}`}</p>
        <p className="text-sm text-foreground/75">{formatProjectDate(project, language, texts)}</p>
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
  const frameOf = (project: Project | null) => () => (project ? document.querySelector<HTMLElement>(`.reel-frame[data-film="${project.id}"]`) : null);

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
    <>
      {projects.length ? (
        <ol className="reels">
          {projects.map((project) => (
            <li key={project.id}>
              <Panel><Film project={project} language={language} texts={texts} onOpen={() => moveFilm(frameOf(project), () => setOpen(project))} /></Panel>
            </li>
          ))}
        </ol>
      ) : (
        <p className="py-16 text-center text-lg text-foreground/85">{texts.noProjects}</p>
      )}
      {/* Parada curta: o que falta carregar, com o rodapé logo abaixo. */}
      <div className="reels-end" data-panel="">
      <p role="alert" className="text-center text-foreground/85 empty:hidden">{state === "error" ? texts.projectsError : ""}</p>
      {meta.hasNextPage && (
        <button type="button" className="btn btn-outline mx-auto" onClick={more} disabled={state === "loading"} aria-busy={state === "loading"}>
          {state === "error" ? texts.retry : texts.loadMore}
        </button>
      )}
      </div>
      {open && <ProjectModal project={open} projects={projects} onSelect={setOpen} onClose={() => moveFilm(frameOf(open), () => setOpen(null), true)} texts={texts} />}
    </>
  );
}
