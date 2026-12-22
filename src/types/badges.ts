export interface Badge {
  id: string;
  title: string;
  description: string;
  imageUrl: string;
  issuer: string;
  issueDate: string;
  badgeUrl?: string;
  ownerId: string;
  createdAt: string;
}

export interface BadgeResponse {
  texts: {
    title: string;
    description: string;
  };
  badges: Badge[];
}

export interface BadgeInput {
  title: string;
  description: string;
  imageUrl: string;
  issuer: string;
  issueDate: string;
  badgeUrl?: string;
}

export type CertificationStatus = "obtained" | "in_progress" | "planned";

export interface Certification {
  id: string;
  title: string;
  description: string;
  issuer: string;
  status: CertificationStatus;
  /** Nula enquanto a certificação não foi obtida. */
  issueDate: string | null;
  targetDate: string | null;
  featured: boolean;
  showInTimeline: boolean;
  expirationDate?: string;
  credentialId?: string;
  credentialUrl: string | null;
  badgeImageUrl?: string;
  certificateFile?: string;
  ownerId: string;
  createdAt: string;
}

export interface CertificationInput {
  title: string;
  description: string;
  issuer: string;
  status: CertificationStatus;
  /** "" limpa o campo no backend. */
  issueDate: string;
  targetDate: string;
  featured: boolean;
  showInTimeline: boolean;
  expirationDate?: string;
  credentialId?: string;
  credentialUrl: string;
  badgeImageUrl?: string;
  certificateFile?: string;
}

export interface CertificationTexts {
  title: string;
  description: string;
  status?: Record<CertificationStatus, string>;
  /** Contém o marcador {date}. */
  target?: string;
}

export interface CertificationResponse {
  certifications: Certification[];
  texts: CertificationTexts;
}

export interface UploadResult {
  url: string;
  publicId: string;
  format: string;
  resourceType: string;
  bytes: number;
}

export interface UploadOptions {
  folder?: string;
  filename?: string;
  resourceType?: "image" | "raw" | "video" | "auto";
  allowedFormats?: string[];
}

export const CERTIFICATION_STATUS: Record<CertificationStatus, string> = { obtained: "Obtida", in_progress: "Em preparação", planned: "Planejada" };
