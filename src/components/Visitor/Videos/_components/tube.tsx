"use client";
import { PlayIcon } from "@phosphor-icons/react";
import { useEffect, useRef, useState } from "react";
import type { YoutubeVideo } from "@/types/youtube";
import { youtubeEmbedUrl } from "@/utilis/youtube";
import { useVideoYield } from "../../Radio/use-video-yield";
import { VideoCover } from "./video-cover";

interface TubeProps {
  video: YoutubeVideo;
  playing: boolean;
  onPlay: () => void;
  watch: string;
  /** Sem `onPower`, a TV está sempre ligada. */
  on?: boolean;
  onPower?: () => void;
  turnOn?: string;
  /** Chiado entre um canal e outro. */
  tuning?: boolean;
}

/** Tela da TV pintada: a capa do vídeo e, depois do clique, o player do YouTube. */
export function Tube({ video, playing, onPlay, watch, on = true, onPower, turnOn, tuning }: TubeProps) {
  const player = useVideoYield();
  // A animação de desligar não toca na primeira pintura.
  const [used, setUsed] = useState(false);
  const first = useRef(true);
  useEffect(() => {
    if (first.current) first.current = false;
    else setUsed(true);
  }, [on]);
  return (
    <div className="tube" data-power={on ? "on" : "off"} data-used={used || undefined}>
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
        <button type="button" className="tube-picture" data-tip={on ? watch : turnOn} onClick={on ? onPlay : onPower} aria-label={on ? `${watch}: ${video.title}` : turnOn}>
          <VideoCover key={video.id} src={video.thumbnailUrl} sizes="(min-aspect-ratio: 5/4) 50vw, 84vw" className="object-cover" />
          <span className="tube-play" aria-hidden="true"><PlayIcon weight="fill" /></span>
        </button>
      )}
      {tuning && <span className="tube-static" aria-hidden="true" />}
      {!on && <span className="tube-off" aria-hidden="true" />}
    </div>
  );
}
