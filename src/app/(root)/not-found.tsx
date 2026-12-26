import { cookies, headers } from "next/headers";
import { LostStation } from "@/components/Visitor/Lost/LostStation";
import { guessLanguage } from "@/lib/error-texts";

export default async function NotFound() {
  const saved = (await cookies()).get("preferredLanguage")?.value;
  const accepted = (await headers()).get("accept-language") ?? undefined;
  return <main className="overflow-x-clip px-6" style={{ marginTop: 0 }}><LostStation language={guessLanguage("/", saved, accepted)} /></main>;
}
