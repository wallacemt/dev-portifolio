import { API, getBaseURL } from "./axios";

/** Tudo que o site público guarda em cache; `POST /api/refresh` limpa quando o dono salva algo no painel. */
export const SITE_TAG = "site";
const REVALIDATE_S = 60;
const TIMEOUT_MS = 15_000;

type Params = Record<string, string | number | boolean | undefined>;

/**
 * Leitura da API pública. No servidor, a resposta fica em cache e a página sai sem esperar a API;
 * se ela cair, vale a última resposta boa. No navegador (painel incluído), busca sempre de novo.
 * `fresh` é para filtros digitados na URL, que encheriam o cache.
 */
export async function publicGet<T>(path: string, params: Params = {}, fresh = false): Promise<T> {
  if (typeof window !== "undefined") return (await API.get<T>(path, { params })).data;
  const query = new URLSearchParams(Object.entries(params).flatMap(([key, value]) => (value === undefined || value === "" ? [] : [[key, String(value)]])));
  const response = await fetch(`${getBaseURL()}${path}${query.size ? `?${query}` : ""}`, {
    signal: AbortSignal.timeout(TIMEOUT_MS),
    ...(fresh ? { cache: "no-store" as const } : { next: { revalidate: REVALIDATE_S, tags: [SITE_TAG] } }),
  });
  if (!response.ok) throw new Error(`GET ${path}: HTTP ${response.status}`);
  return response.json() as Promise<T>;
}
