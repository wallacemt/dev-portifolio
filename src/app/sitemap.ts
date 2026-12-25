import type { MetadataRoute } from "next";
import { SUPPORTED_LANGUAGES } from "@/lib/geo-language";
import { SITE_PAGES, type SitePage } from "@/lib/seo-texts";
import { languageUrls, pageUrl } from "@/lib/seo-utils";

/** Sem data de alteração: não a sabemos por página, e uma data inventada faz o Google ignorar todas. */
export default function sitemap(): MetadataRoute.Sitemap {
  return SUPPORTED_LANGUAGES.flatMap((language) =>
    (Object.keys(SITE_PAGES) as SitePage[]).map((page) => ({ url: pageUrl(language, page), alternates: { languages: languageUrls(page) } })),
  );
}
