"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { getLeadStats } from "@/services/leadsApi";

const LEADS_CHANGED = "owner:leads-changed";
export const notifyLeadsChanged = () => window.dispatchEvent(new Event(LEADS_CHANGED));

/** Contador de leads novos do menu; some quando não há nenhum ou a API não responde. */
export function LeadsBadge() {
  const pathname = usePathname();
  const [count, setCount] = useState(0);
  useEffect(() => {
    const refresh = () => getLeadStats().then((stats) => setCount(stats.new)).catch(() => setCount(0));
    refresh();
    window.addEventListener(LEADS_CHANGED, refresh);
    return () => window.removeEventListener(LEADS_CHANGED, refresh);
  }, [pathname]);
  if (!count) return null;
  return (
    <span className="ml-auto rounded-full bg-role-action px-2 py-0.5 font-sans text-xs font-semibold text-role-on-action" aria-label={`${count} novos`}>
      {count > 99 ? "99+" : count}
    </span>
  );
}
