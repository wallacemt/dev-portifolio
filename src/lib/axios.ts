import axios from "axios";

import { cookieUtils } from "./cookies";
import { ownerNext } from "./owner-next";

export function getBaseURL() {
  if (typeof window === "undefined") {
    return process.env.API_URL || "https://api.wallacedev.com.br";
  }
  return process.env.NEXT_PUBLIC_API_URL || "https://api.wallacedev.com.br";
}

export function getSiteURL() {
  return process.env.NEXT_PUBLIC_SITE_URL || "https://wallacedev.com.br";
}

// ponytail: hardcoded default is the production owner's real id (single-tenant
// app, only one owner ever exists). Override via NEXT_PUBLIC_OWNER_ID when the
// locally-registered owner has a different Mongo _id (fresh local DB) — the
// SSE analytics channel is keyed by this id, so a mismatch here means the
// dashboard and the public tracking calls talk to two different channels.
export const ownerId =
  process.env.NEXT_PUBLIC_OWNER_ID ?? "685b41be6ba068f5fbe56d71";

// ponytail: same single-tenant reasoning as ownerId above — hardcoded default
// is the real owner's GitHub handle. Was duplicated as a string literal in
// the Footer (social links + GitHubCalendar) and typed by hand in the
// project-add "Sugestão IA" box; centralized here so both read one source.
export const ownerGithubUsername =
  process.env.NEXT_PUBLIC_OWNER_GITHUB_USERNAME ?? "wallacemt";

export const API = axios.create({
  baseURL: getBaseURL(),
  timeout: 30000,

  headers: {
    "Content-Type": "application/json",
  },
});
export interface SimpleResponse {
  message: string;
}

API.interceptors.response.use(
  (response) => {
    // O dono salvou algo pelo painel: o site público esquece o que tinha guardado.
    const { method, headers } = response.config;
    if (typeof window !== "undefined" && method !== "get" && headers.Authorization) void fetch("/api/refresh", { method: "POST" }).catch(() => {});
    return response;
  },
  async (error) => {
    if (typeof window !== "undefined" && error.response?.status === 401) {
      const token = cookieUtils.getAuthToken();
      const { pathname, search, hash } = window.location;
      const next = ownerNext(pathname + search + hash);
      if (next && token && error.config?.headers?.get("Authorization") === `Bearer ${token}`) {
        cookieUtils.removeAuthToken();
        delete API.defaults.headers.common.Authorization;
        window.location.replace("/owner/auth?" + new URLSearchParams({ next }));
      }
    }
    if (error.code === "ECONNABORTED" && error.config && !error.config.__isRetryRequest) {
      error.config.__isRetryRequest = true;
      return API(error.config);
    }
    return Promise.reject(error);
  },
);

export const setupAuth = async () => {
  let token = cookieUtils.getAuthToken();
  if (!token && typeof window === "undefined") {
    try {
      token = await cookieUtils.getServerAuthToken();
    } catch (error) {
      throw new Error(`Erro ao obter token de autenticação no servidor: ${error}`);
    }
  }
  // No servidor, API.defaults vale para todas as requisições: lá o token vai no cabeçalho de cada pedido.
  if (typeof window !== "undefined") {
    if (token) {
      API.defaults.headers.common["Authorization"] = `Bearer ${token}`;
    } else {
      delete API.defaults.headers.common["Authorization"];
    }
  }

  if (!token) {
    throw new Error("Token de autenticação não encontrado");
  }
  return token;
};
