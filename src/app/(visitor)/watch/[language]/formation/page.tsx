import { Suspense } from "react";
import { Formations } from "@/components/Visitor/Formations/Formations";
import { PageWaiting } from "@/components/Visitor/Page/PageHero";
import { StructuredData } from "@/components/Visitor/SEO/StructuredData";
import { breadcrumbStructuredData, pageMetadata } from "@/lib/seo-utils";

export const revalidate = 60;
export { onFirstVisit as generateStaticParams } from "@/lib/on-first-visit";
export const generateMetadata = pageMetadata("formation");

export default async function Page({ params }: { params: Promise<{ language: string }> }) {
  const { language } = await params;
  return (
    <>
      <StructuredData data={breadcrumbStructuredData(language, "formation")} />
      <Suspense fallback={<PageWaiting />}>
        <Formations language={language} />
      </Suspense>
    </>
  );
}
