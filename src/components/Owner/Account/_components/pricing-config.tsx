"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { formatRange, limitsError, limitsToRanges, rangesToLimits } from "@/lib/leads";
import { markPricingReviewed, updatePricing } from "@/services/leadsApi";
import { errorMessage } from "@/services/ownerRequest";
import type { Currency, PricingResponse } from "@/types/leads";
import { Field, SubmitButton } from "../../owner-kit";
import { ProfileDialog } from "./profile-dialog";
import { ProfileValue, type ProfileEditorProps } from "./profile-section";

const CURRENCIES: [Currency, string][] = [["BRL", "Visitantes em português (R$)"], ["USD", "Demais idiomas (US$)"]];
const RANGES_HINT = "As faixas aparecem no formulário de contato.";
const SOURCES_HINT = "As fontes de preço ficam só no painel.";
const date = (value: string) => new Date(value).toLocaleDateString("pt-BR", { timeZone: "UTC" });

function Distribution({ data }: { data: PricingResponse }) {
  const stats = data.leadBudgetStats;
  const total = Object.values(stats).reduce((sum, value) => sum + value, 0);
  if (!total) return <p className="text-sm text-muted-foreground">Nenhum contato informou orçamento ainda.</p>;
  const rows = [...data.pricing.budgetRanges.BRL.map((range) => [range.key, formatRange(range, "BRL")] as const), ["unknown", "Não sabe"] as const];
  return (
    <ul className="owner-entry-list space-y-2 text-sm">
      {rows.map(([key, label]) => (
        <li key={key} className="grid grid-cols-[1fr_auto] gap-x-3">
          <span>{label}</span>
          <span className="tabular-nums">{stats[key]}</span>
          <span className="col-span-2 mt-1 h-1.5 overflow-hidden rounded-full bg-muted" aria-hidden>
            <span className="block h-full rounded-full bg-role-action" style={{ width: `${(stats[key] / total) * 100}%` }} />
          </span>
        </li>
      ))}
    </ul>
  );
}

export function PricingRead({ data }: { data: PricingResponse }) {
  return (
    <>
      <dl className="owner-entry-list grid gap-5 sm:grid-cols-2">
        {CURRENCIES.map(([currency, title]) => (
          <ProfileValue key={currency} label={title} hint={RANGES_HINT}>
            {data.pricing.budgetRanges[currency].length ? (
              <ul>
                {data.pricing.budgetRanges[currency].map((range) => <li key={range.key}>{formatRange(range, currency)}</li>)}
              </ul>
            ) : null}
          </ProfileValue>
        ))}
        <div className="sm:col-span-2">
          <ProfileValue label="Fontes da pesquisa" hint={SOURCES_HINT}>{data.pricing.sources.join("\n")}</ProfileValue>
        </div>
      </dl>
      <p className="flex flex-wrap items-center gap-2 border-t border-border pt-3 text-sm">
        Última revisão em {date(data.pricing.lastMarketReview)}, próxima em {date(data.pricing.nextReviewAt)}.
        {new Date(data.pricing.nextReviewAt) < new Date() && <Badge variant="destructive">Revisão atrasada</Badge>}
      </p>
      <div><h3 className="mb-2 text-sm font-medium">O que os contatos informaram</h3><Distribution data={data} /></div>
    </>
  );
}

export function PricingConfig({ data, onUpdate, onClose }: ProfileEditorProps & {
  data: PricingResponse; onUpdate: (data: PricingResponse) => void;
}) {
  const originalLimits = { BRL: rangesToLimits(data.pricing.budgetRanges.BRL), USD: rangesToLimits(data.pricing.budgetRanges.USD) };
  const originalSources = data.pricing.sources.join("\n");
  const [limits, setLimits] = useState(originalLimits);
  const [sources, setSources] = useState(originalSources);
  const [pending, setPending] = useState<"save" | "keep" | null>(null);
  const errors = { BRL: limitsError(limits.BRL), USD: limitsError(limits.USD) };
  const dirty = sources !== originalSources || CURRENCIES.some(([currency]) =>
    limits[currency].some((value, index) => value !== originalLimits[currency][index]),
  );

  const run = async (kind: "save" | "keep", action: () => Promise<PricingResponse>, message: string) => {
    if (pending) return;
    setPending(kind);
    try {
      onUpdate(await action());
      toast.success(message);
      onClose();
    } catch (reason) {
      toast.error(errorMessage(reason));
    } finally {
      setPending(null);
    }
  };

  const save = () => {
    if (errors.BRL || errors.USD) {
      toast.error("Revise os limites das faixas.");
      return;
    }
    if (!dirty) { onClose(); return; }
    void run("save", () => updatePricing(
      { BRL: limitsToRanges(limits.BRL), USD: limitsToRanges(limits.USD) },
      sources.split(/\s+/).filter(Boolean),
    ), "Orçamento atualizado");
  };

  return (
    <ProfileDialog title="Editar orçamento" description={RANGES_HINT} dirty={dirty} pending={pending !== null} onSubmit={save} onClose={onClose}>
      <div className="grid gap-6 md:grid-cols-2">
        {CURRENCIES.map(([currency, title]) => (
          <fieldset key={currency} className="space-y-3">
            <legend className="mb-2 font-medium">{title}</legend>
            <div className="grid grid-cols-3 gap-2">
              {limits[currency].map((value, index) => (
                <Field key={index} label={`${index + 1}º limite`} error={index === 0 ? errors[currency] || undefined : undefined}>
                  <Input
                    type="number" min={1} step={100} value={Number.isNaN(value) ? "" : value}
                    onChange={(event) => {
                      const next = event.currentTarget.valueAsNumber;
                      setLimits((current) => ({ ...current, [currency]: current[currency].map((item, i) => i === index ? next : item) }));
                    }}
                  />
                </Field>
              ))}
            </div>
            {!errors[currency] && (
              <ul className="text-sm text-muted-foreground">
                {limitsToRanges(limits[currency]).map((range) => <li key={range.key}>{formatRange(range, currency)}</li>)}
              </ul>
            )}
          </fieldset>
        ))}
      </div>
      <Field label="Fontes da pesquisa" hint={`${SOURCES_HINT} Um link por linha.`}>
        <Textarea rows={3} value={sources} onChange={(event) => setSources(event.target.value)} />
      </Field>
      <SubmitButton type="button" variant="outline" pending={pending === "keep"} disabled={dirty || pending !== null} onClick={() => run("keep", markPricingReviewed, "Revisão registrada")}>
        Registrar revisão sem mudar os valores
      </SubmitButton>
    </ProfileDialog>
  );
}
