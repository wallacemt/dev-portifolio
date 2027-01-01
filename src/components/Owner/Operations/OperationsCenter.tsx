"use client";

import { type MouseEvent, type ReactNode, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CircleCheck, CircleOff, Unplug } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { containersSummary, countSituations, FILTERS, filterProjects, parseFilter, type SituationFilter, sortBySituation } from "@/lib/operations";
import { cn } from "@/lib/utils";
import { getOperationsOverview } from "@/services/operationsApi";
import { getProjectVisits } from "@/services/ownerApi";
import { getAllProjects } from "@/services/projects";
import type { IntegrationStatus, OperationsOverview, ProjectOperation } from "@/types/operations";
import type { Project } from "@/types/projects";
import { EmptyState, Figure, LoadError, OwnerPage } from "../owner-kit";
import { useLoad } from "../use-load";
import { ContainerList, OperationDetail } from "./_components/operation-detail";
import { SituationTag } from "./_components/situation";

const AUTO_REFRESH_MS = 60_000;
const ENTRY_MS = 1200;
const NARROW = "(max-width: 63.999rem)";
const PANEL = "owner-vidro min-w-0 rounded-xl border border-border";

const INTEGRATIONS = {
  infrastructure: {
    name: "Portainer",
    not_configured: "Faltam CMS_API_URL, CMS_API_KEY e CMS_ENVIRONMENT_ID na API.",
    unavailable: "A situação usa só o endereço de verificação e os alertas.",
  },
  alertmanager: {
    name: "Alertmanager",
    not_configured: "Falta ALERTMANAGER_URL na API.",
    unavailable: "Os alertas não entram na situação dos projetos.",
  },
};

const STATUS_TEXT: Record<IntegrationStatus, string> = {
  available: "lendo normalmente",
  unavailable: "fora do ar",
  not_configured: "não configurado",
};

const STATUS_ICON = { available: CircleCheck, unavailable: Unplug, not_configured: CircleOff };

const loadProjects = () => getAllProjects("pt").then(({ projects }) => projects);

const canGoBack = () => window.history.state?.operationsBack === true;

function pageHref(filter: SituationFilter, id?: string | null) {
  const params = new URLSearchParams();
  if (filter !== "all") params.set("status", filter);
  if (id) params.set("project", id);
  return params.size ? `?${params}` : "/owner/operations";
}

function Integrations({ integrations }: { integrations: OperationsOverview["integrations"] }) {
  const list = (
    <ul aria-label="Integrações" className="grid min-w-0 flex-1 gap-2 self-stretch sm:grid-cols-2 sm:self-center">
      {(Object.keys(INTEGRATIONS) as (keyof typeof INTEGRATIONS)[]).map((key) => {
        const status = integrations[key];
        const Icon = STATUS_ICON[status];
        return (
          <li key={key} className={cn(PANEL, "flex items-start gap-2 px-3 py-2 text-sm", status !== "available" && "border-role-action")}>
            <Icon aria-hidden="true" className={cn("mt-0.5 size-4 shrink-0", status === "available" ? "text-green-400" : "text-role-action")} />
            <p>
              <span className="font-medium">{INTEGRATIONS[key].name}: {STATUS_TEXT[status]}</span>
              {status !== "available" && <span className="block text-muted-foreground">{INTEGRATIONS[key][status]}</span>}
            </p>
          </li>
        );
      })}
    </ul>
  );
  if (!Object.values(integrations).includes("not_configured")) return list;
  return (
    <div className={cn(PANEL, "flex flex-col items-center gap-2 p-2 sm:flex-row")}>
      <Figure name="nao-configurado" />
      {list}
    </div>
  );
}

function ProjectRow({ operation, href, current, inventoryRead, visits, updated, bind, onOpen }: {
  operation: ProjectOperation;
  href: string;
  current: boolean;
  inventoryRead: boolean;
  visits: ReactNode;
  updated: ReactNode;
  bind: (node: HTMLAnchorElement | null) => void;
  onOpen: () => void;
}) {
  return (
    <li>
      <a
        ref={bind} href={href} aria-current={current || undefined}
        onClick={(event: MouseEvent) => {
          if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
          event.preventDefault();
          onOpen();
        }}
        className={cn(
          "grid min-h-11 grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1 px-4 py-3 text-sm hover:bg-accent focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring",
          "@3xl:grid-cols-[minmax(0,2fr)_7rem_minmax(0,1.3fr)_minmax(0,0.9fr)_11.5rem]",
          current && "bg-accent",
        )}
      >
        <span className="min-w-0 break-words font-semibold">{operation.title}</span>
        <SituationTag status={operation.status} />
        <span className="col-span-2 text-muted-foreground @3xl:col-span-1">{containersSummary(operation, inventoryRead)}</span>
        <span className="text-muted-foreground">{visits}</span>
        <span className="text-right text-muted-foreground @3xl:text-left">{updated}</span>
      </a>
    </li>
  );
}

export function OperationsCenter() {
  const params = useSearchParams();
  const id = params.get("project");
  const filter = parseFilter(params.get("status"));
  const [search, setSearch] = useState("");

  const force = useRef(false);
  const loadOverview = useCallback(() => {
    const refresh = force.current;
    force.current = false;
    return getOperationsOverview(refresh);
  }, []);
  const overview = useLoad(loadOverview);
  const projects = useLoad(loadProjects);
  const visits = useLoad(getProjectVisits);
  const { data } = overview;
  const checkedAt = data ? Date.parse(data.checkedAt) : null;

  const readNow = useCallback(() => {
    force.current = true;
    return overview.reload();
  }, [overview.reload]);
  const refresh = () => Promise.all([readNow(), projects.reload(), visits.reload()]);

  const busy = useRef(false);
  busy.current = overview.loading || overview.refreshing;
  const lastTry = useRef(Date.now());
  useEffect(() => {
    const readAgain = () => {
      if (document.visibilityState !== "visible" || busy.current) return;
      lastTry.current = Date.now();
      void overview.reload();
    };
    const whenVisible = () => { if (Date.now() - lastTry.current >= AUTO_REFRESH_MS) readAgain(); };
    const timer = setInterval(readAgain, AUTO_REFRESH_MS);
    document.addEventListener("visibilitychange", whenVisible);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", whenVisible);
    };
  }, [overview.reload]);

  // A entrada escalonada vale só para a primeira leitura: reordenar ou reexibir a lista não pode piscar.
  const [entered, setEntered] = useState(false);
  const hasData = data !== null;
  useEffect(() => {
    if (!hasData) return;
    const timer = setTimeout(() => setEntered(true), ENTRY_MS);
    return () => clearTimeout(timer);
  }, [hasData]);

  const sorted = useMemo(() => sortBySituation(data?.projects ?? []), [data]);
  const counts = countSituations(sorted);
  const visible = filterProjects(sorted, filter, search);
  const selected = sorted.find((project) => project.id === id);
  const inventoryRead = data?.integrations.infrastructure === "available";
  const byId = useMemo(() => new Map<string, Project>(projects.data?.map((project) => [project.id, project])), [projects.data]);

  const rows = useRef(new Map<string, HTMLAnchorElement>());
  const heading = useRef<HTMLHeadingElement>(null);
  const listScroll = useRef(0);
  const previousId = useRef<string | null>(null);

  const open = (next: string) => {
    if (next === id) return;
    const state = { operationsBack: id ? canGoBack() : true };
    if (id) window.history.replaceState(state, "", pageHref(filter, next));
    else {
      listScroll.current = window.scrollY;
      window.history.pushState(state, "", pageHref(filter, next));
    }
  };
  const close = useCallback(() => {
    if (canGoBack()) window.history.back();
    else window.history.replaceState({}, "", pageHref(filter));
  }, [filter]);
  const choose = (next: SituationFilter) =>
    window.history.replaceState({ operationsBack: canGoBack() }, "", pageHref(next, id));

  const detailReady = Boolean(selected);
  useLayoutEffect(() => {
    const previous = previousId.current;
    if (id && !detailReady) return;
    previousId.current = id;
    if (previous === id) return;
    const narrow = window.matchMedia(NARROW).matches;
    if (id) {
      if (narrow) window.scrollTo(0, 0);
      else heading.current?.focus({ preventScroll: true });
      return;
    }
    // Espera o navegador terminar a própria restauração de rolagem do "voltar".
    requestAnimationFrame(() => {
      if (narrow) window.scrollTo(0, listScroll.current);
      if (previous) rows.current.get(previous)?.focus({ preventScroll: true });
    });
  }, [id, detailReady]);

  useEffect(() => {
    if (!id) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || event.defaultPrevented || document.querySelector('[role="dialog"]')) return;
      close();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [id, close]);

  const visitsOf = (projectId: string): ReactNode => {
    if (visits.loading) return <Skeleton className="h-4 w-24" />;
    if (!visits.data) return "Visitas sem leitura";
    const total = visits.data[projectId];
    return total === undefined ? "Sem métricas" : `${total.toLocaleString("pt-BR")} ${total === 1 ? "visitante" : "visitantes"} em 30 dias`;
  };
  const updatedOf = (projectId: string): ReactNode => {
    if (projects.loading) return <Skeleton className="ml-auto h-4 w-20 @3xl:ml-0" />;
    const date = byId.get(projectId)?.lastUpdate;
    return date ? `Atualizado em ${new Date(date).toLocaleDateString("pt-BR")}` : "Data sem leitura";
  };
  const sideError = projects.error || visits.error;

  return (
    <OwnerPage
      title="Central de projetos" description="Como está cada projeto agora."
      onRefresh={refresh} refreshing={overview.refreshing} updatedAt={checkedAt}
      help={<>
        <p><strong>No ar:</strong> containers rodando ou endereço de verificação respondendo.</p>
        <p><strong>Instável:</strong> algum container com problema, endereço sem resposta ou alerta ativo.</p>
        <p><strong>Fora do ar:</strong> há confirmação de parada: container esperado parado ou ausente, ou todos parados.</p>
        <p><strong>Sem leitura:</strong> não há dado para dizer se está no ar. Não significa que caiu.</p>
        <p>“Com problema” junta instável e fora do ar. A tela se atualiza a cada 60 segundos.</p>
      </>}
    >
      <div className="space-y-3">
        <div className={cn("space-y-3", id && "hidden lg:block")}>
          <div role="group" aria-label="Filtrar por situação" className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {FILTERS.map(({ value, label }) => (
              <button
                key={value} type="button" aria-pressed={filter === value} onClick={() => choose(value)}
                className={cn(PANEL, "min-h-11 cursor-pointer px-4 py-2 text-left hover:bg-accent focus-visible:outline-2 focus-visible:outline-ring", filter === value && "border-role-action text-role-action")}
              >
                <span className="block text-2xl font-semibold tabular-nums">{data ? counts[value] : overview.loading ? <Skeleton className="my-1 h-6 w-10" /> : "–"}</span>
                <span className="block text-sm">{label}</span>
              </button>
            ))}
          </div>
          {data && <Integrations integrations={data.integrations} />}
        </div>

        {overview.error && <LoadError full={!data} message={data ? `${overview.error} Os dados abaixo são da leitura anterior.` : overview.error} onRetry={readNow} />}
        {sideError && <LoadError message={`Visitas ou datas sem leitura. ${sideError}`} onRetry={() => { void projects.reload(); void visits.reload(); }} />}

        {overview.loading && (
          <div aria-busy="true" aria-label="Carregando projetos" className="space-y-2">
            {[1, 2, 3, 4, 5, 6].map((key) => <Skeleton key={key} className="h-16 w-full" />)}
          </div>
        )}

        {data && (
          <div className={cn("grid items-start gap-3", id && "lg:grid-cols-[minmax(0,1fr)_minmax(0,26rem)]")}>
            <div className={cn("@container min-w-0 space-y-3", id && "hidden lg:block")}>
              <section aria-label="Projetos" className={cn(PANEL, "overflow-hidden")}>
                <div className="border-b border-border p-2">
                  <Input type="search" aria-label="Buscar projeto ou stack" placeholder="Buscar projeto ou stack" className="min-h-11" value={search} onChange={(event) => setSearch(event.target.value)} />
                </div>
                <p role="status" className="sr-only">{visible.length} {visible.length === 1 ? "projeto na lista" : "projetos na lista"}</p>
                {visible.length > 0 && (
                  <ul className={cn("divide-y divide-border", !entered && "owner-entry-list")}>
                    {visible.map((operation) => (
                      <ProjectRow
                        key={operation.id} operation={operation} href={pageHref(filter, operation.id)} current={operation.id === id}
                        inventoryRead={inventoryRead} visits={visitsOf(operation.id)} updated={updatedOf(operation.id)}
                        bind={(node) => { if (node) rows.current.set(operation.id, node); else rows.current.delete(operation.id); }}
                        onOpen={() => open(operation.id)}
                      />
                    ))}
                  </ul>
                )}
                {!visible.length && (
                  <div className="p-3">
                    {sorted.length ? (
                      <EmptyState figure="sem-resultado" title="Nenhum projeto com esse filtro">
                        <Button variant="outline" className="min-h-11" onClick={() => { setSearch(""); choose("all"); }}>Limpar filtros</Button>
                      </EmptyState>
                    ) : (
                      <EmptyState figure="vazio" title="Nenhum projeto cadastrado">
                        <Button asChild variant="outline" className="min-h-11"><Link href="/owner/projects?state=create">Cadastrar projeto</Link></Button>
                      </EmptyState>
                    )}
                  </div>
                )}
              </section>

              {data.unassignedStacks.length > 0 && (
                <section aria-labelledby="unassigned-title" className={cn(PANEL, "p-4")}>
                  <h2 id="unassigned-title" className="font-semibold">Stacks sem projeto cadastrado</h2>
                  <p className="text-sm text-muted-foreground">Para ligar uma delas, informe o nome da stack no projeto.</p>
                  <ul className="mt-3 grid gap-2 @xl:grid-cols-2 @4xl:grid-cols-3">
                    {data.unassignedStacks.map((stack) => (
                      <li key={stack.name} className="owner-vidro-leve min-w-0 space-y-2 rounded-lg border border-border p-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <h3 className="min-w-0 break-all text-sm font-semibold">{stack.name}</h3>
                          <SituationTag status={stack.status} />
                        </div>
                        <ContainerList operation={stack} inventoryRead={inventoryRead} />
                        {stack.alerts.length > 0 && <p className="text-sm text-role-action">Alertas: {stack.alerts.map(({ name }) => name).join(", ")}</p>}
                      </li>
                    ))}
                  </ul>
                </section>
              )}
            </div>

            {id && (
              <aside aria-label="Detalhe do projeto" className={cn(PANEL, "lg:sticky lg:top-24 lg:max-h-[calc(100svh-7rem)] lg:overflow-y-auto")}>
                {selected ? (
                  <OperationDetail
                    key={selected.id} operation={selected} project={byId.get(selected.id)} visits={visitsOf(selected.id)}
                    inventoryRead={inventoryRead} alertsRead={data.integrations.alertmanager === "available"}
                    headingRef={heading} onClose={close}
                  />
                ) : (
                  <div className="p-4">
                    <EmptyState title="Projeto não encontrado">
                      <Button variant="outline" className="min-h-11" onClick={close}>Voltar para a lista</Button>
                    </EmptyState>
                  </div>
                )}
              </aside>
            )}
          </div>
        )}
      </div>
    </OwnerPage>
  );
}
