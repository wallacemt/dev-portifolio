import type { MetadataRoute } from "next";
import { getSiteURL } from "@/lib/axios";

/** `/_next/` fica liberado: sem CSS e imagens, o Google não consegue ver a página. */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/owner/", "/api/"] },
    sitemap: `${getSiteURL()}/sitemap.xml`,
  };
}
