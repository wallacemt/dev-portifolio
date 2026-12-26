"use client";
import { ArrowLeftIcon, ArrowRightIcon, ArrowUpRightIcon, CaretLeftIcon, CaretRightIcon, PlayIcon, XIcon } from "@phosphor-icons/react";
import Image from "@/components/Visitor/Photo";
import { useEffect, useRef, useState, type KeyboardEvent, type TouchEvent } from "react";
import { Dialog, DialogClose, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { useLanguage } from "@/contexts/LanguageContext";
import type { LandingTexts, PagesTexts } from "@/services/uiTexts";
import type { Project } from "@/types/projects";
import { formatProjectDate } from "@/utilis/project-date";
import { youtubeEmbedUrl } from "@/utilis/youtube";
import { RequestLink } from "../../Contact/request-link";
import { slideClick } from "../../Hero/scene-audio";
import { useVideoYield } from "../../Radio/use-video-yield";
import { VideoCover } from "../../Videos/_components/video-cover";
import "../../Page/pages.css";

interface ProjectModalProps {
  project: Project;
  /** Os filmes vizinhos, na ordem da página. */
  projects: Project[];
  onSelect: (project: Project) => void;
  onClose: () => void;
  texts: LandingTexts & PagesTexts;
}

const SWIPE_PX = 45;
const initials = (name: string) => (name.split(/[\s.\-/]+/).filter(Boolean).slice(0, 2).map((word) => word[0]).join("") || name.slice(0, 2)).toUpperCase();

/** A capa de um vídeo a partir do endereço dele. */
const coverOf = (video: string) => `https://i.ytimg.com/vi/${youtubeEmbedUrl(video).split("/").pop()}/hqdefault.jpg`;

/** As cenas do filme: imagens e vídeos em uma tela só, com setas, teclado e deslize. */
function Screening({ project, texts }: { project: Project; texts: PagesTexts }) {
  const player = useVideoYield();
  // Registros antigos ainda não têm `videos`.
  const videos = project.videos?.length ? project.videos : project.previewVideoUrl ? [project.previewVideoUrl] : [];
  const stills = [...new Set([project.previewImage, ...project.screenshots].filter(Boolean))];
  const scenes = [...stills.map((src) => ({ src, cover: src, video: false })), ...videos.map((src) => ({ src, cover: coverOf(src), video: true }))];
  const [at, setAt] = useState(0);
  const [playing, setPlaying] = useState(false);
  const strip = useRef<HTMLUListElement>(null);
  const touch = useRef(0);
  const scene = scenes[at];
  useEffect(() => {
    const list = strip.current;
    const thumb = list?.children[at] as HTMLElement | undefined;
    if (list && thumb) list.scrollTo({ left: thumb.offsetLeft - list.clientWidth / 2 + thumb.clientWidth / 2, behavior: "smooth" });
  }, [at]);
  if (!scene) return null;

  const show = (index: number) => {
    slideClick();
    setAt((index + scenes.length) % scenes.length);
    setPlaying(false);
  };
  const keys = ({ key }: KeyboardEvent) => {
    if (key === "ArrowRight") show(at + 1);
    if (key === "ArrowLeft") show(at - 1);
  };
  const many = scenes.length > 1;
  const swipe = ({ changedTouches }: TouchEvent) => {
    const moved = changedTouches[0].clientX - touch.current;
    if (many && Math.abs(moved) > SWIPE_PX) show(at + (moved < 0 ? 1 : -1));
  };

  return (
    <div className="min-w-0" onKeyDown={many ? keys : undefined}>
      {/* A luz da cena vaza para a sala. */}
      <span className="film-sheet-glow" aria-hidden="true"><Image key={scene.cover} src={scene.cover} alt="" fill sizes="25vw" /></span>
      <div className="film-sheet-screen" onTouchStart={({ touches }) => { touch.current = touches[0].clientX; }} onTouchEnd={swipe}>
        {!scene.video ? (
          <Image key={scene.src} src={scene.src} alt={`${project.title}, ${at + 1}/${scenes.length}`} fill sizes="(min-width: 1024px) 60vw, 100vw" priority className="film-sheet-still" />
        ) : playing ? (
          <iframe ref={player} src={`${youtubeEmbedUrl(scene.src)}?autoplay=1&rel=0&enablejsapi=1`} title={project.title} allow="autoplay; encrypted-media; fullscreen; picture-in-picture" allowFullScreen className="size-full" />
        ) : (
          <button type="button" className="tube-picture" onClick={() => setPlaying(true)} aria-label={`YouTube: ${project.title}`}>
            <VideoCover src={scene.cover} sizes="(min-width: 1024px) 60vw, 100vw" className="object-cover" />
            <span className="tube-play" aria-hidden="true"><PlayIcon weight="fill" /></span>
          </button>
        )}
        {many && !playing && (
          <>
            <button type="button" className="film-sheet-turn left-0" onClick={() => show(at - 1)} aria-label={texts.previousImage}><CaretLeftIcon weight="bold" /></button>
            <button type="button" className="film-sheet-turn right-0" onClick={() => show(at + 1)} aria-label={texts.nextImage}><CaretRightIcon weight="bold" /></button>
          </>
        )}
      </div>
      {many && (
        <ul ref={strip} className="film-sheet-strip">
          {scenes.map(({ src, cover, video }, index) => (
            <li key={src}>
              <button type="button" onClick={() => show(index)} aria-pressed={index === at} aria-label={`${index + 1}/${scenes.length}`}>
                <Image src={cover} alt="" fill sizes="140px" className="object-cover object-top" />
                {video && <PlayIcon aria-hidden="true" weight="fill" className="absolute inset-0 m-auto text-xl text-[#fbf3e8] drop-shadow" />}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/** Só o logo; o nome aparece na dica, com o mouse, o teclado ou o toque. Tecnologia sem logo cadastrado mostra as iniciais. */
const TechLogo = ({ name, image }: { name: string; image?: string }) => (
  <button type="button" data-tip={name} data-tip-tap="" aria-label={name}>
    {image ? <Image src={image} alt="" width={30} height={30} /> : <span aria-hidden="true">{initials(name)}</span>}
  </button>
);

/** Ficha do filme: as cenas de um lado, a sinopse e os créditos do outro; embaixo, a próxima sessão. */
export function ProjectModal({ project, projects, onSelect, onClose, texts }: ProjectModalProps) {
  const { language } = useLanguage();
  const sheet = useRef<HTMLDivElement>(null);
  const at = projects.findIndex(({ id }) => id === project.id);
  const neighbor = (step: number) => (projects.length > 1 && at >= 0 ? projects[(at + step + projects.length) % projects.length] : null);
  const next = neighbor(1);
  const previous = projects.length > 2 ? neighbor(-1) : null;
  const { deployment, frontend, backend } = project.links.content;
  // O que está no ar vem primeiro: é o botão em destaque.
  const site = deployment?.url && URL.canParse(deployment.url) ? { ...deployment, title: new URL(deployment.url).hostname.replace(/^www\./, "") } : deployment;
  const links = [site, frontend, backend].filter((link) => link?.url);
  const drawn = new Set(project.skills.content.map(({ title }) => title.toLowerCase()));
  const others = project.techs.content.filter((tech) => !drawn.has(tech.toLowerCase()));
  const select = (to: Project) => {
    slideClick();
    onSelect(to);
    sheet.current?.scrollTo({ top: 0 });
  };

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent ref={sheet} fullscreen hideClose data-lenis-prevent aria-describedby={undefined} className="film-room block gap-0 overflow-x-hidden overflow-y-auto border-0 bg-[#0f0624] p-0">
        <div className="film-bar">
          {previous && <button type="button" onClick={() => select(previous)}><ArrowLeftIcon aria-hidden="true" weight="bold" /><span>{texts.previousProject}</span></button>}
          {next && <button type="button" onClick={() => select(next)}><span>{texts.nextProject}</span><ArrowRightIcon aria-hidden="true" weight="bold" /></button>}
          <DialogClose className="film-close" aria-label={texts.close}><XIcon weight="bold" /></DialogClose>
        </div>

        <div key={project.id} className="film-sheet">
          <Screening project={project} texts={texts} />
          <div className="film-sheet-text">
            <div>
              {project.isMostRecent.isRecent && <p className="mb-2 font-semibold text-[var(--ambar)]">{project.isMostRecent.text}</p>}
              <DialogTitle className="font-principal text-left text-[clamp(2.2rem,4.2vw,3.7rem)] leading-[1.04] font-normal text-balance text-foreground">{project.title}</DialogTitle>
              <p className="mt-3 text-foreground/75">{formatProjectDate(project, language, texts)}</p>
            </div>
            <p className="max-w-prose text-[1.0625rem] leading-relaxed whitespace-pre-line text-foreground/90">{project.description.content}</p>
            {links.length > 0 && (
              <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
                {links.map(({ title, url }, index) => (
                  <a key={title} href={url} target="_blank" rel="noopener noreferrer" className={`btn ${index ? "btn-quiet" : "btn-primary"}`}>{title} <ArrowUpRightIcon aria-hidden="true" className={index ? undefined : "btn-icon"} /></a>
                ))}
              </div>
            )}
            {project.techs.content.length > 0 && (
              <section>
                <h3 className="mb-3 font-semibold text-roxo100">{project.techs.title}</h3>
                <ul className="film-techs">
                  {project.skills.content.map(({ id, title, image }) => <li key={id}><TechLogo name={title} image={image} /></li>)}
                  {others.map((name) => <li key={name}><TechLogo name={name} /></li>)}
                </ul>
              </section>
            )}
            <RequestLink language={language} request={{ kind: "project", about: `${texts.wantSimilar}: ${project.title}` }} onOpen={onClose} className="btn btn-outline justify-self-start">{texts.wantSimilar}</RequestLink>
          </div>
        </div>

        {next && (
          <button type="button" className="film-next" onClick={() => select(next)}>
            {next.previewImage && <Image src={next.previewImage} alt="" fill sizes="100vw" />}
            <span>{texts.nextProject}</span>
            <b className="font-principal">{next.title} <ArrowRightIcon aria-hidden="true" /></b>
          </button>
        )}
      </DialogContent>
    </Dialog>
  );
}
