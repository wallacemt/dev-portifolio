"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { EXPERIENCE_TYPES, type ExperienceFormData, experienceSchema, experienceToForm, experienceToPayload, MODALITIES } from "@/lib/validations/experience";
import { saveExperience } from "@/services/experienceApi";
import { errorMessage } from "@/services/ownerRequest";
import { getAllProjects } from "@/services/projects";
import { getSkillNotFilter } from "@/services/skillsApi";
import type { Experience } from "@/types/experience";
import { FormDialog, FormSection, onInvalid } from "../form-dialog";
import { ChipsInput, Field, SwitchField, selectClass } from "../owner-kit";
import { useLoad } from "../use-load";

const loadOptions = async () => {
  const [{ projects }, { skills }] = await Promise.all([getAllProjects(), getSkillNotFilter()]);
  return { projects, techs: skills.map(({ title }) => title.toLowerCase()) };
};

const firstMessage = (error: unknown): string | undefined => {
  const { message, ...items } = (error ?? {}) as { message?: string } & Record<string, { message?: string } | undefined>;
  return message ?? Object.values(items).find((item) => item?.message)?.message;
};

export function ExperienceForm({ item, onClose, onSaved }: { item?: Experience; onClose: () => void; onSaved: () => Promise<void> }) {
  const options = useLoad(loadOptions);
  const { register, handleSubmit, watch, setValue, formState: { errors, isDirty, isSubmitting } } = useForm<ExperienceFormData>({
    resolver: zodResolver(experienceSchema),
    defaultValues: experienceToForm(item),
  });
  const form = watch();
  const set = <K extends "highlights" | "techs" | "current" | "active" | "featured">(name: K) => (value: ExperienceFormData[K]) =>
    setValue(name, value as never, { shouldDirty: true, shouldValidate: Boolean(errors[name]) });

  const onSubmit = async (data: ExperienceFormData) => {
    try {
      await saveExperience(experienceToPayload(data), item?.id);
      toast.success(item ? "Experiência atualizada" : "Experiência criada");
      await onSaved();
      onClose();
    } catch (error) {
      toast.error(errorMessage(error));
    }
  };

  return (
    <FormDialog
      title={item ? `Editar ${item.role}` : "Nova experiência"} description="Escreva em português; a tradução é automática."
      dirty={isDirty} pending={isSubmitting} onSubmit={handleSubmit(onSubmit, onInvalid)} onClose={onClose}
    >
        <FormSection title="Informações">
          <Field label="Tipo">
            <select className={selectClass} {...register("type")}>
              {Object.entries(EXPERIENCE_TYPES).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
            </select>
          </Field>
          <Field label={form.type === "project" ? "Nome do projeto *" : "Cargo *"} error={errors.role?.message}><Input {...register("role")} /></Field>
          <Field label={form.type === "project" ? "Organização" : "Empresa ou cliente *"} error={errors.org?.message}><Input {...register("org")} /></Field>
          <Field label="Site da organização" error={errors.orgUrl?.message}><Input type="url" placeholder="https://" {...register("orgUrl")} /></Field>
          <Field label="Projeto do portfólio" hint={options.error || "Opcional: cria o link para a página do projeto"}>
            <select key={options.data ? "ready" : "loading"} className={selectClass} {...register("projectId")}>
              <option value="">Nenhum</option>
              {options.data?.projects.map(({ id, title }) => <option key={id} value={id}>{title}</option>)}
            </select>
          </Field>
          <Field label="Modalidade">
            <select className={selectClass} {...register("modality")}>
              <option value="">Não informar</option>
              {Object.entries(MODALITIES).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
            </select>
          </Field>
        </FormSection>
        <FormSection title="Período">
          {/* Navegadores sem type="month" caem para texto; o placeholder e a validação cobrem o formato. */}
          <Field label="Início *" error={errors.start?.message}><Input type="month" placeholder="AAAA-MM" {...register("start")} /></Field>
          <div className="space-y-3">
            {!form.current && <Field label="Fim *" error={errors.end?.message}><Input type="month" placeholder="AAAA-MM" {...register("end")} /></Field>}
            <SwitchField label="É a atividade atual" checked={form.current} onChange={set("current")} />
          </div>
        </FormSection>
        <FormSection title="Conteúdo">
          <Field className="sm:col-span-2" label="Descrição *" hint={`${form.description.length}/1000`} error={errors.description?.message}>
            <Textarea rows={4} {...register("description")} />
          </Field>
          <div className="sm:col-span-2">
            <ChipsInput label="Destaques" hint="Resultados concretos, um por vez. Até 12." placeholder="Reduzi o deploy de 40 para 6 minutos" values={form.highlights} onChange={set("highlights")} error={firstMessage(errors.highlights)} />
          </div>
          <div className="sm:col-span-2">
            <ChipsInput label="Tecnologias" lowercase values={form.techs} onChange={set("techs")} suggestions={options.data?.techs} error={firstMessage(errors.techs)} />
          </div>
        </FormSection>
        <FormSection title="Exibição">
          <SwitchField label="Visível no portfólio" checked={form.active} onChange={set("active")} />
          <SwitchField label="Destaque" hint="Aparece também na landing" checked={form.featured} onChange={set("featured")} />
        </FormSection>
    </FormDialog>
  );
}
