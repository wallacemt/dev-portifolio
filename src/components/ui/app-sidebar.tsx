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
  useSidebar,
} from "@/components/ui/sidebar";
import { BriefcaseBusiness, ChartNoAxesCombined, Code, Heart, Inbox, MessageSquareQuote, LayoutDashboard, Plug, Radio, School, SmartphoneCharging, User } from "lucide-react";
import Link from "next/link";
import { Separator } from "./separator";
import { usePathname } from "next/navigation";
import Image from "next/image";
import { AppVersion } from "../Owner/app-version";
import { LeadsBadge } from "../Owner/Leads/leads-badge";

const groups: NavGroup[] = [
  { label: "Visão geral", items: [
    { title: "Dashboard", url: "/owner/dashboard", icon: LayoutDashboard },
    { title: "Análise detalhada", url: "/owner/dashboard/analyze", icon: ChartNoAxesCombined },
    { title: "Contatos", url: "/owner/leads", icon: Inbox, badge: <LeadsBadge /> },
  ] },
  { label: "Conteúdo", items: [
    { title: "Projetos", url: "/owner/projects", icon: Code },
    { title: "Habilidades", url: "/owner/skills", icon: SmartphoneCharging },
    { title: "Experiência", url: "/owner/experience", icon: BriefcaseBusiness },
    { title: "Formações", url: "/owner/education", icon: School },
    { title: "Interesses", url: "/owner/interests", icon: Heart },
    { title: "Avaliações", url: "/owner/reviews", icon: MessageSquareQuote },
    { title: "Rádio", url: "/owner/radio", icon: Radio },
  ] },
  { label: "Configurações", items: [
    { title: "Perfil", url: "/owner/account", icon: User },
    { title: "Integração IA", url: "/owner/integrations", icon: Plug },
  ] },
];

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const pathName = usePathname();
  const { state } = useSidebar();
  if (pathName.endsWith("auth")) return null;
  return (
    <Sidebar collapsible="icon" {...props}>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              asChild
              className="data-[slot=sidebar-menu-button]:!p-1.5  flex items-center justify-center"
            >
              <Link href="/owner" role="img" aria-label="Logo">
                <h1
                  className={`font-principal text-2xl ${
                    state === "collapsed" ? "hidden" : "block"
                  }`}
                >
                  Wallace<span className="text-Destaque">.Dev</span>
                </h1>
                <Image
                  src="https://res.cloudinary.com/dg9hqvlas/image/upload/v1751925493/Black_Creative_W_Letter_Logo-removebg-preview_yka3ae.png"
                  alt="Logo"
                  width={80}
                  height={80}
                  className={`${state === "collapsed" ? "block" : "hidden"} object-cover hover:scale-110`}
                />
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <Separator />
      <SidebarContent className="relative z-1">
        <NavMain groups={groups} />
      </SidebarContent>
      <SidebarFooter>
        <NavUser />
        <AppVersion />
      </SidebarFooter>
    </Sidebar>
  );
}
