"use client";

import { type ReactNode, type Ref, useCallback } from "react";
import Link from "next/link";
import { ArrowLeft, ChartNoAxesCombined, ExternalLink, Github, Server, Settings2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { CONTAINER_LABEL, HEALTH_LABEL, situationReasons, umamiDashboardUrl } from "@/lib/operations";
import { getAdminProject } from "@/services/projectInsights";
import type { Operation, ProjectOperation } from "@/types/operations";
import type { Project } from "@/types/projects";
import { LoadError } from "../../owner-kit";
import { useLoad } from "../../use-load";
import { SituationTag } from "./situation";

const PORTAINER_URL = "https://portainer.wallacedev.com.br";
const since = new Intl.DateTimeFormat("pt-BR", { dateStyle: "short", timeStyle: "short" });

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="space-y-2 border-t border-border pt-3">
      <h3 className="text-sm font-semibold">{title}</h3>
      {children}
    </section>
  );
}

export function ContainerList({ operation, inventoryRead }: { operation: Operation; inventoryRead: boolean }) {
  const { containers, missingContainers } = operation;
  if (!inventoryRead) return <p className="text-sm text-muted-foreground">Sem leitura do Portainer.</p>;
  if (!containers.length && !missingContainers.length) return <p className="text-sm text-muted-foreground">Nenhum container ligado.</p>;
  return (
    <ul className="space-y-1 text-sm">
      {containers.map(({ names, state }) => (
        <li key={names[0]} className="flex justify-between gap-3">
          <span className="min-w-0 break-all">{names[0]}</span>
          <span className={state === "running" ? "text-muted-foreground" : "font-medium text-role-action"}>{CONTAINER_LABEL[state]}</span>
        </li>
      ))}
      {missingContainers.map((name) => (
        <li key={name} className="flex justify-between gap-3">
          <span className="min-w-0 break-all">{name}</span>
          <span className="whitespace-nowrap font-medium text-destructive">Não encontrado</span>
        </li>
      ))}
    </ul>
  );
}

function ExternalButton({ href, icon, children }: { href: string; icon: ReactNode; children: ReactNode }) {
  return (
    <Button asChild variant="outline" className="min-h-11">
      <a href={href} target="_blank" rel="noopener noreferrer">{icon}{children}<span className="sr-only"> (abre em nova aba)</span></a>
    </Button>
  );
}

export function OperationDetail({ operation, project, visits, inventoryRead, alertsRead, headingRef, onClose }: {
  operation: ProjectOperation;
  project?: Project;
  visits: ReactNode;
  inventoryRead: boolean;
  alertsRead: boolean;
  headingRef: Ref<HTMLHeadingElement>;
  onClose: () => void;
}) {
  const { id, title, stackName, health, alerts } = operation;
  const admin = useLoad(useCallback(() => getAdminProject(id), [id]));
  const umami = admin.data && umamiDashboardUrl(admin.data.umami.snippet, admin.data.umami.websiteId);
  const links = project?.links.content;

  return (
    <div className="space-y-3 p-4">
      <div className="flex flex-wrap items-center gap-2 lg:flex-nowrap lg:items-start">
        <Button variant="ghost" className="-ml-2 min-h-11 lg:hidden" onClick={onClose}><ArrowLeft aria-hidden />Voltar</Button>
        <h2 id="operation-title" ref={headingRef} tabIndex={-1} className="w-full min-w-0 break-words font-principal text-xl lg:flex-1">{title}</h2>
        <Button variant="ghost" size="icon" className="hidden size-11 lg:inline-flex" aria-label="Fechar detalhe" onClick={onClose}><X aria-hidden /></Button>
      </div>

      <div className="space-y-1">
        <SituationTag status={operation.status} />
        <ul className="text-sm text-muted-foreground">
          {situationReasons(operation, inventoryRead).map((reason) => <li key={reason}>{reason}</li>)}
        </ul>
      </div>

      <Section title="Containers">
        {stackName && <p className="text-sm text-muted-foreground">Stack: {stackName}</p>}
        <ContainerList operation={operation} inventoryRead={inventoryRead} />
      </Section>

      <Section title="Alertas">
        {!alertsRead ? <p className="text-sm text-muted-foreground">Sem leitura do Alertmanager.</p>
          : !alerts.length ? <p className="text-sm text-muted-foreground">Nenhum alerta ativo.</p>
            : (
              <ul className="space-y-1 text-sm">
                {alerts.map(({ name, severity, startsAt }) => (
                  <li key={`${name}-${startsAt}`}>
                    <span className="font-medium">{name}</span>
                    <span className="block text-muted-foreground">{severity && `${severity} · `}desde <time dateTime={startsAt}>{since.format(new Date(startsAt))}</time></span>
                  </li>
                ))}
              </ul>
            )}
      </Section>

      <Section title="Acompanhamento">
        <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
          <dt className="text-muted-foreground">Verificação</dt>
          <dd className="min-w-0 break-all">{HEALTH_LABEL[health]}{admin.data?.healthUrl && <span className="block text-muted-foreground">{admin.data.healthUrl}</span>}</dd>
          <dt className="text-muted-foreground">Visitas</dt>
          <dd>{visits}</dd>
        </dl>
      </Section>

      <Section title="Abrir">
        {admin.error && <LoadError message={admin.error} onRetry={admin.reload} />}
        <div className="flex flex-wrap gap-2">
          <ExternalButton href={PORTAINER_URL} icon={<Server aria-hidden />}>Portainer</ExternalButton>
          {admin.loading && <Skeleton className="h-11 w-28" />}
          {umami && <ExternalButton href={umami} icon={<ChartNoAxesCombined aria-hidden />}>Umami</ExternalButton>}
          {links?.deployment.url && <ExternalButton href={links.deployment.url} icon={<ExternalLink aria-hidden />}>Site</ExternalButton>}
          {links?.frontend.url && <ExternalButton href={links.frontend.url} icon={<Github aria-hidden />}>Repositório do frontend</ExternalButton>}
          {links?.backend.url && <ExternalButton href={links.backend.url} icon={<Github aria-hidden />}>Repositório do backend</ExternalButton>}
          <Button asChild variant="outline" className="min-h-11">
            <Link href={`/owner/projects?state=edit&id=${id}`}><Settings2 aria-hidden />Editar projeto</Link>
          </Button>
        </div>
      </Section>
    </div>
  );
}
