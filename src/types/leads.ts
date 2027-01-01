export type LeadStatus = "new" | "seen" | "replied" | "archived";
export type LeadArchivedReason = "spam" | "no_fit" | "other";

export interface LeadSummary {
  id: string;
  kind: "project" | "recruiter";
  name: string;
  company: string | null;
  serviceTitle: string | null;
  subject?: string | null;
  snippet?: string | null;
  language: string;
  status: LeadStatus;
  spamCheck: "passed" | "unverified";
  notifyStatus: "pending" | "sent" | "failed";
  createdAt: string;
  enrichedAt: string | null;
}

export interface LeadStatusResult {
  id: string;
  ok: boolean;
  status?: LeadStatus;
  error?: string;
}

export interface Lead extends LeadSummary {
  email: string;
  phone: string | null;
  preferredChannel: "email" | "whatsapp" | null;
  serviceOther: string | null;
  description: string | null;
  jobUrl: string | null;
  message: string | null;
  stage: string | null;
  deadline: string | null;
  budgetRange: string | null;
  budgetSnapshot: { currency: string; min: number | null; max: number | null } | null;
  techs: string[];
  techsOther: string | null;
  integrations: string[];
  integrationsOther: string | null;
  hasInfra: string | null;
  materials: string[];
  materialsUrl: string | null;
  notes: string | null;
  sourcePath: string;
  referrerOrigin: string | null;
  utmSource: string | null;
  utmMedium: string | null;
  utmCampaign: string | null;
  privacyNoticeVersion: string;
  archivedReason: LeadArchivedReason | null;
  notifyAttempts: number;
  notifyLastError: string | null;
  ownerEmailSentAt: string | null;
  confirmationSentAt: string | null;
  seenAt: string | null;
  repliedAt: string | null;
  archivedAt: string | null;
  purgeAfter: string;
  retainedUntil: string | null;
}

export interface LeadStats {
  new: number;
  seen: number;
  replied: number;
  archived: number;
  notifyFailed: number;
  unverified: number;
  spamLast7d: number;
}

export type Currency = "BRL" | "USD";
export interface BudgetRange { key: "r1" | "r2" | "r3" | "r4"; min: number | null; max: number | null }

export interface PricingResponse {
  pricing: {
    budgetRanges: Record<Currency, BudgetRange[]>;
    lastMarketReview: string;
    reviewIntervalDays: number;
    nextReviewAt: string;
    sources: string[];
  };
  leadBudgetStats: Record<BudgetRange["key"] | "unknown", number>;
}
