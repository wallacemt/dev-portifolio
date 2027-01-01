"use client";

import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from "recharts";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { type ChartConfig, ChartContainer, ChartLegend, ChartLegendContent, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import { Skeleton } from "@/components/ui/skeleton";
import type { AnalyticsResponse } from "@/types/analytics";

const chartConfig = {
  pageViews: { label: "Visualizações", color: "var(--chart-2)" },
  totalVisitors: { label: "Visitas", color: "var(--textura-roxo-1-1-hex)" },
} satisfies ChartConfig;

const day = (value: string, options: Intl.DateTimeFormatOptions) => new Date(value).toLocaleDateString("pt-BR", { day: "numeric", timeZone: "UTC", ...options });

export function AnalyticsTrendChart({ dailyStats, isLoading }: { dailyStats: AnalyticsResponse["dailyStats"] | undefined; isLoading: boolean }) {
  return (
    <Card className="owner-vidro">
      <CardHeader>
        <CardTitle>Tendência do período</CardTitle>
        <CardDescription>Visitas e visualizações por dia</CardDescription>
      </CardHeader>
      <CardContent className="px-2 sm:px-6">
        {isLoading && <Skeleton className="h-[250px] w-full" />}
        {!isLoading && !dailyStats?.length && <p className="py-4 text-center text-muted-foreground">Sem visitas no período.</p>}
        {!isLoading && !!dailyStats?.length && (
          <ChartContainer config={chartConfig} className="aspect-auto h-[250px] w-full">
            <AreaChart data={dailyStats} margin={{ left: 0, right: 8 }}>
              <CartesianGrid vertical={false} />
              <XAxis dataKey="date" tickLine={false} axisLine={false} tickMargin={8} minTickGap={32} tickFormatter={(value) => day(value, { month: "short" })} />
              <YAxis width={44} tickLine={false} axisLine={false} allowDecimals={false} tickFormatter={(value: number) => value.toLocaleString("pt-BR")} />
              <ChartTooltip content={<ChartTooltipContent indicator="dot" labelFormatter={(value) => day(String(value), { month: "long", year: "numeric" })} />} />
              <ChartLegend content={<ChartLegendContent />} />
              {(["pageViews", "totalVisitors"] as const).map((key) => (
                <Area key={key} dataKey={key} type="monotone" fill={`var(--color-${key})`} fillOpacity={0.15} stroke={`var(--color-${key})`} strokeWidth={2} />
              ))}
            </AreaChart>
          </ChartContainer>
        )}
      </CardContent>
    </Card>
  );
}
