"use client";

import { createContext, type ReactNode, useCallback, useContext, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { cookieUtils } from "@/lib/cookies";
import { carrySeen, isSeen, readSeen, writeSeen } from "@/lib/notifications";
import { getNotifications } from "@/services/ownerApi";
import type { Notice, NoticeType } from "@/types/notifications";
import { useLoad } from "../use-load";

const REFRESH_MS = 60_000;
const CHANGED = "owner:notifications-changed";

/** Chame depois de uma mudança que altera as pendências. */
export const notifyNotificationsChanged = () => window.dispatchEvent(new Event(CHANGED));

interface Notifications {
  notices: Notice[] | null;
  error: string;
  loading: boolean;
  unseen: number;
  isNew: (notice: Notice) => boolean;
  markSeen: () => void;
  reload: () => Promise<void>;
}

const NotificationsContext = createContext<Notifications | null>(null);

export function useNotifications() {
  const value = useContext(NotificationsContext);
  if (!value) throw new Error("useNotifications precisa do NotificationsProvider.");
  return value;
}

/** Leitura única das pendências do painel: sino, selos do menu e lista de atenção. */
export function NotificationsProvider({ children }: { children: ReactNode }) {
  const active = usePathname() !== "/owner/auth";
  const load = useCallback(
    () => (active && cookieUtils.getAuthToken() ? getNotifications() : Promise.resolve(null)),
    [active],
  );
  const { data, error, loading, refreshing, reload } = useLoad<Notice[] | null>(load);
  const [seen, setSeen] = useState(readSeen);
  const unseen = data?.filter((notice) => !isSeen(notice, seen)).length ?? 0;

  const busy = useRef(false);
  busy.current = loading || refreshing;

  useEffect(() => {
    if (!active) return;
    let timer: ReturnType<typeof setInterval>;
    const readIfVisible = () => {
      if (document.visibilityState === "visible" && !busy.current) void reload();
    };
    const start = () => {
      clearInterval(timer);
      timer = setInterval(readIfVisible, REFRESH_MS);
    };
    const whenVisible = () => {
      if (document.visibilityState !== "visible") return;
      readIfVisible();
      start();
    };
    // Sem esperar a leitura em andamento: ela pode ser de antes da mudança.
    const whenChanged = () => void reload();
    start();
    document.addEventListener("visibilitychange", whenVisible);
    window.addEventListener(CHANGED, whenChanged);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", whenVisible);
      window.removeEventListener(CHANGED, whenChanged);
    };
  }, [active, reload]);

  // Junta o que está gravado: outra aba pode ter marcado como visto.
  useEffect(() => {
    if (data) setSeen((current) => carrySeen(data, [...readSeen(), ...current]));
  }, [data]);
  useEffect(() => writeSeen(seen), [seen]);

  useEffect(() => {
    if (!("setAppBadge" in navigator) || (active && !data)) return;
    (unseen ? navigator.setAppBadge(unseen) : navigator.clearAppBadge()).catch(() => {});
  }, [active, data, unseen]);

  const previous = useRef<number | null>(null);
  const [announcement, setAnnouncement] = useState("");
  useEffect(() => {
    if (!data) {
      previous.current = null;
      setAnnouncement("");
      return;
    }
    if (previous.current !== null && unseen !== previous.current) {
      setAnnouncement(unseen > previous.current ? `${unseen} ${unseen === 1 ? "aviso novo" : "avisos novos"}` : "");
    }
    previous.current = unseen;
  }, [data, unseen]);

  return (
    <NotificationsContext.Provider
      value={{
        notices: data,
        error,
        loading,
        unseen,
        isNew: (notice) => !isSeen(notice, seen),
        markSeen: () => setSeen(data?.map(({ id }) => id) ?? []),
        reload,
      }}
    >
      {children}
      <p aria-live="polite" className="sr-only">{announcement}</p>
    </NotificationsContext.Provider>
  );
}

/** Contador do menu; some quando não há pendência. */
export function NoticeBadge({ type }: { type: NoticeType }) {
  const count = useNotifications().notices?.find((notice) => notice.type === type)?.count;
  if (!count) return null;
  return (
    <span className="ml-auto rounded-full bg-role-action px-2 py-0.5 font-sans text-xs font-semibold text-role-on-action">
      {count > 99 ? "99+" : count}
      <span className="sr-only"> pendentes</span>
    </span>
  );
}
