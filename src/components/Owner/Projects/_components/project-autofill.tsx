"use client";

import { useState } from "react";
import { Github, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { ownerGithubUsername } from "@/lib/axios";
import type { ProjectFormData } from "@/lib/validations/project";
import { getGithubReadme, getGithubRepos, getGithubSuggestion, type GithubRepoSummary } from "@/services/githubSuggestion";
import { errorMessage } from "@/services/ownerRequest";
import { Field, SubmitButton, selectClass } from "../../owner-kit";

/** Preenche título, descrição e tecnologias a partir de um repositório do GitHub. */
export function GithubFill({ onFill }: { onFill: (values: Partial<ProjectFormData>) => void }) {
  const [username, setUsername] = useState(ownerGithubUsername);
  const [repos, setRepos] = useState<GithubRepoSummary[] | null>(null);
  const [repo, setRepo] = useState("");
  const [readme, setReadme] = useState<string | null>(null);
  const [pending, setPending] = useState<"repos" | "suggest" | null>(null);

  const run = async (kind: "repos" | "suggest", action: () => Promise<void>) => {
    setPending(kind);
    try {
      await action();
    } catch (error) {
      toast.error(errorMessage(error, "Não foi possível consultar o GitHub."));
    } finally {
      setPending(null);
    }
  };
  const search = () => run("repos", async () => {
    setRepo("");
    setReadme(null);
    setRepos(await getGithubRepos(username.trim()));
  });
  const select = (name: string) => {
    setRepo(name);
    setReadme(null);
    // O README é só apoio à leitura: se falhar, a sugestão continua disponível.
    if (name) getGithubReadme(username.trim(), name).then(setReadme, () => setReadme(null));
  };
  const suggest = () => run("suggest", async () => {
    const { missingSkills, title, description, techs } = await getGithubSuggestion(username.trim(), repo);
    onFill({ title, description, techs: techs.map((tech) => tech.toLowerCase()), frontend: repos?.find(({ name }) => name === repo)?.htmlUrl });
    toast.success("Sugestão aplicada. Revise antes de salvar.", {
      description: missingSkills.length ? `Ainda não estão nas suas habilidades: ${missingSkills.join(", ")}` : undefined,
    });
  });

  return (
    <details className="rounded-md border border-white/10 owner-vidro-leve px-4 py-3 text-sm">
      <summary className="cursor-pointer font-medium"><Github className="mr-1.5 inline size-4" />Preencher com um repositório do GitHub</summary>
      <div className="mt-3 space-y-3">
        <div className="flex items-end gap-2">
          <Field label="Usuário do GitHub" className="flex-1">
            <Input value={username} onChange={(event) => setUsername(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter") { event.preventDefault(); search(); } }} />
          </Field>
          <SubmitButton type="button" variant="outline" pending={pending === "repos"} disabled={!username.trim() || !!pending} onClick={search}>Buscar</SubmitButton>
        </div>
        {repos && (
          <Field label="Repositório" hint={repos.length ? repos.find(({ name }) => name === repo)?.description : undefined}>
            <select className={selectClass} value={repo} onChange={(event) => select(event.target.value)}>
              <option value="">{repos.length ? "Escolha o repositório" : "Nenhum repositório público"}</option>
              {repos.map(({ fullName, name, language }) => <option key={fullName} value={name}>{name}{language && ` (${language})`}</option>)}
            </select>
          </Field>
        )}
        {readme && <pre className="max-h-40 overflow-y-auto whitespace-pre-wrap rounded-md border border-white/10 bg-black/20 p-3 text-xs" tabIndex={0} aria-label="README do repositório">{readme}</pre>}
        {repo && <SubmitButton type="button" size="sm" pending={pending === "suggest"} disabled={!!pending} onClick={suggest}>{pending !== "suggest" && <Sparkles />}Gerar sugestão com IA</SubmitButton>}
      </div>
    </details>
  );
}
