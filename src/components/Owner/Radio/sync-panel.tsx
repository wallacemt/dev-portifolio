"use client";

import { useState } from "react";
import { Check, Copy, KeyRound, SearchX, Users, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { errorMessage } from "@/services/ownerRequest";
import { type ArtistStatus, createAgentToken, getRadioSync, type RadioSync, resolveMissing, restoreRemoved, revokeAgentToken, setRadioRules } from "@/services/radioApi";
import { ConfirmDialog, EmptyState, LoadError, selectClass } from "../owner-kit";
import { useLoad } from "../use-load";
import { BulkBar, checkboxClass, useSelection } from "./selection";
import { Missing, Removed } from "./sync-review";

const STATUS: Record<ArtistStatus, string> = { pending: "Sem escolha", allowed: "Liberados", blocked: "Bloqueados" };
const plain = (text: string) => text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
const day = (iso: string) => new Date(iso).toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" });

/** O token só existe aqui na hora em que é criado; a API guarda apenas o hash. */
function Token({ current, onChanged }: { current: RadioSync["token"]; onChanged: () => Promise<unknown> }) {
  const [token, setToken] = useState<string | null>(null);
  const [asking, setAsking] = useState<"new" | "revoke" | null>(null);
  const create = async () => {
    setToken((await createAgentToken()).token);
    await onChanged();
  };
  return (
    <section aria-label="Token do agente" className="space-y-3 rounded-lg border border-white/10 bg-roxo600 p-4 text-sm">
      <h2 className="font-medium">Agente da pasta</h2>
      <p className="max-w-prose text-muted-foreground">
        Roda no seu computador, na pasta da API: <code className="break-all">bun run radio:agent &quot;D:/Música&quot;</code>. Sem <code>--enviar</code>, só
        mostra o que faria; com <code>--agendar</code>, sincroniza sozinho de hora em hora.
      </p>
      {current && <p className="text-muted-foreground">Token criado em {day(current.createdAt)}. {current.usedAt ? `Último uso: ${day(current.usedAt)}.` : "Ainda não usado."}</p>}
      {token && (
        <div role="status" className="space-y-2 rounded-md border border-white/15 p-3">
          <p>Copie agora: ele não aparece de novo.</p>
          <code className="block break-all">{token}</code>
          <Button variant="outline" size="sm" onClick={() => navigator.clipboard.writeText(token).then(() => toast.success("Token copiado"), () => toast.error("Selecione e copie o token"))}>
            <Copy />Copiar
          </Button>
        </div>
      )}
      <div className="flex flex-wrap gap-2">
        <Button variant="outline" onClick={() => (current ? setAsking("new") : create().catch((error) => toast.error(errorMessage(error))))}>
          <KeyRound />{current ? "Trocar o token" : "Criar token"}
        </Button>
        {current && <Button variant="ghost" onClick={() => setAsking("revoke")}>Revogar</Button>}
      </div>
      <ConfirmDialog
        open={asking !== null} title={asking === "new" ? "Trocar o token" : "Revogar o token"} confirmLabel={asking === "new" ? "Trocar" : "Revogar"} onClose={() => setAsking(null)}
        onConfirm={async () => {
          if (asking === "new") return create();
          await revokeAgentToken();
          setToken(null);
          await onChanged();
        }}
      >
        O token atual deixa de funcionar na hora. As músicas já enviadas continuam na rádio.
      </ConfirmDialog>
    </section>
  );
}

/** Quem pode subir da pasta: sem escolha, só entra artista que já toca na rádio. */
export function SyncPanel({ onChanged }: { onChanged?: () => unknown }) {
  const { data, error, loading, reload } = useLoad(getRadioSync);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<ArtistStatus | "">("");
  const [saving, setSaving] = useState<string[]>([]);

  const save = async (rules: Parameters<typeof setRadioRules>[0]) => {
    try {
      await setRadioRules(rules);
      await reload();
      return true;
    } catch (reason) {
      toast.error(errorMessage(reason));
      return false;
    }
  };
  const artists = (data?.artists ?? []).filter(({ name, status }) => (!filter || status === filter) && plain(name).includes(plain(search.trim())));
  const selection = useSelection(artists.map(({ name }) => name));
  const decide = async (names: string[], allowed: boolean) => {
    setSaving(names);
    if (await save({ artists: names.map((name) => ({ name, allowed })) })) selection.clear();
    setSaving([]);
  };

  if (error) return <LoadError message={error} onRetry={reload} />;
  if (!data) return loading ? <Skeleton className="h-60 w-full" /> : null;

  const count = (status: ArtistStatus) => data.artists.filter((artist) => artist.status === status).length;

  return (
    <div className="space-y-6">
      <Missing songs={data.missing ?? []} onDecide={async (ids, action) => { await resolveMissing(ids, action); await reload(); onChanged?.(); }} />
      <Token current={data.token} onChanged={reload} />
      <p className="text-sm text-muted-foreground">
        {data.scannedAt ? `Pasta ${data.folder ?? ""} lida pela última vez em ${day(data.scannedAt)}. Depois de escolher, rode o agente de novo.` : "Rode o agente uma vez para os artistas da sua pasta aparecerem aqui."}
      </p>
      {data.artists.length > 0 && (
        <div className="flex flex-wrap items-center gap-3">
          <Input type="search" aria-label="Buscar artista" placeholder="Buscar artista" value={search} onChange={(event) => setSearch(event.target.value)} className="max-w-sm" />
          <select aria-label="Mostrar" value={filter} onChange={(event) => setFilter(event.target.value as ArtistStatus | "")} className={cn(selectClass, "w-auto")}>
            <option value="">Todos ({data.artists.length})</option>
            {Object.entries(STATUS).map(([status, label]) => <option key={status} value={status}>{label} ({count(status as ArtistStatus)})</option>)}
          </select>
        </div>
      )}
      {artists.length === 0 ? (
        <EmptyState icon={data.artists.length ? <SearchX /> : <Users />} title={data.artists.length ? "Nenhum artista aqui" : "Nenhum artista ainda"} />
      ) : (
        <>
        <BulkBar selection={selection}>
          <Button size="sm" variant="primary" disabled={saving.length > 0} onClick={() => decide(selection.selected, true)}><Check />Liberar selecionados</Button>
          <Button size="sm" variant="outline" disabled={saving.length > 0} onClick={() => decide(selection.selected, false)}><X />Bloquear selecionados</Button>
        </BulkBar>
        <ul className="divide-y divide-white/10 rounded-lg border border-white/10 bg-roxo600">
          {artists.map(({ name, inFolder, onRadio, status }) => (
            <li key={name} className="flex flex-wrap items-center gap-x-3 gap-y-2 px-3 py-2">
              <input type="checkbox" className={checkboxClass} checked={selection.has(name)} onChange={() => selection.toggle(name)} aria-label={`Selecionar ${name}`} />
              <div className="min-w-0 flex-1">
                <p className="break-words font-medium leading-snug">{name}</p>
                <p className="text-xs text-muted-foreground tabular-nums">{onRadio} na rádio · {inFolder} na pasta{status === "pending" && " · sem escolha, não sobe"}</p>
              </div>
              <div className="flex basis-full justify-end gap-2 sm:basis-auto">
                {([true, false] as const).map((allowed) => {
                  const chosen = status === (allowed ? "allowed" : "blocked");
                  return (
                    <Button
                      key={String(allowed)} size="sm" variant={chosen ? "primary" : "outline"} aria-pressed={chosen} disabled={saving.includes(name)}
                      aria-label={`${allowed ? "Liberar" : "Bloquear"} ${name}`}
                      onClick={() => decide([name], allowed)}
                    >
                      {allowed ? <Check /> : <X />}{allowed ? "Liberar" : "Bloquear"}
                    </Button>
                  );
                })}
              </div>
            </li>
          ))}
        </ul>
        </>
      )}
      <Removed songs={data.removed ?? []} onRestore={async (keys) => { await restoreRemoved(keys); await reload(); }} />
    </div>
  );
}
