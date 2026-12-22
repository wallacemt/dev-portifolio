"use client";

import { useCallback } from "react";
import Link from "next/link";
import { ChartNoAxesCombined } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getProjectMetrics } from "@/services/projectInsights";
import { MetricsPanel } from "../../Dashboard/_components/metrics-panel";
import { EmptyState } from "../../owner-kit";

export function ProjectMetrics({ projectId, websiteId, configured }: { projectId: string; websiteId: string | null; configured: boolean }) {
  const fetchMetrics = useCallback((from: Date, to: Date) => getProjectMetrics(projectId, from, to), [projectId]);
  return (
    <Card className="bg-roxo600">
      <CardHeader><CardTitle className="flex items-center gap-2"><ChartNoAxesCombined className="size-5" />Métricas</CardTitle></CardHeader>
      <CardContent>
        {configured && websiteId
          ? <MetricsPanel key={websiteId} fetchMetrics={fetchMetrics} />
          : <EmptyState icon={<ChartNoAxesCombined />} title="Ainda sem métricas"><Link href="?tab=configuracao" className="text-role-link underline">Configure o Umami do projeto</Link> para começar a coletar.</EmptyState>}
      </CardContent>
    </Card>
  );
}
