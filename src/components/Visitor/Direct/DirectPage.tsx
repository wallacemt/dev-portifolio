import type { ReactNode } from "react";
import { StructuredData } from "@/components/Visitor/SEO/StructuredData";
import { seoTexts, type SitePage } from "@/lib/seo-texts";
import { breadcrumbStructuredData } from "@/lib/seo-utils";
import { getUiTexts } from "@/services/uiTexts";
import { SCENE_FALLBACK, type HeroTexts, type SceneTexts } from "../Hero/scene-texts";
import "./direct.css";

export const sceneTexts = async (language: string): Promise<SceneTexts> => ({ ...SCENE_FALLBACK, ...(await getUiTexts<HeroTexts>("hero", language).catch(() => null))?.scene });

/** Página de uma tela cheia: o título é para buscadores e leitores de tela, a tela é o filho. */
export function DirectPage({ language, page, children }: { language: string; page: SitePage; children: ReactNode }) {
  const [title, description] = seoTexts(language)[page];
  return (
    <div className="direct">
      <StructuredData data={breadcrumbStructuredData(language, page)} />
      <h1 className="sr-only">{title}</h1>
      <p className="sr-only">{description}</p>
      {children}
    </div>
  );
}
