/** Regras do pedido de contato, sem React: o que perguntar, o que conferir e o que a API recebe. */
export const MIN_TEXT = 20;
export const MAX_TEXT = 2000;
/** Versão do aviso de privacidade exibido no formulário; o backend confere. */
const PRIVACY_VERSION = "2026-12";

export const PLATFORMS = ["Android", "iPhone"] as const;
export const MATERIALS = ["design", "requirements", "references"] as const;
export const INTEGRATIONS = ["payments", "email", "whatsapp", "ai", "erp_crm", "social_login", "other"] as const;
export const INFRA = ["yes", "no", "unknown"] as const;
export const STAGES = ["idea", "partial", "live"] as const;
export const DEADLINES = ["urgent", "1m", "1to3m", "flexible"] as const;

export interface LeadDraft {
  kind: "project" | "recruiter";
  /** `sId` do serviço, `other` ou `unknown`. */
  service: string;
  serviceOther: string;
  description: string;
  platforms: string[];
  materials: string[];
  integrations: string[];
  hasInfra: string;
  stage: string;
  deadline: string;
  budgetRange: string;
  name: string;
  email: string;
  company: string;
  phone: string;
  preferredChannel: "email" | "whatsapp";
  jobUrl: string;
  message: string;
}
export type LeadField = keyof LeadDraft;
export type LeadErrors = Partial<Record<LeadField, "required" | "choose" | "short" | "email" | "phone" | "link">>;

export const EMPTY_LEAD: LeadDraft = {
  kind: "project", service: "", serviceOther: "", description: "", platforms: [], materials: [], integrations: [], hasInfra: "", stage: "",
  deadline: "", budgetRange: "", name: "", email: "", company: "", phone: "", preferredChannel: "email", jobUrl: "", message: "",
};

/** Os campos de cada etapa, na ordem da tela. */
export const STEPS: Record<LeadDraft["kind"], LeadField[][]> = {
  project: [["service", "serviceOther"], ["description", "platforms", "materials", "integrations", "hasInfra", "stage", "deadline", "budgetRange"], ["name", "email", "preferredChannel", "phone", "company"]],
  recruiter: [["name", "email", "company", "jobUrl", "message"]],
};

type Extra = "platforms" | "materials" | "integrations" | "hasInfra";
/** O que vale perguntar em cada tipo de serviço. */
const EXTRAS: Record<string, Extra[]> = {
  mobile: ["platforms", "materials"],
  frontend: ["materials"],
  fullstack: ["materials", "integrations"],
  backend: ["integrations"],
  devops: ["hasInfra"],
};
export const extrasFor = (category?: string): Extra[] => EXTRAS[category ?? ""] ?? ["materials"];

const isUrl = (value: string) => /^https?:\/\/\S+$/i.test(value) && URL.canParse(value);

/** Só os erros dos campos pedidos, na ordem da tela. */
export function checkLead(draft: LeadDraft, fields: LeadField[]): LeadErrors {
  const errors: LeadErrors = {};
  const text = (field: LeadField) => String(draft[field]).trim();
  for (const field of fields) {
    if (field === "service" && !draft.service) errors.service = "choose";
    if (field === "serviceOther" && draft.service === "other" && !text(field)) errors.serviceOther = "required";
    if (field === "description" && text(field).length < MIN_TEXT) errors.description = text(field) ? "short" : "required";
    if (field === "name" && text(field).length < 2) errors.name = "required";
    if (field === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(text(field))) errors.email = text(field) ? "email" : "required";
    if (field === "phone" && draft.kind === "project" && draft.preferredChannel === "whatsapp") {
      if (!text(field)) errors.phone = "required";
      else if (!/^[+\d\s().-]+$/.test(text(field)) || text(field).replace(/\D/g, "").length < 8) errors.phone = "phone";
    }
    if (field === "jobUrl" && draft.kind === "recruiter" && text(field) && !isUrl(text(field))) errors.jobUrl = "link";
  }
  return errors;
}

interface Visit {
  language: string;
  source: string;
  elapsedMs: number;
  turnstileToken: string;
  prefilled: boolean;
  /** Campo-isca, invisível para pessoas. */
  website: string;
  referrer: string;
  query: URLSearchParams;
}

/** O corpo de `POST /leads`. O esquema do backend é estrito: campo vazio não vai. */
export function leadBody(draft: LeadDraft, visit: Visit): Record<string, unknown> {
  const project = draft.kind === "project";
  const text = (value: string) => value.trim() || undefined;
  const utm = (name: string) => visit.query.get(`utm_${name}`)?.slice(0, 100) || undefined;
  const body: Record<string, unknown> = {
    kind: draft.kind, name: draft.name.trim(), email: draft.email.trim(), company: text(draft.company),
    language: visit.language, sourcePath: visit.source, referrer: text(visit.referrer.slice(0, 300)),
    utmSource: utm("source"), utmMedium: utm("medium"), utmCampaign: utm("campaign"),
    privacyNoticeVersion: PRIVACY_VERSION, website: visit.website, elapsedMs: visit.elapsedMs, turnstileToken: visit.turnstileToken,
    ...(project
      ? {
          service: draft.service, serviceOther: draft.service === "other" ? text(draft.serviceOther) : undefined, serviceIdPrefilled: visit.prefilled,
          description: draft.description.trim(), phone: draft.preferredChannel === "whatsapp" ? text(draft.phone) : undefined, preferredChannel: draft.preferredChannel,
        }
      : { jobUrl: text(draft.jobUrl), message: text(draft.message) }),
  };
  return Object.fromEntries(Object.entries(body).filter(([, value]) => value !== undefined));
}

/** O corpo de `PUT /leads/enrich`, ou `null` quando a pessoa não respondeu nada além do essencial. */
export function leadDetails(draft: LeadDraft, category?: string): Record<string, unknown> | null {
  if (draft.kind !== "project") return null;
  const asked = extrasFor(category);
  const list = (key: "materials" | "integrations") => (asked.includes(key) && draft[key].length ? draft[key] : undefined);
  const integrations = list("integrations");
  const details = Object.entries({
    stage: draft.stage, deadline: draft.deadline, budgetRange: draft.budgetRange,
    materials: list("materials"),
    integrations,
    hasInfra: asked.includes("hasInfra") ? draft.hasInfra : "",
    notes: asked.includes("platforms") && draft.platforms.length ? draft.platforms.join(", ") : "",
  }).filter(([, value]) => value && value.length);
  return details.length ? Object.fromEntries(details) : null;
}

/** O mesmo pedido por e-mail, para quando o envio não funciona. */
export function leadMail(to: string, draft: LeadDraft, title: string): string {
  const lines = draft.kind === "project"
    ? [title, draft.serviceOther, draft.description, draft.platforms.join(", ")]
    : [draft.jobUrl, draft.message];
  const body = [...lines, [draft.name, draft.company, draft.phone].map((part) => part.trim()).filter(Boolean).join(", ")].map((line) => line.trim()).filter(Boolean).join("\n\n");
  return `mailto:${to}?subject=${encodeURIComponent(title)}&body=${encodeURIComponent(body)}`;
}
