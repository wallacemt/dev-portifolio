import { Suspense } from "react";
import { Skills } from "@/components/Visitor/Skills/Skills";
import { PageWaiting } from "@/components/Visitor/Page/PageHero";
import { StructuredData } from "@/components/Visitor/SEO/StructuredData";
import { breadcrumbStructuredData, pageMetadata } from "@/lib/seo-utils";

export const revalidate = 60;
export { onFirstVisit as generateStaticParams } from "@/lib/on-first-visit";
export const generateMetadata = pageMetadata("skills");

export default async function Page({ params }: { params: Promise<{ language: string }> }) {
  const { language } = await params;
  return (
    <>
      <StructuredData data={breadcrumbStructuredData(language, "skills")} />
      <Suspense fallback={<PageWaiting />}>
        <Skills language={language} />
      </Suspense>
    </>
  );
}
