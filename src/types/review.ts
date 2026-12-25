export type ReviewRelationship = "colleague" | "client" | "classmate" | "other";
export type ReviewAspect = "developer" | "person";
export type ReviewStatus = "pending" | "approved" | "rejected";

export const REVIEW_FIGURES = [
  "jangada", "sol", "cacto", "violino", "gato", "farol", "coqueiro", "peixe",
  "galo", "violao", "beijaflor", "cafe", "computador", "lua", "pipa",
] as const;
export type ReviewFigure = (typeof REVIEW_FIGURES)[number];
export const REVIEW_COLORS = ["amarelo", "rosa", "verde", "creme", "azul", "lilas"] as const;
export type ReviewColor = (typeof REVIEW_COLORS)[number];

export interface PublicReview {
  id: string;
  name: string;
  role: string | null;
  relationship: ReviewRelationship;
  aspect: ReviewAspect;
  message: string;
  link: string | null;
  /** Ausentes nos recados antigos. */
  figure?: ReviewFigure | null;
  color?: ReviewColor | null;
  /** O texto como a pessoa escreveu, quando `message` e `role` vêm traduzidos. */
  original?: { message: string; role: string | null } | null;
  /** Idioma em que a pessoa escreveu. */
  language: string;
  createdAt: string;
}

export interface Review extends PublicReview {
  status: ReviewStatus;
}

export interface ReviewInput {
  name: string;
  role: string;
  relationship: ReviewRelationship;
  aspect: ReviewAspect;
  message: string;
  link: string;
  figure: ReviewFigure;
  color: ReviewColor;
  language: string;
  consent: boolean;
  /** Campo-isca, invisível para pessoas. */
  website: string;
  elapsedMs: number;
}
