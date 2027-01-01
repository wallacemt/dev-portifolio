"use client";

import { useState } from "react";
import Image from "next/image";
import { Camera, ImageUp, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { captureProject, getAdminProject } from "@/services/projectInsights";
import { errorMessage } from "@/services/ownerRequest";
import { putProject } from "@/services/projects";
import type { AdminProject, CaptureInput } from "@/types/projectInsights";
import type { ProjectUpdate } from "@/types/projects";
import { ChipsInput, ConfirmDialog, EmptyState, IconButton, Field, SubmitButton, SwitchField, selectClass } from "../../owner-kit";

const MAX_PATHS = 4;
const INITIAL: CaptureInput = { paths: ["/"], target: "preview", mode: "append", viewport: "desktop", fullPage: false };

function blocker(project: AdminProject, input: CaptureInput): string {
  if (!project.captureAvailable) return "A captura não está configurada no servidor (SCREENSHOT_API_URL).";
  if (input.target === "landing") return project.landing ? "" : "Cadastre o link da landing no projeto.";
  if (!project.deployment) return "Cadastre o link do deploy para capturar as telas.";
  if (!input.paths.length) return "Informe ao menos uma página.";
  if (input.target === "preview" && input.paths.length > 1) return "A capa usa uma única página.";
  return input.paths.length > MAX_PATHS ? `No máximo ${MAX_PATHS} páginas por vez.` : "";
}

export function ProjectCaptures({ project, onChange }: { project: AdminProject; onChange: (project: AdminProject) => void }) {
  const [input, setInput] = useState(INITIAL);
  const [pending, setPending] = useState(false);
  const [removing, setRemoving] = useState<string | null>(null);
  const set = (patch: Partial<CaptureInput>) => setInput((current) => ({ ...current, ...patch }));
  const problem = blocker(project, input);

  const capture = async () => {
    setPending(true);
    try {
      const result = await captureProject(project.id, input);
      onChange(result.project);
      toast.success(input.target === "landing" ? "Tela do computador atualizada" : input.target === "preview" ? "Capa atualizada" : `${result.captures.length} captura(s) na galeria`);
    } catch (error) {
      toast.error(errorMessage(error));
    } finally {
      setPending(false);
    }
  };
  const update = async (patch: ProjectUpdate) => {
    await putProject(project.id, patch);
    onChange(await getAdminProject(project.id));
  };

  return (
    <Card className="owner-vidro">
      <CardHeader>
        <CardTitle className="flex items-center gap-2"><Camera className="size-5" />Capturas</CardTitle>
        <CardDescription>O servidor abre o app publicado e fotografa as páginas.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2" hidden={input.target === "landing"}>
            <ChipsInput label="Páginas" placeholder="/login" hint={`Caminhos dentro do app, até ${MAX_PATHS}`} values={input.paths} onChange={(paths) => set({ paths })} />
          </div>
          <Field label="Usar como">
            <select className={selectClass} value={input.target} onChange={(event) => set({ target: event.target.value as CaptureInput["target"] })}>
              <option value="preview">Capa do projeto</option><option value="screenshots">Galeria</option><option value="landing">Computador do site (landing)</option>
            </select>
          </Field>
          {input.target !== "landing" && <Field label="Tela">
            <select className={selectClass} value={input.viewport} onChange={(event) => set({ viewport: event.target.value as CaptureInput["viewport"] })}>
              <option value="desktop">Computador</option><option value="mobile">Celular</option>
            </select>
          </Field>}
          {input.target !== "landing" && <SwitchField label="Página inteira" checked={input.fullPage} onChange={(fullPage) => set({ fullPage })} />}
          {input.target === "screenshots" && (
            <SwitchField label="Substituir a galeria" hint="Remove as capturas atuais" checked={input.mode === "replace"} onChange={(replace) => set({ mode: replace ? "replace" : "append" })} />
          )}
        </div>
        <div className="space-y-2">
          <SubmitButton pending={pending} disabled={!!problem} onClick={capture}>{!pending && <Camera />}{pending ? "Capturando…" : "Capturar"}</SubmitButton>
          <p className="text-xs text-muted-foreground" aria-live="polite">{problem || (pending ? "Cada página pode levar alguns segundos." : "")}</p>
        </div>

        <div>
          <h3 className="mb-2 text-sm font-medium">Galeria ({project.screenshots.length})</h3>
          {project.screenshots.length === 0 ? <EmptyState figure="vazio" title="Nenhuma captura na galeria" /> : (
            <ul className="grid grid-cols-2 gap-3">
              {project.screenshots.map((url, index) => (
                <li key={url} className="overflow-hidden rounded-md border border-white/10">
                  <a href={url} target="_blank" rel="noopener noreferrer">
                    <Image src={url} alt={`Captura ${index + 1} de ${project.title}`} width={480} height={270} unoptimized className="aspect-video w-full object-cover object-top" />
                  </a>
                  <div className="flex justify-end gap-1 p-1">
                    <IconButton variant="ghost" label={`Usar captura ${index + 1} como capa`} onClick={() => update({ previewImage: url }).then(() => toast.success("Capa atualizada"), (error) => toast.error(errorMessage(error)))}><ImageUp /></IconButton>
                    <IconButton variant="ghost" label={`Remover captura ${index + 1}`} onClick={() => setRemoving(url)}><Trash2 className="text-destructive" /></IconButton>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </CardContent>
      <ConfirmDialog
        open={!!removing} title="Remover captura" confirmLabel="Remover" onClose={() => setRemoving(null)}
        onConfirm={() => update({ screenshots: project.screenshots.filter((url) => url !== removing) })}
      >
        A imagem sai da galeria do projeto no portfólio.
      </ConfirmDialog>
    </Card>
  );
}
