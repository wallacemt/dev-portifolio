import type { AxiosRequestConfig } from "axios";
import { API } from "@/lib/axios";
import { publicGet } from "@/lib/public-api";

export interface BudgetRange { key: string; min: number | null; max: number | null }
export interface BudgetRanges { currency: string; ranges: BudgetRange[] }

/** Sem repetição automática: um envio lento não pode virar dois pedidos. */
const once = { __isRetryRequest: true } as AxiosRequestConfig;

export interface LeadReply {
  enrichToken?: string;
  /** O e-mail de agradecimento vai sair. */
  confirmation?: boolean;
}
export async function sendLead(lead: object): Promise<LeadReply> {
  const { data } = await API.post<LeadReply>("/leads", lead, once);
  return data;
}

export const enrichLead = (details: object) => API.put("/leads/enrich", details, once);

export async function getBudgetRanges(language: string): Promise<BudgetRanges> {
  return publicGet<BudgetRanges>("/leads/budget-ranges", { language });
}
