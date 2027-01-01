"use client";

import { useState } from "react";
import { Link2, Plus, Settings2, Unlink } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { configureUmami, getUmamiWebsites } from "@/services/projectInsights";
import { errorMessage } from "@/services/ownerRequest";
import type { AdminProject, UmamiAction } from "@/types/projectInsights";
import { CopyBlock } from "../../copy-block";
import { ConfirmDialog, EmptyState, Field, LoadError, SubmitButton, selectClass } from "../../owner-kit";
import { useLoad } from "../../use-load";

type Configure = (action: UmamiAction, message: string) => Promise<void>;

function ConnectWebsite({ project, configure }: { project: AdminProject; configure: Configure }) {
  const { data: websites, error, reload } = useLoad(getUmamiWebsites);
  const [websiteId, setWebsiteId] = useState("");
  const [pending, setPending] = useState<"link" | "create" | null>(null);
  const run = async (kind: "link" | "create", action: UmamiAction, message: string) => {
    setPending(kind);
    try {
      await configure(action, message);
    } catch (reason) {
      toast.error(errorMessage(reason));
      setPending(null);
    }
  };
  return (
    <div className="grid gap-6 md:grid-cols-2">
      <div className="space-y-3">
        <p className="text-sm">O app ainda não está no Umami? Crie o website com o domínio do deploy.</p>
        <SubmitButton pending={pending === "create"} disabled={!!pending || !project.deployment} onClick={() => run("create", { action: "create" }, "Website criado no Umami")}>
          {pending !== "create" && <Plus />}Criar website
        </SubmitButton>
        {!project.deployment && <p className="text-xs text-muted-foreground">Cadastre o link do deploy primeiro.</p>}
      </div>
      <div className="space-y-3">
        {error ? <LoadError message={error} onRetry={reload} /> : (
          <Field label="Já existe no Umami">
            <select className={selectClass} value={websiteId} disabled={!websites?.length} onChange={(event) => setWebsiteId(event.target.value)}>
              <option value="">{websites ? (websites.length ? "Escolha o website" : "Nenhum website encontrado") : "Carregando…"}</option>
              {websites?.map(({ id, name, domain }) => <option key={id} value={id}>{name}{domain && ` (${domain})`}</option>)}
            </select>
          </Field>
        )}
        <SubmitButton variant="outline" pending={pending === "link"} disabled={!!pending || !websiteId} onClick={() => run("link", { action: "link", websiteId }, "Website vinculado")}>
          {pending !== "link" && <Link2 />}Vincular
        </SubmitButton>
      </div>
    </div>
  );
}

export function ProjectUmami({ project, onChange }: { project: AdminProject; onChange: (project: AdminProject) => void }) {
  const [unlinking, setUnlinking] = useState(false);
  const { configured, websiteId, snippet } = project.umami;
  const configure: Configure = async (action, message) => {
    onChange((await configureUmami(project.id, action)).project);
    toast.success(message);
  };
  return (
    <Card className="owner-vidro">
      <CardHeader>
        <CardTitle className="flex items-center gap-2"><Settings2 className="size-5" />Coleta de métricas (Umami)</CardTitle>
        <CardDescription>Liga este projeto a um website do Umami.</CardDescription>
      </CardHeader>
      <CardContent>
        {!configured && <EmptyState figure="nao-configurado" title="Umami não configurado no servidor">Defina UMAMI_API_URL e UMAMI_API_KEY na API.</EmptyState>}
        {configured && !websiteId && <ConnectWebsite project={project} configure={configure} />}
        {configured && websiteId && (
          <div className="space-y-3">
            <p className="text-sm">Coloque esta tag no <code>&lt;head&gt;</code> do app publicado. As visitas aparecem em Métricas.</p>
            {snippet && <CopyBlock text={snippet} label="tag do Umami" />}
            <Button variant="outline" size="sm" onClick={() => setUnlinking(true)}><Unlink />Desvincular</Button>
          </div>
        )}
      </CardContent>
      <ConfirmDialog open={unlinking} title="Desvincular do Umami" confirmLabel="Desvincular" onClose={() => setUnlinking(false)} onConfirm={() => configure({ action: "unlink" }, "Website desvinculado")}>
        O projeto deixa de mostrar métricas aqui. Os dados continuam no Umami e dá para vincular de novo.
      </ConfirmDialog>
    </Card>
  );
}
