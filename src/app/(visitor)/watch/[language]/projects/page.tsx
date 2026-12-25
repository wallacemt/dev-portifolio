import { Suspense } from "react";
import ProjectTimeline from "@/components/Visitor/Projects/Projects";
import { PageWaiting } from "@/components/Visitor/Page/PageHero";
import { StructuredData } from "@/components/Visitor/SEO/StructuredData";
import { breadcrumbStructuredData, pageMetadata } from "@/lib/seo-utils";

export const generateMetadata = pageMetadata("projects");

interface Props {
  params: Promise<{ language: string }>;
  searchParams: Promise<{ search?: string; tech?: string; orderBy?: string }>;
}

export default async function Page({ params, searchParams }: Props) {
  const { language } = await params;
  const filters = await searchParams;
  return (
    <>
      <StructuredData data={breadcrumbStructuredData(language, "projects")} />
      <Suspense fallback={<PageWaiting />}>
        <ProjectTimeline language={language} filters={filters} />
      </Suspense>
    </>
  );
}
