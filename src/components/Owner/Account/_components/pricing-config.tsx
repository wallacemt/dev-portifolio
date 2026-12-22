"use client";

import { useEffect, useState } from "react";
import { Wallet } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { formatRange, limitsError, limitsToRanges, rangesToLimits } from "@/lib/leads";
import { getPricing, markPricingReviewed, updatePricing } from "@/services/leadsApi";
import { errorMessage } from "@/services/ownerRequest";
import type { Currency, PricingResponse } from "@/types/leads";
import { Field, LoadError, SubmitButton } from "../../owner-kit";
import { useLoad } from "../../use-load";

const CURRENCIES: [Currency, string][] = [["BRL", "Visitantes em português (R$)"], ["USD", "Demais idiomas (US$)"]];
const date = (value: string) => new Date(value).toLocaleDateString("pt-BR", { timeZone: "UTC" });

function Distribution({ data }: { data: PricingResponse }) {
  const stats = data.leadBudgetStats;
  const total = Object.values(stats).reduce((sum, value) => sum + value, 0);
  if (!total) return <p className="text-sm text-muted-foreground">Nenhum contato informou orçamento ainda.</p>;
  const rows = [...data.pricing.budgetRanges.BRL.map((range) => [range.key, formatRange(range, "BRL")] as const), ["unknown", "Não sabe"] as const];
  return (
    <ul className="space-y-2 text-sm">
      {rows.map(([key, label], index) => (
        <li key={key} className="grid grid-cols-[1fr_auto] gap-x-3">
          <span>{index < 4 && <span className="text-muted-foreground">Faixa {index + 1} · </span>}{label}</span>
          <span className="tabular-nums">{stats[key]}</span>
          <span className="col-span-2 mt-1 h-1.5 overflow-hidden rounded-full bg-white/10" aria-hidden>
            <span className="block h-full rounded-full bg-role-action" style={{ width: `${(stats[key] / total) * 100}%` }} />
          </span>
        </li>
      ))}
    </ul>
  );
}

export function PricingConfig() {
  const { data, setData, error, reload } = useLoad(getPricing);
  const [limits, setLimits] = useState<Record<Currency, number[]>>({ BRL: [], USD: [] });
  const [sources, setSources] = useState("");
  const [pending, setPending] = useState<"save" | "keep" | null>(null);

  useEffect(() => {
    if (!data) return;
    setLimits({ BRL: rangesToLimits(data.pricing.budgetRanges.BRL), USD: rangesToLimits(data.pricing.budgetRanges.USD) });
    setSources(data.pricing.sources.join("\n"));
  }, [data]);

  const errors = { BRL: limitsError(limits.BRL), USD: limitsError(limits.USD) };
  const run = async (kind: "save" | "keep", action: () => Promise<PricingResponse>, message: string) => {
    setPending(kind);
    try {
      setData(await action());
      toast.success(message);
    } catch (reason) {
      toast.error(errorMessage(reason));
    } finally {
      setPending(null);
    }
  };
  const save = () => run("save", () => updatePricing(
    { BRL: limitsToRanges(limits.BRL), USD: limitsToRanges(limits.USD) },
    sources.split(/\s+/).filter(Boolean),
  ), "Faixas salvas");

  return (
    <Card className="max-w-4xl bg-roxo600">
      <CardHeader>
        <CardTitle className="flex items-center gap-2"><Wallet className="size-5" />Orçamento</CardTitle>
        <CardDescription>Faixas oferecidas no formulário de contato.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {error && <LoadError message={error} onRetry={reload} />}
        {!data && !error && <Skeleton className="h-40 w-full" />}
        {data && <>
          <p className="flex flex-wrap items-center gap-2 text-sm">
            Última revisão em {date(data.pricing.lastMarketReview)}, próxima em {date(data.pricing.nextReviewAt)}.
            {new Date(data.pricing.nextReviewAt) < new Date() && <Badge variant="destructive">Revisão atrasada</Badge>}
          </p>
          <div className="grid gap-6 md:grid-cols-2">
            {CURRENCIES.map(([currency, title]) => (
              <fieldset key={currency} className="space-y-3">
                <legend className="mb-2 font-medium">{title}</legend>
                <div className="grid grid-cols-3 gap-2">
                  {limits[currency].map((value, index) => (
                    <Field key={index} label={`${index + 1}º limite`}>
                      <Input
                        type="number" min={1} step={100} value={Number.isNaN(value) ? "" : value} aria-invalid={!!errors[currency]}
                        onChange={(event) => setLimits((current) => ({ ...current, [currency]: current[currency].map((item, i) => (i === index ? event.target.valueAsNumber : item)) }))}
                      />
                    </Field>
                  ))}
                </div>
                {errors[currency] ? <p role="alert" className="text-sm text-red-400">{errors[currency]}</p> : (
                  <ul className="text-sm text-muted-foreground">
                    {limits[currency].length === 3 && limitsToRanges(limits[currency]).map((range) => <li key={range.key}>{formatRange(range, currency)}</li>)}
                  </ul>
                )}
              </fieldset>
            ))}
          </div>
          <Field label="Fontes da pesquisa" hint="Um link por linha"><Textarea rows={3} value={sources} onChange={(event) => setSources(event.target.value)} /></Field>
          <div><h3 className="mb-2 text-sm font-medium">O que os contatos informaram</h3><Distribution data={data} /></div>
          <div className="sticky bottom-0 z-10 -mx-6 -mb-6 flex flex-wrap justify-end gap-2 rounded-b-xl border-t border-white/10 bg-roxo600 px-6 py-3">
            <SubmitButton variant="outline" pending={pending === "keep"} disabled={!!pending} onClick={() => run("keep", markPricingReviewed, "Revisão registrada")}>Mantive os valores</SubmitButton>
            <SubmitButton variant="primary" pending={pending === "save"} disabled={!!pending || !!errors.BRL || !!errors.USD} onClick={save}>Salvar faixas</SubmitButton>
          </div>
        </>}
      </CardContent>
    </Card>
  );
}
