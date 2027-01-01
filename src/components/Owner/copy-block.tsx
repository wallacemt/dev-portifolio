"use client";

import { Copy } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

export function CopyBlock({ text, label }: { text: string; label: string }) {
  const copy = () => navigator.clipboard.writeText(text).then(
    () => toast.success("Copiado"),
    () => toast.error("Não foi possível copiar. Selecione o texto e copie manualmente."),
  );
  return (
    <div className="flex items-start gap-2 rounded-md border border-white/10 owner-vidro-leve p-3">
      <pre className="min-w-0 flex-1 overflow-x-auto whitespace-pre-wrap break-all font-monoT text-xs">{text}</pre>
      <Button variant="outline" size="sm" aria-label={`Copiar ${label}`} onClick={copy}><Copy />Copiar</Button>
    </div>
  );
}
