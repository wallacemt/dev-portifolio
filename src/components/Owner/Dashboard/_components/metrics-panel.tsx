"use client";

import { useCallback, useState } from "react";
import { subDays } from "date-fns";
import type { DateRange } from "react-day-picker";
import { DateRangePicker } from "@/components/ui/date-range-picker";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import type { AnalyticsResponse } from "@/types/analytics";
import { LoadError } from "../../owner-kit";
import { useLoad } from "../../use-load";
import { AnalyticsTrendChart } from "./analytics-trend-chart";

const number = (value: number) => value.toLocaleString("pt-BR");
const duration = (seconds: number) => `${Math.floor(seconds / 60)}m ${Math.round(seconds % 60)}s`;

function Ranking({ title, rows }: { title: string; rows: [string, number][] }) {
  const max = Math.max(1, ...rows.map(([, value]) => value));
  return (
    <div>
      <h3 className="mb-2 text-sm font-medium">{title}</h3>
      {rows.length === 0 ? <p className="text-sm text-muted-foreground">Sem dados no período.</p> : (
        <ul className="space-y-2 text-sm">
          {rows.slice(0, 5).map(([label, value]) => (
            <li key={label} className="grid grid-cols-[1fr_auto] gap-x-3">
              <span className="truncate" title={label}>{label}</span><span className="tabular-nums">{number(value)}</span>
              <span className="col-span-2 mt-1 h-1 overflow-hidden rounded-full bg-white/10" aria-hidden>
                <span className="block h-full rounded-full bg-role-action" style={{ width: `${(value / max) * 100}%` }} />
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function MetricsBody({ data, loading }: { data: AnalyticsResponse; loading: boolean }) {
  const { overview, deviceBreakdown: device } = data;
  const tiles: [string, string][] = [
    ["Visitantes únicos", number(overview.uniqueVisitors)], ["Páginas vistas", number(overview.pageViews)],
    ["Rejeição", `${overview.bounceRate.toFixed(1)}%`], ["Tempo médio", duration(overview.avgTimeSpent)],
  ];
  const devices = ([["Computador", device.desktop], ["Celular", device.mobile], ["Tablet", device.tablet]] as [string, number][]).filter(([, value]) => value > 0);
  return (
    <div className={cn("space-y-6", loading && "opacity-60")} aria-busy={loading}>
      <dl className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {tiles.map(([label, value]) => (
          <div key={label} className="flex flex-col-reverse rounded-md owner-vidro-leve p-3">
            <dt className="text-sm text-muted-foreground">{label}</dt><dd className="text-2xl font-bold tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>
      <AnalyticsTrendChart dailyStats={data.dailyStats} isLoading={false} />
      <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
        <Ranking title="Páginas" rows={data.topPages.map(({ page, views }) => [page, views])} />
        <Ranking title="Países" rows={data.topCountries.map(({ country, visitors }) => [country, visitors])} />
        <Ranking title="Dispositivos" rows={devices} />
        <Ranking title="Navegadores" rows={data.topBrowsers.map(({ browser, visitors }) => [browser, visitors])} />
      </div>
    </div>
  );
}

/** Métricas de um período: do portfólio ou de um projeto. `fetchMetrics` precisa ser estável. */
export function useMetrics(fetchMetrics: (from: Date, to: Date) => Promise<AnalyticsResponse>) {
  const [range, setRange] = useState<DateRange>(() => ({ from: subDays(new Date(), 30), to: new Date() }));
  const load = useCallback(() => fetchMetrics(range.from as Date, range.to as Date), [fetchMetrics, range]);
  return { range, setRange, ...useLoad(load) };
}

export function MetricsPanel({ metrics }: { metrics: ReturnType<typeof useMetrics> }) {
  const { range, setRange, data, error, loading, reload } = metrics;
  return (
    <div className="space-y-4">
      <DateRangePicker className="w-fit" value={range} maxDays={365} onChange={(next) => { if (next?.from && next.to) setRange(next); }} />
      {error && <LoadError full={!data} message={error} onRetry={reload} />}
      {!data && loading && <Skeleton className="h-80 w-full" />}
      {data && !error && <MetricsBody data={data} loading={loading} />}
    </div>
  );
}
