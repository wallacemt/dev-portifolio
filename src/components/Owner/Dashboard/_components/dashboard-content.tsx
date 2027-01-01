"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { subDays } from "date-fns";
import { ChartNoAxesCombined } from "lucide-react";
import { Button } from "@/components/ui/button";
import { LiveBadge } from "@/components/ui/live-badge";
import { useAnalyticsStream } from "@/hooks/useAnalyticsStream";
import { getAdminOverview } from "@/services/ownerApi";
import { analyticsDashboard, analyticsSummary } from "@/services/analytics";
import { errorMessage } from "@/services/ownerRequest";
import type { AnalyticsRealTimeResponse, AnalyticsSummaryResponse } from "@/types/analytics";
import { useNotifications } from "../../Notifications/notifications-context";
import { LoadError, OwnerPage } from "../../owner-kit";
import { useLoad } from "../../use-load";
import { AnalyticsOff } from "./analytics-off";
import { AnalyticsTrendChart } from "./analytics-trend-chart";
import { AttentionList } from "./attention-list";
import { VisitorTiles } from "./visitor-tiles";

interface DashboardData {
  summary: AnalyticsSummaryResponse | null;
  realTime: AnalyticsRealTimeResponse | null;
  error: string | null;
  configured: boolean;
}

const CHART_DAYS = 30;
const loadTrend = () => analyticsDashboard(subDays(new Date(), CHART_DAYS), new Date());
const skipTrend = () => Promise.resolve(null);

export const DashboardContent = ({ initialData }: { initialData: DashboardData }) => {
  const { configured } = initialData;
  const router = useRouter();
  const [summary, setSummary] = useState(initialData.summary);
  const [error, setError] = useState(initialData.error);
  const { data: streamData, status, refresh } = useAnalyticsStream(configured);
  const trend = useLoad(configured ? loadTrend : skipTrend);
  const overview = useLoad(getAdminOverview);
  const { reload: reloadNotices } = useNotifications();

  const refreshVisitors = async () => {
    // Sem configuração, quem confere de novo é o servidor, sem erro no navegador.
    if (!configured) return router.refresh();
    try {
      await Promise.all([analyticsSummary().then(setSummary), refresh(), trend.reload()]);
      setError(null);
    } catch (reason) {
      setError(errorMessage(reason));
    }
  };
  const refreshData = () => Promise.all([refreshVisitors(), overview.reload(), reloadNotices()]);

  return (
    <OwnerPage
      title="Dashboard" description="O que precisa de você e como o portfólio está indo."
      onRefresh={refreshData} refreshing={overview.refreshing} updatedAt={overview.updatedAt}
      help={<p>Resume o que está pendente no cadastro e quantas pessoas visitaram o portfólio. Só você vê: nada desta tela aparece no site.</p>}
      actions={<Button asChild variant="outline"><Link href="/owner/dashboard/analyze" aria-label="Análise detalhada" title="Análise detalhada"><ChartNoAxesCombined />Análise detalhada</Link></Button>}
    >
      <div className="space-y-8">
        <AttentionList overview={overview} />
        <section aria-labelledby="visitors" className="owner-vidro space-y-3 rounded-xl border p-3 sm:p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 id="visitors" className="text-lg font-semibold">Visitantes</h2>
            {configured && !error && <LiveBadge status={status} />}
          </div>
          {!configured ? <AnalyticsOff /> : error ? <LoadError full message={error} onRetry={refreshVisitors} /> : (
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
