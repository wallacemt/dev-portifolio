"use client";

import { API } from "@/lib/axios";
import { siteVersion } from "@/lib/version";
import { useLoad } from "./use-load";

const getApiVersion = async () => (await API.get<{ server: { versao?: string } }>("/status")).data.server.versao;

/** Versões publicadas do site e da API, no rodapé do menu. */
export function AppVersion() {
  const { data } = useLoad(getApiVersion);
  return (
    <p className="px-2 font-sans text-xs text-muted-foreground group-data-[collapsible=icon]:hidden">
      Site v{siteVersion} · API {data ? `v${data}` : "—"}
    </p>
  );
}
