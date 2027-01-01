import { Legal } from "@/components/Visitor/Legal/Legal";
import { StructuredData } from "@/components/Visitor/SEO/StructuredData";
import { breadcrumbStructuredData, pageMetadata } from "@/lib/seo-utils";

export const revalidate = 60;
export { onFirstVisit as generateStaticParams } from "@/lib/on-first-visit";
export const generateMetadata = pageMetadata("privacy");

export default async function Page({ params }: { params: Promise<{ language: string }> }) {
  const { language } = await params;
  return <><StructuredData data={breadcrumbStructuredData(language, "privacy")} /><Legal language={language} /></>;
}
