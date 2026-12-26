"use client";
import { ArrowUpRightIcon } from "@phosphor-icons/react";
import Image from "@/components/Visitor/Photo";
import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import type { LandingTexts, PagesTexts } from "@/services/uiTexts";
import type { DatedProject } from "@/services/landingExtra";
import type { Project } from "@/types/projects";
import { isFresh, updateLabel } from "@/utilis/project-date";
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

function Film({ film, language, texts, onOpen }: { film: DatedProject; language: string; texts: LandingTexts; onOpen: () => void }) {
  const { project } = film;
  const { title, description, techs, links, cta } = project;
  const site = links.content.deployment;
  return (
    <article className="reel" data-fresh={isFresh(film) || undefined}>
      <div className="act"><Trailer project={project} onOpen={onOpen} /></div>
      <div className="reel-text act" style={{ "--i": 3 } as CSSProperties}>
        {/* "Há 5 minutos" pode virar 6 entre o servidor e o navegador. */}
        <p className="reel-date" suppressHydrationWarning>{updateLabel(film, language, texts)}</p>
        <h2 className="font-principal text-foreground">{title}</h2>
        <p className="line-clamp-3 leading-relaxed text-foreground/85">{description.content}</p>
        <p className="text-roxo100">{techs.content.slice(0, MAX_TECHS).join(", ")}{techs.content.length > MAX_TECHS && ` +${techs.content.length - MAX_TECHS}`}</p>
        <div className="mt-2 flex flex-wrap items-center gap-x-5 gap-y-2">
          <button type="button" className="btn btn-outline" onClick={onOpen}>{cta}</button>
          {site?.url && <a href={site.url} target="_blank" rel="noopener noreferrer" className="btn btn-quiet">{new URL(site.url).hostname.replace(/^www\./, "")} <ArrowUpRightIcon aria-hidden="true" /></a>}
        </div>
      </div>
    </article>
  );
}

/** Quantos filmes entram por vez. */
const REEL = 6;

export function ProjectList({ films, language, texts }: { films: DatedProject[]; language: string; texts: LandingTexts & PagesTexts }) {
  const [count, setCount] = useState(REEL);
  const [open, setOpen] = useState<Project | null>(null);
  const frameOf = (project: Project | null) => () => (project ? document.querySelector<HTMLElement>(`.reel-frame[data-film="${project.id}"]`) : null);

  return (
    <>
      {films.length ? (
        <ol className="reels">
          {films.slice(0, count).map((film) => (
            <li key={film.project.id}>
              <Panel><Film film={film} language={language} texts={texts} onOpen={() => moveFilm(frameOf(film.project), () => setOpen(film.project))} /></Panel>
            </li>
          ))}
        </ol>
      ) : (
        <p className="py-16 text-center text-lg text-foreground/85">{texts.noProjects}</p>
      )}
      {/* Parada curta, com o rodapé logo abaixo. */}
      <div className="reels-end" data-panel="">
        {count < films.length && <button type="button" className="btn btn-outline mx-auto" onClick={() => setCount(count + REEL)}>{texts.loadMore}</button>}
      </div>
      {open && <ProjectModal project={open} projects={films.map(({ project }) => project)} onSelect={setOpen} onClose={() => moveFilm(frameOf(open), () => setOpen(null), true)} texts={texts} />}
    </>
  );
}
