"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { EXPERIENCE_TYPES, type ExperienceFormData, experienceSchema, experienceToForm, experienceToPayload, MODALITIES } from "@/lib/validations/experience";
import { saveExperience } from "@/services/experienceApi";
import { errorMessage } from "@/services/ownerRequest";
import { getAllProjects } from "@/services/projects";
import { getSkillNotFilter } from "@/services/skillsApi";
import type { Experience } from "@/types/experience";
import { ChipsInput, Field, SubmitButton, SwitchField, selectClass } from "../owner-kit";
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
  const { register, handleSubmit, watch, setValue, formState: { errors, isSubmitting } } = useForm<ExperienceFormData>({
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
    <Dialog open onOpenChange={(open) => { if (!open) onClose(); }}>
      <DialogContent className="max-h-[90vh] w-full flex-col overflow-y-auto sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle className="font-principal">{item ? "Editar experiência" : "Nova experiência"}</DialogTitle>
          <DialogDescription>Escreva em português; a tradução é automática.</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="grid gap-4 md:grid-cols-2" noValidate>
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
          {/* Navegadores sem type="month" caem para texto; o placeholder e a validação cobrem o formato. */}
          <Field label="Início *" error={errors.start?.message}><Input type="month" placeholder="AAAA-MM" {...register("start")} /></Field>
          <div className="space-y-3">
            {!form.current && <Field label="Fim *" error={errors.end?.message}><Input type="month" placeholder="AAAA-MM" {...register("end")} /></Field>}
            <SwitchField label="É a atividade atual" checked={form.current} onChange={set("current")} />
          </div>
          <Field className="md:col-span-2" label="Descrição *" hint={`${form.description.length}/1000`} error={errors.description?.message}>
            <Textarea rows={4} {...register("description")} />
          </Field>
          <div className="md:col-span-2">
            <ChipsInput label="Destaques" hint="Resultados concretos, um por vez. Até 12." placeholder="Reduzi o deploy de 40 para 6 minutos" values={form.highlights} onChange={set("highlights")} error={firstMessage(errors.highlights)} />
          </div>
          <div className="md:col-span-2">
            <ChipsInput label="Tecnologias" lowercase values={form.techs} onChange={set("techs")} suggestions={options.data?.techs} error={firstMessage(errors.techs)} />
          </div>
          <SwitchField label="Visível no portfólio" checked={form.active} onChange={set("active")} />
          <SwitchField label="Destaque" hint="Aparece também na landing" checked={form.featured} onChange={set("featured")} />
          <DialogFooter className="md:col-span-2">
            <Button type="button" variant="outline" onClick={onClose} disabled={isSubmitting}>Cancelar</Button>
            <SubmitButton type="submit" pending={isSubmitting}>Salvar</SubmitButton>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
