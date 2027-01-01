import { EmptyState } from "../../owner-kit";

export function AnalyticsOff() {
  return (
    <EmptyState figure="nao-configurado" title="Analytics ainda não configurado">
      Para contar as visitas, defina <code className="break-all">UMAMI_API_URL</code>, <code className="break-all">UMAMI_API_KEY</code> e <code className="break-all">UMAMI_WEBSITE_ID</code> na API.
    </EmptyState>
  );
}
