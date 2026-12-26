import { ProjectAdd, ProjectAddResponse, ProjectFilters, ProjectResponse, ProjectUpdate } from "@/types/projects";
import { API, ownerId, setupAuth, SimpleResponse } from "@/lib/axios";
import { publicGet } from "@/lib/public-api";

export const getProjects = async (language: string = "pt", filters?: ProjectFilters): Promise<ProjectResponse> => {
  try {
    const { search, tech, orderBy, page, limit = "6" } = filters ?? {};
    const picked = { search: search?.trim(), tech: tech === "all" ? undefined : tech, orderBy };
    return await publicGet<ProjectResponse>(`/projects/owner/${ownerId}`, { ...picked, page, language, limit, activate: true }, Object.values(picked).some(Boolean));
  } catch (error) {
    console.error("Error fetching projects:", error);
    throw error;
  }
};
export const getAllProjects = async (language: string = "pt"): Promise<ProjectResponse> => {
  try {
    const result = await publicGet<ProjectResponse>(`/projects/owner/${ownerId}`, { page: 1, limit: 100, language });
    let meta = result.meta;
    while (meta.hasNextPage) {
      const next = await publicGet<ProjectResponse>(`/projects/owner/${ownerId}`, { page: meta.page + 1, limit: 100, language });
      result.projects.push(...next.projects);
      meta = next.meta;
    }
    return { ...result, meta: { ...meta, total: result.projects.length } };
  } catch (error) {
    console.error("Error fetching projects:", error);
    throw error;
  }
};
export const getTechsProject = async (): Promise<string[]> => {
  try {
    return await publicGet<string[]>(`/projects/owner/${ownerId}/techs`);
  } catch (error) {
    console.error("Error fetching project techs:", error);
    return [];
  }
};

export const postProject = async (data: ProjectAdd): Promise<ProjectAddResponse> => {
  try {
    setupAuth();
    const response = await API.post(`/projects/private/create`, data);
    return response.data as ProjectAddResponse;
  } catch (error) {
    console.error("Error posting project:", error);
    throw new Error(
      (error as { response: { data: { error: string } } }).response?.data?.error || "Error creating project"
    );
  }
};
export const putProject = async (id: string, data: ProjectUpdate): Promise<ProjectAddResponse> => {
  try {
    setupAuth();
    const res = await API.put(`/projects/private/${id}/update`, data);
    return res.data as ProjectAddResponse;
  } catch (error) {
   throw new Error(
      (error as { response: { data: { error: string } } }).response?.data?.error || "Error creating project"
    );
  }
};

export const putProjectHandleActivate = async (id: string): Promise<ProjectAddResponse> => {
  try {
    setupAuth();
    const res = await API.put(`/projects/private/${id}/handle-activate`);
    return res.data as ProjectAddResponse;
  } catch (error) {
   throw new Error(
      (error as { response: { data: { error: string } } }).response?.data?.error || "Error edit project"
    );
  }
};

export const deleteProject = async (id: string): Promise<SimpleResponse> => {
  try {
    setupAuth();
    const res = await API.delete(`/projects/private/${id}/delete`);
    return res.data as SimpleResponse;
  } catch (error) {
     throw new Error(
      (error as { response: { data: { error: string } } }).response?.data?.error || "Error remove project"
    );
  }
};
