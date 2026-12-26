"use client";
import Image from "@/components/Visitor/Photo";
import { useState } from "react";
import type { LandingTexts, PagesTexts } from "@/services/uiTexts";
import type { Project } from "@/types/projects";
import { moveFilm } from "../Projects/film-transition";
import { ProjectModal } from "../Projects/_components/project-modal-view";

/** Telas no cavalete: o que já foi feito nessa linha. Tocar abre a ficha do projeto. */
export function RelatedWork({ service, projects, texts }: { service: string; projects: Project[]; texts: LandingTexts & PagesTexts }) {
  const [open, setOpen] = useState<Project | null>(null);
  const frameOf = (project: Project | null) => () => (project ? document.querySelector<HTMLElement>(`[data-film="${service}-${project.id}"]`) : null);
  return (
    <div className="easel">
      <h3>{texts.relatedWork}</h3>
      <ul data-count={projects.length} data-lenis-prevent-horizontal="">
        {projects.map((project) => (
          <li key={project.id}>
            <button type="button" onClick={() => moveFilm(frameOf(project), () => setOpen(project))} aria-label={`${project.cta}: ${project.title}`}>
              <span className="easel-frame" data-film={`${service}-${project.id}`}><Image src={project.previewImage} alt="" fill sizes="(min-width: 1024px) 560px, 100vw" /></span>
              <span className="easel-name">{project.title}</span>
            </button>
          </li>
        ))}
      </ul>
      {open && <ProjectModal project={open} projects={projects} onSelect={setOpen} onClose={() => moveFilm(frameOf(open), () => setOpen(null), true)} texts={texts} />}
    </div>
  );
}
