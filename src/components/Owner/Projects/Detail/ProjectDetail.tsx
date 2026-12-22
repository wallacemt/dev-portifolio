"use client";

import { useCallback } from "react";
import Link from "next/link";
import { ArrowLeft, Code, Edit, ExternalLink } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { getAdminProject } from "@/services/projectInsights";
import { LoadError, OwnerPage } from "../../owner-kit";
import { useLoad } from "../../use-load";
import { ProjectCaptures } from "./project-captures";
import { ProjectMetrics } from "./project-metrics";
import { ProjectPreview } from "./project-preview";
import { ProjectUmami } from "./project-umami";

export function ProjectDetail({ id }: { id: string }) {
  const { data: project, setData, error, reload } = useLoad(useCallback(() => getAdminProject(id), [id]));

  return (
    <OwnerPage
      title={project?.title ?? "Projeto"} icon={<Code className="size-6" />} description="Preview, capturas e métricas do projeto."
      actions={<>
        <Button asChild variant="outline"><Link href="/owner/projects"><ArrowLeft />Projetos</Link></Button>
        {project?.deployment && <Button asChild variant="outline"><a href={project.deployment} target="_blank" rel="noopener noreferrer"><ExternalLink />Abrir app</a></Button>}
        {project && <Button asChild><Link href={`/owner/projects?state=edit&id=${project.id}`}><Edit />Editar</Link></Button>}
      </>}
    >
      {error && <LoadError message={error} onRetry={reload} />}
      {!project && !error && <div className="grid gap-6 lg:grid-cols-2"><Skeleton className="h-80" /><Skeleton className="h-80" /></div>}
      {project && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center gap-2 px-1">
            <Badge variant={project.activate ? "default" : "secondary"}>{project.activate ? "Ativo" : "Inativo"}</Badge>
            {project.techs.map((tech) => <Badge key={tech} variant="outline">{tech}</Badge>)}
          </div>
          <div className="grid items-start gap-6 xl:grid-cols-[3fr_2fr]">
            <ProjectPreview project={project} />
            <ProjectCaptures project={project} onChange={setData} />
          </div>
          <ProjectMetrics projectId={project.id} websiteId={project.umami.websiteId} configured={project.umami.configured} />
          <ProjectUmami project={project} onChange={setData} />
        </div>
      )}
    </OwnerPage>
  );
}
