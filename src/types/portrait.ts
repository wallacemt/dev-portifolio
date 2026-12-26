import type { Crop } from "@/lib/crop";

/** Foto do "Metade código, metade música", já cortada. */
export interface Portrait {
  id: string;
  url: string;
  alt: string;
}
export interface PortraitInput {
  /** Foto inteira; o recorte entra só na leitura. */
  url: string;
  crop: Crop | null;
  alt: string;
}
export interface OwnerPortrait extends PortraitInput {
  id: string;
  /** Versão cortada, como sai no site. */
  preview: string;
}
