"use client";

import { useCallback, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Code, Edit, ExternalLink, Github } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { getAdminProject } from "@/services/projectInsights";
import type { AdminProject } from "@/types/projectInsights";
import { LoadError, OwnerPage, OwnerTabs } from "../../owner-kit";
import { useLoad } from "../../use-load";
import { ProjectForm } from "../_components/project-form";
import { ProjectCaptures } from "./project-captures";
import { ProjectMetrics } from "./project-metrics";
import { ProjectPreview } from "./project-preview";
import { ProjectUmami } from "./project-umami";

function Summary({ project }: { project: AdminProject }) {
  const links = [["Frontend", project.frontend], ["Backend", project.backend]].filter((link): link is [string, string] => Boolean(link[1]));
  return (
    <Card className="bg-roxo600">
      <CardHeader><CardTitle>Sobre o projeto</CardTitle></CardHeader>
      <CardContent className="space-y-4 text-sm">
        <p className="whitespace-pre-wrap break-words">{project.description}</p>
        <div className="flex flex-wrap gap-1.5">{project.techs.map((tech) => <Badge key={tech} variant="outline">{tech}</Badge>)}</div>
        <dl className="grid grid-cols-2 gap-3 border-t border-white/10 pt-4">
          <div><dt className="text-xs text-muted-foreground">Situação</dt><dd>{project.activate ? "Visível no portfólio" : "Oculto"}</dd></div>
          <div><dt className="text-xs text-muted-foreground">Atualizado em</dt><dd>{project.lastUpdate ? new Date(project.lastUpdate).toLocaleDateString("pt-BR") : "Sem registro"}</dd></div>
          <div><dt className="text-xs text-muted-foreground">Capturas</dt><dd>{project.screenshots.length}</dd></div>
          <div><dt className="text-xs text-muted-foreground">Métricas</dt><dd>{project.umami.websiteId ? "Coletando" : "Não configuradas"}</dd></div>
        </dl>
        {links.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {links.map(([label, url]) => <Button key={label} asChild variant="outline" size="sm"><a href={url} target="_blank" rel="noopener noreferrer"><Github />{label}</a></Button>)}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export function ProjectDetail({ id }: { id: string }) {
  const { data: project, setData, error, reload } = useLoad(useCallback(() => getAdminProject(id), [id]));
  const [editing, setEditing] = useState(false);

  return (
    <OwnerPage
      title={project?.title ?? "Projeto"} icon={<Code className="size-6" />} description="Preview, capturas e métricas do projeto."
      actions={<>
        <Button asChild variant="ghost"><Link href="/owner/projects"><ArrowLeft />Projetos</Link></Button>
        {project?.deployment && <Button asChild variant="outline"><a href={project.deployment} target="_blank" rel="noopener noreferrer"><ExternalLink />Abrir app</a></Button>}
        {project && <Button variant="primary" onClick={() => setEditing(true)}><Edit />Editar</Button>}
      </>}
    >
      {error && <LoadError message={error} onRetry={reload} />}
      {!project && !error && <Skeleton className="h-96" />}
      {project && (
        <OwnerTabs tabs={[
          { value: "visao", label: "Visão geral", content: (
            <div className="grid items-start gap-6 xl:grid-cols-[3fr_2fr]"><ProjectPreview project={project} /><Summary project={project} /></div>
          ) },
          { value: "metricas", label: "Métricas", content: <ProjectMetrics projectId={project.id} websiteId={project.umami.websiteId} configured={project.umami.configured} /> },
          { value: "capturas", label: "Capturas", content: <ProjectCaptures project={project} onChange={setData} /> },
          { value: "configuracao", label: "Configuração", content: <ProjectUmami project={project} onChange={setData} /> },
        ]} />
      )}
      {editing && project && <ProjectForm id={project.id} onClose={() => setEditing(false)} onSaved={async () => { await reload(); setEditing(false); }} />}
    </OwnerPage>
  );
}
