"use client";
import { ArrowUpRightIcon, PauseIcon, PencilSimpleLineIcon, PlayIcon } from "@phosphor-icons/react";
import Link from "next/link";
import { useRef, useState, type CSSProperties } from "react";
import type { PublicReviews } from "@/services/reviewsPublic";
import { SectionHeading } from "../Landing/_components/section-heading";
import { playCue } from "../Radio/cues";
import { coverOf, paper, ReviewDialog, type Slip } from "./review-dialog";
import { langOf } from "./review-text";
import { SAG, useMovingLine } from "./use-moving-line";
import { Woodcut } from "./woodcut";
import "./reviews.css";

/** Com menos que isto, os recados cabem parados na tela. */
const MIN_MOVING = 4;

/** O varal da landing: os recados mais recentes passam pela corda; "ver todos" leva à página deles. Sem recados, é também a tela da página. */
export function ReviewsSection({ reviews, meta, texts, language, heading = true }: PublicReviews & { language: string; heading?: boolean }) {
  const [slip, setSlip] = useState<Slip>(null);
  const [paused, setPaused] = useState(false);
  const list = useRef<HTMLUListElement>(null);
  const moves = reviews.length >= MIN_MOVING;
  const live = useMovingLine(list, moves, paused || slip !== null);
  const total = meta?.total ?? reviews.length;

  const slots = reviews.length + (moves ? 0 : 1);
  /** Parado, cada folheto pende do ponto da corda que lhe cabe. */
  const hang = (slot: number) => {
    const t = (slot + 0.5) / slots;
    return { "--drop": `${(4 * SAG * t * (1 - t)).toFixed(1)}px`, "--n": slot } as CSSProperties;
  };
  const show = (what: Slip) => {
    playCue("score");
    setSlip(what);
  };

  return (
    <>
      {heading && <SectionHeading title={texts.title} description={reviews.length ? texts.description : texts.firstOne} />}
      <div className="clothesline act" data-live={live || undefined} style={{ "--i": 3, "--sag": `${SAG}px` } as CSSProperties}>
        <div>
          <svg aria-hidden="true" viewBox={`0 0 100 ${SAG}`} preserveAspectRatio="none" style={{ height: SAG }}>
            <path d={`M0 0Q50 ${SAG * 2} 100 0`} vectorEffect="non-scaling-stroke" />
          </svg>
          <ul ref={list}>
            {!moves && (
              <li style={hang(0)}>
                <button type="button" className="booklet booklet-blank" onClick={() => show("form")}>
                  <PencilSimpleLineIcon aria-hidden="true" weight="light" />
                  <span>{texts.write}</span>
                </button>
              </li>
            )}
            {reviews.map((review, index) => {
              const cover = coverOf(review, index);
              return (
              <li key={review.id} style={hang(index + (moves ? 0 : 1))}>
                <button type="button" className="booklet" style={paper(cover.color)} data-tip={texts.read} onClick={() => show({ review, index })}>
                  <Woodcut figure={cover.figure} />
                  <span lang={langOf(review, language)} className="booklet-text">{review.message}</span>
                  <span className="booklet-name">{review.name}</span>
                </button>
              </li>
              );
            })}
          </ul>
        </div>
      </div>
      {moves && (
        <div className="act flex flex-wrap items-center gap-x-6 gap-y-2" style={{ "--i": 5 } as CSSProperties}>
          <Link href={`/watch/${language}/reviews`} className="btn btn-outline">{texts.seeAll.replace("{total}", String(total))} <ArrowUpRightIcon aria-hidden="true" /></Link>
          <button type="button" className="btn btn-quiet needs-script" onClick={() => show("form")}><PencilSimpleLineIcon aria-hidden="true" /> {texts.write}</button>
          {live && (
            <button type="button" className="btn btn-icon ml-auto" aria-label={paused ? texts.play : texts.pause} data-tip={paused ? texts.play : texts.pause} onClick={() => setPaused(!paused)}>
              {paused ? <PlayIcon aria-hidden="true" weight="fill" /> : <PauseIcon aria-hidden="true" weight="fill" />}
            </button>
          )}
        </div>
      )}
      <ReviewDialog slip={slip} onClose={() => setSlip(null)} texts={texts} language={language} />
    </>
  );
}
