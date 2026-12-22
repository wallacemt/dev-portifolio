"use client";

import { useState } from "react";
import Link from "next/link";
import { subDays } from "date-fns";
import { ChartNoAxesCombined, LayoutDashboard, RefreshCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { LiveBadge } from "@/components/ui/live-badge";
import { useAnalyticsStream } from "@/hooks/useAnalyticsStream";
import { analyticsDashboard, analyticsSummary } from "@/services/analytics";
import { errorMessage } from "@/services/ownerRequest";
import type { AnalyticsRealTimeResponse, AnalyticsSummaryResponse } from "@/types/analytics";
import { LoadError, OwnerPage } from "../../owner-kit";
import { useLoad } from "../../use-load";
import { AnalyticsTrendChart } from "./analytics-trend-chart";
import { AttentionList } from "./attention-list";
import { VisitorTiles } from "./visitor-tiles";

interface DashboardData {
  summary: AnalyticsSummaryResponse | null;
  realTime: AnalyticsRealTimeResponse | null;
  error: string | null;
}

const CHART_DAYS = 30;
const loadTrend = () => analyticsDashboard(subDays(new Date(), CHART_DAYS), new Date());

export const DashboardContent = ({ initialData }: { initialData: DashboardData }) => {
  const [summary, setSummary] = useState(initialData.summary);
  const [error, setError] = useState(initialData.error);
  const [refreshing, setRefreshing] = useState(false);
  const { data: streamData, status, refresh } = useAnalyticsStream();
  const trend = useLoad(loadTrend);

  const refreshData = async () => {
    setRefreshing(true);
    try {
      await Promise.all([analyticsSummary().then(setSummary), refresh(), trend.reload()]);
      setError(null);
    } catch (reason) {
      setError(errorMessage(reason));
    } finally {
      setRefreshing(false);
    }
  };

  return (
    <OwnerPage
      title="Dashboard" icon={<LayoutDashboard className="size-6" />} description="O que precisa de você e como o portfólio está indo."
      actions={<>
        <LiveBadge status={status} />
        {status !== "live" && <Button variant="outline" onClick={refreshData} disabled={refreshing}><RefreshCcw className={refreshing ? "animate-spin" : ""} />Atualizar</Button>}
        <Button asChild variant="outline"><Link href="/owner/dashboard/analyze"><ChartNoAxesCombined />Análise detalhada</Link></Button>
      </>}
    >
      <div className="space-y-8">
        <AttentionList />
        <section aria-labelledby="visitors" className="space-y-3">
          <h2 id="visitors" className="text-lg font-semibold">Visitantes</h2>
          {error ? <LoadError message={error} onRetry={refreshData} /> : (
            <>
              <VisitorTiles summary={summary} realTime={streamData ?? initialData.realTime} />
              {trend.error
                ? <LoadError message={trend.error} onRetry={trend.reload} />
                : <AnalyticsTrendChart dailyStats={trend.data?.dailyStats} isLoading={!trend.data} />}
            </>
          )}
        </section>
      </div>
    </OwnerPage>
  );
};
