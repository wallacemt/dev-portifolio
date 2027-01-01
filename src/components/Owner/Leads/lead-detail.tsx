"use client";

import { type ReactNode, type Ref, useState } from "react";
import { Archive, ArrowLeft, Check, CircleDot, MailWarning, MessageCircle, Reply, RotateCcw, ShieldAlert, ShieldCheck, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { ARCHIVE_REASONS, formatRange, LEAD_KIND, LEAD_STATUS, leadLabel, replyLinks } from "@/lib/leads";
import { cn } from "@/lib/utils";
import { deleteLead, resendLeadNotification, retainLead } from "@/services/leadsApi";
import type { Lead, LeadArchivedReason, LeadStatus } from "@/types/leads";
import { ConfirmDialog, IconButton, LoadError, selectClass } from "../owner-kit";

const NOTIFY = { pending: "Pendente", sent: "Enviado", failed: "Falhou" } as const;
const dateTime = (value: string | null) => (value ? new Date(value).toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" }) : null);
const date = (value: string) => new Date(value).toLocaleDateString("pt-BR");
const labels = (values: string[], other: string | null) =>
  [...values.filter((value) => !(value === "other" && other)).map(leadLabel), other].filter(Boolean).join(", ");

/** Só http(s) vira link: a URL veio de um formulário público. */
const ExternalUrl = ({ url }: { url: string }) =>
  /^https?:\/\//i.test(url) ? <a href={url} target="_blank" rel="noopener noreferrer nofollow" className="break-all underline underline-offset-4">{url}</a> : <>{url}</>;

function Section({ title, rows }: { title: string; rows: [string, ReactNode][] }) {
  const filled = rows.filter(([, value]) => value);
  if (!filled.length) return null;
  return (
    <section className="border-t border-border pt-4">
      <h3 className="mb-2 font-semibold">{title}</h3>
      <dl className="grid gap-x-4 gap-y-2 text-sm sm:grid-cols-[9rem_1fr]">
        {filled.map(([label, value]) => (
          <div key={label} className="contents">
            <dt className="text-muted-foreground">{label}</dt>
            <dd className="min-w-0 whitespace-pre-wrap break-words">{value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

function LeadSections({ lead }: { lead: Lead }) {
  return (
    <>
      <Section title="Contato" rows={[
        ["E-mail", lead.email], ["Telefone", lead.phone], ["Prefere", lead.preferredChannel && leadLabel(lead.preferredChannel)],
        ["Empresa", lead.company], ["Idioma", lead.language.toUpperCase()],
      ]} />
      <Section title={lead.kind === "project" ? "Pedido" : "Vaga"} rows={[
        ["Serviço", lead.serviceTitle], ["Outro serviço", lead.serviceOther],
        ["Vaga", lead.jobUrl && <ExternalUrl url={lead.jobUrl} />],
      ]} />
      <Section title="Detalhes do projeto" rows={[
        ["Estágio", lead.stage && leadLabel(lead.stage)], ["Prazo", lead.deadline && leadLabel(lead.deadline)],
        ["Orçamento", lead.budgetSnapshot ? formatRange(lead.budgetSnapshot, lead.budgetSnapshot.currency) : lead.budgetRange && leadLabel(lead.budgetRange)],
        ["Tecnologias", labels(lead.techs, lead.techsOther)], ["Integrações", labels(lead.integrations, lead.integrationsOther)],
        ["Infraestrutura", lead.hasInfra && leadLabel(lead.hasInfra)], ["Materiais", labels(lead.materials, null)],
        ["Link", lead.materialsUrl && <ExternalUrl url={lead.materialsUrl} />], ["Observações", lead.notes],
      ]} />
      <Section title="Registro" rows={[
        ["Recebido", dateTime(lead.createdAt)], ["Origem", leadLabel(lead.sourcePath)], ["Referência", lead.referrerOrigin],
        ["Campanha", [lead.utmSource, lead.utmMedium, lead.utmCampaign].filter(Boolean).join(" / ")],
        ["Antispam", lead.spamCheck === "passed" ? "Verificado" : "Não verificado (captcha indisponível no envio)"],
        ["Aviso por e-mail", `${NOTIFY[lead.notifyStatus]}${lead.notifyAttempts ? ` · ${lead.notifyAttempts} tentativa(s)` : ""}`],
        ["Erro do aviso", lead.notifyLastError], ["Confirmação", dateTime(lead.confirmationSentAt)],
        ["Visto", dateTime(lead.seenAt)], ["Respondido", dateTime(lead.repliedAt)], ["Arquivado", dateTime(lead.archivedAt)],
        ["Exclusão automática", `${date(lead.purgeAfter)}${lead.retainedUntil ? " (guardado por contrato)" : ""}`],
      ]} />
    </>
  );
}

export function LeadDetail({ lead, error, pending, onRetry, onClose, onStatus, mutate, onUpdate, headingRef }: {
  lead: Lead | null;
  error: string;
  pending: boolean;
  onRetry: () => void;
  onClose: () => void;
  onStatus: (status: LeadStatus, reason?: LeadArchivedReason) => void;
  mutate: (action: () => Promise<void>) => Promise<void>;
  onUpdate: (lead: Lead) => void;
  headingRef: Ref<HTMLHeadingElement>;
}) {
  const [deleting, setDeleting] = useState(false);
  const run = (action: () => Promise<void>, failure: string) => {
    void mutate(action).catch(() => toast.error(failure));
  };

  return (
    <article aria-labelledby="lead-reading-title" className="rr-mask min-w-0">
      <div role="group" aria-label="Ações do contato" className="flex items-center border-b border-border p-1 sm:gap-1 sm:p-2">
        <IconButton variant="ghost" className="lg:hidden" label="Voltar à lista" title="Voltar à lista" onClick={onClose}><ArrowLeft /></IconButton>
        {lead && <>
          {replyLinks(lead).map(({ channel, href }, index) => {
            const label = channel === "email" ? "Responder por e-mail" : "Responder no WhatsApp";
            const Icon = channel === "email" ? Reply : MessageCircle;
            const external = channel === "whatsapp" && { target: "_blank", rel: "noopener noreferrer" };
            return index === 0 ? (
              <Button key={channel} asChild className="min-h-11" variant="primary">
                <a href={href} aria-label={label} title={label} data-lead-reply="" {...external}><Icon />Responder</a>
              </Button>
            ) : (
              <IconButton key={channel} asChild variant="ghost" label={label} title={label}>
                <a href={href} {...external}><Icon /></a>
              </IconButton>
            );
          })}
          {lead.status !== "replied" && (
            <IconButton variant="ghost" label="Marcar como respondido" title="Marcar como respondido" disabled={pending} onClick={() => onStatus("replied")}><Check /></IconButton>
          )}
          {lead.status !== "new" && (
            <IconButton variant="ghost" label="Marcar como não lido" title="Marcar como não lido" disabled={pending} onClick={() => onStatus("new")}><CircleDot /></IconButton>
          )}
          {lead.status !== "archived" && (
            <IconButton variant="ghost" label="Arquivar" title="Arquivar" disabled={pending} onClick={() => onStatus("archived")}><Archive /></IconButton>
          )}
        </>}
      </div>
      <div className="space-y-5 p-4">
        <header className="space-y-3">
          <h2 id="lead-reading-title" ref={headingRef} tabIndex={-1} className="wrap-anywhere text-xl font-semibold">
            {lead ? lead.subject?.trim() || lead.serviceTitle || LEAD_KIND[lead.kind] : "Leitura"}
          </h2>
          {lead && <>
            <div className="flex items-start gap-3">
              <span aria-hidden="true" className="grid size-10 shrink-0 place-items-center rounded-full bg-white/10 font-semibold text-role-link">{[...lead.name.trim()][0]?.toUpperCase()}</span>
              <div className="min-w-0">
                <p className="wrap-anywhere font-medium">{lead.name}</p>
                <p className="wrap-anywhere text-sm text-muted-foreground">{lead.email}</p>
                <time dateTime={lead.createdAt} className="text-xs tabular-nums text-muted-foreground">{dateTime(lead.createdAt)}</time>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="secondary">{LEAD_KIND[lead.kind]}</Badge>
              <Badge variant="outline">{LEAD_STATUS[lead.status]}{lead.archivedReason && ` · ${ARCHIVE_REASONS[lead.archivedReason]}`}</Badge>
              {lead.spamCheck === "unverified" && <Badge variant="outline"><ShieldAlert />Não verificado</Badge>}
            </div>
          </>}
        </header>
        {error && <div className="[&_button]:min-h-11"><LoadError full={!lead} message={error} onRetry={onRetry} /></div>}
        {!lead && !error && <div className="flex justify-center py-10"><Spinner className="size-8" /></div>}
        {lead && <>
          <div className="max-w-prose space-y-3 whitespace-pre-wrap break-words text-base leading-relaxed">
            {lead.message || lead.description
              ? [lead.message, lead.description].map((text, index) => text && <p key={index}>{text}</p>)
              : <p className="text-sm text-muted-foreground">Sem mensagem escrita.</p>}
          </div>
          {lead.notifyStatus === "failed" && (
            <div role="status" className="flex flex-wrap items-center gap-3 rounded-lg border border-destructive/50 bg-destructive/10 p-3 text-sm">
              <MailWarning className="size-5 shrink-0" aria-hidden />
              <p className="min-w-0 flex-1">Um e-mail deste contato não saiu.{lead.notifyLastError && ` ${lead.notifyLastError}.`}</p>
              <Button variant="outline" className="min-h-11" disabled={pending} onClick={() => run(async () => {
                const { lead: updated } = await resendLeadNotification(lead.id);
                onUpdate(updated);
                if (updated.notifyStatus === "sent") toast.success("E-mails enviados");
                else toast.error("O envio falhou de novo.");
              }, "Não foi possível reenviar o aviso.")}>Reenviar</Button>
            </div>
          )}
          <details className="rounded-lg border border-border px-3">
            <summary className="min-h-11 cursor-pointer py-3 text-sm font-medium">Contato, orçamento e detalhes</summary>
            <div className="space-y-4 pb-3"><LeadSections lead={lead} /></div>
          </details>
          <div className="flex flex-wrap items-center gap-2 border-t border-border pt-4">
            {lead.status === "archived" ? (
              <Button variant="outline" className="min-h-11" disabled={pending} onClick={() => onStatus("seen")}><RotateCcw />Reabrir</Button>
            ) : (
              <label className="max-w-full">
                <span className="sr-only">Arquivar com motivo</span>
                <select className={cn(selectClass, "min-h-11")} value="" disabled={pending} onChange={(event) => onStatus("archived", event.target.value as LeadArchivedReason)}>
                  <option value="" disabled>Arquivar com motivo…</option>
                  {Object.entries(ARCHIVE_REASONS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                </select>
              </label>
            )}
            <Button variant="outline" className="min-h-11" disabled={pending} title="Fechou contrato? Guarda os dados por mais 12 meses." onClick={() => run(async () => {
              onUpdate((await retainLead(lead.id)).lead);
              toast.success("Dados guardados por mais 12 meses");
            }, "Não foi possível guardar os dados.")}><ShieldCheck />Guardar por 12 meses</Button>
            <Button variant="destructive" className="min-h-11" disabled={pending} onClick={() => setDeleting(true)}><Trash2 />Excluir</Button>
          </div>
          <ConfirmDialog
            open={deleting} title="Excluir contato" onClose={() => setDeleting(false)} buttonClassName="min-h-11"
            onConfirm={() => mutate(async () => {
              try {
                await deleteLead(lead.id);
              } catch {
                throw new Error("Não foi possível excluir o contato.");
              }
              toast.success("Contato excluído");
              onClose();
            })}
          >
            Os dados deste contato serão apagados. Não dá para desfazer.
          </ConfirmDialog>
        </>}
      </div>
    </article>
  );
}
