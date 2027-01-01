import { AppSidebar } from "@/components/ui/app-sidebar";
import { NotificationsProvider } from "@/components/Owner/Notifications/notifications-context";
import { OwnerGround } from "@/components/Owner/owner-ground";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { Toaster } from "@/components/ui/sonner";
import { OwnerProvider } from "@/contexts/OwnerContext";
import { ReactNode } from "react";
import type { Metadata, Viewport } from "next";
import { getSiteURL } from "@/lib/axios";
import { MotionConfigProvider } from "@/components/motion-config-provider";
import { portfolioFonts } from "@/components/visitor-fonts";
import { salvadorHour } from "@/components/Visitor/Hero/scene-time";
import "../../globals.css";
import "./owner.css";

export const viewport: Viewport = { themeColor: "#141414", width: "device-width", initialScale: 1, maximumScale: 5, userScalable: true, colorScheme: "dark", viewportFit: "cover" };
export const metadata: Metadata = {
  metadataBase: new URL(getSiteURL()),
  title: { default: "Painel Wallace.Dev", template: "%s | Painel Wallace.Dev" },
  icons: { icon: "/owner/icone-192.png", apple: "/owner/icone-apple-180.png" },
  manifest: "/owner/manifest.webmanifest",
  appleWebApp: { capable: true, title: "Painel", statusBarStyle: "black-translucent" },
};

interface Props {
  children: ReactNode;
}
export default function OwnerLayout({ children }: Props) {
  return (
    <html lang="pt-BR" className={`owner ${portfolioFonts}`}>
      <body className="isolate bg-role-bg font-sans antialiased" suppressHydrationWarning>
        <OwnerGround initialHour={salvadorHour()} />
        <MotionConfigProvider>
          <OwnerProvider>
            <NotificationsProvider>
              <SidebarProvider>
                <Toaster richColors position="top-right" expand closeButton />
                <AppSidebar variant="floating" />
                <SidebarInset className="min-w-0 overflow-x-clip">{children}</SidebarInset>
              </SidebarProvider>
            </NotificationsProvider>
          </OwnerProvider>
        </MotionConfigProvider>
      </body>
    </html>
  );
}
