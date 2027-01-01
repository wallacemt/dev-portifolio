import { ownerRequest } from "./ownerRequest";
import {
  AnalyticsRealTimeResponse,
  AnalyticsResponse,
  AnalyticsSummaryResponse,
} from "@/types/analytics";

/** Resposta da API quando faltam as variáveis do Umami: estado normal, não falha. */
export const ANALYTICS_OFF = "Analytics não configurado";

export const analyticsDashboard = (startDate: Date, endDate: Date) => {
  const params = new URLSearchParams();
  if (startDate && endDate) {
    params.append("startDate", startDate.toISOString());
    params.append("endDate", endDate.toISOString());
  }
  return ownerRequest<AnalyticsResponse>("get", `/analytics/private/dashboard?${params.toString()}`);
};

export const analyticsSummary = () => ownerRequest<AnalyticsSummaryResponse>("get", "/analytics/private/summary");

export const analyticsRealTime = () => ownerRequest<AnalyticsRealTimeResponse>("get", "/analytics/private/realtime");
