"use client";

import { type Icon } from "@tabler/icons-react";

import {
  SidebarGroup,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  useSidebar,
} from "@/components/ui/sidebar";
import { usePathname } from "next/navigation";
import { ChevronRight, LucideIcon } from "lucide-react";
import Link from "next/link";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "./collapsible";
import { Separator } from "./separator";

export function NavMain({
  items,
}: {
  items: {
    title: string;
    url: string;
    icon?: LucideIcon | Icon;
    isActive?: boolean;
    badge?: React.ReactNode;
    items?: {
      icon?: LucideIcon | React.ComponentType;
      title: string;
      url: string;
    }[];
  }[];
}) {
  const pathName = usePathname();
  const side = useSidebar();
  return (
    <SidebarGroup>
      <SidebarGroupContent className="flex flex-col gap-2 ">
        <SidebarMenu>
          {items.map((item) =>
            item.items && item.items.length > 0 ? (
              <Collapsible
                key={item.title}
                asChild
                defaultOpen={item.url === "/owner/dashboard" ? true : false}
                className="group/collapsible "
              >
                <SidebarMenuItem>
                  <CollapsibleTrigger asChild>
                    <SidebarMenuButton
                      tooltip={item.title}
                      className={` ${
                        pathName === item.url && "bg-roxo300/80"
                      } flex  items-center justify-center font-principal text-lg lg:text-2xl`}
                      size={"lg"}
                    >
                      {item.icon && <item.icon />}
                      <span className={`${side.state == "collapsed" ? "hidden" : ""}`}>{item.title}</span>
                      <ChevronRight
                        className={`${
                          side.state == "collapsed" ? "hidden" : ""
                        } ml-auto transition-transform duration-200 group-data-[state=open]/collapsible:rotate-90`}
                      />
                    </SidebarMenuButton>
                  </CollapsibleTrigger>
                  <CollapsibleContent>
                    <SidebarMenuSub>
                      {item.items?.map((subItem) => (
                        <SidebarMenuSubItem key={subItem.title}>
                          <SidebarMenuSubButton asChild>
                            <Link href={subItem.url}>
                              {subItem.icon && <subItem.icon />}
                              <Separator orientation="vertical" className="data-[orientation=vertical]:h-3" />
                              <span>{subItem.title}</span>
                            </Link>
                          </SidebarMenuSubButton>
                        </SidebarMenuSubItem>
                      ))}
                    </SidebarMenuSub>
                  </CollapsibleContent>
                </SidebarMenuItem>
              </Collapsible>
            ) : (
              <SidebarMenuItem key={item.title}>
                <SidebarMenuButton
                  asChild
                  tooltip={item.title}
                  size="lg"
                  className={`${pathName === item.url && "bg-roxo300/80"} flex items-center font-principal text-lg lg:text-2xl`}
                >
                  <Link href={item.url}>
                    {item.icon && <item.icon />}
                    <span className={side.state == "collapsed" ? "hidden" : ""}>{item.title}</span>
                    {side.state != "collapsed" && item.badge}
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            )
          )}
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  );
}
