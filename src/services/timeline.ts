import { API, ownerId } from "@/lib/axios";
import type { ExperienceModality, ExperienceType } from "@/types/experience";

export interface TimelineExperience {
  id: string;
  type: ExperienceType;
  title: string;
  subtitle: string | null;
  modality: ExperienceModality | null;
  /** "AAAA-MM"; `end` nulo = atual. */
  start: string;
  end: string | null;
  description: string;
  highlights: string[];
}

export interface ExperienceTexts {
  type: Record<ExperienceType, string>;
  modality: Record<ExperienceModality, string>;
  present: string;
  showDetails: string;
  hideDetails: string;
}

export async function getPublicExperiences(language: string): Promise<{ items: TimelineExperience[]; texts: ExperienceTexts }> {
  const { data } = await API.get(`/timeline/owner/${ownerId}`, { params: { language, kinds: "experience,project" } });
  return data;
}
