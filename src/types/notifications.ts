export type NoticeType =
  | "new_leads"
  | "pending_reviews"
  | "failed_translations"
  | "failed_lead_notifications"
  | "overdue_certifications"
  | "pricing_review_due";

export type NoticeSeverity = "info" | "warning" | "error";

export interface Notice {
  /** `tipo:data:contagem`: muda quando o aviso muda. */
  id: string;
  type: NoticeType;
  severity: NoticeSeverity;
  title: string;
  count: number;
  date: string;
  href: string;
}
