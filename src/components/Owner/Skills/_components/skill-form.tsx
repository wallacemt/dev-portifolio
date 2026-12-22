"use client";

import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { skillFromJson, skillSchema, skillToForm } from "@/lib/validations/skills";
import { postSkill, putSKill } from "@/services/skillsApi";
import { SKILL_TYPES, STACKS, type Skill } from "@/types/skills";
import { FormDialog, FormSection, JsonFill, Options, UploadField, useOwnerForm } from "../../form-dialog";
import { ChipsInput, Field, selectClass } from "../../owner-kit";

const JSON_EXAMPLE = '{ "title": "React", "image": "https://…", "stack": "frontend", "type": "lib", "subSkils": ["Hooks"] }';

export function SkillForm({ item, onClose, onSaved }: { item?: Skill; onClose: () => void; onSaved: () => void }) {
  const form = useOwnerForm({
    schema: skillSchema,
    defaultValues: skillToForm(item),
    save: (data) => (item ? putSKill(item.id, data) : postSkill(data)),
    onDone: () => { toast.success(item ? "Habilidade atualizada" : "Habilidade criada"); onSaved(); },
  });
  const { register, values, set, error } = form;
  return (
    <FormDialog
      title={item ? `Editar ${item.title}` : "Nova habilidade"} description="O nome não é traduzido; os tópicos são."
      dirty={form.dirty} pending={form.pending} onSubmit={form.submit} onClose={onClose}
    >
      {!item && <JsonFill example={JSON_EXAMPLE} onFill={(json) => form.fill(skillFromJson(json))} />}
      <FormSection title="Informações">
        <div className="space-y-4">
          <Field label="Título *" error={error("title")}><Input {...register("title")} /></Field>
          <Field label="Stack *" error={error("stack")}><select className={selectClass} {...register("stack")}><Options options={STACKS} placeholder="Escolha" /></select></Field>
          <Field label="Tipo *" error={error("type")}><select className={selectClass} {...register("type")}><Options options={SKILL_TYPES} placeholder="Escolha" /></select></Field>
        </div>
        <UploadField label="Imagem *" folder="skills" value={values.image ? [values.image] : []} onChange={([url = ""]) => set("image", url)} error={error("image")} />
      </FormSection>
      <FormSection title="Tópicos" hint="O que você domina nessa habilidade.">
        <div className="sm:col-span-2">
          <ChipsInput label="Lista de tópicos *" hint='Enter adiciona. Também dá para colar uma lista como ["Hooks", "Context"].' values={values.subSkils} onChange={(value) => set("subSkils", value)} error={error("subSkils")} />
        </div>
      </FormSection>
    </FormDialog>
  );
}
