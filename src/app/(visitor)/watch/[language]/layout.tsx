import type { CSSProperties, ReactNode } from "react";
import type { Metadata, Viewport } from "next";
import Footer from "@/components/Visitor/Footer/Footer";
import Header from "@/components/Visitor/Header/Header";
import { LanguageProvider } from "@/contexts/LanguageContext";
import { OwnerProvider } from "@/contexts/OwnerContext";
import { UmamiScript } from "@/components/analytics/UmamiScript";
import { StructuredData } from "@/components/Visitor/SEO/StructuredData";
import { siteStructuredData } from "@/lib/seo-utils";
import { getOwner } from "@/services/ownerApi";
import { getSiteURL } from "@/lib/axios";
import { htmlLang } from "@/lib/html-lang";
import { Daylight } from "@/components/Visitor/Atmosphere/Daylight";
import { nightAmount, salvadorHour } from "@/components/Visitor/Hero/scene-time";
import { Atmosphere } from "@/components/Visitor/Atmosphere/Atmosphere";
import { StageScroll } from "@/components/Visitor/Landing/stage";
import { ScrollString } from "@/components/Visitor/Atmosphere/ScrollString";
import { SCENE_FALLBACK, type HeroTexts } from "@/components/Visitor/Hero/scene-texts";
import { RadioPlayer } from "@/components/Visitor/Radio/RadioPlayer";
import { getUiTexts } from "@/services/uiTexts";
import { visitorClasses, SharedProviders } from "@/components/shared-head";
import "../../../globals.css";

export const viewport: Viewport = { themeColor: "#2F0559", width: "device-width", initialScale: 1, maximumScale: 5, userScalable: true, colorScheme: "dark light" };
/** Vale para todas as páginas; título, descrição e idiomas de cada uma vêm de `pageMetadata`. */
export const metadata: Metadata = {
  metadataBase: new URL(getSiteURL()),
  formatDetection: { email: false, address: false, telephone: false },
  icons: { icon: [{ url: "https://res.cloudinary.com/dg9hqvlas/image/upload/v1755800847/favicon-16x16_tkhuxm.png", sizes: "16x16", type: "image/png" }, { url: "https://res.cloudinary.com/dg9hqvlas/image/upload/v1755800847/favicon-32x32_oumosx.png", sizes: "32x32", type: "image/png" }], apple: [{ url: "https://res.cloudinary.com/dg9hqvlas/image/upload/v1755800847/apple-touch-icon_z7bs1v.png", sizes: "180x180", type: "image/png" }], shortcut: "https://res.cloudinary.com/dg9hqvlas/image/upload/v1755800847/favicon_ih9jni.ico" },
  manifest: "/manifest.webmanifest", verification: { google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION },
  category: "technology", referrer: "origin-when-cross-origin",
};

interface Props {
  children: ReactNode;
  params: Promise<{ language: string }>;
}

export default async function LanguageLayout({ children, params }: Props) {
  const { language } = await params;
  let owner;
  try {
    owner = await getOwner(language);
  } catch (error) {
    console.error("Error fetching owner for SEO:", error);
  }
  const hero = await getUiTexts<HeroTexts>("hero", language).catch(() => null);

  const hour = salvadorHour();

  return (
    <html lang={htmlLang(language)} className={visitorClasses} style={{ "--night": nightAmount(hour).toFixed(3) } as CSSProperties} suppressHydrationWarning>
      <body className="antialiased" suppressHydrationWarning>
      <SharedProviders>
      <LanguageProvider>
        <OwnerProvider>
          <div className="overflow-x-clip flex flex-col min-h-screen">
            <StructuredData data={siteStructuredData(language, owner)} />
            <Header language={language} />

            <div className="visitor-ground" aria-hidden="true" />

            <main className="p-6 mx-auto flex-1" role="main" aria-label="Conteúdo principal">
              {children}
            </main>
            <Footer language={language} />
          </div>
        </OwnerProvider>
      </LanguageProvider>
      <Atmosphere />
      <Daylight hour={hour} />
      <StageScroll />
      <ScrollString />
      <RadioPlayer texts={{ ...SCENE_FALLBACK, ...hero?.scene }} />
      <UmamiScript />
      </SharedProviders></body>
    </html>
  );
}
