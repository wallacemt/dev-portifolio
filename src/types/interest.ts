export type InterestCategory = "music" | "book" | "game" | "anime" | "film" | "series" | "other";
export type InterestStatus = "now" | "favorite" | "done";

export interface Interest {
  id: string;
  category: InterestCategory;
  title: string;
  translateTitle: boolean;
  byline: string | null;
  note: string | null;
  status: InterestStatus | null;
  url: string | null;
  embedUrl: string | null;
  active: boolean;
}
/** O que a área pública recebe. */
export type PublicInterest = Omit<Interest, "translateTitle" | "active">;
export type InterestInput = Omit<Interest, "id">;
