"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { analyticsDashboard } from "@/services/analytics";
import { OwnerPage } from "../../owner-kit";
import { AnalyticsOff } from "./analytics-off";
import { MetricsPanel, useMetrics } from "./metrics-panel";

const PAGE = {
  title: "Análise detalhada",
  description: "Métricas do portfólio no período escolhido.",
  help: <p>Visitas do portfólio no período escolhido, contadas pelo Umami. Só você vê: nada desta tela aparece no site.</p>,
};

function Metrics() {
  const metrics = useMetrics(analyticsDashboard);
  return (
    <OwnerPage {...PAGE} onRefresh={metrics.reload} refreshing={metrics.loading || metrics.refreshing} updatedAt={metrics.updatedAt}>
      <div className="owner-vidro rounded-xl border p-3 sm:p-4"><MetricsPanel metrics={metrics} /></div>
    </OwnerPage>
  );
}

function Unconfigured({ checkedAt }: { checkedAt: number }) {
  const router = useRouter();
  // Só no navegador: o horário formatado no servidor sairia no fuso dele.
  const [readAt, setReadAt] = useState<number | null>(null);
  useEffect(() => setReadAt(checkedAt), [checkedAt]);
  return (
    <OwnerPage {...PAGE} onRefresh={() => router.refresh()} updatedAt={readAt}>
      <AnalyticsOff />
    </OwnerPage>
  );
}

export const AnalyzeDetail = ({ configured, checkedAt }: { configured: boolean; checkedAt: number }) =>
  configured ? <Metrics /> : <Unconfigured checkedAt={checkedAt} />;
