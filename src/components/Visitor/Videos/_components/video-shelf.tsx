"use client";
import { ArrowUpRightIcon, PlayIcon, PowerIcon } from "@phosphor-icons/react";
import { formatDistanceToNow } from "date-fns";
import { useRef, type CSSProperties } from "react";
import { useLanguage } from "@/contexts/LanguageContext";
import { dateLocale } from "@/lib/date-locale";
import type { LandingTexts, VideosTexts } from "@/services/uiTexts";
import type { YoutubeVideo } from "@/types/youtube";
import { PaintedStage } from "../../Landing/_components/painted-stage";
import { TELEVISION } from "../../Landing/painted-scenes";
import { Panel } from "../../Landing/stage";
import { TelevisionProps, useTelevision } from "./television";
import { Tube } from "./tube";
import { VideoCover } from "./video-cover";
import "../../Page/pages.css";

interface VideoShelfProps {
  videos: YoutubeVideo[];
  texts: VideosTexts;
  room: LandingTexts;
  watch: string;
  watchOnYoutube: string;
}

/** A TV do quarto e a prateleira de fitas: a fita escolhida toca na TV. */
export function VideoShelf({ videos, texts, room, watch, watchOnYoutube }: VideoShelfProps) {
  const { language } = useLanguage();
  const tv = useTelevision(videos);
  const { video: current, on, playing } = tv;
  const top = useRef<HTMLDivElement>(null);
  const age = ({ publishedAt }: YoutubeVideo) => formatDistanceToNow(new Date(publishedAt), { addSuffix: true, locale: dateLocale(language) });

  const play = (channel?: number) => {
    tv.play(channel);
    top.current?.scrollIntoView({ block: "start", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  };

  return (
    <>
      <div ref={top} className="page-top">
        <Panel bleed cue="television">
          <PaintedStage
            scene={TELEVISION}
            light={on ? current.thumbnailUrl : undefined}
            textSide="right"
            screen={<Tube video={current} on={on} tuning={tv.tuning} playing={playing} onPlay={() => play()} onPower={tv.power} watch={watch} turnOn={room.tvOn} />}
            props={<TelevisionProps tv={tv} texts={room} channels={videos.length} />}
          >
            <h1 className="panel-title font-principal text-foreground">
              <span className="mask"><span className="act act-title block origin-bottom-left">{texts.title}</span></span>
            </h1>
            <p className="act text-pretty text-foreground/85" style={{ "--i": 2 } as CSSProperties}>{texts.description}</p>
            <div className="act" aria-live="polite" style={{ "--i": 4 } as CSSProperties}>
              <h2 className="text-xl leading-snug font-semibold text-pretty text-foreground">{current.title}</h2>
              <p className="mt-2 text-sm text-foreground/75 first-letter:uppercase">{age(current)}</p>
            </div>
            <div className="act flex flex-wrap items-center gap-x-6 gap-y-2" style={{ "--i": 5 } as CSSProperties}>
              {!playing && <button type="button" onClick={() => play()} className="btn btn-outline"><PlayIcon aria-hidden="true" weight="fill" /> {watch}</button>}
              <button type="button" onClick={tv.power} aria-pressed={on} className="btn btn-quiet"><PowerIcon aria-hidden="true" weight="bold" /> {on ? room.tvOff : room.tvOn}</button>
              <a href={current.url} target="_blank" rel="noopener noreferrer" className="btn btn-quiet">{watchOnYoutube} <ArrowUpRightIcon aria-hidden="true" /></a>
            </div>
          </PaintedStage>
        </Panel>
      </div>
      {videos.length > 1 && (
        <Panel>
          <ul className="tapes">
            {videos.map((video, index) => (
              <li key={video.id} data-step="" className="act" style={{ "--i": index } as CSSProperties}>
                <button type="button" className="tape" aria-current={video.id === current.id || undefined} data-tip={watch} onClick={() => play(index)}>
                  <span className="tape-cover"><VideoCover src={video.thumbnailUrl} sizes="(min-width: 1024px) 360px, (min-width: 640px) 50vw, 100vw" className="object-cover" /></span>
                  <span className="tape-title">{video.title}</span>
                  <span className="text-sm text-foreground/75 first-letter:uppercase">{age(video)}</span>
                </button>
              </li>
            ))}
          </ul>
        </Panel>
      )}
    </>
  );
}
