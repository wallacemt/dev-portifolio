"use client";

import { useState } from "react";
import { Inbox, MailWarning, ShieldAlert, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { LEAD_KIND, LEAD_STATUS, LEAD_STATUS_TOTAL } from "@/lib/leads";
import { cn } from "@/lib/utils";
import { deleteLeadsByEmail, getLeadStats } from "@/services/leadsApi";
import type { LeadStats, LeadSummary } from "@/types/leads";
import { OwnerListControls } from "../owner-list-controls";
import { ConfirmDialog, EmptyState, Field, OwnerPage } from "../owner-kit";
import { useLoad } from "../use-load";
import { useOwnerList } from "../use-owner-list";
import { LeadDetail } from "./lead-detail";
import { notifyLeadsChanged } from "./leads-badge";

const STATUS_TILES = ["new", "seen", "replied", "archived"] as const;

function StatusTiles({ stats, active, onSelect }: { stats: LeadStats | null; active: string; onSelect: (status: string) => void }) {
  return (
    <div className="mb-4 grid grid-cols-2 gap-3 md:grid-cols-4">
      {STATUS_TILES.map((status) => (
        <button
          key={status} type="button" aria-pressed={active === status} onClick={() => onSelect(active === status ? "" : status)}
          className={cn("cursor-pointer rounded-lg border border-white/10 bg-roxo600 p-3 text-left transition-colors hover:border-role-action focus-visible:outline-2 focus-visible:outline-ring", active === status && "border-role-action")}
        >
          <span className="block text-2xl font-bold tabular-nums">{stats?.[status] ?? "–"}</span>
          <span className="text-sm text-muted-foreground">{LEAD_STATUS_TOTAL[status]}</span>
        </button>
      ))}
    </div>
  );
}

function LeadRow({ lead, onOpen }: { lead: LeadSummary; onOpen: () => void }) {
  return (
    <li>
      <button type="button" onClick={onOpen} className="grid w-full cursor-pointer gap-1 px-4 py-3 text-left hover:bg-white/5 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring sm:grid-cols-[1fr_auto] sm:items-center">
        <span className="min-w-0">
          <span className="flex items-center gap-2">
            {lead.status === "new" && <span className="size-2 shrink-0 rounded-full bg-role-action" aria-hidden />}
            <span className={cn("truncate", lead.status === "new" && "font-semibold")}>{lead.name}</span>
            {lead.company && <span className="truncate text-sm text-muted-foreground">{lead.company}</span>}
          </span>
          <span className="block truncate text-sm text-muted-foreground">
            {LEAD_KIND[lead.kind]}{lead.serviceTitle && ` · ${lead.serviceTitle}`} · {lead.language.toUpperCase()}{lead.enrichedAt && " · com detalhes"}
          </span>
        </span>
        <span className="flex flex-wrap items-center gap-2 text-sm">
          {lead.spamCheck === "unverified" && <Badge variant="outline"><ShieldAlert />Não verificado</Badge>}
          {lead.notifyStatus === "failed" && <Badge variant="destructive"><MailWarning />Aviso falhou</Badge>}
          <Badge variant={lead.status === "new" ? "default" : "secondary"}>{LEAD_STATUS[lead.status]}</Badge>
          <time dateTime={lead.createdAt} className="text-muted-foreground tabular-nums">{new Date(lead.createdAt).toLocaleDateString("pt-BR")}</time>
        </span>
      </button>
    </li>
  );
}

export function LeadsInbox() {
  const list = useOwnerList<LeadSummary>("leads");
  const stats = useLoad(getLeadStats);
  const [openId, setOpenId] = useState<string | null>(null);
  const [erasing, setErasing] = useState(false);
  const [email, setEmail] = useState("");

  const refresh = () => {
    list.refresh();
    stats.reload();
    notifyLeadsChanged();
  };
  const eraseByEmail = async () => {
    if (!email.includes("@")) throw new Error("Informe um e-mail válido.");
    const { deleted } = await deleteLeadsByEmail(email.trim());
    toast.success(deleted ? `${deleted} contato(s) excluído(s).` : "Nenhum contato com esse e-mail.");
    refresh();
  };
  const filtered = Boolean(list.query.search || list.query.status || list.query.kind || list.query.enriched || list.query.leadLanguage);

  return (
    <OwnerPage
      title="Caixa de entrada" icon={<Inbox className="size-6" />} description="Contatos recebidos pelo formulário do portfólio."
      actions={<Button variant="outline" onClick={() => { setEmail(""); setErasing(true); }}><Trash2 />Excluir por e-mail</Button>}
    >
      <StatusTiles stats={stats.data} active={list.query.status ?? ""} onSelect={(status) => list.filter("status", status)} />
      <OwnerListControls list={list} collection="leads" />
      {list.items.length > 0 && !list.error && (
        <ul className={cn("divide-y divide-white/10 overflow-hidden rounded-lg border border-white/10 bg-roxo600", list.loading && "opacity-60")}>
          {list.items.map((lead) => <LeadRow key={lead.id} lead={lead} onOpen={() => setOpenId(lead.id)} />)}
        </ul>
      )}
      {!list.loading && !list.error && list.items.length === 0 && (
        <EmptyState icon={<Inbox />} title={filtered ? "Nenhum contato com esses filtros" : "Nenhum contato ainda"}>
          {!filtered && "Quando alguém enviar o formulário, o contato aparece aqui."}
        </EmptyState>
      )}

      {openId && <LeadDetail key={openId} id={openId} onClose={() => setOpenId(null)} onChange={refresh} />}
      <ConfirmDialog open={erasing} title="Excluir contatos por e-mail" onConfirm={eraseByEmail} onClose={() => setErasing(false)}>
        <p className="mb-3">Para atender um pedido de exclusão (LGPD): apaga todos os contatos enviados com o endereço. Não dá para desfazer.</p>
        <Field label="E-mail"><Input type="email" autoComplete="off" value={email} onChange={(event) => setEmail(event.target.value)} /></Field>
      </ConfirmDialog>
    </OwnerPage>
  );
}
