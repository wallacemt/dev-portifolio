"use client";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { useLanguage } from "@/contexts/LanguageContext";
import type { VideosTexts } from "@/services/uiTexts";
import type { YoutubeVideo } from "@/types/youtube";
import { tapeDate, tapesByYear } from "../tape-years";
import { VideoCover } from "./video-cover";

interface TapeCaseProps {
  videos: YoutubeVideo[];
  texts: VideosTexts;
  watch: string;
  current: YoutubeVideo;
  playing: boolean;
  onPick: (channel: number) => void;
}

/** A fita que sai da caixa; os carretéis giram enquanto o vídeo dela toca. */
function Cassette() {
  return (
    <svg className="tape-cassette" viewBox="0 0 200 60" preserveAspectRatio="none" aria-hidden="true">
      <rect width="200" height="80" rx="5" fill="#1b1030" stroke="#5b3b9c" />
      <rect x="40" y="9" width="120" height="36" rx="4" fill="#0b0418" stroke="#ffffff1f" />
      {[72, 128].map((x) => (
        <g key={x} className="tape-reel">
          <circle cx={x} cy="27" r="13" fill="#3a2566" />
          <circle cx={x} cy="27" r="8" fill="none" stroke="#fbf3e8" strokeWidth="3.4" strokeDasharray="4.2 4.18" />
        </g>
      ))}
    </svg>
  );
}

/** A estante: um vão por ano. Quando não cabe na tela, ela corre para o lado e as abas pulam de ano. */
export function TapeCase({ videos, texts, watch, current, playing, onPick }: TapeCaseProps) {
  const { language } = useLanguage();
  const years = tapesByYear(videos);
  const rail = useRef<HTMLDivElement>(null);
  /** Primeiro ano à vista; nulo quando a estante inteira cabe. */
  const [open, setOpen] = useState<number | null>(null);

  useEffect(() => {
    const el = rail.current;
    if (!el) return;
    const look = () => {
      if (el.scrollWidth <= el.clientWidth + 1) return setOpen(null);
      const { left, width } = el.getBoundingClientRect();
      const bays = [...el.querySelectorAll(".tape-bay")];
      const atEnd = el.scrollLeft + el.clientWidth >= el.scrollWidth - 2;
      setOpen(atEnd ? bays.length - 1 : Math.max(0, bays.findIndex((bay) => bay.getBoundingClientRect().right > left + width * 0.4)));
    };
    look();
    const resize = new ResizeObserver(look);
    resize.observe(el);
    el.addEventListener("scroll", look, { passive: true });
    return () => {
      resize.disconnect();
      el.removeEventListener("scroll", look);
    };
  }, []);

  const goTo = (index: number) => {
    const el = rail.current;
    const bay = el?.querySelectorAll(".tape-bay")[index];
    if (!el || !bay) return;
    const behavior = matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
    el.scrollTo({ left: el.scrollLeft + bay.getBoundingClientRect().left - el.getBoundingClientRect().left - 24, behavior });
  };

  return (
    <div className="tape-wall">
      <div className="tape-head">
        <h2 className="panel-title font-principal text-foreground">
          <span className="mask"><span className="act act-title block origin-bottom-left">{texts.shelf}</span></span>
        </h2>
        {open !== null && years.length > 1 && (
          <div className="tape-index">
            {years.map(({ year, tapes }, index) => (
              <button key={year} type="button" aria-pressed={index === open} onClick={() => goTo(index)}>{year} <small>{tapes.length}</small></button>
            ))}
          </div>
        )}
      </div>
      <div ref={rail} className="tape-rail act" data-lenis-prevent-horizontal="" style={{ "--i": 1 } as CSSProperties}>
        <div className="tape-case">
          {years.map(({ year, tapes }) => (
            <section key={year} className="tape-bay" aria-label={year} style={{ "--n": tapes.length, "--half": Math.ceil(tapes.length / 2) } as CSSProperties}>
              <h3 className="font-principal"><span>{year}</span></h3>
              <ul>
                {tapes.map(({ video, channel }) => {
                  const chosen = video.id === current.id;
                  return (
                    <li key={video.id} data-stop="">
                      <button type="button" className="tape" aria-current={chosen || undefined} data-playing={(chosen && playing) || undefined} data-tip={watch} onClick={() => onPick(channel)}>
                        <span className="tape-box">
                          <Cassette />
                          <span className="tape-cover"><VideoCover src={video.thumbnailUrl} sizes="(min-width: 1024px) 360px, (min-width: 640px) 42vw, 70vw" className="object-cover" /></span>
                        </span>
                        <span className="tape-front">
                          <span className="tape-title">{video.title}</span>
                          <span className="tape-date"><time dateTime={video.publishedAt}>{tapeDate(video.publishedAt, language)}</time>{chosen && <b>{texts.onAir}</b>}</span>
                        </span>
                      </button>
                    </li>
                  );
                })}
                {/* Vaga livre na fileira de baixo: a tábua continua. */}
                {tapes.length % 2 === 1 && <li className="tape-gap" aria-hidden="true"><span className="tape-box"><Cassette /></span><span className="tape-front" /></li>}
              </ul>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}
