"use client";

import { type MouseEvent, useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Archive, Check, CircleDot, Inbox, MailOpen, MailWarning, ShieldAlert, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { LEAD_KIND } from "@/lib/leads";
import { cn } from "@/lib/utils";
import { deleteLeadsByEmail, getLead, getLeadStats, LEAD_BATCH_LIMIT, updateLeadStatus, updateLeadStatusBatch } from "@/services/leadsApi";
import type { LeadArchivedReason, LeadStatus, LeadSummary } from "@/types/leads";
import { ActionsMenu } from "../entity-list";
import { ListPagination, OwnerListControls } from "../owner-list-controls";
import { ConfirmDialog, EmptyState, Field, OwnerPage } from "../owner-kit";
import { useLoad } from "../use-load";
import { useOwnerList } from "../use-owner-list";
import { notifyNotificationsChanged } from "../Notifications/notifications-context";
import { LeadDetail } from "./lead-detail";

const FOLDERS = [
  { status: "new", label: "Entrada", Icon: Inbox },
  { status: "seen", label: "Vistos", Icon: MailOpen },
  { status: "replied", label: "Respondidos", Icon: Check },
  { status: "archived", label: "Arquivados", Icon: Archive },
] as const;

const STATUS_MESSAGE = {
  new: "Marcado como não lido",
  seen: "Contato reaberto",
  replied: "Marcado como respondido",
  archived: "Contato arquivado",
};

const PANEL = "owner-vidro min-w-0 rounded-xl border border-border lg:overflow-y-auto";

function inboxHref(folder?: LeadStatus, id?: string) {
  const params = new URLSearchParams();
  if (folder) params.set("folder", folder);
  if (id) params.set("lead", id);
  return params.size ? `?${params}` : "/owner/leads";
}

/** `fromList` marca a entrada do histórico que pode voltar para a lista. */
function navigate(folder: LeadStatus, id?: string, fromList = false, replace = false) {
  const href = inboxHref(folder, id);
  const state = { leadInboxBack: fromList };
  if (replace) window.history.replaceState(state, "", href);
  else window.history.pushState(state, "", href);
}

const canGoBack = () => window.history.state?.leadInboxBack === true;

function isPlainClick(event: MouseEvent<HTMLAnchorElement>) {
  return !(event.metaKey || event.ctrlKey || event.shiftKey || event.altKey);
}

function LeadRow({ lead, href, current, selected, pending, bind, onOpen, onSelect, onFocus }: {
  lead: LeadSummary;
  href: string;
  current: boolean;
  selected: boolean;
  pending: boolean;
  bind: (node: HTMLAnchorElement | null) => void;
  onOpen: () => void;
  onSelect: () => void;
  onFocus: () => void;
}) {
  const unread = lead.status === "new";
  const subject = lead.subject?.trim() || lead.serviceTitle || LEAD_KIND[lead.kind];
  return (
    <li className={cn("rr-mask flex items-stretch", current && "bg-accent", unread && !current && "bg-muted/40")}>
      <label className="grid min-h-11 w-11 shrink-0 cursor-pointer place-items-center">
        <input type="checkbox" className="size-4 accent-role-action" checked={selected} disabled={pending} onChange={onSelect} />
        <span className="sr-only">Selecionar contato de {lead.name}</span>
      </label>
      <a
        ref={bind} href={href} aria-current={current || undefined} onFocus={onFocus}
        onClick={(event) => {
          if (!isPlainClick(event)) return;
          event.preventDefault();
          onOpen();
        }}
        className="min-h-11 min-w-0 flex-1 cursor-pointer rounded-sm py-3 pr-3 text-left hover:bg-accent focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
      >
        <span className="flex items-center gap-2 text-sm">
          {unread && <><span className="size-2 shrink-0 rounded-full bg-role-action" aria-hidden /><span className="sr-only">Não lido</span></>}
          <span className={cn("min-w-0 flex-1 truncate", unread ? "font-bold" : "font-medium")}>{lead.name}</span>
          <time dateTime={lead.createdAt} className="shrink-0 text-xs tabular-nums text-muted-foreground">{new Date(lead.createdAt).toLocaleDateString("pt-BR")}</time>
        </span>
        <span className={cn("mt-1 block truncate text-sm", unread && "font-semibold")}>{subject}</span>
        {lead.snippet?.trim() && <span className="mt-0.5 line-clamp-2 text-sm text-muted-foreground">{lead.snippet}</span>}
        {(lead.spamCheck === "unverified" || lead.notifyStatus === "failed") && (
          <span className="mt-2 flex flex-wrap gap-1">
            {lead.spamCheck === "unverified" && <Badge variant="outline"><ShieldAlert />Não verificado</Badge>}
            {lead.notifyStatus === "failed" && <Badge variant="destructive"><MailWarning />Aviso falhou</Badge>}
          </span>
        )}
      </a>
    </li>
  );
}

export function LeadsInbox() {
  const params = useSearchParams();
  const folder = FOLDERS.find(({ status }) => status === params.get("folder"));
  return <InboxFolder key={folder?.status ?? "new"} folder={folder ?? FOLDERS[0]} id={params.get("lead") || null} />;
}

function InboxFolder({ folder, id }: { folder: typeof FOLDERS[number]; id: string | null }) {
  const list = useOwnerList<LeadSummary>("leads", folder.status);
  const refreshList = list.refresh;
  const stats = useLoad(getLeadStats);
  const loadLead = useCallback(() => id ? getLead(id) : Promise.resolve(null), [id]);
  const { data: lead, error: detailError, reload: reloadDetail, setData: setLead, refreshing: refreshingDetail } = useLoad(loadLead);
  const [selected, setSelected] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [erasing, setErasing] = useState(false);
  const [email, setEmail] = useState("");
  const writing = useRef(false);
  const readAttempted = useRef(false);
  const scope = useRef<HTMLDivElement>(null);
  const folderNav = useRef<HTMLElement>(null);
  const listHeading = useRef<HTMLHeadingElement>(null);
  const readingHeading = useRef<HTMLHeadingElement>(null);
  const rows = useRef(new Map<string, HTMLAnchorElement>());
  const cursor = useRef({ id: "", index: 0 });
  const previousId = useRef(id);
  const closeLead = useCallback(() => {
    if (new URLSearchParams(window.location.search).get("lead") !== id) return;
    if (canGoBack()) window.history.back();
    else navigate(folder.status, undefined, false, true);
  }, [folder.status, id]);
  const reloadInbox = useCallback(() => {
    refreshList();
    void stats.reload();
  }, [refreshList, stats.reload]);
  const refreshAfterChange = useCallback(() => {
    reloadInbox();
    notifyNotificationsChanged();
  }, [reloadInbox]);
  const refresh = useCallback(async () => {
    refreshAfterChange();
    if (!writing.current && id) await reloadDetail();
  }, [id, refreshAfterChange, reloadDetail]);

  // Os avisos do painel já se atualizam sozinhos ao voltar para a aba.
  useEffect(() => {
    const whenVisible = () => {
      if (document.visibilityState !== "visible") return;
      reloadInbox();
      if (!writing.current && id) void reloadDetail();
    };
    document.addEventListener("visibilitychange", whenVisible);
    return () => document.removeEventListener("visibilitychange", whenVisible);
  }, [id, reloadInbox, reloadDetail]);

  const mutate = useCallback(async (action: () => Promise<void>) => {
    if (writing.current) return;
    writing.current = true;
    setBusy(true);
    try {
      await action();
    } finally {
      writing.current = false;
      setBusy(false);
      refreshAfterChange();
    }
  }, [refreshAfterChange]);

  useLayoutEffect(() => { readAttempted.current = false; }, [id]);
  useEffect(() => {
    if (!id || lead?.status !== "new" || busy || refreshingDetail || readAttempted.current) return;
    readAttempted.current = true;
    void mutate(async () => {
      setLead((await updateLeadStatus(id, "seen")).lead);
    }).catch(() => toast.error("Não foi possível marcar o contato como visto."));
  }, [id, lead, busy, refreshingDetail, mutate, setLead]);

  // No celular as pastas rolam para o lado: a atual precisa ficar à vista.
  useLayoutEffect(() => {
    folderNav.current?.querySelector('[aria-current="page"]')?.scrollIntoView({ block: "nearest", inline: "nearest" });
  }, [id]);

  useLayoutEffect(() => {
    if (id) readingHeading.current?.focus();
    else {
      const row = previousId.current && (rows.current.get(cursor.current.id) ?? Array.from(rows.current.values())[cursor.current.index]);
      (row || listHeading.current)?.focus();
    }
    previousId.current = id;
  }, [id]);

  const setStatus = (status: LeadStatus, reason?: LeadArchivedReason) => {
    if (!id || refreshingDetail) return;
    void mutate(async () => {
      const { lead: updated } = await updateLeadStatus(id, status, reason);
      if (status === "new") {
        readAttempted.current = true;
        closeLead();
      }
      setLead(updated);
      toast.success(STATUS_MESSAGE[status]);
    }).catch(() => toast.error("Não foi possível mudar a situação do contato."));
  };

  const runBatch = (status: LeadStatus) => {
    void mutate(async () => {
      let successful = new Set<string>();
      try {
        const results = await updateLeadStatusBatch(selected, status);
        successful = new Set(results.filter(({ ok }) => ok).map(({ id }) => id));
      } catch {
        // Sem confirmação do servidor, todos ficam selecionados para tentar de novo.
      }
      const failed = selected.filter((id) => !successful.has(id));
      setSelected(failed);
      if (failed.length) toast.error(failed.length === 1 ? "1 contato falhou." : `${failed.length} contatos falharam.`);
      else toast.success(selected.length === 1 ? "1 contato atualizado." : `${selected.length} contatos atualizados.`);
      if (id && successful.has(id)) {
        if (status === "new") {
          readAttempted.current = true;
          closeLead();
        } else {
          await reloadDetail();
        }
      }
    });
  };

  const toggleSelection = (ids: string[]) => {
    const next = ids.every((id) => selected.includes(id))
      ? selected.filter((id) => !ids.includes(id))
      : [...new Set([...selected, ...ids])];
    if (next.length > LEAD_BATCH_LIMIT) {
      toast.info("Selecione até 50 contatos por vez.");
      return;
    }
    setSelected(next);
  };

  const openLead = (index: number) => {
    const item = list.items[index];
    if (!item || id === item.id) return;
    cursor.current = { id: item.id, index };
    navigate(folder.status, item.id, id ? canGoBack() : true, Boolean(id));
  };

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.composedPath()[0];
      if (event.defaultPrevented || event.isComposing || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      if (target instanceof HTMLElement && (
        target.isContentEditable || target.closest('input:not([type="checkbox"]), textarea, select, [role="textbox"], [role="combobox"]') ||
        (target !== document.body && !scope.current?.contains(target))
      )) return;
      if (erasing || document.querySelector('[role="dialog"][data-state="open"]')) return;

      const key = event.key.toLowerCase();
      if (key === "escape") {
        if (!id) return;
        closeLead();
        event.preventDefault();
        return;
      }
      if (!listHeading.current?.getClientRects().length && !id) return;

      const items = list.error ? [] : list.items;
      const index = items.findIndex((item) => item.id === (id || cursor.current.id));
      const direction = key === "j" || key === "arrowdown" ? 1 : key === "k" || key === "arrowup" ? -1 : 0;
      if (direction && items.length) {
        event.preventDefault();
        const next = index >= 0 ? index + direction : id
          ? Math.min(cursor.current.index, items.length) + (direction < 0 ? -1 : 0)
          : direction > 0 ? 0 : items.length - 1;
        if (next < 0 || next >= items.length) return;
        if (id) openLead(next);
        else rows.current.get(items[next].id)?.focus();
        return;
      }
      if (key === "enter" && !id && items.length &&
          !(target instanceof Element && target.closest('a, button, input, summary, [role="button"]'))) {
        event.preventDefault();
        openLead(Math.max(index, 0));
      }
      if (!lead || event.repeat) return;
      if (key === "r") scope.current?.querySelector<HTMLAnchorElement>("[data-lead-reply]")?.click();
      else if (key === "e" && lead.status !== "archived") setStatus("archived");
      else if (key === "u" && lead.status !== "new") setStatus("new");
      else return;
      event.preventDefault();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const eraseByEmail = () => mutate(async () => {
    if (!email.trim().includes("@")) throw new Error("Informe um e-mail válido.");
    let deleted: number;
    try {
      ({ deleted } = await deleteLeadsByEmail(email.trim()));
    } catch {
      throw new Error("Não foi possível excluir os contatos.");
    }
    toast.success(deleted ? `${deleted} contato(s) excluído(s).` : "Nenhum contato com esse e-mail.");
    if (id && deleted) closeLead();
  });

  const pageIds = list.error ? [] : list.items.map(({ id }) => id);
  const allSelected = pageIds.length > 0 && pageIds.every((id) => selected.includes(id));
  const controlsBusy = busy || refreshingDetail;
  const filtered = Boolean(list.query.search || list.query.kind || list.query.enriched || list.query.leadLanguage);

  return (
    <div ref={scope} className="owner-fill">
      <OwnerPage
        title="Caixa de contatos" description="Contatos recebidos pelo formulário do portfólio."
        onRefresh={refresh} refreshing={list.loading || stats.refreshing || refreshingDetail} updatedAt={list.updatedAt}
        actions={<ActionsMenu title="contatos" actions={[{ label: "Excluir por e-mail", icon: Trash2, disabled: busy, onSelect: () => { setEmail(""); setErasing(true); } }]} />}
        help={<>
          <p>J, K ou setas percorrem os contatos desta página. Enter abre o contato.</p>
          <p>Na leitura, E arquiva, U marca como não lido, R abre o canal de resposta preferido e Esc volta.</p>
          <p>Depois de responder, marque o contato como respondido.</p>
        </>}
      >
        <div className="grid items-start gap-3 lg:h-full lg:grid-cols-[12rem_minmax(14rem,2fr)_minmax(0,3fr)] lg:grid-rows-[minmax(0,1fr)] lg:items-stretch">
          <nav ref={folderNav} aria-label="Pastas" className={cn(PANEL, "p-1 lg:p-2", id && "hidden lg:block")}>
            <h2 className="hidden px-2 py-2 text-sm font-semibold lg:block">Pastas</h2>
            <ul className="owner-entry-list flex gap-1 max-lg:overflow-x-auto max-lg:overflow-y-hidden lg:block lg:space-y-1">
              {FOLDERS.map(({ status, label, Icon }) => (
                <li key={status} className="shrink-0">
                  <Button asChild variant="ghost" className={cn("min-h-11 w-full justify-start px-2", status === folder.status && "bg-accent text-role-action")}>
                    <a
                      href={inboxHref(status)} aria-current={status === folder.status ? "page" : undefined}
                      onClick={(event) => {
                        if (!isPlainClick(event)) return;
                        event.preventDefault();
                        if (status === folder.status) {
                          if (id) closeLead();
                        } else {
                          // Trocar de aba não empilha histórico; com um contato aberto, o voltar reabre a leitura.
                          navigate(status, undefined, false, !id);
                        }
                      }}
                    >
                      <Icon aria-hidden />{label}
                      {stats.data && <span className="ml-auto tabular-nums text-muted-foreground">{stats.data[status]}</span>}
                    </a>
                  </Button>
                </li>
              ))}
            </ul>
          </nav>

          <section aria-labelledby="lead-list-title" className={cn(PANEL, id && "hidden lg:block")}>
            <header className="flex items-center gap-1 border-b border-border pr-3">
              <label className="grid min-h-11 w-11 shrink-0 cursor-pointer place-items-center">
                <input
                  type="checkbox" className="size-4 accent-role-action" checked={allSelected}
                  ref={(input) => { if (input) input.indeterminate = !allSelected && pageIds.some((id) => selected.includes(id)); }}
                  disabled={controlsBusy || list.loading || !pageIds.length} onChange={() => toggleSelection(pageIds)}
                />
                <span className="sr-only">Selecionar página</span>
              </label>
              <h2 id="lead-list-title" ref={listHeading} tabIndex={-1} className="font-semibold">{folder.label}</h2>
              <span aria-live="polite" className="ml-auto text-sm tabular-nums text-muted-foreground">
                {list.loading ? "Carregando…" : `${list.meta.total} ${list.meta.total === 1 ? "contato" : "contatos"}`}
              </span>
            </header>
            <div className="space-y-2 p-2">
              <OwnerListControls list={list} collection="leads" errorFull={!id && !list.items.length} />
              {selected.length > 0 && (
                <div className="flex flex-wrap items-center gap-2 text-sm">
                  <span role="status">{selected.length} de {LEAD_BATCH_LIMIT} selecionados</span>
                  <Button variant="ghost" className="min-h-11" disabled={busy} onClick={() => setSelected([])}>Limpar seleção</Button>
                  <div role="group" aria-label="Ações em lote" className="flex w-full flex-wrap gap-2">
                    <Button variant="outline" className="min-h-11" disabled={controlsBusy} onClick={() => runBatch("new")}><CircleDot />Não lido</Button>
                    <Button variant="outline" className="min-h-11" disabled={controlsBusy} onClick={() => runBatch("replied")}><Check />Respondido</Button>
                    <Button variant="outline" className="min-h-11" disabled={controlsBusy} onClick={() => runBatch("archived")}><Archive />Arquivar</Button>
                  </div>
                </div>
              )}
            </div>
            {pageIds.length > 0 && (
              <ul className={cn("owner-entry-list divide-y divide-border border-t border-border", list.loading && "opacity-70")}>
                {list.items.map((item, index) => (
                  <LeadRow
                    key={item.id} lead={item} href={inboxHref(folder.status, item.id)} current={id === item.id}
                    selected={selected.includes(item.id)} pending={controlsBusy}
                    bind={(node) => { if (node) rows.current.set(item.id, node); else rows.current.delete(item.id); }}
                    onFocus={() => { cursor.current = { id: item.id, index }; }}
                    onOpen={() => openLead(index)} onSelect={() => toggleSelection([item.id])}
                  />
                ))}
              </ul>
            )}
            {!list.loading && !list.error && !pageIds.length && (
              <div className="px-3 pb-3">
                <EmptyState figure={filtered ? "sem-resultado" : "caixa-vazia"} title={filtered ? "Nenhum contato com esses filtros" : "Esta pasta está vazia"} />
              </div>
            )}
            {list.meta.total > list.meta.limit && (
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border p-2 text-sm">
                <span>Página {list.meta.page} de {Math.ceil(list.meta.total / list.meta.limit)}</span>
                <ListPagination list={list} buttonClassName="min-h-11" />
              </div>
            )}
          </section>

          <div key={id ?? ""} className={cn(PANEL, !id && "hidden lg:block")}>
            {id ? <LeadDetail
              key={id} lead={lead} error={detailError} pending={controlsBusy} headingRef={readingHeading}
              onRetry={() => { if (!writing.current) void reloadDetail(); }} onClose={closeLead} onStatus={setStatus}
              mutate={mutate} onUpdate={setLead}
            /> : <div className="p-4"><EmptyState icon={<MailOpen />} title="Abra um contato para ler" /></div>}
          </div>
        </div>
        <ConfirmDialog
          open={erasing} title="Excluir contatos por e-mail" onConfirm={eraseByEmail} buttonClassName="min-h-11"
          onClose={() => {
            setErasing(false);
            setEmail("");
            // O item do menu que abriu o diálogo já não existe: o foco volta para o botão do menu.
            requestAnimationFrame(() => scope.current?.querySelector<HTMLButtonElement>('[aria-label="Mais ações de contatos"]')?.focus());
          }}
        >
          <p className="mb-3">Para atender um pedido de exclusão (LGPD), apaga todos os contatos enviados com esse endereço. Não dá para desfazer.</p>
          <Field label="E-mail"><Input className="rr-mask min-h-11" type="email" autoComplete="off" value={email} onChange={(event) => setEmail(event.target.value)} /></Field>
        </ConfirmDialog>
      </OwnerPage>
    </div>
  );
}
