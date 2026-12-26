import { redirect } from "next/navigation";
import { DirectPage } from "@/components/Visitor/Direct/DirectPage";
import { DrawingsScreen } from "@/components/Visitor/Direct/screens";
import { salvadorHour } from "@/components/Visitor/Hero/scene-time";
import { pageMetadata } from "@/lib/seo-utils";
import { DRAWINGS_FALLBACK, getDrawings, labelDrawings } from "@/services/drawings";
import { getPublicInterests } from "@/services/interestsPublic";

export const revalidate = 60;
export const generateMetadata = pageMetadata("drawings");

export default async function Page({ params }: { params: Promise<{ language: string }> }) {
  const { language } = await params;
  const [drawings, interests] = await Promise.all([getDrawings(), getPublicInterests(language).catch(() => null)]);
  const home = `/watch/${language}#alem-do-codigo`;
  // Sem desenhos (token do Instagram fora do ar), a parede de gostos ainda está lá.
  if (!drawings.length) redirect(home);
  const texts = { ...DRAWINGS_FALLBACK, ...interests?.texts.drawings };
  return (
    <DirectPage language={language} page="drawings">
      <DrawingsScreen home={home} hour={salvadorHour()} drawings={labelDrawings(drawings, texts, language)} texts={texts} />
    </DirectPage>
  );
}
