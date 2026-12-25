import type { Metadata, Viewport } from "next";
import { getSiteURL } from "@/lib/axios";
import { fontClasses, SharedProviders } from "@/components/shared-head";
import "../globals.css";

export const viewport: Viewport = {
  themeColor: [{ media: "(prefers-color-scheme: light)", color: "#2F0559" }, { media: "(prefers-color-scheme: dark)", color: "#2F0559" }],
  width: "device-width", initialScale: 1, maximumScale: 5, userScalable: true, colorScheme: "dark light",
};

/** Só a raiz (que redireciona) e a página 404 usam este layout: nada aqui deve ser indexado. */
export const metadata: Metadata = {
  metadataBase: new URL(getSiteURL()),
  title: "Wallace Santana",
  robots: { index: false, follow: true },
  icons: { shortcut: "https://res.cloudinary.com/dg9hqvlas/image/upload/v1755800847/favicon_ih9jni.ico" },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="pt-BR" data-lt-installed="true" className={fontClasses}><body className="antialiased" suppressHydrationWarning><head><link rel="preconnect" href="https://fonts.googleapis.com" /><link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" /><link rel="preconnect" href="https://res.cloudinary.com" /><link rel="dns-prefetch" href="//www.google-analytics.com" /><link rel="dns-prefetch" href="//vercel.app" /><link rel="preload" href="/placeholder-image.webp" as="image" type="image/webp" /><meta httpEquiv="X-Content-Type-Options" content="nosniff" /><meta httpEquiv="X-XSS-Protection" content="1; mode=block" /><meta httpEquiv="Accept-CH" content="DPR, Viewport-Width, Width" /></head><SharedProviders>{children}</SharedProviders></body></html>;
}
