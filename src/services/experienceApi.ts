import type { Experience, ExperienceInput } from "@/types/experience";
import { ownerRequest } from "./ownerRequest";

type Saved = { message: string; experience: Experience };

export const getExperiences = () => ownerRequest<Experience[]>("get", "/experiences/private");
export const saveExperience = (data: Partial<ExperienceInput>, id?: string) =>
  id ? ownerRequest<Saved>("put", `/experiences/private/${id}/update`, data) : ownerRequest<Saved>("post", "/experiences/private/create", data);
export const deleteExperience = (id: string) => ownerRequest<{ message: string }>("delete", `/experiences/private/${id}/delete`);
