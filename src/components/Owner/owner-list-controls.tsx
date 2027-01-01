"use client";

import { type ReactNode, useEffect, useId, useState } from "react";
import { LayoutGrid, List, SlidersHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { SKILL_TYPES, STACKS } from "@/types/skills";
import { FORMATION_TYPES } from "@/types/formations";
import { getTechsProject } from "@/services/projects";
import { cn } from "@/lib/utils";
import { IconButton, LoadError, selectClass } from "./owner-kit";
import { OwnerCollection, useOwnerList } from "./use-owner-list";

const options = (map: Record<string, string>) => Object.entries(map).map(([value, label]): [string, string] => [label, value]);
type ListState = ReturnType<typeof useOwnerList<unknown>>;
type Filter = [name: string, label: string, values: string[][]];

export function ListPagination({ list, className, buttonClassName }: { list: ListState; className?: string; buttonClassName?: string }) {
  const pages = Math.ceil(list.meta.total / list.meta.limit);
  if (pages <= 1) return null;
  return (
    <nav className={cn("flex items-center gap-2", className)} aria-label="Paginação">
      <Button variant="outline" className={buttonClassName} disabled={list.loading || Number(list.query.page) <= 1} onClick={() => list.page(Number(list.query.page) - 1)}>Anterior</Button>
      <Button variant="outline" className={buttonClassName} disabled={list.loading || !!list.error || !list.meta.hasNextPage} onClick={() => list.page(Number(list.query.page) + 1)}>Próxima</Button>
    </nav>
  );
}

export function OwnerListControls({ list, collection, action, errorFull }: { list: ListState; collection: OwnerCollection; action?: ReactNode; errorFull?: boolean }) {
  const id = useId();
  const [techs, setTechs] = useState<string[]>([]);
  useEffect(() => {
    if (collection !== "projects") return;
    let active = true;
    getTechsProject().then(values => { if (active) setTechs(values); });
    return () => { active = false; };
  }, [collection]);
  const pages = Math.ceil(list.meta.total / list.meta.limit);
  const leads = collection === "leads";
  const filters: Partial<Record<OwnerCollection, Filter[]>> = {
    leads: [
      ["kind", "Tipo", [["Projeto", "project"], ["Recrutador", "recruiter"]]],
      ["enriched", "Detalhes", [["Com detalhes", "true"], ["Sem detalhes", "false"]]],
      ["leadLanguage", "Idioma", ["pt", "en", "es", "fr", "it", "ja", "ko", "zh"].map(code => [code.toUpperCase(), code])],
    ],
    projects: [
      ["tech", "Tecnologia", techs.map(tech => [tech, tech])],
      ["activate", "Status", [["Ativo", "true"], ["Inativo", "false"]]],
      ["orderBy", "Ordenação", [["Mais recentes", "desc"], ["Mais antigos", "asc"]]],
    ],
    skills: [["stack", "Stack", options(STACKS)], ["type", "Tipo", options(SKILL_TYPES)]],
    formations: [["type", "Tipo", options(FORMATION_TYPES)], ["concluded", "Situação", [["Concluída", "true"], ["Em andamento", "false"]]]],
  };
  const fields = filters[collection];
  const activeFilters = fields?.filter(([name]) => list.query[name]).length ?? 0;
  return <div className={cn("space-y-3", !leads && "owner-vidro mb-4 rounded-xl border p-3")}>
    <div className={cn("flex items-end", leads ? "gap-2" : "flex-wrap gap-3")}>
      <div className={cn("flex flex-1 flex-col gap-1", leads ? "min-w-0" : "min-w-40")}>
        <label htmlFor={id} className="sr-only">Buscar {({ projects: "projetos", skills: "habilidades", formations: "formações", badges: "badges", certifications: "certificações", leads: "contatos" })[collection]}</label>
        <Input id={id} type="search" className={cn("min-h-11", leads && "rr-mask")} value={list.search} onChange={event => list.setSearch(event.target.value)} placeholder={collection === "formations" ? "Curso ou instituição" : collection === "skills" ? "Título ou stack" : collection === "projects" ? "Título ou descrição" : leads ? "Nome, empresa ou e-mail" : "Título ou emissor"} />
      </div>
      {fields && (
        <Popover>
          <PopoverTrigger asChild>
            <Button variant="outline" className="min-h-11">
              <SlidersHorizontal aria-hidden />Filtros
              {activeFilters > 0 && <span className="rounded-full bg-role-action px-1.5 text-xs font-semibold text-role-on-action">{activeFilters}<span className="sr-only"> ativos</span></span>}
            </Button>
          </PopoverTrigger>
          <PopoverContent align="end" collisionPadding={12} aria-label="Filtros" className="w-64 space-y-3">
            {fields.map(([name, label, values]) => (
              <label className="flex flex-col gap-1 text-sm" key={name}>
                {label}
                <select className={cn(selectClass, "min-h-11")} value={list.query[name] || ""} onChange={event => list.filter(name, event.target.value)}>
                  <option value="">{name === "orderBy" ? "Mais recentes (padrão)" : "Todos"}</option>
                  {values.map(([label, value]) => <option key={value} value={value}>{label}</option>)}
                </select>
              </label>
            ))}
          </PopoverContent>
        </Popover>
      )}
      {!leads && <div className="flex gap-1" role="group" aria-label="Visualização">
        <IconButton variant="outline" label="Ver em grade" aria-pressed={list.view === "grid"} onClick={() => list.changeView("grid")}><LayoutGrid /></IconButton>
        <IconButton variant="outline" label="Ver em lista" aria-pressed={list.view === "list"} onClick={() => list.changeView("list")}><List /></IconButton>
      </div>}
      {action}
    </div>
    {list.error && <LoadError full={errorFull ?? list.items.length === 0} message={list.error} onRetry={list.refresh} className={leads ? "rr-mask" : undefined} />}
    {!leads && <div className="flex flex-wrap items-center justify-between gap-2" aria-live="polite">
      <span className="text-sm">{list.loading ? "Carregando…" : `${list.meta.total} ${list.meta.total === 1 ? "resultado" : "resultados"}${pages > 1 ? ` · página ${list.meta.page} de ${pages}` : ""}`}</span>
      <ListPagination list={list} />
    </div>}
  </div>;
}
