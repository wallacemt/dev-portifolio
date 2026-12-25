"use client";
import { ArrowUpRightIcon } from "@phosphor-icons/react";
import Image from "next/image";
import Link from "next/link";
import { useRef, useState, type CSSProperties } from "react";
import { useLanguage } from "@/contexts/LanguageContext";
import type { LandingTexts, PagesTexts } from "@/services/uiTexts";
import type { Project } from "@/types/projects";
import { formatProjectDate, formatRelativeUpdate } from "@/utilis/project-date";
import { slideClick } from "../../Hero/scene-audio";
import { ProjectModal } from "../../Projects/_components/project-modal-view";
import { CINEMA } from "../painted-scenes";
import { PaintedStage } from "./painted-stage";

export interface FeaturedProject {
  project: Project;
  githubLastPush: Date | null;
}

interface FeaturedProjectsSectionProps {
  texts: LandingTexts & PagesTexts;
  projects: FeaturedProject[];
}

/** Imagens do filme de cada projeto, sem repetir a capa. */
const framesOf = (project: Project) => [...new Set([project.previewImage, ...project.screenshots].filter(Boolean))];

/** Cinema ao ar livre: um projeto em cartaz por vez; tocar na tela passa para a próxima imagem dele. */
export function FeaturedProjectsSection({ projects, texts }: FeaturedProjectsSectionProps) {
  const { language } = useLanguage();
  const [active, setActive] = useState(0);
  const [positions, setPositions] = useState(() => projects.map(() => 0));
  const [open, setOpen] = useState<Project | null>(null);

  const reels = projects.map(({ project }) => framesOf(project));
  const reel = reels[active];
  const position = positions[active];
  const showing = reel[position];
  const { project } = projects[active];

  // Monta só o que aparece e os vizinhos, para a troca não esperar o download.
  const mounted = new Set(
    reels.flatMap((frames, index) =>
      index === active ? [-1, 0, 1].map((step) => frames[(position + step + frames.length) % frames.length]) : frames[positions[index]],
    ).filter(Boolean),
  );

  const advance = () => {
    slideClick();
    setPositions((all) => all.map((value, index) => (index === active ? (value + 1) % reel.length : value)));
  };
  const select = (index: number) => {
    if (index === active) return;
    slideClick();
    setActive(index);
  };
  // Em pé, as fichas ficam lado a lado: passar uma troca o filme em cartaz.
  const bill = useRef<HTMLUListElement>(null);
  const pick = (index: number) => {
    const list = bill.current;
    const card = list?.children[index] as HTMLElement | undefined;
    // O deslize até a ficha já faz a troca.
    if (list && card && list.scrollWidth > list.clientWidth + 1) list.scrollTo({ left: card.offsetLeft - (list.children[0] as HTMLElement).offsetLeft, behavior: "smooth" });
    else select(index);
  };
  const swipe = () => {
    const list = bill.current;
    if (!list || list.children.length < 2 || list.scrollWidth <= list.clientWidth + 1) return;
    const [first, second] = list.children as unknown as HTMLElement[];
    select(Math.min(projects.length - 1, Math.max(0, Math.round(list.scrollLeft / (second.offsetLeft - first.offsetLeft)))));
  };

  return (
    <>
      <PaintedStage
        scene={CINEMA}
        light={showing}
        textSide="left"
        screen={
          <button type="button" className="film" onClick={advance} disabled={reel.length < 2} aria-label={`${texts.nextFrame}: ${project.title}`} data-tip={reel.length > 1 ? texts.nextFrame : undefined}>
            {[...mounted].map((src) => (
              <Image
                key={src}
                src={src}
                alt={src === showing ? project.title : ""}
                fill
                sizes="(min-aspect-ratio: 5/4) 55vw, 88vw"
                data-showing={src === showing}
                className="film-frame"
              />
            ))}
            <span className="film-leader" aria-hidden="true" />
            {reel.length > 1 && <span className="film-count" aria-hidden="true">{position + 1}/{reel.length}</span>}
          </button>
        }
      >
        <h2 className="panel-title font-principal text-foreground">
          <span className="mask"><span className="act act-title block origin-bottom-left">{texts.projectsTitle}</span></span>
        </h2>

        <ul ref={bill} className="playbill" onScroll={swipe} data-lenis-prevent-horizontal="">
          {projects.map(({ project: item, githubLastPush }, index) => {
            const updated = githubLastPush
              ? formatRelativeUpdate(githubLastPush, language, texts.updated)
              : formatProjectDate(item, language, texts);
            const current = index === active;
            return (
              <li key={item.id} className="act" data-current={current} style={{ "--i": 3 + index } as CSSProperties}>
                <h3>
                  <button type="button" onClick={() => pick(index)} aria-expanded={current} aria-controls={`filme-${item.id}`} className="playbill-title font-principal">
                    {item.title}
                  </button>
                </h3>
                <div id={`filme-${item.id}`} className="playbill-body" inert={!current}>
                  <div>
                    <p className="line-clamp-2 text-[0.95rem] leading-relaxed text-foreground/85 [@media(min-height:720px)]:line-clamp-3">{item.description.content}</p>
                    {/* "Há 5 minutos" pode virar 6 entre o servidor e o navegador. */}
                    {updated && <p suppressHydrationWarning className="mt-2 text-sm text-foreground/70">{updated}</p>}
                  </div>
                </div>
              </li>
            );
          })}
        </ul>

        <div className="act flex flex-wrap items-center gap-x-6 gap-y-2" style={{ "--i": 7 } as CSSProperties}>
          <button type="button" onClick={() => setOpen(project)} className="btn btn-primary">
            {project.cta}
            <ArrowUpRightIcon aria-hidden="true" weight="bold" className="btn-icon" />
          </button>
          <Link href={`/watch/${language}/projects`} className="btn btn-quiet">{texts.viewAll.replace(/\s*→\s*$/, "")}</Link>
        </div>
      </PaintedStage>

      {open && <ProjectModal project={open} projects={projects.map(({ project }) => project)} onSelect={setOpen} onClose={() => setOpen(null)} texts={texts} />}
    </>
  );
}
