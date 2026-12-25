import { ownerId } from "@/lib/axios";
import { publicGet } from "@/lib/public-api";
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

export type TimelineKind = "experience" | "project" | "milestone";

/** Um item da linha do tempo completa: experiências, projetos e marcos de formação. */
export interface TimelineItem {
  kind: TimelineKind;
  source: "experience" | "project" | "formation" | "certification";
  id: string;
  type?: string | null;
  title: string;
  subtitle: string | null;
  modality?: ExperienceModality | null;
  start: string | null;
  end: string | null;
  description: string | null;
  highlights?: string[];
  techs?: string[];
  project?: { deploymentUrl?: string | null; repoUrl?: string | null } | null;
  credentialUrl?: string | null;
}

export interface ExperienceTexts {
  title: string;
  description: string;
  type: Record<ExperienceType, string>;
  modality: Record<ExperienceModality, string>;
  status: { current: string; inDevelopment: string };
  filters: Record<"all" | TimelineKind, string>;
  present: string;
  showDetails: string;
  hideDetails: string;
  viewProject: string;
  code: string;
  downloadCv: string;
  empty: string;
  callTitle: string;
  callButton: string;
}

export async function getPublicExperiences(language: string): Promise<{ items: TimelineExperience[]; texts: ExperienceTexts }> {
  return publicGet(`/timeline/owner/${ownerId}`, { language, kinds: "experience,project" });
}

export async function getTimeline(language: string): Promise<{ items: TimelineItem[]; texts: ExperienceTexts }> {
  return publicGet(`/timeline/owner/${ownerId}`, { language });
}
