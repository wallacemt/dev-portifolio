/** Projeto cru, como está no banco, com o estado das integrações. */
export interface AdminProject {
  id: string;
  title: string;
  description: string;
  techs: string[];
  screenshots: string[];
  previewImage: string;
  logoUrl: string | null;
  videos: string[];
  deployment: string | null;
  landing?: string | null;
  landingImage?: string | null;
  frontend: string | null;
  backend: string | null;
  activate: boolean;
  lastUpdate: string;
  stackName?: string | null;
  containerNames?: string[];
  healthUrl?: string | null;
  umami: { configured: boolean; websiteId: string | null; snippet: string | null };
  captureAvailable: boolean;
}

export interface UmamiWebsite { id: string; name: string; domain: string | null }
export type UmamiAction = { action: "link"; websiteId: string } | { action: "create" } | { action: "unlink" };

export interface CaptureInput {
  paths: string[];
  target: "preview" | "screenshots" | "landing";
  mode: "append" | "replace";
  viewport: "desktop" | "mobile";
  fullPage: boolean;
}
export interface CaptureResponse {
  message: string;
  project: AdminProject;
  captures: { page: string; url: string }[];
}
