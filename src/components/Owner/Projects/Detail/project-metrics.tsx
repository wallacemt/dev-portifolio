"use client";

import { useCallback, useEffect, useRef } from "react";
import Link from "next/link";
import { ChartNoAxesCombined } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getProjectMetrics } from "@/services/projectInsights";
import { MetricsPanel, useMetrics } from "../../Dashboard/_components/metrics-panel";
import { EmptyState } from "../../owner-kit";

function Collected({ projectId, readAt }: { projectId: string; readAt: number | null }) {
  const metrics = useMetrics(useCallback((from: Date, to: Date) => getProjectMetrics(projectId, from, to), [projectId]));
  const { reload } = metrics;
  const seen = useRef(readAt);
  // "Atualizar" no topo da tela relê o projeto e, com ele, as métricas do período.
  useEffect(() => {
    if (seen.current === readAt) return;
    seen.current = readAt;
    void reload();
  }, [readAt, reload]);
  return <MetricsPanel metrics={metrics} />;
}

export function ProjectMetrics({ projectId, websiteId, configured, readAt }: { projectId: string; websiteId: string | null; configured: boolean; readAt: number | null }) {
  return (
    <Card className="owner-vidro">
      <CardHeader><CardTitle className="flex items-center gap-2"><ChartNoAxesCombined className="size-5" />Métricas</CardTitle></CardHeader>
      <CardContent>
        {configured && websiteId
          ? <Collected key={websiteId} projectId={projectId} readAt={readAt} />
          : <EmptyState icon={<ChartNoAxesCombined />} title="Ainda sem métricas"><Link href="?tab=configuracao" className="text-role-link underline">Configure o Umami do projeto</Link> para começar a coletar.</EmptyState>}
      </CardContent>
    </Card>
  );
}
