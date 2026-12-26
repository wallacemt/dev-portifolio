import { DirectPage, sceneTexts } from "@/components/Visitor/Direct/DirectPage";
import { RadioScreen } from "@/components/Visitor/Direct/screens";
import { salvadorHour } from "@/components/Visitor/Hero/scene-time";
import { pageMetadata } from "@/lib/seo-utils";

export const revalidate = 60;
export const generateMetadata = pageMetadata("radio");

export default async function Page({ params }: { params: Promise<{ language: string }> }) {
  const { language } = await params;
  return (
    <DirectPage language={language} page="radio">
      <RadioScreen home={`/watch/${language}`} hour={salvadorHour()} texts={await sceneTexts(language)} />
    </DirectPage>
  );
}
