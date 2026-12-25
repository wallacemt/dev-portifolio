import { Hero } from "@/components/Visitor/Hero/Hero";
import { LandingExtras } from "@/components/Visitor/Landing/LandingExtras";
import { getOwner } from "@/services/ownerApi";
import { StructuredData } from "@/components/Visitor/SEO/StructuredData";
import { pageMetadata, profileStructuredData } from "@/lib/seo-utils";

// Montada a cada visita, com os dados em cache: a luz do quarto sai do servidor na hora certa.
export const revalidate = 60;

export const generateMetadata = pageMetadata("home");

export default async function HomePage({ params }: { params: Promise<{ language: string }> }) {
  try {
    const { language } = await params;
    const ownerRes = await getOwner(language);
    return (
      // O <main> encolhe até o conteúdo; a largura explícita (menos o p-6 dele) deixa o hero ocupar a tela.
      <div className="w-[calc(100vw-48px)]">
        <StructuredData data={profileStructuredData(language)} />
        <Hero owner={ownerRes} language={language} />
        <LandingExtras owner={ownerRes} language={language} />
      </div>
    );
  } catch (e) {
    console.error(e);
    throw new Error("API_ERROR");
  }
}
