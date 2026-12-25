"use client";

import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { AUDIO_ACCEPT, AUDIO_MAX_MB, creditOf, newTrackSchema, secondsOf, type TrackFormData, trackSchema } from "@/lib/validations/radio";
import { addTrack, type RadioTrack, updateTrack } from "@/services/radioApi";
import { FormDialog, FormSection, useOwnerForm } from "../form-dialog";
import { Field } from "../owner-kit";

export function TrackForm({ track, onClose, onSaved }: { track?: RadioTrack; onClose: () => void; onSaved: () => Promise<void> }) {
  const form = useOwnerForm<TrackFormData>({
    schema: track ? trackSchema : newTrackSchema,
    defaultValues: { title: track?.title ?? "", artist: track?.artist ?? "", start: "", file: null },
    save: ({ title, artist, start, file }) => (track ? updateTrack(track.id, { title, artist }) : addTrack({ title, artist, start: secondsOf(start), file: file as File })),
    onDone: async () => {
      toast.success(track ? "Música atualizada" : "Música na rádio");
      await onSaved();
      onClose();
    },
  });
  const pick = (file: File | null) => {
    form.set("file", file);
    if (!file) return;
    const { title, artist } = creditOf(file.name);
    if (!form.values.title) form.set("title", title);
    if (!form.values.artist && artist) form.set("artist", artist);
  };

  return (
    <FormDialog
      title={track ? `Editar ${track.title}` : "Adicionar música"}
      description={track ? "O nome vale na hora, inclusive se a música estiver tocando." : "A API guarda 2 minutos da música, no mesmo volume das outras. Leva alguns segundos."}
      dirty={form.dirty} pending={form.pending} onSubmit={form.submit} onClose={onClose}
    >
      {!track && (
        <FormSection title="Arquivo">
          <Field label="Música *" hint={`MP3, M4A, WAV, FLAC ou OGG, até ${AUDIO_MAX_MB} MB`} error={form.error("file")}>
            <Input type="file" accept={AUDIO_ACCEPT} onChange={(event) => pick(event.target.files?.[0] ?? null)} />
          </Field>
          <Field label="Começar em" hint="Minutos e segundos. Vazio, a API escolhe a parte mais marcante." error={form.error("start")}>
            <Input placeholder="1:05" {...form.register("start")} />
          </Field>
        </FormSection>
      )}
      <FormSection title="Crédito" hint="Aparece no tocador e leva à música inteira no YouTube Music.">
        <Field label="Título *" error={form.error("title")}><Input {...form.register("title")} /></Field>
        <Field label="Artista *" hint="Separe participações com vírgula" error={form.error("artist")}><Input {...form.register("artist")} /></Field>
      </FormSection>
    </FormDialog>
  );
}
