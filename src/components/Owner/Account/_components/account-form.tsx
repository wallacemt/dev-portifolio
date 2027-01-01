"use client";

import Image from "next/image";
import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { accountSchema, accountToForm, accountToPayload, passwordSchema, type AccountFormData, type PasswordFormData } from "@/lib/validations/owner";
import { updateOwner } from "@/services/ownerApi";
import type { OwnerResponse } from "@/types/owner";
import { FormSection, UploadField, useOwnerForm } from "../../form-dialog";
import { Field, IconButton } from "../../owner-kit";
import { ProfileDialog } from "./profile-dialog";
import { ProfileValue, type ProfileEditorProps } from "./profile-section";

const fields = {
  name: { label: "Nome", hint: "Aparece no topo e no rodapé do site e nos e-mails." },
  avatar: { label: "Foto", hint: "Usada só nos dados para buscadores." },
  occupation: { label: "Ocupação", hint: "Aparece no rodapé, nos dados para buscadores e no topo quando não há frase." },
  about: { label: "Sobre", hint: "Aparece na seção Sobre." },
  cvLinkPT: { label: "Currículo em português", hint: "Aparece no topo, em Experiência, no rodapé e nos e-mails." },
  cvLinkEN: { label: "Currículo em inglês", hint: "Aparece no topo, em Experiência, no rodapé e nos e-mails." },
  email: { label: "E-mail", hint: "É o login do painel e recebe os avisos." },
};

export function AccountRead({ owner }: { owner: OwnerResponse }) {
  return (
    <dl className="owner-entry-list grid gap-5 sm:grid-cols-2">
      <ProfileValue {...fields.name}>{owner.name}</ProfileValue>
      <ProfileValue {...fields.occupation}>{owner.occupation}</ProfileValue>
      <ProfileValue {...fields.avatar}>
        {owner.avatar && <Image src={owner.avatar} alt="Foto do perfil" width={72} height={72} unoptimized className="size-[4.5rem] rounded-lg object-cover" />}
      </ProfileValue>
      <ProfileValue {...fields.email}>{owner.email}</ProfileValue>
      <div className="sm:col-span-2"><ProfileValue {...fields.about}>{owner.about}</ProfileValue></div>
      <ProfileValue {...fields.cvLinkPT}>{owner.cvLinkPT}</ProfileValue>
      <ProfileValue {...fields.cvLinkEN}>{owner.cvLinkEN}</ProfileValue>
    </dl>
  );
}

export function AccountForm({ owner, onClose, onUpdate }: ProfileEditorProps & {
  owner: OwnerResponse; onUpdate: (owner: OwnerResponse) => void;
}) {
  const original = accountToForm(owner);
  const form = useOwnerForm<AccountFormData>({
    schema: accountSchema,
    defaultValues: original,
    save: async (data) => {
      const changes = accountToPayload(data, original);
      if (Object.keys(changes).length) await updateOwner(changes);
      onUpdate({ ...owner, ...changes });
    },
    onDone: () => { toast.success("Perfil atualizado"); onClose(); },
  });
  const { register, values, set, error } = form;
  return (
    <ProfileDialog title="Editar dados pessoais" description="Escreva em português. A tradução é automática." dirty={form.dirty} pending={form.pending} onSubmit={form.submit} onClose={onClose}>
      <FormSection title="Sobre você">
        <Field {...fields.name} error={error("name")}><Input {...register("name")} /></Field>
        <Field {...fields.occupation} error={error("occupation")}><Input {...register("occupation")} /></Field>
        <UploadField {...fields.avatar} folder="avatar" value={values.avatar ? [values.avatar] : []} onChange={([url = ""]) => set("avatar", url)} error={error("avatar")} />
        <Field className="sm:col-span-2" {...fields.about} hint={`${fields.about.hint} ${values.about.length}/500`} error={error("about")}>
          <Textarea rows={5} {...register("about")} />
        </Field>
      </FormSection>
      <FormSection title="Currículos">
        <Field {...fields.cvLinkPT} error={error("cvLinkPT")}><Input type="url" {...register("cvLinkPT")} /></Field>
        <Field {...fields.cvLinkEN} error={error("cvLinkEN")}><Input type="url" {...register("cvLinkEN")} /></Field>
      </FormSection>
      <Field {...fields.email} error={error("email")}><Input type="email" autoComplete="username" {...register("email")} /></Field>
    </ProfileDialog>
  );
}

export function PasswordForm({ onClose }: ProfileEditorProps) {
  const [visible, setVisible] = useState(false);
  const form = useOwnerForm<PasswordFormData>({
    schema: passwordSchema,
    defaultValues: { password: "" },
    save: (data) => updateOwner(data),
    onDone: () => { toast.success("Senha atualizada"); onClose(); },
  });
  return (
    <ProfileDialog title="Trocar senha" description="A senha dá acesso ao painel." dirty={form.dirty} pending={form.pending} onSubmit={form.submit} onClose={onClose}>
      <div className="flex items-start gap-2">
        <Field className="min-w-0 flex-1" label="Nova senha" hint="Use de 8 a 50 caracteres." error={form.error("password")}>
          <Input type={visible ? "text" : "password"} autoComplete="new-password" {...form.register("password")} />
        </Field>
        <IconButton type="button" variant="outline" className="mt-5.5" label={visible ? "Esconder senha" : "Mostrar senha"} onClick={() => setVisible(!visible)}>
          {visible ? <EyeOff /> : <Eye />}
        </IconButton>
      </div>
    </ProfileDialog>
  );
}
