"use client";

import { type ReactNode, useEffect, useState } from "react";
import { Menu } from "lucide-react";
import { NotificationBell } from "@/components/Owner/Notifications/notification-bell";
import { Button } from "@/components/ui/button";
import { useSidebar } from "@/components/ui/sidebar";

export function SiteHeader({ title, description, actions }: {
  title: string;
  description: string;
  actions?: ReactNode;
}) {
  const { openMobile, toggleSidebar } = useSidebar();
  const [compact, setCompact] = useState(false);

  useEffect(() => {
    const update = () => setCompact(window.scrollY > 48);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  return (
    <header className="owner-header flex min-w-0 items-center gap-2 border-b md:gap-4" data-compact={compact}>
      <div className="shrink-0 border-r border-border pr-1 md:hidden">
        {/* data-slot: é para este botão que o foco volta quando o menu do celular fecha. */}
        <Button data-slot="sidebar-trigger" variant="ghost" size="icon" className="size-11" aria-label="Menu do painel" aria-expanded={openMobile} onClick={toggleSidebar}>
          <Menu aria-hidden />
        </Button>
      </div>
      <div className="mr-auto min-w-0">
        <h1 className="owner-entry truncate font-principal text-lg leading-tight md:text-2xl" title={title}>{title}</h1>
        <p className="owner-entry-1 hidden truncate text-sm text-muted-foreground md:block" title={description}>{description}</p>
      </div>
      <div className="owner-header-controls owner-entry-2">
        {actions}
        <NotificationBell />
      </div>
    </header>
  );
}
