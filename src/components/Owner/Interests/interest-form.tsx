"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { spotifyEmbed } from "@/lib/spotify";
import { CATEGORIES, INTEREST_STATUS, type InterestFormData, interestSchema, interestToForm, interestToPayload } from "@/lib/validations/interest";
import { saveInterest } from "@/services/interestsApi";
import { errorMessage } from "@/services/ownerRequest";
import type { Interest, InterestCategory } from "@/types/interest";
import { FormDialog, FormSection, onInvalid } from "../form-dialog";
import { Field, SwitchField, selectClass } from "../owner-kit";

export function InterestForm({ category, item, onClose, onSaved }: {
  category: InterestCategory; item?: Interest; onClose: () => void; onSaved: (category: InterestCategory) => Promise<void>;
}) {
  const { register, handleSubmit, watch, setValue, formState: { errors, isDirty, isSubmitting } } = useForm<InterestFormData>({
    resolver: zodResolver(interestSchema),
    mode: "onChange",
    defaultValues: interestToForm(category, item),
  });
  const form = watch();
  const embed = form.category === "music" ? spotifyEmbed(form.embedUrl) : null;

  const onSubmit = async (data: InterestFormData) => {
    try {
      await saveInterest(interestToPayload(data), item?.id);
      toast.success(item ? "Interesse atualizado" : "Interesse criado");
      await onSaved(data.category);
      onClose();
    } catch (error) {
      toast.error(errorMessage(error));
    }
  };

  return (
    <FormDialog
      title={item ? `Editar ${item.title}` : "Novo interesse"} description="A nota é escrita em português e traduzida automaticamente."
      dirty={isDirty} pending={isSubmitting} onSubmit={handleSubmit(onSubmit, onInvalid)} onClose={onClose}
    >
        <FormSection title="Informações">
          <Field label="Categoria">
            <select className={selectClass} {...register("category")}>
              {Object.entries(CATEGORIES).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
            </select>
          </Field>
          <Field label="Situação">
            <select className={selectClass} {...register("status")}>
              <option value="">Não informar</option>
              {Object.entries(INTEREST_STATUS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
            </select>
          </Field>
          <Field label="Título *" error={errors.title?.message}><Input {...register("title")} /></Field>
          <Field label="Autor, artista ou estúdio" error={errors.byline?.message}><Input {...register("byline")} /></Field>
          <div className="sm:col-span-2">
            <SwitchField label="Traduzir o título" hint="Deixe desligado para nomes de obras; ligue para algo como “Ficção científica”" checked={form.translateTitle} onChange={(value) => setValue("translateTitle", value, { shouldDirty: true })} />
          </div>
          <Field className="sm:col-span-2" label="Nota" hint={`${form.note.length}/140`} error={errors.note?.message}><Textarea rows={2} {...register("note")} /></Field>
        </FormSection>
        <FormSection title="Links e exibição">
          <Field className="sm:col-span-2" label="Link" error={errors.url?.message}><Input type="url" placeholder="https://" {...register("url")} /></Field>
          {form.category === "music" && (
            <div className="space-y-3 sm:col-span-2">
              <Field label="Player do Spotify" hint="Link de playlist, álbum ou faixa" error={errors.embedUrl?.message}>
                <Input type="url" placeholder="https://open.spotify.com/playlist/…" {...register("embedUrl")} />
              </Field>
              {embed && <iframe src={embed} title="Prévia do player do Spotify" allow="encrypted-media" className="h-20 w-full rounded-lg" loading="lazy" />}
            </div>
          )}
          <SwitchField label="Visível no portfólio" checked={form.active} onChange={(value) => setValue("active", value, { shouldDirty: true })} />
        </FormSection>
    </FormDialog>
  );
}
