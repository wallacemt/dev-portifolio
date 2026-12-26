"use client";

import { useEffect, useRef, useState } from "react";
import { ImagePlus, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { needsUpload, portraitSchema, portraitToForm, portraitToPayload } from "@/lib/validations/portrait";
import { errorMessage } from "@/services/ownerRequest";
import { preparePhoto, savePortrait, uploadPhoto } from "@/services/portraitsApi";
import type { OwnerPortrait } from "@/types/portrait";
import { FormDialog, useOwnerForm } from "../form-dialog";
import { Field } from "../owner-kit";
import { CropEditor } from "./crop-editor";

const MAX_MB = 30;

/** A foto só sobe ao salvar: escolher e desistir não deixa arquivo perdido no Cloudinary. */
export function PortraitForm({ photo, onClose, onSaved }: { photo?: OwnerPortrait; onClose: () => void; onSaved: () => Promise<void> }) {
  const input = useRef<HTMLInputElement>(null);
  const [reading, setReading] = useState(false);
  const { values, register, set, error, submit, dirty, pending } = useOwnerForm({
    schema: portraitSchema,
    defaultValues: portraitToForm(photo),
    save: async (data) => savePortrait(portraitToPayload(needsUpload(data) ? { ...data, url: await uploadPhoto(data.url) } : data), photo?.id),
    onDone: async () => {
      toast.success(photo ? "Foto atualizada" : "Foto adicionada");
      await onSaved();
      onClose();
    },
  });

  const blob = values.url.startsWith("blob:") ? values.url : null;
  useEffect(() => () => { if (blob) URL.revokeObjectURL(blob); }, [blob]);

  const choose = async (file?: File) => {
    if (!file) return;
    if (!file.type.startsWith("image/") || file.size > MAX_MB * 1024 * 1024) return void toast.error(`Use uma imagem de até ${MAX_MB} MB.`);
    setReading(true);
    try {
      const url = URL.createObjectURL(await preparePhoto(file));
      set("crop", null);
      set("url", url);
    } catch (reason) {
      toast.error(errorMessage(reason, "Não foi possível abrir esta foto. Tente em JPG ou PNG."));
    } finally {
      setReading(false);
    }
  };

  return (
    <FormDialog
      title={photo ? "Editar foto" : "Nova foto"} description="Arraste a foto para escolher a área que aparece no site."
      dirty={dirty} pending={pending} onSubmit={submit} onClose={onClose}
    >
      <div className="grid items-start gap-6 sm:grid-cols-[minmax(0,19rem)_1fr]" onDragOver={(event) => event.preventDefault()} onDrop={(event) => { event.preventDefault(); void choose(event.dataTransfer.files[0]); }}>
        {values.url ? (
          <CropEditor key={values.url} src={values.url} crop={values.crop} onChange={(crop) => set("crop", crop)} />
        ) : (
          <button
            type="button" onClick={() => input.current?.click()} disabled={reading}
            className="flex aspect-4/5 w-full flex-col items-center justify-center gap-2 rounded-md border border-dashed border-white/25 text-sm text-muted-foreground transition-colors hover:border-role-action hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
          >
            {reading ? <Loader2 className="size-6 animate-spin" /> : <ImagePlus className="size-6" />}
            {reading ? "Abrindo…" : "Escolher ou soltar a foto"}
          </button>
        )}
        <div className="flex flex-col gap-5">
          <input ref={input} type="file" accept="image/*" hidden onChange={(event) => { void choose(event.target.files?.[0]); event.target.value = ""; }} />
          {error("url") && <p role="alert" className="text-sm text-red-400">{error("url")}</p>}
          {values.url && <Button type="button" variant="outline" className="self-start" disabled={reading || pending} onClick={() => input.current?.click()}>{reading ? <Loader2 className="animate-spin" /> : <ImagePlus />}Trocar a foto</Button>}
          <Field label="Descrição *" hint="Lida para quem não enxerga a foto. Escreva em português: a tradução é automática." error={error("alt")}>
            <Textarea rows={4} placeholder="Ex.: Wallace toca violino em uma laje, com a cidade ao fundo." {...register("alt")} />
          </Field>
        </div>
      </div>
    </FormDialog>
  );
}
