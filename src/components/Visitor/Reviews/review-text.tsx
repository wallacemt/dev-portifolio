"use client";
import { useState } from "react";
import { htmlLang } from "@/lib/html-lang";
import type { ReviewsTexts } from "@/services/reviewsPublic";
import type { PublicReview } from "@/types/review";

/** Idioma do texto que está à vista: o da página, se foi traduzido. */
export const langOf = ({ original, language: written }: PublicReview, language: string) => (original ? htmlLang(language) : written);

/** O recado no idioma da página, com o texto como a pessoa escreveu a um toque. */
export function ReviewText({ review, texts, language }: { review: PublicReview; texts: ReviewsTexts; language: string }) {
  const [asWritten, setAsWritten] = useState(false);
  const { original } = review;
  return (
    <>
      <blockquote lang={asWritten ? review.language : langOf(review, language)}>{asWritten && original ? original.message : review.message}</blockquote>
      {original && texts.seeOriginal && (
        <button type="button" className="review-swap" onClick={() => setAsWritten(!asWritten)}>{asWritten ? texts.seeTranslation : texts.seeOriginal}</button>
      )}
    </>
  );
}
