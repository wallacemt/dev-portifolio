"use client";

import { CircleUserRound, EllipsisVertical, LogOut, RefreshCw } from "lucide-react";
import Link from "next/link";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { SidebarMenu, SidebarMenuButton, SidebarMenuItem, useSidebar } from "@/components/ui/sidebar";
import { Skeleton } from "@/components/ui/skeleton";
import { useOwner } from "@/contexts/OwnerContext";

export function NavUser() {
  const { isMobile, setOpenMobile } = useSidebar();
  const { handleOwner, owner, logout, isLoading, error } = useOwner();
  const name = owner?.name || (error ? "Perfil indisponível" : "Minha conta");

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        {isLoading && !owner ? (
          <div className="flex h-12 items-center gap-2 px-2" role="status">
            <span className="sr-only">Carregando perfil</span>
            <Skeleton className="size-8 shrink-0 rounded-full motion-reduce:animate-none" />
            <Skeleton className="h-4 w-28 motion-reduce:animate-none group-data-[collapsible=icon]:hidden" />
          </div>
        ) : (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <SidebarMenuButton size="lg" aria-label={`Opções da conta: ${name}`} className="group-data-[collapsible=icon]:justify-center">
                <Avatar className="size-8">
                  <AvatarImage src={owner ? "/owner.jpeg" : undefined} alt="" />
                  <AvatarFallback>{owner?.name ? owner.name.slice(0, 2).toUpperCase() : <CircleUserRound className="size-4" />}</AvatarFallback>
                </Avatar>
                <div className="grid min-w-0 flex-1 text-left leading-tight group-data-[collapsible=icon]:hidden">
                  <span className="truncate font-medium">{name}</span>
                  {owner?.email && <span className="truncate text-xs text-muted-foreground">{owner.email}</span>}
                </div>
                <EllipsisVertical className="ml-auto size-4 group-data-[collapsible=icon]:hidden" aria-hidden="true" />
              </SidebarMenuButton>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="min-w-48 rounded-lg" side={isMobile ? "top" : "right"} align="end" sideOffset={8}>
              {error && (
                <DropdownMenuItem className="min-h-11" onSelect={() => void handleOwner()}>
                  <RefreshCw /> Tentar novamente
                </DropdownMenuItem>
              )}
              <DropdownMenuItem asChild className="min-h-11">
                <Link href="/owner/account" onClick={() => setOpenMobile(false)}><CircleUserRound /> Perfil</Link>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem className="min-h-11" onSelect={() => { setOpenMobile(false); logout(); }}>
                <LogOut /> Sair
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </SidebarMenuItem>
    </SidebarMenu>
  );
}
