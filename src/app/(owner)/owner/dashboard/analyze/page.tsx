import { AnalyzeDetail } from "@/components/Owner/Dashboard/_components/analyze-detail";
import { ANALYTICS_OFF, analyticsRealTime } from "@/services/analytics";

export default async function AnalyzePage() {
  // Conferido no servidor: sem Umami, o navegador não chega a pedir as métricas.
  const configured = await analyticsRealTime().then(
    () => true,
    (error) => !(error instanceof Error && error.message === ANALYTICS_OFF),
  );
  return <AnalyzeDetail configured={configured} checkedAt={Date.now()} />;
}
