import { getPageTexts, getUiTexts, LANDING_FALLBACK, VIDEOS_FALLBACK, type LandingTexts, type VideosTexts } from "@/services/uiTexts";
import { getYoutubeVideos } from "@/services/youtube";
import { SectionRetry } from "../Landing/_components/section-retry";
import { VideoShelf } from "./_components/video-shelf";

/** O máximo que a API entrega de uma vez. */
const MAX_VIDEOS = 50;

export default async function VideosContent({ language }: { language: string }) {
  const [texts, labels, room, videos] = await Promise.all([
    getUiTexts<VideosTexts>("videos", language),
    getPageTexts(language),
    getUiTexts<LandingTexts>("landing", language).catch(() => null),
    getYoutubeVideos(MAX_VIDEOS).catch((error) => {
      console.error("Error fetching videos:", error);
      return null;
    }),
  ]);
  if (!videos?.length) {
    return (
      <div className="grid min-h-[80svh] place-content-center gap-6 text-center">
        <h1 className="panel-title font-principal text-foreground">{texts.title}</h1>
        {videos ? <p>{texts.empty}</p> : <SectionRetry message={texts.error} retryLabel={texts.retry} />}
      </div>
    );
  }
  return <VideoShelf videos={videos} texts={{ ...VIDEOS_FALLBACK, ...texts }} room={{ ...LANDING_FALLBACK, ...room } as LandingTexts} watch={labels.watch} watchOnYoutube={labels.watchOnYoutube} />;
}
