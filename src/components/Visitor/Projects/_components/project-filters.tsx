"use client";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useTransition, type FormEvent } from "react";
import type { PagesTexts } from "@/services/uiTexts";

const WAIT_MS = 450;

/** Sem JavaScript continua funcionando: é um formulário comum que muda a URL. */
export function ProjectFilters({ techs, texts }: { techs: string[]; texts: PagesTexts }) {
  const router = useRouter();
  const params = useSearchParams();
  const form = useRef<HTMLFormElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [pending, startTransition] = useTransition();
  const tech = params.get("tech") ?? "";
  const search = params.get("search") ?? "";
  useEffect(() => () => clearTimeout(timer.current), []);

  const apply = () => {
    clearTimeout(timer.current);
    if (!form.current) return;
    const next = new URLSearchParams();
    for (const [key, value] of new FormData(form.current)) if (String(value).trim()) next.set(key, String(value).trim());
    startTransition(() => router.replace(`?${next}`, { scroll: false }));
  };
  const submit = (event: FormEvent) => {
    event.preventDefault();
    apply();
  };

  return (
    <form ref={form} onSubmit={submit} aria-busy={pending} className="page-filters">
      <label>
        <span className="sr-only">{texts.searchProjects}</span>
        <input
          type="search" name="search" defaultValue={search} placeholder={texts.searchProjects} autoComplete="off"
          onChange={() => { clearTimeout(timer.current); timer.current = setTimeout(apply, WAIT_MS); }}
        />
      </label>
      <label>
        <span className="sr-only">{texts.technology}</span>
        <select key={tech} name="tech" defaultValue={tech.toLowerCase()} onChange={apply}>
          <option value="">{texts.allTechnologies}</option>
          {/* A landing chega com o nome da habilidade, que pode não estar na lista. */}
          {[...new Set([...(tech ? [tech.toLowerCase()] : []), ...techs.map((name) => name.toLowerCase())])].map((name) => <option key={name} value={name}>{name}</option>)}
        </select>
      </label>
      {(tech || search) && (
        <button type="button" className="btn btn-quiet" onClick={() => { form.current?.reset(); startTransition(() => router.replace("?", { scroll: false })); const input = form.current?.elements.namedItem("search"); if (input instanceof HTMLInputElement) input.value = ""; }}>
          {texts.clearFilters}
        </button>
      )}
    </form>
  );
}
