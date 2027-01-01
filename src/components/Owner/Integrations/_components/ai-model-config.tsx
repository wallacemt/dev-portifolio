"use client";

import { useId, useState } from "react";
import { toast } from "sonner";
import { Bot } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { getAiConfig, updateAiConfig } from "@/services/ownerApi";
import { errorMessage } from "@/services/ownerRequest";
import { getAiModels } from "@/services/utilisApi";
import { EmptyState, LoadError } from "../../owner-kit";
import { useLoad } from "../../use-load";

async function loadModelConfig() {
  const config = await getAiConfig();
  const models = config.available ? await getAiModels() : [];
  return { config, models };
}

export const useModelConfig = () => useLoad(loadModelConfig);

export function AiModelConfig({ load }: { load: ReturnType<typeof useModelConfig> }) {
  const id = useId();
  const { data, error, loading, reload, setData } = load;
  const [saving, setSaving] = useState(false);

  if (loading) return <Skeleton className="h-40 w-full" />;
  if (error) return <LoadError full message={error} onRetry={reload} />;
  if (!data?.config.available) {
    return <EmptyState icon={<Bot />} title="Modelo de IA indisponível">A API está sem a chave do provedor de IA.</EmptyState>;
  }

  const { config, models } = data;
  const selected = config.model || config.defaultModel;
  const changeModel = async (model: string) => {
    setSaving(true);
    try {
      setData({ models, config: await updateAiConfig({ model }) });
      toast.success("Modelo de IA atualizado");
    } catch (reason) {
      toast.error(errorMessage(reason));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Card className="bg-card">
      <CardHeader>
        <CardTitle className="flex items-center gap-2"><Bot className="size-5" />Modelo de IA</CardTitle>
        <CardDescription>Modelo usado pela API para as funções de IA do portfólio.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-2">
        <label htmlFor={id} className="text-sm font-medium">Modelo em uso</label>
        <Select value={selected} onValueChange={changeModel} disabled={saving || !models.length}>
          <SelectTrigger id={id} className="min-h-11 w-full">
            <SelectValue>{models.find(({ id }) => id === selected)?.name || selected}</SelectValue>
          </SelectTrigger>
          <SelectContent>
            {models.map((model) => (
              <SelectItem key={model.id} value={model.id} className="min-h-11">
                {model.name}{model.id === config.defaultModel ? " (padrão)" : ""}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {!models.length && <p className="text-sm text-muted-foreground">Nenhum modelo disponível para troca.</p>}
      </CardContent>
    </Card>
  );
}
