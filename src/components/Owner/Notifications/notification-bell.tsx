"use client";

import { useState } from "react";
import Link from "next/link";
import { Bell, CircleX, Info, TriangleAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Skeleton } from "@/components/ui/skeleton";
import { noticeHref, relativeDate, SEVERITY_LABEL, sortBySeverity } from "@/lib/notifications";
import { EmptyState, LoadError } from "../owner-kit";
import { useNotifications } from "./notifications-context";

const SEVERITY_STYLE = {
  error: { Icon: CircleX, color: "text-destructive" },
  warning: { Icon: TriangleAlert, color: "text-role-action" },
  info: { Icon: Info, color: "text-role-link" },
};

export function NotificationBell() {
  const [open, setOpen] = useState(false);
  const { notices, error, loading, unseen, isNew, markSeen, reload } = useNotifications();

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          type="button" variant="ghost" size="icon" className="relative size-11"
          aria-label={unseen ? `Avisos: ${unseen} ${unseen === 1 ? "não visto" : "não vistos"}` : "Avisos"}
        >
          <Bell aria-hidden="true" />
          {unseen > 0 && (
            <span aria-hidden="true" className="absolute top-1 right-1 min-w-4 rounded-full bg-role-action px-1 font-sans text-[0.625rem] leading-4 font-semibold text-role-on-action">
              {unseen}
            </span>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent
        align="end" sideOffset={6} collisionPadding={12} aria-label="Avisos"
        className="max-h-(--radix-popover-content-available-height) w-[min(24rem,calc(100vw-1.5rem))] space-y-3 overflow-y-auto p-3 text-foreground"
      >
        <div className="flex min-h-11 items-center justify-between gap-2">
          <h2 className="font-semibold">Avisos</h2>
          {!!notices?.length && (
            <Button type="button" variant="outline" className="min-h-11 aria-disabled:opacity-50" aria-disabled={!unseen} onClick={markSeen}>
              Marcar como visto
            </Button>
          )}
        </div>
        {error && <LoadError full={!notices} small message={notices ?`${error} A lista abaixo é da leitura anterior.` : error} onRetry={reload} />}
        {loading && (
          <div aria-busy="true" aria-label="Carregando avisos" className="space-y-2">
            <Skeleton className="h-16 w-full" />
            <Skeleton className="h-16 w-full" />
          </div>
        )}
        {notices && (notices.length ? (
          <ul className="owner-entry-list divide-y divide-border overflow-hidden rounded-lg border border-border">
            {sortBySeverity(notices).map((notice) => {
              const { Icon, color } = SEVERITY_STYLE[notice.severity];
              return (
                <li key={notice.type}>
                  <Link
                    href={noticeHref(notice)} onClick={() => setOpen(false)}
                    className="flex min-h-11 items-start gap-3 px-3 py-2 text-sm hover:bg-accent focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
                  >
                    <Icon aria-hidden="true" className={`mt-0.5 size-4 shrink-0 ${color}`} />
                    <span className="min-w-0 flex-1">
                      <span className="block break-words font-medium">{notice.title}: {notice.count}</span>
                      <span className="block text-muted-foreground">
                        {SEVERITY_LABEL[notice.severity]} · <time dateTime={notice.date}>{relativeDate(notice.date)}</time>
                      </span>
                    </span>
                    {isNew(notice) && <span className="shrink-0 text-xs font-semibold text-role-action">Novo</span>}
                  </Link>
                </li>
              );
            })}
          </ul>
        ) : (
          <EmptyState figure="tudo-em-ordem" small title="Tudo em ordem" />
        ))}
      </PopoverContent>
    </Popover>
  );
}
