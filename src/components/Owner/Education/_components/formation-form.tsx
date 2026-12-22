"use client";

import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { formationFromJson, formationSchema, formationToForm, formationToPayload, TIMELINE_TYPES } from "@/lib/validations/formations";
import { postFormation, putFormation } from "@/services/formationApi";
import { FORMATION_TYPES, type Formation } from "@/types/formations";
import { FormDialog, FormSection, JsonFill, Options, UploadField, useOwnerForm } from "../../form-dialog";
import { Field, SwitchField, selectClass } from "../../owner-kit";

const JSON_EXAMPLE = '{ "nome": "", "instituicao": "", "tipo": "course", "cargahoraria": 40, "dataInicio": "2026-01-10", "dataTermino": "2026-03-10", "descricao": "", "imagePreview": "https://…" }';

export function FormationForm({ item, onClose, onSaved }: { item?: Formation; onClose: () => void; onSaved: () => void }) {
  const form = useOwnerForm({
    schema: formationSchema,
    defaultValues: formationToForm(item),
    save: (data) => (item ? putFormation(item.id, formationToPayload(data)) : postFormation(formationToPayload(data))),
    onDone: () => { toast.success(item ? "Formação atualizada" : "Formação criada"); onSaved(); },
  });
  const { register, values, set, error } = form;
  return (
    <FormDialog
      title={item ? `Editar ${item.title}` : "Nova formação"} description="Escreva em português; a tradução é automática."
      dirty={form.dirty} pending={form.pending} onSubmit={form.submit} onClose={onClose}
    >
      {!item && <JsonFill example={JSON_EXAMPLE} onFill={(json) => form.fill(formationFromJson(json))} />}
      <FormSection title="Informações">
        <Field className="sm:col-span-2" label="Título *" error={error("title")}><Input {...register("title")} /></Field>
        <Field label="Instituição *" error={error("institution")}><Input {...register("institution")} /></Field>
        <Field label="Tipo *" error={error("type")}><select className={selectClass} {...register("type")}><Options options={FORMATION_TYPES} placeholder="Escolha" /></select></Field>
        <Field className="sm:col-span-2" label="Descrição *" error={error("description")}><Textarea rows={4} {...register("description")} /></Field>
      </FormSection>
      <FormSection title="Período">
        <Field label="Início *" error={error("initialDate")}><Input type="date" {...register("initialDate")} /></Field>
        <Field label={values.concluded ? "Término *" : "Previsão de término *"} error={error("endDate")}><Input type="date" {...register("endDate")} /></Field>
        <Field label="Carga horária (horas) *" error={error("workload")}><Input type="number" min={1} step={1} {...register("workload", { valueAsNumber: true })} /></Field>
        <div className="sm:pt-7"><SwitchField label="Já concluí" checked={values.concluded} onChange={(value) => set("concluded", value)} /></div>
      </FormSection>
      <FormSection title="Imagem e exibição">
        <UploadField label="Imagem *" folder="formations" value={values.image ? [values.image] : []} onChange={([url = ""]) => set("image", url)} error={error("image")} />
        <div className="space-y-4">
          <Field label="Link do certificado" error={error("certificationUrl")}><Input type="url" placeholder="https://" {...register("certificationUrl")} /></Field>
          <SwitchField
            label="Mostrar na linha do tempo" hint="Por padrão entram só tecnólogo, técnico e pós-graduação"
            checked={values.showInTimeline ?? TIMELINE_TYPES.includes(values.type)} onChange={(value) => set("showInTimeline", value)}
          />
        </div>
      </FormSection>
    </FormDialog>
  );
}
