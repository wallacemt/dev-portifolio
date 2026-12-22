"use client";

import type { Icon } from "@tabler/icons-react";
import type { LucideIcon } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { SidebarGroup, SidebarGroupContent, SidebarGroupLabel, SidebarMenu, SidebarMenuButton, SidebarMenuItem, useSidebar } from "@/components/ui/sidebar";

export interface NavGroup {
  label: string;
  items: { title: string; url: string; icon: LucideIcon | Icon; badge?: React.ReactNode }[];
}

export function NavMain({ groups }: { groups: NavGroup[] }) {
  const pathname = usePathname();
  const { setOpenMobile } = useSidebar();
  // A rota mais específica ganha: a análise fica dentro da URL do dashboard.
  const active = groups.flatMap(({ items }) => items.map(({ url }) => url))
    .filter((url) => pathname === url || pathname.startsWith(`${url}/`)).sort((a, b) => b.length - a.length)[0];
  return groups.map(({ label, items }) => (
    <SidebarGroup key={label}>
      <SidebarGroupLabel>{label}</SidebarGroupLabel>
      <SidebarGroupContent>
        <SidebarMenu>
          {items.map(({ title, url, icon: ItemIcon, badge }) => (
            <SidebarMenuItem key={url}>
              <SidebarMenuButton asChild tooltip={title} isActive={url === active}>
                <Link href={url} aria-current={url === active ? "page" : undefined} onClick={() => setOpenMobile(false)}>
                  <ItemIcon />
                  <span>{title}</span>
                  {badge}
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  ));
}
