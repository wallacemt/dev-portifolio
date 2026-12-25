import type { BudgetRange, Currency, Lead, LeadArchivedReason, LeadStats, LeadStatus, PricingResponse } from "@/types/leads";
import { ownerRequest } from "./ownerRequest";

type LeadChanged = { message: string; lead: Lead };

export const getLeadStats = () => ownerRequest<LeadStats>("get", "/leads/private/stats");
export const getLead = (id: string) => ownerRequest<Lead>("get", `/leads/private/${id}`);
export const updateLeadStatus = (id: string, status: LeadStatus, archivedReason?: LeadArchivedReason) =>
  ownerRequest<LeadChanged>("put", `/leads/private/${id}/status`, { status, archivedReason });
export const retainLead = (id: string) => ownerRequest<LeadChanged>("put", `/leads/private/${id}/retain`);
/** Tenta de novo o que ainda não saiu: aviso ao dono e agradecimento. */
export const resendLeadNotification = (id: string) => ownerRequest<LeadChanged>("post", `/leads/private/${id}/resend-notification`);
export const deleteLead = (id: string) => ownerRequest<{ message: string }>("delete", `/leads/private/${id}/delete`);
export const deleteLeadsByEmail = (email: string) => ownerRequest<{ deleted: number }>("delete", "/leads/private/by-email", { email });

export const getPricing = () => ownerRequest<PricingResponse>("get", "/owner/private/pricing");
export const updatePricing = (budgetRanges: Record<Currency, BudgetRange[]>, sources: string[]) =>
  ownerRequest<PricingResponse>("put", "/owner/private/pricing", { budgetRanges, sources });
export const markPricingReviewed = () => ownerRequest<PricingResponse>("put", "/owner/private/pricing/reviewed");
