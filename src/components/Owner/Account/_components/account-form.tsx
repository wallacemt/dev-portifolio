"use client";

import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { toast } from "sonner";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { type AccountFormData, accountSchema, accountToForm, accountToPayload } from "@/lib/validations/owner";
import { updateOwner } from "@/services/ownerApi";
import type { OwnerResponse } from "@/types/owner";
import { FormSection, UploadField, useOwnerForm } from "../../form-dialog";
import { Field, IconButton, SaveBar } from "../../owner-kit";

export function AccountForm({ owner, onUpdate }: { owner: OwnerResponse; onUpdate: () => Promise<void> }) {
  const [showPassword, setShowPassword] = useState(false);
  const form = useOwnerForm<AccountFormData>({
    schema: accountSchema,
    defaultValues: accountToForm(owner),
    save: async (data) => { await updateOwner(accountToPayload(data)); form.reset({ ...data, password: "" }); },
    onDone: async () => { toast.success("Perfil atualizado"); await onUpdate(); },
  });
  const { register, values, set, error } = form;
  return (
    <Card className="max-w-4xl bg-roxo600">
      <CardContent>
        <form noValidate onSubmit={form.submit} className="space-y-8">
          <FormSection title="Sobre você" hint="Escreva em português; a tradução é automática.">
            <UploadField label="Foto" folder="avatar" value={values.avatar ? [values.avatar] : []} onChange={([url = ""]) => set("avatar", url)} error={error("avatar")} />
            <div className="space-y-4">
              <Field label="Nome *" error={error("name")}><Input {...register("name")} /></Field>
              <Field label="Ocupação *" error={error("occupation")}><Input {...register("occupation")} /></Field>
              <Field label="Data de nascimento *" error={error("birthDate")}><Input type="date" {...register("birthDate")} /></Field>
            </div>
            <Field className="sm:col-span-2" label="Sobre *" hint={`${values.about.length}/500`} error={error("about")}><Textarea rows={5} {...register("about")} /></Field>
          </FormSection>
          <FormSection title="Currículos" hint="Em branco, o botão some do portfólio.">
            <Field label="Em português" error={error("cvLinkPT")}><Input type="url" placeholder="https://" {...register("cvLinkPT")} /></Field>
            <Field label="Em inglês" error={error("cvLinkEN")}><Input type="url" placeholder="https://" {...register("cvLinkEN")} /></Field>
          </FormSection>
          <FormSection title="Acesso ao painel">
            <Field label="E-mail *" error={error("email")}><Input type="email" autoComplete="username" {...register("email")} /></Field>
            <div className="flex items-start gap-2">
              <Field className="flex-1" label="Nova senha" hint="Em branco mantém a atual" error={error("password")}><Input type={showPassword ? "text" : "password"} autoComplete="new-password" {...register("password")} /></Field>
              <IconButton type="button" variant="outline" className="mt-6.5" label={showPassword ? "Esconder senha" : "Mostrar senha"} onClick={() => setShowPassword(!showPassword)}>{showPassword ? <EyeOff /> : <Eye />}</IconButton>
            </div>
          </FormSection>
          <SaveBar dirty={form.dirty} pending={form.pending} onDiscard={() => form.reset()}>Salvar perfil</SaveBar>
        </form>
      </CardContent>
    </Card>
  );
}
