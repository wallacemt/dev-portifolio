"use client";
import Image from "@/components/Visitor/Photo";
import { useEffect, useRef, useState } from "react";
import type { LandingTexts, PagesTexts } from "@/services/uiTexts";
import type { Project } from "@/types/projects";
import { moveFilm } from "../film-transition";
import { ProjectModal } from "./project-modal-view";

const FRAME_MS = 3600;
/** Trailer curto: mais telas que isso ficam para a ficha. */
const MAX_FRAMES = 5;

/** O projeto que mudou por último fica em cartaz na abertura: as telas dele passam, e tocar abre a ficha. */
export function LatestFilm({ project, projects, updated, texts }: { project: Project; projects: Project[]; updated: string | null; texts: LandingTexts & PagesTexts }) {
  const frames = [...new Set([project.previewImage, ...project.screenshots].filter(Boolean))].slice(0, MAX_FRAMES);
  const root = useRef<HTMLButtonElement>(null);
  const [at, setAt] = useState(0);
  const [running, setRunning] = useState(false);
  const [open, setOpen] = useState<Project | null>(null);

  useEffect(() => {
    const el = root.current;
    if (!el || frames.length < 2 || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const observer = new IntersectionObserver(([entry]) => setRunning(entry.isIntersecting), { threshold: 0.5 });
    observer.observe(el);
    return () => observer.disconnect();
  }, [frames.length]);
  useEffect(() => {
    if (!running || open) return;
    const timer = setInterval(() => setAt((now) => (now + 1) % frames.length), FRAME_MS);
    return () => clearInterval(timer);
  }, [running, open, frames.length]);

  const frame = () => root.current;
  return (
    <>
      <button ref={root} type="button" className="film" onClick={() => moveFilm(frame, () => setOpen(project))} aria-label={`${project.cta}: ${project.title}`} data-tip={project.cta}>
        {/* A próxima já fica pronta atrás; as outras só baixam quando chega a vez. */}
        {frames.map((src, index) => (index === at || (running && index === (at + 1) % frames.length)) && (
          <Image key={src} src={src} alt="" fill priority={index === 0} sizes="(min-aspect-ratio: 5/4) 55vw, 88vw" data-showing={index === at} className="film-frame" />
        ))}
        <span className="film-leader" aria-hidden="true" />
        <span className="film-billing">
          <strong className="font-principal">{project.title}</strong>
          {updated && <span>{updated}</span>}
        </span>
      </button>
      {open && <ProjectModal project={open} projects={projects} onSelect={setOpen} onClose={() => moveFilm(frame, () => setOpen(null), true)} texts={texts} />}
    </>
  );
}
