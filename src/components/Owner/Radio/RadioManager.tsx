"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ExternalLink, Loader2, Pause, Pencil, Play, Plus, Radio, SearchX, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { fullTrackUrl } from "@/components/Visitor/Radio/credit";
import { clockOf } from "@/lib/validations/radio";
import { errorMessage } from "@/services/ownerRequest";
import { deleteTrack, getRadio, getTrackAudio, type RadioTrack, setOnAir } from "@/services/radioApi";
import { ConfirmDialog, EmptyState, IconButton, LoadError, OwnerPage, OwnerTabs, SwitchField } from "../owner-kit";
import { useLoad } from "../use-load";
import { AnnouncerPanel } from "./announcer-panel";
import { BulkBar, checkboxClass, useSelection } from "./selection";
import { SyncPanel } from "./sync-panel";
import { TrackForm } from "./track-form";
import { Usage } from "./usage";

const REFRESH_MS = 20_000;
const plain = (text: string) => text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

/** Prévia de um trecho por vez, para conferir o corte. */
function usePreview() {
  const audio = useRef<HTMLAudioElement | null>(null);
  const [preview, setPreview] = useState<{ id: string; ready: boolean } | null>(null);
  const wanted = useRef<string | null>(null);
  const stop = useCallback(() => {
    wanted.current = null;
    if (audio.current) {
      audio.current.pause();
      URL.revokeObjectURL(audio.current.src);
      audio.current = null;
    }
    setPreview(null);
  }, []);
  useEffect(() => stop, [stop]);
  const play = async (id: string) => {
    stop();
    wanted.current = id;
    setPreview({ id, ready: false });
    try {
      const url = await getTrackAudio(id);
      if (wanted.current !== id) return URL.revokeObjectURL(url);
      audio.current = new Audio(url);
      audio.current.volume = 0.5;
      audio.current.onended = stop;
      await audio.current.play();
      setPreview({ id, ready: true });
    } catch (error) {
      if (wanted.current !== id) return;
      stop();
      toast.error(errorMessage(error));
    }
  };
  return { preview, play, stop };
}

export function RadioManager() {
  const { data, error, loading, reload } = useLoad(getRadio);
  const { preview, play, stop } = usePreview();
  const [search, setSearch] = useState("");
  const [form, setForm] = useState<RadioTrack | "new" | null>(null);
  const [deleting, setDeleting] = useState<RadioTrack | null>(null);
  const [switching, setSwitching] = useState(false);
  const [deletingMany, setDeletingMany] = useState(false);

  // A música e os ouvintes mudam sozinhos enquanto a página está aberta.
  useEffect(() => {
    const timer = setInterval(() => document.hidden || void reload(), REFRESH_MS);
    return () => clearInterval(timer);
  }, [reload]);

  const toggle = async (onAir: boolean) => {
    setSwitching(true);
    try {
      await setOnAir(onAir);
      toast.success(onAir ? "Rádio no ar" : "Rádio fora do ar");
      await reload();
    } catch (reason) {
      toast.error(errorMessage(reason));
    } finally {
      setSwitching(false);
    }
  };

  const tracks = data?.tracks.filter(({ title, artist }) => plain(`${title} ${artist}`).includes(plain(search.trim()))) ?? [];
  const now = data?.now.onAir ? data.now.track : null;
  const selection = useSelection(tracks.map(({ id }) => id));

  // Uma por vez: a API grava a lista a cada remoção. Falhando no meio, a lista é relida e o resto segue marcado.
  const removeSelected = async () => {
    try {
      for (const id of selection.selected) {
        if (preview?.id === id) stop();
        await deleteTrack(id);
      }
      selection.clear();
      toast.success("Músicas removidas");
    } finally {
      await reload();
    }
  };

  return (
    <OwnerPage
      title="Rádio" icon={<Radio className="size-6" />} description="As músicas que o site transmite ao vivo, na mesma hora para todo mundo."
      actions={data && <Button variant="primary" onClick={() => setForm("new")}><Plus />Adicionar música</Button>}
    >
      {error && <LoadError message={error} onRetry={reload} />}
      {!data && loading && <Skeleton className="h-60 w-full" />}
      {data && (
        <OwnerTabs tabs={[{ value: "musicas", label: "Músicas", content: (
        <div className="space-y-6">
          <section aria-label="Transmissão" className="flex flex-wrap items-center gap-x-8 gap-y-4 rounded-lg border border-white/10 bg-roxo600 p-4">
            <SwitchField
              label={data.onAir ? "No ar" : "Fora do ar"} checked={data.onAir} disabled={switching} onChange={toggle}
              hint={data.onAir ? "Quem liga o som do site ouve a rádio" : "O site fica só com o som do ambiente"}
            />
            {now && (
              <p className="min-w-0 text-sm" aria-live="polite">
                <span className="block text-xs text-muted-foreground">Tocando agora</span>
                <span className="break-words font-medium">{now.title}</span> <span className="break-words text-muted-foreground">{now.artist}</span>
              </p>
            )}
            {data.onAir && <p className="text-sm tabular-nums sm:ml-auto">{data.listeners} {data.listeners === 1 ? "ouvinte" : "ouvintes"}</p>}
          </section>

          {data.usage && <Usage usage={data.usage} tracks={data.tracks.length} />}

          {data.tracks.length > 0 && (
            <div className="flex flex-wrap items-center gap-3">
              <Input type="search" aria-label="Buscar música ou artista" placeholder="Buscar música ou artista" value={search} onChange={(event) => setSearch(event.target.value)} className="max-w-sm" />
              <p role="status" className="text-sm text-muted-foreground tabular-nums">{tracks.length} {tracks.length === 1 ? "música" : "músicas"}</p>
            </div>
          )}
          {tracks.length === 0 ? (
            <EmptyState icon={search ? <SearchX /> : <Radio />} title={search ? "Nenhuma música com esse nome" : "Nenhuma música ainda"}>{!search && "Use “Adicionar música” para começar."}</EmptyState>
          ) : (
            <>
            <BulkBar selection={selection}>
              <Button size="sm" variant="outline" onClick={() => setDeletingMany(true)}><Trash2 className="text-red-400" />Remover selecionadas</Button>
            </BulkBar>
            <ul className="divide-y divide-white/10 rounded-lg border border-white/10 bg-roxo600">
              {tracks.map((track) => {
                const playing = preview?.id === track.id;
                return (
                  <li key={track.id} className="flex items-center gap-3 px-3 py-2">
                    <input type="checkbox" className={checkboxClass} checked={selection.has(track.id)} onChange={() => selection.toggle(track.id)} aria-label={`Selecionar ${track.title}`} />
                    <IconButton variant="ghost" label={playing ? `Parar ${track.title}` : `Ouvir o trecho de ${track.title}`} onClick={() => (playing ? stop() : play(track.id))}>
                      {playing ? preview.ready ? <Pause /> : <Loader2 className="animate-spin" /> : <Play />}
                    </IconButton>
                    <div className="min-w-0 flex-1">
                      <p className="break-words font-medium leading-snug">{track.title}{now?.id === track.id && <span className="ml-2 text-xs font-normal text-role-link">no ar</span>}</p>
                      <p className="break-words text-sm text-muted-foreground">{track.artist}</p>
                    </div>
                    <p className="hidden text-xs text-muted-foreground tabular-nums sm:block">{clockOf(track.start)} a {clockOf(track.start + track.seconds)}</p>
                    <div className="flex shrink-0">
                      <span className="hidden sm:block"><Button asChild variant="ghost" size="icon"><a href={fullTrackUrl(track)} target="_blank" rel="noopener noreferrer" aria-label={`${track.title} no YouTube Music`}><ExternalLink /></a></Button></span>
                      <IconButton variant="ghost" label={`Editar ${track.title}`} onClick={() => setForm(track)}><Pencil /></IconButton>
                      <IconButton variant="ghost" label={`Remover ${track.title}`} onClick={() => setDeleting(track)}><Trash2 className="text-red-400" /></IconButton>
                    </div>
                  </li>
                );
              })}
            </ul>
            </>
          )}
        </div>
        ) }, { value: "pasta", label: data.missing ? `Pasta do computador (${data.missing} para revisar)` : "Pasta do computador", content: <SyncPanel onChanged={reload} /> }, { value: "falas", label: "Falas do Byte", content: <AnnouncerPanel /> }]} />
      )}
      {form && <TrackForm track={form === "new" ? undefined : form} onClose={() => setForm(null)} onSaved={reload} />}
      <ConfirmDialog open={deletingMany} title="Remover músicas" confirmLabel="Remover" onClose={() => setDeletingMany(false)} onConfirm={removeSelected}>
        {selection.selected.length === 1 ? "1 música sai" : `${selection.selected.length} músicas saem`} da rádio na hora e os arquivos são apagados. A sincronização da pasta não as manda de novo.
      </ConfirmDialog>
      <ConfirmDialog
        open={!!deleting} title="Remover música" confirmLabel="Remover" onClose={() => setDeleting(null)}
        onConfirm={async () => {
          if (!deleting) return;
          if (preview?.id === deleting.id) stop();
          await deleteTrack(deleting.id);
          toast.success("Música removida");
          await reload();
        }}
      >
        “{deleting?.title}” sai da rádio na hora, mesmo se estiver tocando, e o arquivo é apagado. A sincronização da pasta não a manda de novo.
      </ConfirmDialog>
    </OwnerPage>
  );
}
