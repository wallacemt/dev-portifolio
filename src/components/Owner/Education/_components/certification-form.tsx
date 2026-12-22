"use client";

import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { certificationSchema, certificationToForm, certificationToPayload } from "@/lib/validations/credentials";
import { createCertification, updateCertification } from "@/services/certificationApi";
import { CERTIFICATION_STATUS, type Certification } from "@/types/badges";
import { FormDialog, FormSection, Options, UploadField, useOwnerForm } from "../../form-dialog";
import { Field, SwitchField, selectClass } from "../../owner-kit";

export function CertificationForm({ item, onClose, onSaved }: { item?: Certification; onClose: () => void; onSaved: () => void }) {
  const form = useOwnerForm({
    schema: certificationSchema,
    defaultValues: certificationToForm(item),
    save: async (data) => { await (item ? updateCertification(item.id, certificationToPayload(data)) : createCertification(certificationToPayload(data))); },
    onDone: () => { toast.success(item ? "Certificação atualizada" : "Certificação criada"); onSaved(); },
  });
  const { register, values, set, error } = form;
  const obtained = values.status === "obtained";
  return (
    <FormDialog
      title={item ? `Editar ${item.title}` : "Nova certificação"} description="Escreva em português; a tradução é automática."
      dirty={form.dirty} pending={form.pending} onSubmit={form.submit} onClose={onClose}
    >
      <FormSection title="Informações">
        <Field className="sm:col-span-2" label="Título *" error={error("title")}><Input {...register("title")} /></Field>
        <Field className="sm:col-span-2" label="Emissor *" error={error("issuer")}><Input {...register("issuer")} /></Field>
        <Field className="sm:col-span-2" label="Descrição *" error={error("description")}><Textarea rows={3} {...register("description")} /></Field>
      </FormSection>
      <FormSection title="Andamento">
        <Field className="sm:col-span-2" label="Situação"><select className={selectClass} {...register("status")}><Options options={CERTIFICATION_STATUS} /></select></Field>
        {obtained ? <>
          <Field label="Data de emissão *" error={error("issueDate")}><Input type="date" {...register("issueDate")} /></Field>
          <Field label="Validade" hint="Opcional"><Input type="date" {...register("expirationDate")} /></Field>
        </> : <Field label="Previsão" hint="Opcional"><Input type="date" {...register("targetDate")} /></Field>}
      </FormSection>
      <FormSection title="Credencial">
        <Field label={`Link da credencial${obtained ? " *" : ""}`} hint="Página de verificação" error={error("credentialUrl")}><Input type="url" placeholder="https://" {...register("credentialUrl")} /></Field>
        <Field label="ID da credencial"><Input {...register("credentialId")} /></Field>
        <UploadField label="Imagem do selo" folder="certifications/badges" value={values.badgeImageUrl ? [values.badgeImageUrl] : []} onChange={([url = ""]) => set("badgeImageUrl", url)} error={error("badgeImageUrl")} />
        <div className="space-y-4">
          <Field label="Link do PDF" error={error("certificateFile")}><Input type="url" placeholder="https://" {...register("certificateFile")} /></Field>
          <UploadField pdf label="PDF do certificado" folder="certifications/files" value={values.certificateFile ? [values.certificateFile] : []} onChange={([url = ""]) => set("certificateFile", url)} />
        </div>
      </FormSection>
      <FormSection title="Exibição">
        <SwitchField label="Destaque" hint="Aparece também na landing" checked={values.featured} onChange={(value) => set("featured", value)} />
        <SwitchField label="Mostrar na linha do tempo" checked={values.showInTimeline} onChange={(value) => set("showInTimeline", value)} />
      </FormSection>
    </FormDialog>
  );
}
