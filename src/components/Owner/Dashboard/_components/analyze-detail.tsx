"use client";

import { ChartNoAxesCombined } from "lucide-react";
import { analyticsDashboard } from "@/services/analytics";
import { OwnerPage } from "../../owner-kit";
import { MetricsPanel } from "./metrics-panel";

export const AnalyzeDetail = () => (
  <OwnerPage title="Análise detalhada" icon={<ChartNoAxesCombined className="size-6" />} description="Métricas do portfólio no período escolhido.">
    <MetricsPanel fetchMetrics={analyticsDashboard} />
  </OwnerPage>
);
