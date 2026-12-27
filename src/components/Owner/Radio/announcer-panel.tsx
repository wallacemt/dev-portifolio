"use client";

import { useEffect, useRef, useState } from "react";
import { Loader2, Mic, Pencil, Play, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { CLIP_TIMES } from "@/lib/validations/radio";
import { errorMessage } from "@/services/ownerRequest";
import { type AnnouncerClip, type ClipKind, deleteClip, getClipAudio, getClips, type Voice } from "@/services/radioApi";
import { ConfirmDialog, EmptyState, IconButton, LoadError } from "../owner-kit";
import { useLoad } from "../use-load";
import { ClipForm } from "./clip-form";

const GROUPS: { value: string; label: string; kinds: ClipKind[] }[] = [
  { value: "falas", label: "Falas soltas", kinds: ["line"] },
  { value: "hora", label: "Hora certa", kinds: ["pips", "opening", "closing", "hour"] },
  { value: "minutos", label: "Minutos", kinds: ["minute"] },
];
const KIND_LABEL: Record<ClipKind, string> = { line: "", opening: "Abre a hora certa", closing: "Encerra a hora certa", pips: "Bipes", hour: "Hora", minute: "Minuto" };
const REMOVABLE: ClipKind[] = ["line", "opening", "closing"];

/** O áudio só é baixado quando pedem para ouvir. */
function ClipAudio({ id, voice, label }: { id: string; voice: Voice; label: string }) {
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const mounted = useRef(true);
  useEffect(() => {
    mounted.current = true;
    return () => { mounted.current = false; };
  }, []);
  useEffect(() => () => { if (url) URL.revokeObjectURL(url); }, [url]);
  const load = async () => {
    setLoading(true);
    try {
      const next = await getClipAudio(id, voice);
      if (mounted.current) setUrl(next);
      else URL.revokeObjectURL(next);
    } catch (error) {
      toast.error(errorMessage(error));
    } finally {
      if (mounted.current) setLoading(false);
    }
  };
  if (url) {
    return (
      <audio
        controls autoPlay src={url} aria-label={label} className="h-9 w-full"
        // Uma voz de cada vez.
        onPlay={(event) => document.querySelectorAll("audio").forEach((other) => other !== event.currentTarget && other.pause())}
      />
    );
  }
  return (
    <Button type="button" variant="outline" size="sm" className="h-9 w-full" disabled={loading} onClick={load} aria-label={label}>
      {loading ? <Loader2 className="animate-spin" /> : <Play />}Ouvir
    </Button>
  );
}

function Side({ clip, voice, version }: { clip: AnnouncerClip; voice: Voice; version: number }) {
  const has = voice === "pt" ? clip.hasPt : clip.hasEn;
  const text = voice === "pt" ? clip.textPt : clip.textEn;
  const language = voice === "pt" ? "Português" : "Inglês";
  return (
    <div className="min-w-0 space-y-2">
      <p className="text-xs font-medium text-muted-foreground">{language}</p>
      {has
        ? <ClipAudio key={version} id={clip.id} voice={voice} label={`Ouvir em ${language.toLowerCase()}: ${clip.textPt}`} />
        : <p className="flex h-9 items-center justify-center rounded-md border border-dashed border-white/20 text-xs text-muted-foreground">Sem áudio</p>}
      <p lang={voice} className="break-words text-sm">{text || <span className="text-muted-foreground">Sem texto</span>}</p>
    </div>
  );
}

export function AnnouncerPanel() {
  const { data, error, loading, reload } = useLoad(getClips);
  const [group, setGroup] = useState(GROUPS[0].value);
  const [form, setForm] = useState<AnnouncerClip | "new" | null>(null);
  const [deleting, setDeleting] = useState<AnnouncerClip | null>(null);
  // Sobe a cada gravação, para os players esquecerem o áudio antigo.
  const [version, setVersion] = useState(0);
  const saved = async () => {
    await reload();
    setVersion((current) => current + 1);
  };
  const kinds = GROUPS.find(({ value }) => value === group)?.kinds ?? [];
  const clips = (data ?? []).filter(({ kind }) => kinds.includes(kind)).sort((a, b) => kinds.indexOf(a.kind) - kinds.indexOf(b.kind));

  return (
    <div className="space-y-4">
      {error && <LoadError message={error} onRetry={reload} />}
      {!data && loading && (
        <>
          <p role="status" className="text-sm text-muted-foreground">Carregando as falas. Na primeira vez pode levar um minuto.</p>
          <Skeleton className="h-60 w-full" />
        </>
      )}
      {data && (
        <>
          <div className="flex flex-wrap items-center gap-2">
            {GROUPS.map(({ value, label, kinds: included }) => (
              <Button key={value} size="sm" variant={group === value ? "primary" : "outline"} aria-pressed={group === value} onClick={() => setGroup(value)}>
                {label} <span className="tabular-nums opacity-70">{data.filter(({ kind }) => included.includes(kind)).length}</span>
              </Button>
            ))}
            <Button variant="primary" size="sm" className="sm:ml-auto" onClick={() => setForm("new")}><Plus />Nova fala</Button>
          </div>
          {clips.length === 0 ? (
            <EmptyState icon={<Mic />} title="Nenhuma fala aqui">Sem falas soltas, o Byte só diz a hora certa.</EmptyState>
          ) : (
            <ul className="grid gap-3 xl:grid-cols-2">
              {clips.map((clip) => (
                <li key={clip.id} className="rounded-lg border border-white/10 bg-roxo600 p-4">
                  <div className="mb-3 flex items-center gap-2">
                    <p className="min-w-0 flex-1 text-xs text-role-link">{clip.kind === "line" ? CLIP_TIMES[clip.when as keyof typeof CLIP_TIMES] : KIND_LABEL[clip.kind]}</p>
                    <IconButton variant="ghost" label={`Editar: ${clip.textPt}`} onClick={() => setForm(clip)}><Pencil /></IconButton>
                    {REMOVABLE.includes(clip.kind) && (
                      <IconButton variant="ghost" label={`Excluir: ${clip.textPt}`} onClick={() => setDeleting(clip)}><Trash2 className="text-red-400" /></IconButton>
                    )}
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Side clip={clip} voice="pt" version={version} />
                    <Side clip={clip} voice="en" version={version} />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </>
      )}
      {form && <ClipForm clip={form === "new" ? undefined : form} onClose={() => setForm(null)} onSaved={saved} />}
      <ConfirmDialog
        open={!!deleting} title="Excluir fala" onClose={() => setDeleting(null)}
        onConfirm={async () => {
          if (!deleting) return;
          await deleteClip(deleting.id);
          toast.success("Fala excluída");
          await reload();
        }}
      >
        “{deleting?.textPt}” sai do repertório do Byte e os áudios dos dois idiomas são apagados.
      </ConfirmDialog>
    </div>
  );
}
