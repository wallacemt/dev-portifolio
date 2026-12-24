import { API, ownerId } from "@/lib/axios";
import type { InterestCategory, PublicInterest } from "@/types/interest";

export interface InterestsTexts {
  title: string;
  /** Ausente se o backend ainda for o anterior. */
  description?: string;
  favorites: string;
  listenOnSpotify: string;
  spotifyNotice: string;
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
  const { data } = await API.get<PublicInterests>(`/interests/owner/${ownerId}`, { params: { language } });
  return data;
}
