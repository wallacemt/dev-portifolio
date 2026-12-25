import { AiModel, LenguagesResponse, NavbarItens } from "@/types/utilis";
import { API, setupAuth } from "@/lib/axios";
import { publicGet } from "@/lib/public-api";

export async function getNavbarItems(language = "pt"): Promise<NavbarItens> {
  return publicGet<NavbarItens>("/utilis/navbar", { language });
}



export async function getAvailableLanguages(): Promise<LenguagesResponse> {
  try {
    return await publicGet<LenguagesResponse>("/utilis/languages");
  } catch (error) {
    throw error;
  }
}

export async function getAiModels(): Promise<AiModel[]> {
  try {
    await setupAuth();
    const res = await API.get<AiModel[]>(`/utilis/ai-models`);
    return res.data;
  } catch (error) {
    throw new Error(
      (error as { response: { data: { error: string } } }).response?.data?.error || "Erro ao carregar modelos de IA"
    );
  }
}
