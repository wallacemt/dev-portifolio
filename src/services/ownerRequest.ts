import type { AxiosRequestConfig } from "axios";
import { API, setupAuth } from "@/lib/axios";

type Method = "get" | "post" | "put" | "delete";

export const NO_RESPONSE = "Sem resposta da API. Confira a internet e tente de novo.";

export function errorMessage(error: unknown, fallback = "Não foi possível concluir. Tente novamente."): string {
  const { response, message } = (error ?? {}) as { response?: { data?: { error?: string } }; message?: string };
  // Código que a API usa quando falta uma variável de ambiente.
  if (response?.data?.error === "unavailable") return "Recurso não configurado no servidor: confira as variáveis de ambiente da API.";
  if (response?.data?.error === "payload_too_large") return "Arquivo grande demais.";
  if (response) return response.data?.error || fallback;
  // Erros do axios sem resposta ("Network Error") chegam em inglês e não ajudam o dono.
  if (error instanceof Error && "isAxiosError" in error) return NO_RESPONSE;
  return error instanceof Error ? message || fallback : fallback;
}

/** Chamada autenticada do admin; a mensagem do erro lançado já é a do backend. */
export async function ownerRequest<T>(method: Method, url: string, data?: unknown, options?: Pick<AxiosRequestConfig, "timeout" | "headers" | "responseType">): Promise<T> {
  try {
    const token = await setupAuth();
    // __isRetryRequest desliga o retry por timeout do interceptor: escrita lenta não pode rodar duas vezes.
    const config = {
      method, url, data, ...options,
      headers: { ...options?.headers, Authorization: `Bearer ${token}` },
      ...(method !== "get" && { __isRetryRequest: true }),
    };
    return (await API.request<T>(config)).data;
  } catch (error) {
    const status = (error as { response?: { status?: number } } | null)?.response?.status;
    throw Object.assign(new Error(errorMessage(error)), { status });
  }
}
