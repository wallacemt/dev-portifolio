"use client";

import { type ReactNode, useCallback, useEffect, useState } from "react";
import { Archive, Check, Mail, MailWarning, MessageCircle, RotateCcw, ShieldAlert, ShieldCheck, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Spinner } from "@/components/ui/spinner";
import { ARCHIVE_REASONS, formatRange, LEAD_KIND, LEAD_STATUS, leadLabel, replyLinks } from "@/lib/leads";
import { deleteLead, getLead, resendLeadNotification, retainLead, updateLeadStatus } from "@/services/leadsApi";
import { errorMessage } from "@/services/ownerRequest";
import type { Lead, LeadArchivedReason, LeadStatus } from "@/types/leads";
import { ConfirmDialog, LoadError, selectClass } from "../owner-kit";
import { useLoad } from "../use-load";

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
    <section className="border-t border-white/10 pt-4">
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
        ["Serviço", lead.serviceTitle], ["Outro serviço", lead.serviceOther], ["Descrição", lead.description],
        ["Vaga", lead.jobUrl && <ExternalUrl url={lead.jobUrl} />], ["Mensagem", lead.message],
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

export function LeadDetail({ id, onClose, onChange }: { id: string; onClose: () => void; onChange: () => void }) {
  // Abrir um lead novo já o marca como visto.
  const load = useCallback(async () => {
    const lead = await getLead(id);
    return lead.status === "new" ? (await updateLeadStatus(id, "seen")).lead : lead;
  }, [id]);
  const { data: lead, setData, error, reload } = useLoad(load);
  const [pending, setPending] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const loaded = Boolean(lead);
  useEffect(() => { if (loaded) onChange(); }, [loaded]);

  const run = async (action: () => Promise<{ lead: Lead }>, message: string) => {
    setPending(true);
    try {
      setData((await action()).lead);
      toast.success(message);
      onChange();
    } catch (reason) {
      toast.error(errorMessage(reason));
    } finally {
      setPending(false);
    }
  };
  const resend = async () => {
    setPending(true);
    try {
      const { lead: updated } = await resendLeadNotification(id);
      setData(updated);
      if (updated.notifyStatus === "sent") toast.success("E-mails enviados");
      else toast.error("O envio falhou de novo", { description: updated.notifyLastError ?? undefined });
      onChange();
    } catch (reason) {
      toast.error(errorMessage(reason));
    } finally {
      setPending(false);
    }
  };
  const setStatus = (status: LeadStatus, message: string, reason?: LeadArchivedReason) => run(() => updateLeadStatus(id, status, reason), message);

  return (
    <Sheet open onOpenChange={(open) => { if (!open) onClose(); }}>
      <SheetContent className="w-full gap-0 bg-roxo600 sm:max-w-xl">
        <SheetHeader className="border-b border-white/10 pr-10">
          <SheetTitle className="break-words font-principal text-xl">{lead?.name ?? "Contato"}</SheetTitle>
          <SheetDescription asChild>
            <div className="flex flex-wrap items-center gap-2">
              {lead && <>
                <Badge variant="secondary">{LEAD_KIND[lead.kind]}</Badge>
                <Badge>{LEAD_STATUS[lead.status]}{lead.archivedReason && ` · ${ARCHIVE_REASONS[lead.archivedReason]}`}</Badge>
                {lead.spamCheck === "unverified" && <Badge variant="outline"><ShieldAlert />Não verificado</Badge>}
              </>}
            </div>
          </SheetDescription>
        </SheetHeader>

        <div className="flex-1 space-y-4 overflow-y-auto p-4">
          {error && <LoadError message={error} onRetry={reload} />}
          {!lead && !error && <div className="flex justify-center py-10"><Spinner className="size-8" /></div>}
          {lead && <>
            <div className="flex flex-wrap gap-2">
              {replyLinks(lead).map(({ channel, href }, index) => (
                <Button key={channel} asChild variant={index === 0 ? "primary" : "outline"}>
                  <a href={href} {...(channel === "whatsapp" && { target: "_blank", rel: "noopener noreferrer" })}>
                    {channel === "email" ? <Mail /> : <MessageCircle />}{channel === "email" ? "Responder por e-mail" : "Responder no WhatsApp"}
                  </a>
                </Button>
              ))}
              {lead.status !== "replied" && (
                <Button variant="outline" disabled={pending} onClick={() => setStatus("replied", "Marcado como respondido")}><Check />Já respondi</Button>
              )}
            </div>
            {lead.notifyStatus === "failed" && (
              <div role="status" className="flex flex-wrap items-center gap-3 rounded-lg border border-red-400/40 bg-red-500/10 p-3 text-sm">
                <MailWarning className="size-5 shrink-0" aria-hidden />
                <p className="min-w-0 flex-1">Um e-mail deste contato não saiu.{lead.notifyLastError && ` ${lead.notifyLastError}.`}</p>
                <Button variant="outline" size="sm" disabled={pending} onClick={resend}>Reenviar</Button>
              </div>
            )}
            <LeadSections lead={lead} />
          </>}
        </div>

        {lead && (
          <div className="flex flex-wrap items-center gap-2 border-t border-white/10 p-4">
            {lead.status === "archived" ? (
              <Button variant="outline" size="sm" disabled={pending} onClick={() => setStatus("seen", "Contato reaberto")}><RotateCcw />Reabrir</Button>
            ) : (
              <label className="flex items-center gap-2 text-sm">
                <Archive className="size-4 shrink-0" aria-hidden /><span className="sr-only">Arquivar com motivo</span>
                <select className={selectClass} value="" disabled={pending} onChange={(event) => setStatus("archived", "Contato arquivado", event.target.value as LeadArchivedReason)}>
                  <option value="" disabled>Arquivar…</option>
                  {Object.entries(ARCHIVE_REASONS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                </select>
              </label>
            )}
            <Button variant="outline" size="sm" disabled={pending} title="Fechou contrato? Guarda os dados por mais 12 meses." onClick={() => run(() => retainLead(id), "Dados guardados por mais 12 meses")}>
              <ShieldCheck />Guardar por 12 meses
            </Button>
            <Button variant="destructive" size="sm" className="ml-auto" disabled={pending} onClick={() => setDeleting(true)}><Trash2 />Excluir</Button>
          </div>
        )}
        <ConfirmDialog
          open={deleting} title="Excluir contato" onClose={() => setDeleting(false)}
          onConfirm={async () => { await deleteLead(id); toast.success("Contato excluído"); onChange(); onClose(); }}
        >
          Os dados de {lead?.name} serão apagados. Não dá para desfazer.
        </ConfirmDialog>
      </SheetContent>
    </Sheet>
  );
}
