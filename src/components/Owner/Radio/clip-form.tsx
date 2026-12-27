"use client";

import { useRef } from "react";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { AUDIO_ACCEPT, CLIP_KINDS, CLIP_TIMES, type ClipFormData, clipSchema } from "@/lib/validations/radio";
import { type AnnouncerClip, createClip, setClipAudio, updateClip } from "@/services/radioApi";
import { FormDialog, FormSection, Options, useOwnerForm } from "../form-dialog";
import { Field, selectClass } from "../owner-kit";

export function ClipForm({ clip, onClose, onSaved }: { clip?: AnnouncerClip; onClose: () => void; onSaved: () => Promise<void> }) {
  // Se o áudio falhar depois de criar, salvar de novo completa a mesma fala em vez de criar outra.
  const created = useRef<string | null>(clip?.id ?? null);
  const form = useOwnerForm<ClipFormData>({
    schema: clipSchema,
    defaultValues: { kind: clip?.kind ?? "line", when: clip?.when ?? "always", textPt: clip?.textPt ?? "", textEn: clip?.textEn ?? "", filePt: null, fileEn: null },
    save: async ({ kind, when, textPt, textEn, filePt, fileEn }) => {
      const text = { when, textPt, textEn };
      if (created.current) await updateClip(created.current, text);
      else created.current = (await createClip({ kind, ...text })).id;
      if (filePt) await setClipAudio(created.current, "pt", filePt);
      if (fileEn) await setClipAudio(created.current, "en", fileEn);
    },
    onDone: async () => {
      toast.success(clip ? "Fala atualizada" : "Fala criada");
      await onSaved();
      onClose();
    },
  });
  const close = () => {
    // A fala pode ter sido criada antes de o áudio falhar: a lista precisa mostrá-la.
    if (!clip && created.current) void onSaved();
    onClose();
  };
  const audioField = (name: "filePt" | "fileEn", label: string, has?: boolean) => (
    <Field label={label} hint={has ? "Vazio, o áudio atual continua" : "MP3, M4A, WAV, FLAC ou OGG, até 30 segundos"} error={form.error(name)}>
      <Input type="file" accept={AUDIO_ACCEPT} onChange={(event) => form.set(name, event.target.files?.[0] ?? null)} />
    </Field>
  );

  return (
    <FormDialog
      title={clip ? "Editar fala" : "Nova fala"}
      description="O texto é a sua anotação: a voz é a do arquivo enviado. A mudança vale na próxima fala do Byte."
      dirty={form.dirty} pending={form.pending} onSubmit={form.submit} onClose={close}
    >
      <FormSection title="Quando toca">
        {!clip && (
          <Field label="Tipo">
            <select className={selectClass} {...form.register("kind")}><Options options={CLIP_KINDS} /></select>
          </Field>
        )}
        {form.values.kind === "line" && (
          <Field label="Momento" hint="No horário de Salvador">
            <select className={selectClass} {...form.register("when")}><Options options={CLIP_TIMES} /></select>
          </Field>
        )}
      </FormSection>
      <FormSection title="Português" hint="Sem este áudio, a fala não vai ao ar.">
        {audioField("filePt", "Áudio", clip?.hasPt)}
        <Field label="Texto *" error={form.error("textPt")}><Textarea rows={3} {...form.register("textPt")} /></Field>
      </FormSection>
      <FormSection title="Inglês" hint="Sem este áudio, quem ouve em inglês recebe o português.">
        {audioField("fileEn", "Áudio", clip?.hasEn)}
        <Field label="Texto" error={form.error("textEn")}><Textarea rows={3} {...form.register("textEn")} /></Field>
      </FormSection>
    </FormDialog>
  );
}
