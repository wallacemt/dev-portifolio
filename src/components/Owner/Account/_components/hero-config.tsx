"use client";

import { useMemo } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowRight, Sparkles } from "lucide-react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { type HeroFormData, heroSchema, heroToForm, heroToPayload } from "@/lib/validations/hero";
import { updateOwnerHero } from "@/services/ownerApi";
import { errorMessage } from "@/services/ownerRequest";
import { getAllProjects } from "@/services/projects";
import type { OwnerResponse } from "@/types/owner";
import { Field, SubmitButton, SwitchField, selectClass } from "../../owner-kit";
import { useLoad } from "../../use-load";

const STATUS = { available: "Disponível", limited: "Agenda limitada", unavailable: "Indisponível" } as const;
const DOT = { available: "bg-green-400", limited: "bg-amber-400", unavailable: "bg-red-400" } as const;
const loadProjects = () => getAllProjects().then(({ projects }) => projects);

export function HeroConfig({ owner, onUpdate }: { owner: OwnerResponse; onUpdate: () => Promise<void> }) {
  const projects = useLoad(loadProjects);
  const values = useMemo(() => heroToForm(owner), [owner]);
  const { register, handleSubmit, watch, setValue, formState: { errors, isSubmitting, isDirty } } = useForm<HeroFormData>({
    resolver: zodResolver(heroSchema),
    values,
  });
  const form = watch();

  const onSubmit = async (data: HeroFormData) => {
    try {
      await updateOwnerHero(heroToPayload(data));
      await onUpdate();
      toast.success("Hero atualizado", { description: "As traduções são geradas em segundo plano." });
    } catch (error) {
      toast.error(errorMessage(error));
    }
  };

  return (
    <Card className="mx-auto mt-6 w-full max-w-4xl bg-roxo600">
      <CardHeader>
        <CardTitle className="flex items-center gap-2"><Sparkles className="size-5" />Hero da landing</CardTitle>
        <CardDescription>Escreva em português: tagline, manifesto e legenda são traduzidos automaticamente.</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6" noValidate>
          <Field label="Tagline" hint={`${form.tagline.length}/160 · frase principal do hero`} error={errors.tagline?.message}>
            <Input {...register("tagline")} aria-invalid={!!errors.tagline} />
          </Field>
          <Field label="Manifesto" hint={`${form.manifesto.length}/200`} error={errors.manifesto?.message}>
            <Textarea rows={3} {...register("manifesto")} aria-invalid={!!errors.manifesto} />
          </Field>

          <fieldset className="grid gap-4 border-t border-white/10 pt-4 md:grid-cols-3">
            <legend className="sr-only">Disponibilidade</legend>
            <Field label="Disponibilidade">
              <select className={selectClass} {...register("status")}>
                {Object.entries(STATUS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
              </select>
            </Field>
            {form.status !== "available" && (
              <Field label="Livre a partir de" hint="Opcional"><Input type="date" {...register("availableFrom")} /></Field>
            )}
            <Field label="Responde em até (horas)" error={errors.responseTimeHours?.message}>
              <Input type="number" min={1} max={168} {...register("responseTimeHours", { valueAsNumber: true })} />
            </Field>
            <div className="flex flex-wrap gap-6 md:col-span-3">
              <SwitchField label="Aberto a freelance" checked={form.freelance} onChange={(value) => setValue("freelance", value, { shouldDirty: true })} />
              <SwitchField label="Aberto a vaga" checked={form.job} onChange={(value) => setValue("job", value, { shouldDirty: true })} />
              <p className="flex items-center gap-2 text-sm text-muted-foreground">
                <span className={`size-2 rounded-full ${DOT[form.status]}`} aria-hidden />
                {STATUS[form.status]}
              </p>
            </div>
          </fieldset>

          <fieldset className="grid gap-4 border-t border-white/10 pt-4 md:grid-cols-2">
            <legend className="float-left w-full font-medium md:col-span-2">Resultado em destaque</legend>
            <Field label="Antes" error={errors.before?.message}><Input placeholder="8 dias" {...register("before")} /></Field>
            <Field label="Depois" error={errors.after?.message}><Input placeholder="15 minutos" {...register("after")} /></Field>
            <Field label="Legenda" hint={`${form.caption.length}/120`} error={errors.caption?.message}><Input {...register("caption")} /></Field>
            <Field label="Projeto relacionado" hint={projects.error || "Opcional"}>
              {/* A key remonta o select quando as opções chegam, para o valor salvo aparecer. */}
              <select key={projects.data ? "ready" : "loading"} className={selectClass} {...register("projectId")}>
                <option value="">Nenhum</option>
                {projects.data?.map(({ id, title }) => <option key={id} value={id}>{title}</option>)}
              </select>
            </Field>
            {form.before && form.after && (
              <p className="flex flex-wrap items-center gap-2 rounded-md bg-roxo700/50 p-3 md:col-span-2" aria-label="Prévia do destaque">
                <span className="text-muted-foreground line-through">{form.before}</span><ArrowRight className="size-4" />
                <strong className="text-lg">{form.after}</strong><span className="text-sm text-muted-foreground">{form.caption}</span>
              </p>
            )}
          </fieldset>

          <div className="flex justify-end"><SubmitButton type="submit" pending={isSubmitting} disabled={!isDirty}>Salvar hero</SubmitButton></div>
        </form>
      </CardContent>
    </Card>
  );
}
