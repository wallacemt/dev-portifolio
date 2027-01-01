"use client";

import * as React from "react";
import { type NavGroup, NavMain } from "@/components/ui/nav-main";
import { NavUser } from "@/components/ui/nav-user";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarTrigger,
  useSidebar,
} from "@/components/ui/sidebar";
import { Activity, BriefcaseBusiness,ChartNoAxesCombined, Code, Download, Heart, Images, Inbox, MessageSquareQuote, LayoutDashboard, Plug, Radio, School, SmartphoneCharging, User } from "lucide-react";
import Link from "next/link";
import { Separator } from "./separator";
import { Popover, PopoverContent, PopoverTrigger } from "./popover";
import { usePathname } from "next/navigation";
import { AppVersion } from "../Owner/app-version";
import { NoticeBadge } from "../Owner/Notifications/notifications-context";
import { useOwnerInstall } from "../Owner/use-owner-install";

const groups: NavGroup[] = [
  { label: "Visão geral", items: [
    { title: "Dashboard", url: "/owner/dashboard", icon: LayoutDashboard },
    { title: "Central", url: "/owner/operations", icon: Activity },
    { title: "Análise detalhada", url: "/owner/dashboard/analyze", icon: ChartNoAxesCombined },
    { title: "Contatos", url: "/owner/leads", icon: Inbox, badge: <NoticeBadge type="new_leads" /> },
  ] },
  { label: "Conteúdo", items: [
    { title: "Projetos", url: "/owner/projects", icon: Code },
    { title: "Habilidades", url: "/owner/skills", icon: SmartphoneCharging },
    { title: "Experiência", url: "/owner/experience", icon: BriefcaseBusiness },
    { title: "Formações", url: "/owner/education", icon: School },
    { title: "Interesses", url: "/owner/interests", icon: Heart },
    { title: "Fotos", url: "/owner/portraits", icon: Images },
    { title: "Avaliações", url: "/owner/reviews", icon: MessageSquareQuote, badge: <NoticeBadge type="pending_reviews" /> },
    { title: "Rádio", url: "https://radio.wallacedev.com.br/admin", icon: Radio },
  ] },
  { label: "Configurações", items: [
    { title: "Perfil", url: "/owner/account", icon: User },
    { title: "Integração IA", url: "/owner/integrations", icon: Plug },
  ] },
];

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const pathName = usePathname();
  const { setOpenMobile, open } = useSidebar();
  const { canPrompt, showIOSHelp, install } = useOwnerInstall();
  if (pathName === "/owner/auth") return null;
  return (
    <Sidebar collapsible="icon" {...props}>
      <SidebarHeader className="flex-row items-center justify-between gap-0 px-3 pt-3 group-data-[collapsible=icon]:px-0">
        <SidebarMenu className="min-w-0 group-data-[collapsible=icon]:hidden">
          <SidebarMenuItem>
            <SidebarMenuButton
              asChild
              tooltip="Página inicial do painel"
              className="h-11 w-fit max-w-full px-2"
            >
              <Link href="/owner" aria-label="Página inicial do painel" onClick={() => setOpenMobile(false)}>
                <span className="font-principal text-2xl">
                  Wallace<span className="text-role-action">.Dev</span>
                </span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
        <SidebarTrigger className="hidden shrink-0 md:inline-flex group-data-[collapsible=icon]:mx-auto" aria-label={open ? "Recolher menu" : "Expandir menu"} title={open ? "Recolher menu" : "Expandir menu"} />
      </SidebarHeader>
      <Separator />
      <SidebarContent role="navigation" aria-label="Menu do painel" className="group-data-[collapsible=icon]:overflow-y-auto">
        <NavMain groups={groups} />
      </SidebarContent>
      <SidebarFooter className="group-data-[collapsible=icon]:px-1.5">
        {(canPrompt || showIOSHelp) && (
          <SidebarMenu>
            <SidebarMenuItem>
              {canPrompt ? (
                <SidebarMenuButton type="button" className="min-h-11 group-data-[collapsible=icon]:justify-center" tooltip="Instalar app" aria-label="Instalar app" onClick={install}>
                  <Download aria-hidden="true" />
                  <span className="group-data-[collapsible=icon]:hidden">Instalar app</span>
                </SidebarMenuButton>
              ) : (
                <Popover>
                  <PopoverTrigger asChild>
                    <SidebarMenuButton type="button" className="min-h-11 group-data-[collapsible=icon]:justify-center" aria-label="Instalar app">
                      <Download aria-hidden="true" />
                      <span className="group-data-[collapsible=icon]:hidden">Instalar app</span>
                    </SidebarMenuButton>
                  </PopoverTrigger>
                  <PopoverContent side="top" align="start" collisionPadding={12} aria-label="Como instalar o painel" className="max-w-[80vw] text-sm">
                    Abra o menu de compartilhamento e toque em “Adicionar à Tela de Início”.
                  </PopoverContent>
                </Popover>
              )}
            </SidebarMenuItem>
          </SidebarMenu>
        )}
        <NavUser />
        <AppVersion />
      </SidebarFooter>
    </Sidebar>
  );
}
