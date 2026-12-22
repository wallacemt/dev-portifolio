export type ExperienceType = "freelance" | "job" | "internship" | "volunteer" | "project";
export type ExperienceModality = "remote" | "hybrid" | "onsite";

export interface Experience {
  id: string;
  type: ExperienceType;
  role: string;
  org: string | null;
  orgUrl: string | null;
  projectId: string | null;
  modality: ExperienceModality | null;
  /** "AAAA-MM"; `end` nulo = atual. */
  start: string;
  end: string | null;
  description: string;
  highlights: string[];
  techs: string[];
  active: boolean;
  featured: boolean;
}
export type ExperienceInput = Omit<Experience, "id">;
