import type { RadioUsage } from "@/services/radioApi";

export function size(bytes: number): string {
  if (bytes < 1024 ** 2) return `${Math.round(bytes / 1024)} KB`;
  const giga = bytes >= 1024 ** 3;
  return `${(bytes / 1024 ** (giga ? 3 : 2)).toLocaleString("pt-BR", { maximumFractionDigits: giga ? 2 : 1 })} ${giga ? "GB" : "MB"}`;
}

/** O que a rádio gasta na VPS: espaço dos trechos e o áudio enviado aos ouvintes. */
export function Usage({ usage, tracks }: { usage: RadioUsage; tracks: number }) {
  const items = [
    { label: "Armazenamento", value: size(usage.storedBytes), note: `${tracks} ${tracks === 1 ? "trecho" : "trechos"}` },
    { label: "Tráfego agora", value: `${size(usage.nowBytesPerSecond)}/s`, note: "para quem está ouvindo" },
    { label: "Tráfego hoje", value: size(usage.todayBytes), note: "só o áudio da rádio" },
    { label: "Tráfego no mês", value: size(usage.monthBytes), note: "desde o dia 1" },
  ];
  return (
    <section aria-label="Consumo">
      <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-white/10 bg-white/10 lg:grid-cols-4">
        {items.map(({ label, value, note }) => (
          <div key={label} className="bg-roxo600 p-4">
            <dt className="text-xs text-muted-foreground">{label}</dt>
            <dd className="text-xl font-medium tabular-nums">{value}</dd>
            <dd className="text-xs text-muted-foreground">{note}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
