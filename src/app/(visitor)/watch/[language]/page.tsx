import { Metadata } from "next";
import { Hero } from "@/components/Visitor/Hero/Hero";
import { LandingExtras } from "@/components/Visitor/Landing/LandingExtras";
import { getOwner } from "@/services/ownerApi";
import { generateMetadata as generateSEOMetadata, getLanguageSpecificContent } from "@/lib/seo-utils";
import { getSiteURL } from "@/lib/axios";

export const revalidate = 60;

export async function generateMetadata({ params }: { params: Promise<{ language: string }> }): Promise<Metadata> {
  const { language } = await params;

  try {
    const owner = await getOwner(language);
    const content = getLanguageSpecificContent(language);
    const baseUrl = getSiteURL();

    return generateSEOMetadata(
      {
        title: `${owner.name} - ${owner.occupation} | ${content.homeTitle}`,
        description:
          owner.welcomeMessage ||
          owner.about ||
          `${content.defaultDescription} Conheça mais sobre ${owner.name} e seus projetos.`,
        keywords: [
          ...content.keywords,
          owner.name.toLowerCase(),
          ...(owner.occupation?.toLowerCase().split(" ") || []),
          "sobre",
          "biografia",
          "perfil profissional",
        ],
        canonicalUrl: `${baseUrl}/watch/${language}`,
        author: owner.name,
        language,
        ogImage: owner.avatar || `${baseUrl}/og-image-home-${language === "pt" ? "pt" : "en"}.png`,
      },
      owner,
    );
  } catch {
    const content = getLanguageSpecificContent(language);
    return generateSEOMetadata({
      title: `${content.homeTitle} | ${content.siteName}`,
      description: content.defaultDescription,
      keywords: [...content.keywords, "início", "home"],
      language,
    });
  }
}

export default async function HomePage({ params }: { params: Promise<{ language: string }> }) {
  try {
    const { language } = await params;
    const ownerRes = await getOwner(language);
    return (
      // O <main> encolhe até o conteúdo; a largura explícita (menos o p-6 dele) deixa o hero ocupar a tela.
      <div className="w-[calc(100vw-48px)]">
        <Hero owner={ownerRes} language={language} />
        <LandingExtras owner={ownerRes} language={language} />
      </div>
    );
  } catch (e) {
    console.error(e);
    throw new Error("API_ERROR");
  }
}
