import { publicGet } from "@/lib/public-api";
import { YoutubeVideo } from "@/types/youtube";

export const getYoutubeVideos = async (limit?: number): Promise<YoutubeVideo[]> => {
  try {
    return await publicGet<YoutubeVideo[]>("/utilis/youtube-videos", { limit });
  } catch (error) {
    console.error("Error fetching youtube videos:", error);
    throw error;
  }
};
