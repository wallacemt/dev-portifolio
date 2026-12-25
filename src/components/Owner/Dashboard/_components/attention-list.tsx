"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { Award, BellRing, CheckCircle2, ChevronRight, Code, Languages, type LucideIcon, MessageSquareQuote, Sparkles, Wallet } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { getAdminOverview } from "@/services/ownerApi";
import type { AdminOverview } from "@/types/owner";
import { LoadError } from "../../owner-kit";
import { useLoad } from "../../use-load";

const HERO_FIELDS: Record<string, string> = { tagline: "tagline", manifesto: "manifesto", availability: "disponibilidade", heroHighlight: "resultado em destaque" };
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

function toItems(data: AdminOverview): Item[] {
  const { newLeads, pendingReviews, projects, heroMissing, translations, overdueCertifications: overdue, pricingReviewDue } = data;
  return [
    ...(newLeads ? [{ icon: BellRing, title: count(newLeads, "contato novo", "contatos novos"), detail: "Ainda sem leitura", href: "/owner/leads" }] : []),
    ...(pendingReviews ? [{ icon: MessageSquareQuote, title: count(pendingReviews, "avaliação para aprovar", "avaliações para aprovar"), detail: "Só aparecem no site depois do seu ok", href: "/owner/reviews" }] : []),
    ...(heroMissing.length ? [{ icon: Sparkles, title: "Topo da landing incompleto", detail: `Falta: ${heroMissing.map((field) => HERO_FIELDS[field] ?? field).join(", ")}`, href: "/owner/account?tab=hero" }] : []),
    ...projectsItem(projects.withoutDeployment, "projeto sem link do app", "projetos sem link do app"),
    ...projectsItem(projects.withoutScreenshots, "projeto sem capturas", "projetos sem capturas", "capturas"),
    ...projectsItem(projects.withoutMetrics, "projeto sem métricas", "projetos sem métricas", "configuracao"),
    ...(overdue.length ? [{ icon: Award, title: count(overdue.length, "certificação com previsão vencida", "certificações com previsão vencida"), detail: overdue.slice(0, MAX_NAMES).map(({ title }) => title).join(", "), href: "/owner/education?tab=certificacoes" }] : []),
    ...(pricingReviewDue ? [{ icon: Wallet, title: "Faixas de orçamento para revisar", detail: "O prazo da última revisão venceu", href: "/owner/account?tab=orcamento" }] : []),
    ...(translations.failed ? [{ icon: Languages, title: count(translations.failed, "tradução falhou", "traduções falharam"), detail: "O texto aparece em português até ser salvo de novo com alguma mudança" }] : []),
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

export function AttentionList() {
  const { data, error, reload } = useLoad(getAdminOverview);
  const items = data ? toItems(data) : [];
  return (
    <section aria-labelledby="attention">
      <h2 id="attention" className="mb-3 text-lg font-semibold">Precisa de atenção</h2>
      {error && <LoadError message={error} onRetry={reload} />}
      {!data && !error && <Skeleton className="h-40 w-full" />}
      {data && (items.length
        ? <ul className="divide-y divide-white/10 overflow-hidden rounded-lg border border-white/10 bg-roxo600 lg:grid lg:grid-cols-2 lg:gap-px lg:divide-y-0 lg:bg-white/10 lg:[&>li]:bg-roxo600">{items.map((item) => <Row key={item.title} {...item} />)}</ul>
        : <p className="flex items-center gap-2 rounded-lg border border-white/10 bg-roxo600 px-4 py-3 text-sm"><CheckCircle2 className="size-5 text-green-400" />Tudo em dia.</p>)}
    </section>
  );
}
