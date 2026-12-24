export interface OwnerResponse {
  id: string;
  name: string;
  email: string;
  avatar: string;
  about: string;
  occupation: string;
  birthDate: Date;
  cvLinkPT: string;
  cvLinkEN: string;
  welcomeMessage: string;
  buttons: {
    project: string;
    curriculo: string;
  };
  tagline: string | null;
  manifesto: string | null;
  responseTimeHours: number;
  availability: OwnerAvailability;
  heroHighlight: { before: string; after: string; projectId: string | null; caption: string | null } | null;
}

export interface OwnerAvailability {
  status: "available" | "limited" | "unavailable";
  openTo: ("freelance" | "job")[];
  availableFrom?: string | null;
}

/** `null` limpa o campo no backend; ausente mantém o valor. */
export interface OwnerHeroUpdate {
  tagline: string | null;
  manifesto: string | null;
  responseTimeHours: number;
  availability: OwnerAvailability;
  heroHighlight: { before: string; after: string; projectId: string | null } | null;
  heroHighlightCaption: string | null;
}
export interface OwnerDataRequest {
  name: string;
  email: string;
  password: string;
  avatar?: string;
  about: string;
  occupation: string;
  birthDate: Date;
  cvLinkPT?: string;
  cvLinkEN?: string;
}

export type OwnerDataOptionalRequest = Partial<OwnerDataRequest>;

export interface AiConfigResponse {
  available: boolean;
  model: string;
  defaultModel: string;
}

export interface UpdateAiConfigRequest {
  model: string;
}

type OverviewItem = { id: string; title: string };
export interface AdminOverview {
  newLeads: number;
  /** Ausente enquanto a API não tiver as avaliações. */
  pendingReviews?: number;
  projects: {
    total: number;
    active: number;
    withoutDeployment: OverviewItem[];
    withoutScreenshots: OverviewItem[];
    withoutMetrics: OverviewItem[];
  };
  heroMissing: string[];
  translations: { pending: number; failed: number };
  overdueCertifications: OverviewItem[];
  pricingReviewDue: boolean;
}
