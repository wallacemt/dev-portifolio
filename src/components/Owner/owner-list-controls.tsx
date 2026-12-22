"use client";

import { type ReactNode, useEffect, useId, useState } from "react";
import { LayoutGrid, List } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { SKILL_TYPES, STACKS } from "@/types/skills";
import { FORMATION_TYPES } from "@/types/formations";
import { getTechsProject } from "@/services/projects";
import { IconButton, selectClass } from "./owner-kit";
import { OwnerCollection, useOwnerList } from "./use-owner-list";

const options = (map: Record<string, string>) => Object.entries(map).map(([value, label]): [string, string] => [label, value]);
type ListState = ReturnType<typeof useOwnerList<unknown>>;
export function OwnerListControls({ list, collection, action }: { list: ListState; collection: OwnerCollection; action?: ReactNode }) {
  const id = useId();
  const [techs, setTechs] = useState<string[]>([]);
  useEffect(() => {
    if (collection !== "projects") return;
    let active = true;
    getTechsProject().then(values => { if (active) setTechs(values); });
    return () => { active = false; };
  }, [collection]);
  const pages = Math.ceil(list.meta.total / list.meta.limit);
  const select = (name: string, label: string, values: [string, string][]) => (
    <label className="flex flex-col gap-1 text-sm" key={name}>
      {label}
      <select className={selectClass} value={list.query[name] || ""} onChange={event => list.filter(name, event.target.value)}>
        <option value="">{name === "orderBy" ? "Mais recentes (padrão)" : "Todos"}</option>
        {values.map(([label, value]) => <option key={value} value={value}>{label}</option>)}
      </select>
    </label>
  );
  return <div className="mb-4 space-y-3">
    <div className="flex flex-wrap items-end gap-3">
      <div className="flex min-w-48 flex-1 flex-col gap-1">
        <label htmlFor={id} className="text-sm">Buscar {({ projects: "projetos", skills: "habilidades", formations: "formações", badges: "badges", certifications: "certificações", leads: "contatos" })[collection]}</label>
        <Input id={id} type="search" value={list.search} onChange={event => list.setSearch(event.target.value)} placeholder={collection === "formations" ? "Curso ou instituição" : collection === "skills" ? "Título ou stack" : collection === "projects" ? "Título ou descrição" : collection === "leads" ? "Nome, empresa ou e-mail" : "Título ou emissor"} />
      </div>
      {collection === "projects" && <>
        {select("tech", "Tecnologia", techs.map(tech => [tech, tech]))}
        {select("activate", "Status", [["Ativo", "true"], ["Inativo", "false"]])}
        {select("orderBy", "Ordenação", [["Mais recentes", "desc"], ["Mais antigos", "asc"]])}
      </>}
      {collection === "skills" && <>
        {select("stack", "Stack", options(STACKS))}
        {select("type", "Tipo", options(SKILL_TYPES))}
      </>}
      {collection === "formations" && <>
        {select("type", "Tipo", options(FORMATION_TYPES))}
        {select("concluded", "Situação", [["Concluída", "true"], ["Em andamento", "false"]])}
      </>}
      {collection === "leads" && <>
        {select("kind", "Tipo", [["Projeto", "project"], ["Recrutador", "recruiter"]])}
        {select("enriched", "Detalhes", [["Com detalhes", "true"], ["Sem detalhes", "false"]])}
        {select("leadLanguage", "Idioma", ["pt", "en", "es", "fr", "it", "ja", "ko", "zh"].map(code => [code.toUpperCase(), code]))}
      </>}
      {collection !== "leads" && <div className="flex gap-1" role="group" aria-label="Visualização">
        <IconButton variant="outline" label="Ver em grade" aria-pressed={list.view === "grid"} onClick={() => list.changeView("grid")}><LayoutGrid /></IconButton>
        <IconButton variant="outline" label="Ver em lista" aria-pressed={list.view === "list"} onClick={() => list.changeView("list")}><List /></IconButton>
      </div>}
      {action}
    </div>
    {list.error && <div role="alert" className="flex flex-wrap items-center gap-2"><span>{list.error}</span><Button variant="outline" onClick={list.refresh}>Tentar novamente</Button></div>}
    <div className="flex flex-wrap items-center justify-between gap-2" aria-live="polite">
      <span className="text-sm">{list.loading ? "Carregando…" : `${list.meta.total} ${list.meta.total === 1 ? "resultado" : "resultados"}${pages > 1 ? ` · página ${list.meta.page} de ${pages}` : ""}`}</span>
      {pages > 1 && <nav className="flex gap-2" aria-label="Paginação">
        <Button variant="outline" disabled={list.loading || Number(list.query.page) <= 1} onClick={() => list.page(Number(list.query.page) - 1)}>Anterior</Button>
        <Button variant="outline" disabled={list.loading || !!list.error || !list.meta.hasNextPage} onClick={() => list.page(Number(list.query.page) + 1)}>Próxima</Button>
      </nav>}
    </div>
  </div>;
}
