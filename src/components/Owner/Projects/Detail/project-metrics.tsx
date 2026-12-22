"use client";

import { useCallback, useState } from "react";
import { subDays } from "date-fns";
import { ChartNoAxesCombined } from "lucide-react";
import type { DateRange } from "react-day-picker";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DateRangePicker } from "@/components/ui/date-range-picker";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { getProjectMetrics } from "@/services/projectInsights";
import type { AnalyticsResponse } from "@/types/analytics";
import { AnalyticsTrendChart } from "../../Dashboard/_components/analytics-trend-chart";
import { EmptyState, LoadError } from "../../owner-kit";
import { useLoad } from "../../use-load";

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
    ["Visitas", number(overview.totalVisitors)], ["Visitantes únicos", number(overview.uniqueVisitors)], ["Páginas vistas", number(overview.pageViews)],
    ["Rejeição", `${overview.bounceRate.toFixed(1)}%`], ["Tempo médio", duration(overview.avgTimeSpent)],
  ];
  const devices = ([["Computador", device.desktop], ["Celular", device.mobile], ["Tablet", device.tablet]] as [string, number][]).filter(([, value]) => value > 0);
  return (
    <div className={cn("space-y-6", loading && "opacity-60")} aria-busy={loading}>
      <dl className="grid grid-cols-2 gap-3 md:grid-cols-5">
        {tiles.map(([label, value]) => (
          <div key={label} className="flex flex-col-reverse rounded-md bg-roxo700/50 p-3">
            <dt className="text-sm text-muted-foreground">{label}</dt><dd className="text-2xl font-bold tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>
      <AnalyticsTrendChart dailyStats={data.dailyStats} isLoading={false} />
      <div className="grid gap-6 md:grid-cols-3">
        <Ranking title="Páginas" rows={data.topPages.map(({ page, views }) => [page, views])} />
        <Ranking title="Países" rows={data.topCountries.map(({ country, visitors }) => [country, visitors])} />
        <Ranking title="Dispositivos" rows={devices} />
      </div>
    </div>
  );
}

function Metrics({ projectId }: { projectId: string }) {
  const [range, setRange] = useState<DateRange>(() => ({ from: subDays(new Date(), 30), to: new Date() }));
  const load = useCallback(() => getProjectMetrics(projectId, range.from as Date, range.to as Date), [projectId, range]);
  const { data, error, loading, reload } = useLoad(load);
  return (
    <div className="space-y-4">
      <DateRangePicker className="w-fit" value={range} maxDays={365} onChange={(next) => { if (next?.from && next.to) setRange(next); }} />
      {error && <LoadError message={error} onRetry={reload} />}
      {!data && loading && <Skeleton className="h-80 w-full" />}
      {data && !error && <MetricsBody data={data} loading={loading} />}
    </div>
  );
}

export function ProjectMetrics({ projectId, websiteId, configured }: { projectId: string; websiteId: string | null; configured: boolean }) {
  return (
    <Card className="bg-roxo600">
      <CardHeader><CardTitle className="flex items-center gap-2"><ChartNoAxesCombined className="size-5" />Métricas</CardTitle></CardHeader>
      <CardContent>
        {configured && websiteId
          ? <Metrics key={websiteId} projectId={projectId} />
          : <EmptyState icon={<ChartNoAxesCombined />} title="Ainda sem métricas">Configure o Umami do projeto logo abaixo para começar a coletar.</EmptyState>}
      </CardContent>
    </Card>
  );
}
