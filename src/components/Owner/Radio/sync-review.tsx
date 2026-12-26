"use client";

import { useState } from "react";
import { RotateCcw, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { errorMessage } from "@/services/ownerRequest";
import { ConfirmDialog } from "../owner-kit";
import { BulkBar, checkboxClass, useSelection } from "./selection";

interface Song {
  title: string;
  artist: string;
}

function Songs({ songs, selection }: { songs: (Song & { key: string })[]; selection: ReturnType<typeof useSelection> }) {
  return (
    <ul className="max-h-80 divide-y divide-white/10 overflow-y-auto rounded-lg border border-white/10 bg-roxo600">
      {songs.map(({ key, title, artist }) => (
        <li key={key}>
          <label className="flex cursor-pointer items-center gap-3 px-3 py-2">
            <input type="checkbox" className={checkboxClass} checked={selection.has(key)} onChange={() => selection.toggle(key)} />
            <span className="min-w-0 break-words text-sm">
              <span className="font-medium">{title}</span> <span className="text-muted-foreground">{artist}</span>
            </span>
          </label>
        </li>
      ))}
    </ul>
  );
}

/** Roda uma ação da lista, avisando se falhar e sem deixar clicar duas vezes. */
function useAction() {
  const [busy, setBusy] = useState(false);
  const run = async (action: () => Promise<unknown>) => {
    setBusy(true);
    try {
      await action();
    } catch (reason) {
      toast.error(errorMessage(reason));
    } finally {
      setBusy(false);
    }
  };
  return { busy, run };
}

/** Sumiram da pasta. Nada sai da rádio sem o dono mandar: pode ter sido engano. */
export function Missing({ songs, onDecide }: { songs: (Song & { id: string })[]; onDecide: (ids: string[], action: "remove" | "keep") => Promise<void> }) {
  const selection = useSelection(songs.map(({ id }) => id));
  const { busy, run } = useAction();
  const [asking, setAsking] = useState(false);
  if (!songs.length) return null;
  const decide = async (action: "remove" | "keep") => {
    await onDecide(selection.selected, action);
    selection.clear();
  };
  return (
    <section aria-label="Sumiram da pasta" className="space-y-3 rounded-lg border border-amber-300/40 p-4">
      <h2 className="font-medium">Sumiram da sua pasta ({songs.length})</h2>
      <p className="max-w-prose text-sm text-muted-foreground">
        Continuam na rádio até você decidir. Se foi engano, devolva os arquivos à pasta e sincronize de novo, ou escolha manter.
      </p>
      <BulkBar selection={selection}>
        <Button size="sm" variant="outline" disabled={busy} onClick={() => setAsking(true)}><Trash2 className="text-red-400" />Tirar da rádio</Button>
        <Button size="sm" variant="outline" disabled={busy} onClick={() => run(() => decide("keep"))}>Manter na rádio</Button>
      </BulkBar>
      <Songs songs={songs.map((song) => ({ ...song, key: song.id }))} selection={selection} />
      <ConfirmDialog open={asking} title="Tirar da rádio" confirmLabel="Tirar" onClose={() => setAsking(false)} onConfirm={() => decide("remove")}>
        {selection.selected.length === 1 ? "1 música sai" : `${selection.selected.length} músicas saem`} da rádio e os trechos são apagados. Se os arquivos voltarem à pasta, sobem de novo.
      </ConfirmDialog>
    </section>
  );
}

/** Removidas no admin: a sincronização não as traz de volta, a menos que o dono permita. */
export function Removed({ songs, onRestore }: { songs: (Song & { key: string })[]; onRestore: (keys: string[]) => Promise<void> }) {
  const selection = useSelection(songs.map(({ key }) => key));
  const { busy, run } = useAction();
  if (!songs.length) return null;
  return (
    <details className="rounded-lg border border-white/10 p-4">
      <summary className="cursor-pointer text-sm font-medium">Removidas por você ({songs.length})</summary>
      <div className="mt-3 space-y-3">
        <p className="text-sm text-muted-foreground">A sincronização não as envia. Ao permitir, sobem na próxima vez, se ainda estiverem na pasta.</p>
        <BulkBar selection={selection}>
          <Button
            size="sm" variant="outline" disabled={busy}
            onClick={() => run(async () => { await onRestore(selection.selected); selection.clear(); })}
          >
            <RotateCcw />Permitir de novo
          </Button>
        </BulkBar>
        <Songs songs={songs} selection={selection} />
      </div>
    </details>
  );
}
