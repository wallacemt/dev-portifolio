"use client";

import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { heroSchema, heroToForm, heroToPayload, type HeroFormData } from "@/lib/validations/hero";
import { updateOwnerHero } from "@/services/ownerApi";
import type { OwnerResponse } from "@/types/owner";
import { useOwnerForm } from "../../form-dialog";
import { Field, selectClass } from "../../owner-kit";
import { ProfileDialog } from "./profile-dialog";
import { ProfileValue, type ProfileEditorProps } from "./profile-section";

const STATUS = { available: "Disponível", limited: "Agenda limitada", unavailable: "Indisponível" } as const;
const OPEN_TO = { freelance: "Freelance", job: "Vagas" } as const;
const fields = {
  tagline: { label: "Frase do topo", hint: "É a frase principal no topo do site. Se ficar vazia, aparece a ocupação." },
  manifesto: { label: "Manifesto", hint: "Aparece na seção Sobre." },
  status: { label: "Disponibilidade", hint: "Aparece no topo do site e em Contato." },
  openTo: { label: "Aberto a", hint: "As opções de disponibilidade aparecem no topo do site e em Contato." },
  responseTimeHours: { label: "Prazo de resposta", hint: "Aparece em Contato e nos e-mails." },
};

export function HeroRead({ owner }: { owner: OwnerResponse }) {
  const { status, responseTimeHours, freelance, job } = heroToForm(owner);
  const openTo = [freelance && OPEN_TO.freelance, job && OPEN_TO.job].filter(Boolean).join(" e ");
  return (
    <dl className="owner-entry-list grid gap-5 sm:grid-cols-2">
      <ProfileValue {...fields.tagline}>{owner.tagline}</ProfileValue>
      <ProfileValue {...fields.manifesto}>{owner.manifesto}</ProfileValue>
      <ProfileValue {...fields.status}>{STATUS[status]}</ProfileValue>
      <ProfileValue {...fields.openTo}>{openTo || "Nenhuma opção selecionada"}</ProfileValue>
      <ProfileValue {...fields.responseTimeHours}>{responseTimeHours === 1 ? "Até 1 hora" : `Até ${responseTimeHours} horas`}</ProfileValue>
    </dl>
  );
}

export function HeroConfig({ owner, onClose, onUpdate }: ProfileEditorProps & {
  owner: OwnerResponse; onUpdate: (owner: OwnerResponse) => void;
}) {
  const form = useOwnerForm<HeroFormData>({
    schema: heroSchema,
    defaultValues: heroToForm(owner),
    save: async (data) => {
      const changes = heroToPayload(data, owner);
      if (Object.keys(changes).length) await updateOwnerHero(changes);
      onUpdate({ ...owner, ...changes });
    },
    onDone: () => { toast.success("Topo atualizado"); onClose(); },
  });
  const { register, error, values } = form;
  return (
    <ProfileDialog title="Editar topo e disponibilidade" description="Escreva em português. A tradução é automática." dirty={form.dirty} pending={form.pending} onSubmit={form.submit} onClose={onClose}>
      <Field {...fields.tagline} hint={`${fields.tagline.hint} ${values.tagline.length}/160`} error={error("tagline")}>
        <Input {...register("tagline")} />
      </Field>
      <Field {...fields.manifesto} hint={`${fields.manifesto.hint} ${values.manifesto.length}/200`} error={error("manifesto")}>
        <Textarea rows={3} {...register("manifesto")} />
      </Field>
      <Field {...fields.status} error={error("status")}>
        <select className={selectClass} {...register("status")}>
          {Object.entries(STATUS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
        </select>
      </Field>
      <fieldset>
        <legend className="text-sm font-medium">{fields.openTo.label}</legend>
        <p className="text-xs text-muted-foreground">{fields.openTo.hint}</p>
        <div className="flex flex-wrap gap-x-6">
          {(Object.keys(OPEN_TO) as (keyof typeof OPEN_TO)[]).map((key) => (
            <label key={key} className="flex min-h-11 cursor-pointer items-center gap-2 text-sm">
              <input type="checkbox" className="size-5 accent-role-action" {...register(key)} />{OPEN_TO[key]}
            </label>
          ))}
        </div>
      </fieldset>
      <Field {...fields.responseTimeHours} label="Prazo de resposta em horas" error={error("responseTimeHours")}>
        <Input type="number" min={1} max={168} {...register("responseTimeHours", { valueAsNumber: true })} />
      </Field>
    </ProfileDialog>
  );
}
