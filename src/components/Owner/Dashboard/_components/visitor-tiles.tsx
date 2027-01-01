import { AnimatedNumber } from "@/components/ui/animated-number";
import type { AnalyticsRealTimeResponse, AnalyticsSummaryResponse } from "@/types/analytics";

function Tile({ label, value, children }: { label: string; value: number | undefined; children?: React.ReactNode }) {
  return (
    <div className="min-w-0 rounded-lg border border-white/10 owner-vidro p-4">
      <p className="text-sm text-muted-foreground">{label}</p>
      <p className="my-1 text-3xl font-semibold tabular-nums">{value === undefined ? "–" : <AnimatedNumber value={value} />}</p>
      <div className="text-xs text-muted-foreground">{children}</div>
    </div>
  );
}

export function VisitorTiles({ summary, realTime }: { summary: AnalyticsSummaryResponse | null; realTime: AnalyticsRealTimeResponse | null }) {
  const change = Math.round(summary?.today.change ?? 0);
  const [topPage] = realTime?.topActivePages ?? [];
  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      <Tile label="Online agora" value={realTime?.activeVisitors}><span className="block truncate">{topPage ? `Mais vista: ${topPage.page}` : "Nenhuma página aberta"}</span></Tile>
      <Tile label="Visitantes hoje" value={summary?.today.visitors}>
        {summary && <span className={change > 0 ? "text-green-400" : change < 0 ? "text-red-400" : ""}>{change > 0 && "+"}{change}% que ontem</span>}
      </Tile>
      <Tile label="Nesta semana" value={summary?.week.visitors}>Visitantes únicos</Tile>
      <Tile label="Neste mês" value={summary?.month.visitors}>Visitantes únicos</Tile>
    </div>
  );
}
