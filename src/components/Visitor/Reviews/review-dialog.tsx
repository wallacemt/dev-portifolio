"use client";
import { ArrowUpRightIcon, XIcon } from "@phosphor-icons/react";
import { useEffect, useRef, type CSSProperties } from "react";
import type { ReviewsTexts } from "@/services/reviewsPublic";
import { REVIEW_COLORS, REVIEW_FIGURES, type PublicReview, type ReviewColor } from "@/types/review";
import { ReviewForm } from "./review-form";
import { ReviewText } from "./review-text";
import { Woodcut } from "./woodcut";

/** Papel tingido dos folhetos de feira. */
const PAPERS: Record<ReviewColor, string> = { amarelo: "#f1cd7c", rosa: "#eda89c", verde: "#a6cbbd", creme: "#eadcc0", azul: "#a3c2e6", lilas: "#cbb2e8" };
export const paper = (color: ReviewColor) => ({ "--paper": PAPERS[color] }) as CSSProperties;

/** Como o folheto aparece: o que a pessoa escolheu ou, nos recados antigos, um rodízio. */
export const coverOf = ({ figure, color }: PublicReview, index: number) => ({
  figure: figure && REVIEW_FIGURES.includes(figure) ? figure : REVIEW_FIGURES[index % REVIEW_FIGURES.length],
  color: color && REVIEW_COLORS.includes(color) ? color : REVIEW_COLORS[index % REVIEW_COLORS.length],
});

/** `form` abre o folheto em branco; um recado, o texto inteiro dele. */
export type Slip = { review: PublicReview; index: number } | "form" | null;

/** Quem assina o recado, com o endereço que a pessoa deixou. */
export function Signature({ review, texts }: { review: PublicReview; texts: ReviewsTexts }) {
  return (
    <>
      <p className="font-principal text-xl break-words">{review.name}</p>
      <p className="text-sm break-words">{[review.role, texts[review.relationship]].filter(Boolean).join(", ")}</p>
      {review.link && (
        <a href={review.link} target="_blank" rel="nofollow ugc noopener noreferrer" className="inline-flex min-h-11 items-center gap-1 text-sm font-semibold underline underline-offset-4">
          {new URL(review.link).hostname.replace(/^www\./, "")} <ArrowUpRightIcon aria-hidden="true" />
        </a>
      )}
    </>
  );
}

export function ReviewDialog({ slip, onClose, texts, language }: { slip: Slip; onClose: () => void; texts: ReviewsTexts; language: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const read = slip && slip !== "form" ? slip : null;
  const cover = read && coverOf(read.review, read.index);

  useEffect(() => {
    if (slip && !dialog.current?.open) dialog.current?.showModal();
  }, [slip]);

  return (
    <dialog
      ref={dialog}
      data-lenis-prevent
      className="slip"
      style={cover ? paper(cover.color) : ({ "--paper": "#f4ead8" } as CSSProperties)}
      aria-label={read ? read.review.name : texts.formTitle}
      onClose={onClose}
      onClick={(event) => event.target === event.currentTarget && dialog.current?.close()}
    >
      <div className="slip-page">
        <button type="button" className="slip-close" aria-label={texts.close} onClick={() => dialog.current?.close()}>
          <XIcon aria-hidden="true" />
        </button>
        {slip === "form" && <ReviewForm texts={texts} language={language} />}
        {read && cover && (
          <article className="slip-read">
            <Woodcut figure={cover.figure} />
            <div>
              <p className="text-sm font-semibold">{texts[read.review.aspect]}</p>
              <ReviewText key={read.review.id} review={read.review} texts={texts} language={language} />
              <Signature review={read.review} texts={texts} />
            </div>
          </article>
        )}
      </div>
    </dialog>
  );
}
