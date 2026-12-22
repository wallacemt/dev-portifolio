"use client";

import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { badgeSchema, badgeToForm } from "@/lib/validations/credentials";
import { createBadge, updateBadge } from "@/services/badgeApi";
import type { Badge } from "@/types/badges";
import { FormDialog, FormSection, UploadField, useOwnerForm } from "../../form-dialog";
import { Field } from "../../owner-kit";

export function BadgeForm({ item, onClose, onSaved }: { item?: Badge; onClose: () => void; onSaved: () => void }) {
  const form = useOwnerForm({
    schema: badgeSchema,
    defaultValues: badgeToForm(item),
    save: async (data) => { await (item ? updateBadge(item.id, data) : createBadge(data)); },
    onDone: () => { toast.success(item ? "Badge atualizado" : "Badge criado"); onSaved(); },
  });
  const { register, values, set, error } = form;
  return (
    <FormDialog
      title={item ? `Editar ${item.title}` : "Novo badge"} description="Escreva em português; a tradução é automática."
      dirty={form.dirty} pending={form.pending} onSubmit={form.submit} onClose={onClose}
    >
      <FormSection title="Informações">
        <Field className="sm:col-span-2" label="Título *" error={error("title")}><Input {...register("title")} /></Field>
        <Field label="Emissor *" error={error("issuer")}><Input {...register("issuer")} /></Field>
        <Field label="Data de emissão *" error={error("issueDate")}><Input type="date" {...register("issueDate")} /></Field>
        <Field className="sm:col-span-2" label="Descrição *" error={error("description")}><Textarea rows={3} {...register("description")} /></Field>
      </FormSection>
      <FormSection title="Imagem e verificação">
        <UploadField label="Imagem *" folder="badges" value={values.imageUrl ? [values.imageUrl] : []} onChange={([url = ""]) => set("imageUrl", url)} error={error("imageUrl")} />
        <Field label="Link do badge" hint="Página de verificação, como a do Credly" error={error("badgeUrl")}><Input type="url" placeholder="https://" {...register("badgeUrl")} /></Field>
      </FormSection>
    </FormDialog>
  );
}
