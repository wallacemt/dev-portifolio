export const LEGAL_SECTION_IDS = [
  "controller",
  "contact",
  "reviews",
  "security",
  "browsing",
  "partners",
  "rights",
  "terms",
  "changes",
] as const;

export type LegalSectionId = (typeof LEGAL_SECTION_IDS)[number];

export type LegalBlock =
  | { kind: "text"; text: string }
  | { kind: "facts"; items: { term: string; text: string }[] }
  | { kind: "list"; items: string[] }
  | { kind: "heading"; text: string }
  | { kind: "email"; label: string }
  | { kind: "anpd"; label: string; url: string };

export interface LegalSection {
  id: LegalSectionId;
  title: string;
  blocks: LegalBlock[];
}

export interface LegalSummaryItem {
  title: string;
  text: string;
}

export interface LegalText {
  title: string;
  description: string;
  summaryTitle: string;
  summary: [LegalSummaryItem, LegalSummaryItem, LegalSummaryItem, LegalSummaryItem];
  effectiveLabel: string;
  emailAction: string;
  emailSubject: string;
  indexTitle: string;
  sections: LegalSection[];
}
