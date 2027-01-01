"use client";

import { useCallback } from "react";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { MAX_VIDEOS, projectFormSchema, projectFromJson, projectToForm, projectToPayload } from "@/lib/validations/project";
import { getAdminProject } from "@/services/projectInsights";
import { postProject, putProject } from "@/services/projects";
import { getSkillNotFilter } from "@/services/skillsApi";
import type { AdminProject } from "@/types/projectInsights";
import { FormDialog, FormSection, JsonFill, UploadField, useOwnerForm } from "../../form-dialog";
import { ChipsInput, Field, LoadError } from "../../owner-kit";
import { useLoad } from "../../use-load";
import { GithubFill } from "./project-autofill";

const loadTechs = () => getSkillNotFilter().then(({ skills }) => skills.map(({ title }) => title.toLowerCase()));
const JSON_EXAMPLE = '{ "nome": "", "descricao": "", "technologys": ["react"], "previewImage": "https://…", "deployment": "https://…" }';

interface Props { onClose: () => void; onSaved: () => Promise<void> | void }

function Form({ project, onClose, onSaved }: Props & { project?: AdminProject }) {
  const techs = useLoad(loadTechs);
  const form = useOwnerForm({
    schema: projectFormSchema,
    defaultValues: projectToForm(project),
    save: (data) => (project ? putProject(project.id, projectToPayload(data)) : postProject(projectToPayload(data))),
    onDone: async () => { toast.success(project ? "Projeto atualizado" : "Projeto criado"); await onSaved(); },
  });
  const { register, values, set, error } = form;
  return (
    <FormDialog
      title={project ? `Editar ${project.title}` : "Novo projeto"} description="Escreva em português; a tradução é automática."
      dirty={form.dirty} pending={form.pending} onSubmit={form.submit} onClose={onClose}
    >
      {!project && (
        <div className="space-y-2">
          <GithubFill onFill={form.fill} />
          <JsonFill example={JSON_EXAMPLE} onFill={(json) => form.fill(projectFromJson(json))} />
        </div>
      )}
      <FormSection title="Informações">
        <Field className="sm:col-span-2" label="Título *" error={error("title")}><Input {...register("title")} /></Field>
        <Field className="sm:col-span-2" label="Descrição *" hint={`${values.description.length}/500`} error={error("description")}><Textarea rows={4} {...register("description")} /></Field>
        <div className="sm:col-span-2">
          <ChipsInput label="Tecnologias *" lowercase hint="Enter adiciona. As cadastradas em Habilidades aparecem como sugestão." values={values.techs} onChange={(value) => set("techs", value)} suggestions={techs.data ?? undefined} error={error("techs")} />
        </div>
      </FormSection>
      <FormSection title="Imagens">
        <UploadField label="Capa *" folder="projects/preview" value={values.previewImage ? [values.previewImage] : []} onChange={([url = ""]) => set("previewImage", url)} error={error("previewImage")} />
        <UploadField label="Logo" hint="Usado em destaques pequenos; sem ele entra a capa" folder="projects/logo" value={values.logoUrl ? [values.logoUrl] : []} onChange={([url = ""]) => set("logoUrl", url)} error={error("logoUrl")} />
        <UploadField className="sm:col-span-2" multiple label="Capturas de tela" folder="projects/screenshots" value={values.screenshots} onChange={(urls) => set("screenshots", urls)} error={error("screenshots")} />
      </FormSection>
      <FormSection title="Links" hint="Deixe em branco o que não existir.">
        <Field label="App publicado" hint="Necessário para métricas e capturas" error={error("deployment")}><Input type="url" placeholder="https://" {...register("deployment")} /></Field>
        <Field label="Landing page" hint="Se for outra página. A do último projeto aparece no computador do site" error={error("landing")}><Input type="url" placeholder="https://" {...register("landing")} /></Field>
        <Field label="Repositório do frontend" error={error("frontend")}><Input type="url" placeholder="https://github.com/…" {...register("frontend")} /></Field>
        <Field label="Repositório do backend" error={error("backend")}><Input type="url" placeholder="https://github.com/…" {...register("backend")} /></Field>
        <div className="sm:col-span-2">
          <ChipsInput label="Vídeos do YouTube" hint={`Até ${MAX_VIDEOS} links`} placeholder="https://youtube.com/watch?v=…" values={values.videos} onChange={(value) => set("videos", value)} error={error("videos")} />
        </div>
      </FormSection>
      <FormSection title="Operação" hint="Usado pela Central para saber se o projeto está no ar.">
        <Field label="Nome da stack" hint="Como aparece no Portainer" error={error("stackName")}><Input {...register("stackName")} /></Field>
        <Field label="Endereço de verificação" hint="Página pública que responde quando o projeto está no ar" error={error("healthUrl")}><Input type="url" placeholder="https://" {...register("healthUrl")} /></Field>
        <div className="sm:col-span-2">
          <ChipsInput label="Containers esperados" hint="Nome exato de cada um. Se algum parar ou sumir, o projeto fica fora do ar." values={values.containerNames} onChange={(value) => set("containerNames", value)} error={error("containerNames")} />
        </div>
      </FormSection>
    </FormDialog>
  );
}

/** Na edição carrega o registro do banco: a listagem traz textos e imagens já formatados para o visitante. */
function EditForm({ id, ...props }: Props & { id: string }) {
  const { data, error, reload } = useLoad(useCallback(() => getAdminProject(id), [id]));
  if (data) return <Form project={data} {...props} />;
  return (
    <Dialog open onOpenChange={(open) => { if (!open) props.onClose(); }}>
      <DialogContent className="w-full flex-col sm:max-w-3xl" aria-describedby={undefined}>
        <DialogTitle className="font-principal text-xl">Editar projeto</DialogTitle>
        {error ? <LoadError full message={error} onRetry={reload} /> : <Skeleton className="h-96 w-full" />}
      </DialogContent>
    </Dialog>
  );
}

export const ProjectForm = ({ id, ...props }: Props & { id?: string }) => (id ? <EditForm id={id} {...props} /> : <Form {...props} />);
