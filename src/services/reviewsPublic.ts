import type { AxiosRequestConfig } from "axios";
import { API, ownerId } from "@/lib/axios";
import { publicGet } from "@/lib/public-api";
import type { Meta } from "@/types/projects";
import type { PublicReview, ReviewAspect, ReviewColor, ReviewFigure, ReviewInput, ReviewRelationship } from "@/types/review";

export type ReviewsTexts = Record<
  | "title" | "description" | "firstOne" | "write" | "read" | "close" | "formTitle" | "formHint" | "name" | "role"
  | "relationship" | "aspect" | "message" | "link" | "consent" | "send" | "sending" | "sentTitle" | "sentText"
  | "errorRequired" | "errorShort" | "errorLink" | "errorLimit" | "errorSend"
  | "seeOriginal" | "seeTranslation"
  | "seeAll" | "pause" | "play" | "allAspects" | "allRelationships" | "noMatch" | "more" | "errorLoad" | "figure" | "color"
  | ReviewRelationship | ReviewAspect | `figure_${ReviewFigure}` | `color_${ReviewColor}`,
  string
>;

export interface PublicReviews {
  reviews: PublicReview[];
  meta: Meta;
  texts: ReviewsTexts;
}

export interface ReviewFilters {
  aspect?: string;
  relationship?: string;
}

export async function getPublicReviews(language: string, filters: ReviewFilters & { page?: number } = {}): Promise<PublicReviews> {
  return publicGet<PublicReviews>(`/reviews/owner/${ownerId}`, { language, ...filters }, Boolean(filters.aspect || filters.relationship));
}

export async function sendReview(input: ReviewInput): Promise<void> {
  // Sem repetição automática: um envio lento não pode virar dois recados.
  await API.post("/reviews", input, { __isRetryRequest: true } as AxiosRequestConfig);
}
