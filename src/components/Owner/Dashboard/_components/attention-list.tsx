"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { Award, BellRing, ChevronRight, Code, Languages, type LucideIcon, MailWarning, MessageSquareQuote, Sparkles, Wallet } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { noticeHref, sortBySeverity } from "@/lib/notifications";
import type { Notice, NoticeType } from "@/types/notifications";
import type { AdminOverview } from "@/types/owner";
import { useNotifications } from "../../Notifications/notifications-context";
import { EmptyState, LoadError } from "../../owner-kit";

const HERO_FIELDS = new Map([["tagline", "frase do topo"], ["manifesto", "manifesto"], ["availability", "disponibilidade"]]);
const MAX_NAMES = 3;

interface Item { icon: LucideIcon; title: string; detail?: ReactNode; href?: string }

const count = (total: number, one: string, many: string) => `${total} ${total === 1 ? one : many}`;

/** Um projeto abre direto na aba que resolve; vários levam à lista. */
function projectsItem(rows: { id: string; title: string }[], one: string, many: string, tab?: string): Item[] {
  if (!rows.length) return [];
  const names = rows.slice(0, MAX_NAMES).map(({ title }) => title).join(", ");
  return [{
    icon: Code, title: count(rows.length, one, many),
    detail: rows.length > MAX_NAMES ? `${names} e mais ${rows.length - MAX_NAMES}` : names,
    href: rows.length === 1 ? `/owner/projects/${rows[0].id}${tab ? `?tab=${tab}` : ""}` : "/owner/projects",
  }];
}

/** Pendências que vêm da leitura compartilhada do sino. */
const NOTICES: Record<NoticeType, { icon: LucideIcon; one: string; many: string; detail: string }> = {
  new_leads: { icon: BellRing, one: "contato novo", many: "contatos novos", detail: "Ainda sem leitura" },
  pending_reviews: { icon: MessageSquareQuote, one: "avaliação para aprovar", many: "avaliações para aprovar", detail: "Só aparecem no site depois do seu ok" },
  failed_translations: { icon: Languages, one: "tradução falhou", many: "traduções falharam", detail: "O texto aparece em português até ser salvo de novo com alguma mudança" },
  failed_lead_notifications: { icon: MailWarning, one: "aviso de contato falhou", many: "avisos de contato falharam", detail: "Abra o contato para reenviar" },
  overdue_certifications: { icon: Award, one: "certificação com prazo vencido", many: "certificações com prazo vencido", detail: "Confira a previsão ou a validade" },
  pricing_review_due: { icon: Wallet, one: "revisão de preços pendente", many: "revisões de preços pendentes", detail: "O prazo da última revisão venceu" },
};

function noticeItem(notice: Notice): Item {
  const { icon, one, many, detail } = NOTICES[notice.type];
  return { icon, title: count(notice.count, one, many), detail, href: noticeHref(notice) };
}

function overviewItems({ projects, heroMissing, translations }: AdminOverview): Item[] {
  const missing = heroMissing.flatMap((field) => {
    const label = HERO_FIELDS.get(field);
    return label ? [label] : [];
  });
  return [
    ...(missing.length ? [{ icon: Sparkles, title: "Topo da landing incompleto", detail: `Falta: ${missing.join(", ")}`, href: "/owner/account?tab=hero" }] : []),
    ...projectsItem(projects.withoutDeployment, "projeto sem link do app", "projetos sem link do app"),
    ...projectsItem(projects.withoutScreenshots, "projeto sem capturas", "projetos sem capturas", "capturas"),
    ...projectsItem(projects.withoutMetrics, "projeto sem métricas", "projetos sem métricas", "configuracao"),
    ...(translations.pending ? [{ icon: Languages, title: count(translations.pending, "tradução na fila", "traduções na fila"), detail: "Processadas automaticamente em segundo plano" }] : []),
  ];
}

function Row({ icon: Icon, title, detail, href }: Item) {
  const body = (
    <>
      <Icon className="size-5 shrink-0 text-role-link" />
      <span className="min-w-0 flex-1">
        <span className="block font-medium">{title}</span>
        {detail && <span className="block truncate text-sm text-muted-foreground">{detail}</span>}
      </span>
      {href && <ChevronRight className="size-4 shrink-0 text-muted-foreground" />}
    </>
  );
  const className = "flex items-center gap-3 px-4 py-3";
  return <li>{href ? <Link href={href} className={`${className} transition-colors hover:bg-white/5 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring`}>{body}</Link> : <div className={className}>{body}</div>}</li>;
}

export function AttentionList({ overview }: { overview: { data: AdminOverview | null; error: string; reload: () => void } }) {
  const { data, error, reload } = overview;
  const { notices, error: noticesError, reload: reloadNotices } = useNotifications();
  const items = [...sortBySeverity(notices ?? []).map(noticeItem), ...(data ? overviewItems(data) : [])];
  const pending = (!data && !error) || (!notices && !noticesError);
  return (
    <section aria-labelledby="attention" className="owner-vidro rounded-xl border p-3 sm:p-4">
      <h2 id="attention" className="mb-3 text-lg font-semibold">Precisa de atenção</h2>
      {error && <LoadError message={error} onRetry={reload} />}
      {noticesError && <LoadError message={noticesError} onRetry={reloadNotices} />}
      {pending ? <Skeleton className="h-40 w-full" /> : items.length ? (
        <ul className="owner-vidro divide-y divide-white/10 overflow-hidden rounded-lg border border-white/10 lg:grid lg:grid-cols-2 lg:divide-y-0 lg:[&>li]:border-b lg:[&>li]:border-white/10 lg:[&>li:nth-child(odd)]:border-r">{items.map((item) => <Row key={item.title} {...item} />)}</ul>
      ) : data && notices && (
        <EmptyState figure="tudo-em-ordem" title="Tudo em ordem" />
      )}
    </section>
  );
}
