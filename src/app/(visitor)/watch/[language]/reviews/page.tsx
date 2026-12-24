import { Metadata } from "next";
import { Suspense } from "react";
import { PageWaiting } from "@/components/Visitor/Page/PageHero";
import { Reviews } from "@/components/Visitor/Reviews/Reviews";
import { StructuredData } from "@/components/Visitor/SEO/StructuredData";
import { getSiteURL } from "@/lib/axios";
import { generateBreadcrumbStructuredData, generateMetadata as generateSEOMetadata, getLanguageSpecificContent } from "@/lib/seo-utils";
import { getPublicReviews } from "@/services/reviewsPublic";

export const revalidate = 60;

interface ReviewsPageProps {
  params: Promise<{ language: string }>;
  searchParams: Promise<{ aspect?: string; relationship?: string }>;
}

const titleOf = async (language: string) => (await getPublicReviews(language).catch(() => null))?.texts;

export async function generateMetadata({ params }: ReviewsPageProps): Promise<Metadata> {
  const { language } = await params;
  const content = getLanguageSpecificContent(language);
  const texts = await titleOf(language);
  return generateSEOMetadata({
    title: `${texts?.title ?? "Reviews"} | ${content.siteName}`,
    description: texts?.description ?? content.defaultDescription,
    keywords: content.keywords,
    canonicalUrl: `${getSiteURL()}/watch/${language}/reviews`,
    language,
  });
}

export default async function ReviewsPage({ params, searchParams }: ReviewsPageProps) {
  const { language } = await params;
  const { aspect, relationship } = await searchParams;
  const base = `${getSiteURL()}/watch/${language}`;
  const breadcrumb = generateBreadcrumbStructuredData([
    { name: getLanguageSpecificContent(language).homeTitle, url: base },
    { name: (await titleOf(language))?.title ?? "Reviews", url: `${base}/reviews` },
  ]);
  return (
    <>
      <StructuredData data={breadcrumb} />
      <Suspense fallback={<PageWaiting />}>
        <Reviews language={language} filters={{ aspect, relationship }} />
      </Suspense>
    </>
  );
}
