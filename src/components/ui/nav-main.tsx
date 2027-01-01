"use client";

import type { LucideIcon } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { SidebarGroup, SidebarGroupContent, SidebarGroupLabel, SidebarMenu, SidebarMenuButton, SidebarMenuItem, useSidebar } from "@/components/ui/sidebar";

export interface NavGroup {
  label: string;
  items: { title: string; url: string; icon: LucideIcon; badge?: React.ReactNode }[];
}

export function NavMain({ groups }: { groups: NavGroup[] }) {
  const pathname = usePathname();
  const { setOpenMobile } = useSidebar();
  // A rota mais específica ganha: a análise fica dentro da URL do dashboard.
  const active = groups.flatMap(({ items }) => items.map(({ url }) => url))
    .filter((url) => pathname === url || pathname.startsWith(`${url}/`)).sort((a, b) => b.length - a.length)[0];
  return groups.map(({ label, items }) => (
    <SidebarGroup key={label} className="group-data-[collapsible=icon]:px-1.5">
      <SidebarGroupLabel>{label}</SidebarGroupLabel>
      <SidebarGroupContent>
        <SidebarMenu>
          {items.map(({ title, url, icon: ItemIcon, badge }) => (
            <SidebarMenuItem key={url}>
              <SidebarMenuButton asChild tooltip={title} isActive={url === active} className="h-11 gap-2.5 rounded-lg group-data-[collapsible=icon]:justify-center">
                <Link href={url} aria-current={url === active ? "page" : undefined} onClick={() => setOpenMobile(false)}>
                  <ItemIcon aria-hidden="true" />
                  <span className="truncate group-data-[collapsible=icon]:sr-only">{title}</span>
                  {badge && <span className="ml-auto group-data-[collapsible=icon]:sr-only">{badge}</span>}
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  ));
}
