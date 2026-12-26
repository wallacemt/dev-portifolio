import { DirectPage, sceneTexts } from "@/components/Visitor/Direct/DirectPage";
import { WindowScreen } from "@/components/Visitor/Direct/screens";
import { salvadorHour } from "@/components/Visitor/Hero/scene-time";
import { pageMetadata } from "@/lib/seo-utils";
import { getWeather } from "@/services/weather";

export const revalidate = 60;
export const generateMetadata = pageMetadata("window");

export default async function Page({ params }: { params: Promise<{ language: string }> }) {
  const { language } = await params;
  const [texts, weather] = await Promise.all([sceneTexts(language), getWeather()]);
  return (
    <DirectPage language={language} page="window">
      <WindowScreen home={`/watch/${language}`} hour={salvadorHour()} weather={weather} texts={texts} />
    </DirectPage>
  );
}
