import type { BudgetRange, Currency, Lead, LeadArchivedReason, LeadStats, LeadStatus, LeadStatusResult, PricingResponse } from "@/types/leads";
import { ownerRequest } from "./ownerRequest";

type LeadChanged = { message: string; lead: Lead };

export const getLeadStats = () => ownerRequest<LeadStats>("get", "/leads/private/stats");
export const getLead = (id: string) => ownerRequest<Lead>("get", `/leads/private/${encodeURIComponent(id)}`);
export const updateLeadStatus = (id: string, status: LeadStatus, archivedReason?: LeadArchivedReason) =>
  ownerRequest<LeadChanged>("put", `/leads/private/${encodeURIComponent(id)}/status`, { status, archivedReason });

export const LEAD_BATCH_LIMIT = 50;

export async function updateLeadStatusBatch(ids: string[], status: LeadStatus, archivedReason?: LeadArchivedReason) {
  if (ids.length > LEAD_BATCH_LIMIT) throw new Error("Selecione até 50 contatos por vez.");
  try {
    return (await ownerRequest<{ results: LeadStatusResult[] }>("put", "/leads/private/status/batch", { ids, status, archivedReason })).results;
  } catch (error) {
    const httpStatus = (error as { status?: number }).status;
    if (httpStatus !== 404 && httpStatus !== 405) throw error;
  }

  const results: LeadStatusResult[] = [];
  for (const id of ids) {
    try {
      const { lead } = await updateLeadStatus(id, status, archivedReason);
      results.push({ id, ok: lead.status === status, status: lead.status });
    } catch {
      results.push({ id, ok: false });
    }
  }
  return results;
}
export const retainLead = (id: string) => ownerRequest<LeadChanged>("put", `/leads/private/${id}/retain`);
/** Tenta de novo o que ainda não saiu: aviso ao dono e agradecimento. */
export const resendLeadNotification = (id: string) => ownerRequest<LeadChanged>("post", `/leads/private/${id}/resend-notification`);
export const deleteLead = (id: string) => ownerRequest<{ message: string }>("delete", `/leads/private/${id}/delete`);
export const deleteLeadsByEmail = (email: string) => ownerRequest<{ deleted: number }>("delete", "/leads/private/by-email", { email });

export const getPricing = () => ownerRequest<PricingResponse>("get", "/owner/private/pricing");
export const updatePricing = (budgetRanges: Record<Currency, BudgetRange[]>, sources: string[]) =>
  ownerRequest<PricingResponse>("put", "/owner/private/pricing", { budgetRanges, sources });
export const markPricingReviewed = () => ownerRequest<PricingResponse>("put", "/owner/private/pricing/reviewed");
