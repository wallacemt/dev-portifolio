import type { Metadata, Viewport } from "next";
import { getSiteURL } from "@/lib/axios";
import { SharedProviders } from "@/components/shared-head";
import { visitorClasses } from "@/components/visitor-fonts";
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
  icons: { shortcut: "/favicon.ico" },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="pt-BR" data-lt-installed="true" className={visitorClasses}><body className="antialiased" suppressHydrationWarning><SharedProviders>{children}</SharedProviders></body></html>;
}
