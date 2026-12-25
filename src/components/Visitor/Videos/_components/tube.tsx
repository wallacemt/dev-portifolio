"use client";
import { PauseIcon, PlayIcon, XIcon } from "@phosphor-icons/react";
import { useEffect, useRef, useState } from "react";
import type { LandingTexts } from "@/services/uiTexts";
import { youtubeEmbedUrl } from "@/utilis/youtube";
import type { useTelevision } from "./television";
import { VideoCover } from "./video-cover";

interface TubeProps {
  tv: ReturnType<typeof useTelevision>;
  texts: LandingTexts;
  watch: string;
  onPlay: () => void;
}

/** Tela da TV pintada: a capa do vídeo e, depois do clique, o player do YouTube. */
export function Tube({ tv, texts, watch, onPlay }: TubeProps) {
  const { video, on, playing, moving, wide, tuning, player, power, toggle, shrink } = tv;
  const box = useRef<HTMLDivElement>(null);
  const close = useRef<HTMLButtonElement>(null);
  // Popover leva a tela para cima de tudo sem mudar o iframe de lugar, o que reiniciaria o vídeo.
  useEffect(() => {
    const el = box.current;
    if (!wide || !el) return;
    const back = document.activeElement;
    const escape = (event: KeyboardEvent) => event.key === "Escape" && shrink();
    el.popover = "manual";
    el.showPopover();
    close.current?.focus();
    addEventListener("keydown", escape);
    return () => {
      removeEventListener("keydown", escape);
      el.hidePopover();
      el.popover = null;
      if (back instanceof HTMLElement) back.focus({ preventScroll: true });
    };
  }, [wide, shrink]);
  // A animação de desligar não toca na primeira pintura.
  const [used, setUsed] = useState(false);
  const first = useRef(true);
  useEffect(() => {
    if (first.current) first.current = false;
    else setUsed(true);
  }, [on]);
  return (
    <div ref={box} className="tube" data-power={on ? "on" : "off"} data-used={used || undefined}>
      {playing && on ? (
        <iframe
          key={video.id}
          ref={player}
          src={`${youtubeEmbedUrl(video.url)}?autoplay=1&rel=0&enablejsapi=1`}
          title={video.title}
          allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
          allowFullScreen
          className="size-full"
        />
      ) : (
        <button type="button" className="tube-picture" data-tip={on ? watch : texts.tvOn} onClick={on ? onPlay : power} aria-label={on ? `${watch}: ${video.title}` : texts.tvOn}>
          <VideoCover key={video.id} src={video.thumbnailUrl} sizes="(min-aspect-ratio: 5/4) 50vw, 84vw" className="object-cover" />
          <span className="tube-play" aria-hidden="true"><PlayIcon weight="fill" /></span>
        </button>
      )}
      {wide && (
        <div className="tube-bar">
          <button type="button" onClick={toggle} className="btn btn-quiet">{moving ? <PauseIcon aria-hidden="true" weight="fill" /> : <PlayIcon aria-hidden="true" weight="fill" />} {moving ? texts.tvPause : texts.tvResume}</button>
          <button ref={close} type="button" onClick={shrink} className="btn btn-quiet"><XIcon aria-hidden="true" weight="bold" /> {texts.tvExitFullscreen}</button>
        </div>
      )}
      {tuning && <span className="tube-static" aria-hidden="true" />}
      {!on && <span className="tube-off" aria-hidden="true" />}
    </div>
  );
}
