import type { AnalyticsResponse } from "@/types/analytics";
import type { AdminProject, CaptureInput, CaptureResponse, UmamiAction, UmamiWebsite } from "@/types/projectInsights";
import { ownerRequest } from "./ownerRequest";

const base = "/projects/private";
/** Até 4 páginas abertas em sequência no navegador do servidor. */
const CAPTURE_TIMEOUT_MS = 180_000;

export const getAdminProject = (id: string) => ownerRequest<AdminProject>("get", `${base}/${encodeURIComponent(id)}`);
export const getUmamiWebsites = () => ownerRequest<UmamiWebsite[]>("get", `${base}/umami/websites`);
export const configureUmami = (id: string, data: UmamiAction) =>
  ownerRequest<{ message: string; project: AdminProject }>("put", `${base}/${id}/umami`, data);
export const captureProject = (id: string, data: CaptureInput) =>
  ownerRequest<CaptureResponse>("post", `${base}/${id}/capture`, data, { timeout: CAPTURE_TIMEOUT_MS });
export function getProjectMetrics(id: string, startDate: Date, endDate: Date) {
  const range = new URLSearchParams({ startDate: startDate.toISOString(), endDate: endDate.toISOString() });
  return ownerRequest<AnalyticsResponse>("get", `${base}/${id}/metrics?${range}`);
}
