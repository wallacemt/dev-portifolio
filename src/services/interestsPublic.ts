import { ownerId } from "@/lib/axios";
import { publicGet } from "@/lib/public-api";
import type { DrawingsTexts } from "./drawings";
import type { InterestCategory, PublicInterest } from "@/types/interest";


export interface InterestsTexts {
  title: string;
  /** Ausente se o backend ainda for o anterior. */
  description?: string;
  favorites: string;
  listenOnSpotify: string;
  spotifyNotice: string;
  /** Ausentes se o backend ainda for o anterior. */
  andMore?: string;
  andMoreNote?: string;
  drawings?: Partial<DrawingsTexts>;
  categories?: Record<InterestCategory, string>;
  status: Record<InterestCategory, { now: string }>;
}

export interface PublicInterests {
  now: PublicInterest[];
  favorites: PublicInterest[];
  /** Sem status ou concluídos. Ausente se o backend ainda for o anterior. */
  others?: PublicInterest[];
  manifesto: string | null;
  texts: InterestsTexts;
}

export async function getPublicInterests(language: string): Promise<PublicInterests> {
  return publicGet<PublicInterests>(`/interests/owner/${ownerId}`, { language });
}
