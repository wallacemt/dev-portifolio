import { API, ownerId, setupAuth, SimpleResponse } from "@/lib/axios";
import { publicGet } from "@/lib/public-api";
import type { SkillFormData } from "@/lib/validations/skills";
import type { Skill, SkillResponse } from "@/types/skills";

export const getSkills = async (language = "pt", page = 1, limit = 5): Promise<SkillResponse> => {
  try {
    return await publicGet<SkillResponse>(`/skills/owner/${ownerId}`, { language, page, limit });
  } catch (error) {
    throw error;
  }
};

export const getSkillNotFilter = async (language = "pt"): Promise<SkillResponse> => {
  try {
    return await publicGet<SkillResponse>(`/skills/owner/${ownerId}`, { pagination: false, language });
  } catch (error) {
    throw error;
  }
};

export const getSkillsTypes = async () => {
  try {
    const res = await API.get("/skills/types");
    return res.data;
  } catch (error) {
    throw error;
  }
};

export const postSkill = async (data: SkillFormData): Promise<Skill> => {
  try {
    setupAuth();
    const res = await API.post("/skills/private/create", data);
    return res.data as Skill;
  } catch (error) {
    throw new Error(
      (error as { response: { data: { error: string } } }).response?.data?.error || "Error creating skill"
    );
  }
};

export const putSKill = async (id: string, data: SkillFormData): Promise<Skill> => {
  try {
    setupAuth();
    const res = await API.put(`/skills/private/${id}/update`, data);
    return res.data as Skill;
  } catch (error) {
    throw new Error((error as { response: { data: { error: string } } }).response?.data?.error || "Error edit skill");
  }
};

export const deleteSkill = async (id: string): Promise<SimpleResponse> => {
  try {
    setupAuth();
    const res = await API.delete(`/skills/private/${id}/delete`);
    return res.data as SimpleResponse;
  } catch (error) {
    throw new Error((error as { response: { data: { error: string } } }).response?.data?.error || "Error remove skill");
  }
};
