
import { DashboardContent } from "./_components/dashboard-content";
import { ANALYTICS_OFF, analyticsSummary, analyticsRealTime } from "@/services/analytics";
import { AnalyticsSummaryResponse, AnalyticsRealTimeResponse } from "@/types/analytics";

interface DashboardData {
  summary: AnalyticsSummaryResponse | null;
  realTime: AnalyticsRealTimeResponse | null;
  error: string | null;
  configured: boolean;
}

export async function Dashboard() {
  const data: DashboardData = { summary: null, realTime: null, error: null, configured: true };
  try {
    [data.summary, data.realTime] = await Promise.all([analyticsSummary(), analyticsRealTime()]);
  } catch (error) {
    if (error instanceof Error && error.message === ANALYTICS_OFF) data.configured = false;
    else {
      console.error("Error loading dashboard data:", error);
      data.error = error instanceof Error ? error.message : "Erro ao carregar dados";
    }
  }

  // A chave remonta a tela quando a configuração muda entre duas leituras.
  return <DashboardContent key={String(data.configured)} initialData={data} />;
}
