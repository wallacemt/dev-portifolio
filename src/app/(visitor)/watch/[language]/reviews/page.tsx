import { Suspense } from "react";
import { Reviews } from "@/components/Visitor/Reviews/Reviews";
import { PageWaiting } from "@/components/Visitor/Page/PageHero";
import { StructuredData } from "@/components/Visitor/SEO/StructuredData";
import { breadcrumbStructuredData, pageMetadata } from "@/lib/seo-utils";

export const generateMetadata = pageMetadata("reviews");

interface Props {
  params: Promise<{ language: string }>;
  searchParams: Promise<{ aspect?: string; relationship?: string }>;
}

export default async function Page({ params, searchParams }: Props) {
  const { language } = await params;
  const { aspect, relationship } = await searchParams;
  return (
    <>
      <StructuredData data={breadcrumbStructuredData(language, "reviews")} />
      <Suspense fallback={<PageWaiting />}>
        <Reviews language={language} filters={{ aspect, relationship }} />
      </Suspense>
    </>
  );
}
