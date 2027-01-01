"use client";

import { ChartNoAxesCombined, Edit, ExternalLink, Eye, EyeOff, Github, Trash2 } from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { getProjectVisits } from "@/services/ownerApi";
import { errorMessage } from "@/services/ownerRequest";
import { deleteProject, putProjectHandleActivate } from "@/services/projects";
import type { Project } from "@/types/projects";
import { ActionsMenu, type CardActions, EntityCard, EntityList } from "../entity-list";
import { IconButton, OwnerPage } from "../owner-kit";
import { useLoad } from "../use-load";
import { useOwnerList } from "../use-owner-list";
import { ProjectForm } from "./_components/project-form";

const MAX_TECHS = 4;

function ProjectCard({ project, visits, view, onEdit, onDelete, refresh }: CardActions & { project: Project; visits?: number }) {
  const { deployment, frontend, backend } = project.links.content;
  const techs = project.techs.content;
  const href = `/owner/projects/${project.id}`;
  const toggle = async () => {
    try {
      await putProjectHandleActivate(project.id);
      toast.success(project.activate ? "Projeto oculto no portfólio" : "Projeto visível no portfólio");
      refresh();
    } catch (error) {
      toast.error(errorMessage(error));
    }
  };
  return (
    <EntityCard
      view={view} title={project.title} href={href} image={project.previewImage} dimmed={!project.activate}
      badges={<>
        <Badge variant={project.activate ? "secondary" : "outline"}>{project.activate ? "Ativo" : "Oculto"}</Badge>
        {!deployment.url && <Badge variant="outline">Sem link do app</Badge>}
      </>}
      facts={[
        visits !== undefined && `${visits.toLocaleString("pt-BR")} ${visits === 1 ? "visitante" : "visitantes"} em 30 dias`,
        project.lastUpdate && `Atualizado em ${new Date(project.lastUpdate).toLocaleDateString("pt-BR")}`,
      ]}
      actions={<>
        <IconButton asChild variant="ghost" label={`Métricas de ${project.title}`}><Link href={`${href}?tab=metricas`}><ChartNoAxesCombined /></Link></IconButton>
        <Button variant="outline" onClick={onEdit}><Edit />Editar</Button>
        <ActionsMenu
          title={project.title}
          actions={[
            { label: "Abrir app", icon: ExternalLink, href: deployment.url, hidden: !deployment.url },
            { label: "Código do frontend", icon: Github, href: frontend.url, hidden: !frontend.url },
            { label: "Código do backend", icon: Github, href: backend.url, hidden: !backend.url },
            { label: project.activate ? "Ocultar do portfólio" : "Mostrar no portfólio", icon: project.activate ? EyeOff : Eye, onSelect: toggle },
            { label: "Excluir", icon: Trash2, onSelect: onDelete, destructive: true },
          ]}
        />
      </>}
    >
      <p className="line-clamp-2 text-sm text-muted-foreground">{project.description.content}</p>
      <p className="truncate text-xs text-role-link" title={techs.join(", ")}>
        {techs.slice(0, MAX_TECHS).join(" · ")}{techs.length > MAX_TECHS && ` +${techs.length - MAX_TECHS}`}
      </p>
    </EntityCard>
  );
}

export function ProjectsManager({ initial }: { initial: Project | "new" | null }) {
  const visits = useLoad(getProjectVisits);
  const list = useOwnerList<Project>("projects");
  return (
    <OwnerPage
      title="Projetos" description="O que aparece na vitrine do portfólio."
      onRefresh={() => { list.refresh(); return visits.reload(); }} refreshing={list.loading} updatedAt={list.updatedAt}
      help={<p>Os projetos visíveis aparecem na página Projetos; os atualizados por último vão para o cinema da landing e para o computador do topo. Os ocultos ficam só aqui.</p>}
    >
      <EntityList<Project>
        list={list} collection="projects" newLabel="Novo projeto" noun="projeto" path="/owner/projects" initial={initial} onDelete={deleteProject}
        renderCard={(project, actions) => <ProjectCard project={project} visits={visits.data?.[project.id]} {...actions} />}
        renderForm={({ item, ...props }) => <ProjectForm id={item?.id} {...props} />}
      />
    </OwnerPage>
  );
}
