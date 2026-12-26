import { ownerId } from "@/lib/axios";
import { publicGet } from "@/lib/public-api";
import type { Portrait } from "@/types/portrait";

/** Fotos do retrato da landing, na ordem do painel. */
export const getPortraits = (language: string) => publicGet<Portrait[]>(`/portraits/owner/${ownerId}`, { language });
