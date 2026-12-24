import { getPublicReviews, type ReviewFilters } from "@/services/reviewsPublic";
import { getPageTexts } from "@/services/uiTexts";
import { SectionRetry } from "../Landing/_components/section-retry";
import { PageHero } from "../Page/PageHero";
import { ReviewWall } from "./review-wall";

/** Todos os recados, com o texto inteiro à vista, em uma noite de Salvador. */
export async function Reviews({ language, filters }: { language: string; filters: ReviewFilters }) {
  const first = await getPublicReviews(language, filters).catch(() => null);
  if (!first) {
    const texts = await getPageTexts(language);
    return <div className="grid min-h-[80svh] place-content-center"><SectionRetry message={texts.loadError} retryLabel={texts.retry} /></div>;
  }
  return (
    <>
      <PageHero title={first.texts.title} description={first.texts.description} art={{ src: "/hero/paisagem-noite-limpa.jpg", mask: "/hero/mascara-paisagem.png", className: "page-hero-church" }} cue="clothesline" />
      <ReviewWall key={JSON.stringify(filters)} first={first} filters={filters} language={language} />
    </>
  );
}
