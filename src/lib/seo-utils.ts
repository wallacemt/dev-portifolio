import type { Metadata } from "next";
import { getOwner } from "@/services/ownerApi";
import type { OwnerResponse } from "@/types/owner";
import type { Services } from "@/types/services";
import { getSiteURL, ownerGithubUsername } from "./axios";
import { SUPPORTED_LANGUAGES } from "./geo-language";
import { htmlLang, LANGUAGE_TAGS } from "./html-lang";
import { seoTexts, SITE_PAGES, type SitePage } from "./seo-texts";

const SITE_NAME = "Wallace Santana";
/** O Google corta a descrição perto daqui. */
const DESCRIPTION_MAX = 160;
const PROFILES = [`https://github.com/${ownerGithubUsername}`, "https://www.linkedin.com/in/wallacedev"];

export const pageUrl = (language: string, page: SitePage = "home") => `${getSiteURL()}/watch/${language}${SITE_PAGES[page]}`;

/** Endereço da mesma página em cada idioma. Sem idioma definido, vale a raiz, que escolhe pelo país, ou o inglês. */
export const languageUrls = (page: SitePage): Record<string, string> => ({
  ...Object.fromEntries(SUPPORTED_LANGUAGES.map((language) => [LANGUAGE_TAGS[language], pageUrl(language, page)])),
  "x-default": page === "home" ? getSiteURL() : pageUrl("en", page),
});

/** Corta no fim de uma palavra. */
export const clip = (text: string, max = DESCRIPTION_MAX) => (text.length <= max ? text : `${text.slice(0, max - 1).replace(/\s+\S*$/, "")}…`);

const ogLocale = (language: string) => htmlLang(language).replace("-", "_");

export function buildMetadata(language: string, page: SitePage, owner?: OwnerResponse): Metadata {
  const [label, text] = seoTexts(language)[page];
  const name = owner?.name ?? SITE_NAME;
  const title = page === "home" ? (owner?.occupation ? `${name} | ${owner.occupation.trim()}` : name) : `${label} | ${name}`;
  const description = clip(text);
  const url = pageUrl(language, page);
  const image = { url: `${getSiteURL()}/og-image.jpg`, width: 1200, height: 630, alt: name };
  return {
    title,
    description,
    authors: [{ name, url: pageUrl(language) }],
    creator: name,
    publisher: name,
    alternates: { canonical: url, languages: languageUrls(page) },
    openGraph: {
      type: page === "home" ? "profile" : "website",
      locale: ogLocale(language),
      alternateLocale: SUPPORTED_LANGUAGES.map(ogLocale).filter((locale) => locale !== ogLocale(language)),
      url,
      title,
      description,
      siteName: name,
      images: [image],
    },
    twitter: { card: "summary_large_image", title, description, images: [image.url] },
    robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-video-preview": -1, "max-image-preview": "large", "max-snippet": -1 } },
  };
}

/** `export const generateMetadata = pageMetadata("projects")` na página. Sem a API, valem os textos fixos. */
export const pageMetadata = (page: SitePage) => async ({ params }: { params: Promise<{ language: string }> }): Promise<Metadata> => {
  const { language } = await params;
  return buildMetadata(language, page, await getOwner(language).catch(() => undefined));
};

const personId = () => `${getSiteURL()}/#person`;

/** Quem é o dono do site e o próprio site. Sem e-mail nem nascimento: robôs de spam leem estes dados. */
export function siteStructuredData(language: string, owner?: OwnerResponse) {
  const name = owner?.name ?? SITE_NAME;
  return [
    {
      "@context": "https://schema.org",
      "@type": "Person",
      "@id": personId(),
      name,
      jobTitle: owner?.occupation?.trim(),
      description: seoTexts(language).home[1],
      url: getSiteURL(),
      image: owner?.avatar || undefined,
      address: { "@type": "PostalAddress", addressLocality: "Salvador", addressRegion: "BA", addressCountry: "BR" },
      knowsAbout: ["Web Development", "JavaScript", "TypeScript", "React", "Next.js", "Node.js"],
      sameAs: PROFILES,
    },
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      "@id": `${getSiteURL()}/#website`,
      name,
      url: getSiteURL(),
      inLanguage: htmlLang(language),
      author: { "@id": personId() },
    },
  ];
}

export const profileStructuredData = (language: string) => ({
  "@context": "https://schema.org",
  "@type": "ProfilePage",
  url: pageUrl(language),
  inLanguage: htmlLang(language),
  mainEntity: { "@id": personId() },
});

export const breadcrumbStructuredData = (language: string, page: SitePage) => ({
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: (["home", page] as const).map((item, index) => ({
    "@type": "ListItem",
    position: index + 1,
    name: seoTexts(language)[item][0],
    item: pageUrl(language, item),
  })),
});

export const servicesStructuredData = (services: Services[], language: string) => ({
  "@context": "https://schema.org",
  "@type": "ItemList",
  itemListElement: services.map(({ id, title, description, price }, index) => ({
    "@type": "ListItem",
    position: index + 1,
    item: {
      "@type": "Service",
      name: title,
      description,
      url: `${pageUrl(language, "services")}#service-${id}`,
      provider: { "@id": personId() },
      offers: { "@type": "AggregateOffer", lowPrice: price.min, highPrice: price.max, priceCurrency: /^[A-Z]{3}$/.test(price.currency) ? price.currency : "BRL" },
    },
  })),
});
