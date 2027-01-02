import { publicGet } from "@/lib/public-api";
import { API, ownerId, setupAuth } from "@/lib/axios";
import type { Notice } from "@/types/notifications";
import { AdminOverview, AiConfigResponse, OwnerDataOptionalRequest, OwnerHeroUpdate, OwnerResponse, UpdateAiConfigRequest } from "@/types/owner";
import { ownerRequest } from "./ownerRequest";

export const getOwner = async (language: string = "pt"): Promise<OwnerResponse> => {
  try {
    return await publicGet<OwnerResponse>(`/owner/${ownerId}`, { language });
  } catch (error) {
    throw error;
  }
};

export const getOwnerProfile = () => ownerRequest<OwnerResponse>("get", `/owner/${ownerId}?language=pt`);

export const verifySecretWord = async (secretWord: string, turnstileToken?: string): Promise<{ message: string; isValid: boolean }> => {
  try {
    const response = await API.post(`/owner/${ownerId}/verify-secret-word`, { secretWord, turnstileToken }, { headers: { Authorization: null } });
    return response.data;
  } catch (error) {
    throw new Error(
      (error as { response: { data: { error: string } } }).response?.data?.error || "Erro ao verificar palavra secreta"
    );
  }
};

export const updateOwner = async (data: OwnerDataOptionalRequest): Promise<OwnerResponse> => {
  return await ownerRequest<OwnerResponse>("put", "/owner/private/update", data);
};

export const getAdminOverview = () => ownerRequest<AdminOverview>("get", "/owner/private/overview");
export const getNotifications = () => ownerRequest<Notice[]>("get", "/owner/private/notifications");
/** Visitantes dos últimos 30 dias por id de projeto; projeto sem métricas não aparece. */
export const getProjectVisits = () => ownerRequest<Record<string, number>>("get", "/owner/private/project-visits");

export const updateOwnerHero = (data: OwnerHeroUpdate) => ownerRequest<unknown>("put", "/owner/private/update", data);

export const getAiConfig = async (): Promise<AiConfigResponse> => {
  try {
    await setupAuth();
    const response = await API.get<AiConfigResponse>(`/owner/private/ai-config`);
    return response.data;
  } catch (error) {
    throw new Error(
      (error as { response: { data: { error: string } } }).response?.data?.error || "Erro ao carregar configuração de IA"
    );
  }
};

export const updateAiConfig = async (data: UpdateAiConfigRequest): Promise<AiConfigResponse> => {
  try {
    await setupAuth();
    const response = await API.patch<AiConfigResponse>(`/owner/private/ai-config`, data);
    return response.data;
  } catch (error) {
    throw new Error(
      (error as { response: { data: { error: string } } }).response?.data?.error || "Erro ao atualizar modelo de IA"
    );
  }
};
