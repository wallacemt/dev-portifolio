"use client";
import { PowerIcon } from "@phosphor-icons/react";
import { formatDistanceToNow } from "date-fns";
import Link from "next/link";
import type { CSSProperties } from "react";
import { useLanguage } from "@/contexts/LanguageContext";
import { dateLocale } from "@/lib/date-locale";
import type { LandingTexts } from "@/services/uiTexts";
import type { YoutubeVideo } from "@/types/youtube";
import { Tube } from "../../Videos/_components/tube";
import { TelevisionProps, TelevisionRemote, useTelevision } from "../../Videos/_components/television";
import { TELEVISION } from "../painted-scenes";
import { PaintedStage } from "./painted-stage";

interface LatestVideoSectionProps {
  texts: LandingTexts;
  /** O primeiro é o mais recente; o botão de canal passa pelos outros. */
  videos: YoutubeVideo[];
}

/** A TV do quarto. Os botões pintados funcionam: o de cima liga e desliga, o de baixo troca de canal. O YouTube só carrega depois do clique. */
export function LatestVideoSection({ videos, texts }: LatestVideoSectionProps) {
  const { language } = useLanguage();
  const tv = useTelevision(videos);
  const { video, on, power } = tv;
  const published = formatDistanceToNow(new Date(video.publishedAt), { addSuffix: true, locale: dateLocale(language) });
  const label = on ? texts.tvOff : texts.tvOn;
  return (
    <PaintedStage
      scene={TELEVISION}
      light={on ? video.thumbnailUrl : undefined}
      textSide="right"
      screen={<Tube tv={tv} texts={texts} watch={texts.watch} onPlay={() => tv.play()} />}
      props={<TelevisionProps tv={tv} texts={texts} channels={videos.length} />}
    >
      <h2 className="panel-title font-principal text-foreground">
        <span className="mask"><span className="act act-title block origin-bottom-left">{texts.latestVideoTitle}</span></span>
      </h2>
      <div className="act" aria-live="polite" style={{ "--i": 3 } as CSSProperties}>
        <h3 className="text-xl leading-snug font-semibold text-pretty text-foreground lg:text-2xl">{video.title}</h3>
        <p className="mt-2 text-sm text-foreground/75 first-letter:uppercase">{published}</p>
      </div>
      <p className="act text-pretty text-foreground/85" style={{ "--i": 4 } as CSSProperties}>{texts.latestVideoDescription}</p>
      <div className="act flex flex-wrap items-center gap-x-6 gap-y-2" style={{ "--i": 5 } as CSSProperties}>
        <TelevisionRemote tv={tv} texts={texts} />
        <button type="button" onClick={power} aria-pressed={on} className={tv.playing ? "btn btn-quiet" : "btn btn-outline"}>
          <PowerIcon aria-hidden="true" weight="bold" /> {label}
        </button>
        <Link href={`/watch/${language}/videos`} className="btn btn-quiet">{texts.viewAll.replace(/\s*→\s*$/, "")}</Link>
      </div>
    </PaintedStage>
  );
}
