"use client";
import { ArrowUpRightIcon, PlayIcon } from "@phosphor-icons/react";
import Image from "next/image";
import { useState } from "react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { useLanguage } from "@/contexts/LanguageContext";
import type { Project } from "@/types/projects";
import { formatProjectDate } from "@/utilis/project-date";
import { youtubeEmbedUrl } from "@/utilis/youtube";
import { slideClick } from "../../Hero/scene-audio";
import { useVideoYield } from "../../Radio/use-video-yield";
import { VideoCover } from "../../Videos/_components/video-cover";
import "../../Page/pages.css";

interface ProjectModalProps {
  project: Project;
  open: boolean;
  setOpen: () => void;
  dateLabels?: { updatedAt: string; addedAt: string };
}

/** A capa de um vídeo a partir do endereço dele. */
const coverOf = (video: string) => `https://i.ytimg.com/vi/${youtubeEmbedUrl(video).split("/").pop()}/hqdefault.jpg`;

/** Ficha do filme: as cenas de um lado, a sinopse e os créditos do outro. */
export function ProjectModal({ project, open, setOpen, dateLabels }: ProjectModalProps) {
  const { language } = useLanguage();
  const player = useVideoYield();
  // Registros antigos ainda não têm `videos`.
  const videos = project.videos?.length ? project.videos : project.previewVideoUrl ? [project.previewVideoUrl] : [];
  const scenes = [...videos.map((src) => ({ src, video: true })), ...(project.screenshots.length ? project.screenshots : [project.previewImage]).filter(Boolean).map((src) => ({ src, video: false }))];
  const [at, setAt] = useState(0);
  const [playing, setPlaying] = useState(false);
  const scene = scenes[at];
  const links = Object.values(project.links.content).filter(({ url }) => url);
  const show = (index: number) => {
    slideClick();
    setAt(index);
    setPlaying(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent fullscreen data-lenis-prevent aria-describedby={undefined} className="block overflow-x-hidden overflow-y-auto border-0 bg-roxo700">
        <div className="film-sheet">
          <div className="min-w-0">
            {scene && (
              <div className="film-sheet-screen">
                {!scene.video ? (
                  <Image key={scene.src} src={scene.src} alt={`${project.title}, ${at + 1}/${scenes.length}`} fill sizes="(min-width: 1024px) 60vw, 100vw" className="object-contain" />
                ) : playing ? (
                  <iframe ref={player} src={`${youtubeEmbedUrl(scene.src)}?autoplay=1&rel=0&enablejsapi=1`} title={project.title} allow="autoplay; encrypted-media; fullscreen; picture-in-picture" allowFullScreen className="size-full" />
                ) : (
                  <button type="button" className="tube-picture" onClick={() => setPlaying(true)} aria-label={`YouTube: ${project.title}`}>
                    <VideoCover src={coverOf(scene.src)} sizes="(min-width: 1024px) 60vw, 100vw" className="object-cover" />
                    <span className="tube-play" aria-hidden="true"><PlayIcon weight="fill" /></span>
                  </button>
                )}
              </div>
            )}
            {scenes.length > 1 && (
              <ul className="film-sheet-strip">
                {scenes.map(({ src, video }, index) => (
                  <li key={src}>
                    <button type="button" onClick={() => show(index)} aria-pressed={index === at} aria-label={`${index + 1}/${scenes.length}`}>
                      <Image src={video ? coverOf(src) : src} alt="" fill sizes="120px" className="object-cover object-top" />
                      {video && <PlayIcon aria-hidden="true" weight="fill" className="absolute inset-0 m-auto text-xl text-[#fbf3e8] drop-shadow" />}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="flex min-w-0 flex-col gap-6">
            <div>
              <DialogTitle className="font-principal text-left text-4xl leading-[1.05] text-balance text-foreground md:text-5xl">{project.title}</DialogTitle>
              <p className="mt-3 text-sm text-foreground/70">{formatProjectDate(project, language, dateLabels)}</p>
            </div>
            <p className="leading-relaxed whitespace-pre-line text-foreground/90">{project.description.content}</p>
            {links.length > 0 && (
              <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
                {links.map(({ title, url }, index) => (
                  <a key={title} href={url} target="_blank" rel="noopener noreferrer" className={`btn ${index ? "btn-quiet" : "btn-outline"}`}>{title} <ArrowUpRightIcon aria-hidden="true" /></a>
                ))}
              </div>
            )}
            {project.techs.content.length > 0 && (
              <section>
                <h3 className="mb-1 text-sm font-semibold text-roxo100">{project.techs.title}</h3>
                <p className="leading-relaxed text-foreground/85">{project.techs.content.join(", ")}</p>
              </section>
            )}
            {project.skills.content.length > 0 && (
              <section>
                <h3 className="mb-3 text-sm font-semibold text-roxo100">{project.skills.title}</h3>
                <ul className="flex flex-wrap gap-x-5 gap-y-3">
                  {project.skills.content.map((skill) => (
                    <li key={skill.id} className="flex items-center gap-2 text-sm text-foreground/90"><Image src={skill.image} alt="" width={24} height={24} className="h-6 w-6 object-contain" />{skill.title}</li>
                  ))}
                </ul>
              </section>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
