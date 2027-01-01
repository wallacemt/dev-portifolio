"use client";

import Image from "next/image";
import { useState } from "react";
import { closestCenter, DndContext, type DragEndEvent, KeyboardSensor, PointerSensor, useSensor, useSensors } from "@dnd-kit/core";
import { arrayMove, rectSortingStrategy, SortableContext, sortableKeyboardCoordinates, useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Edit, GripVertical, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { errorMessage } from "@/services/ownerRequest";
import { deletePortrait, getOwnerPortraits, reorderPortraits } from "@/services/portraitsApi";
import type { OwnerPortrait } from "@/types/portrait";
import { sortableTexts } from "../dnd-texts";
import { ConfirmDialog, EmptyState, IconButton, LoadError, OwnerPage } from "../owner-kit";
import { useLoad } from "../use-load";
import { PortraitForm } from "./portrait-form";

/** A mesma regra da API, que recusa a mais. */
const MAX_PHOTOS = 16;

function PhotoCard({ photo, position, only, onEdit, onDelete }: { photo: OwnerPortrait; position: number; only: boolean; onEdit: () => void; onDelete: () => void }) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({ id: photo.id });
  return (
    <li
      ref={setNodeRef} style={{ transform: CSS.Translate.toString(transform), transition }}
      className={cn("overflow-hidden rounded-lg border border-white/10 owner-vidro", isDragging && "relative z-10 border-role-action shadow-lg")}
    >
      <div className="relative aspect-4/5 bg-black/30">
        <Image src={photo.preview} alt={photo.alt} fill unoptimized={!photo.preview.startsWith("/")} sizes="(min-width: 1280px) 16rem, 45vw" className="object-cover" />
        <span className="absolute top-2 left-2 rounded bg-black/65 px-2 py-0.5 text-xs tabular-nums">{position === 1 ? "1, abre a seção" : position}</span>
      </div>
      <div className="flex items-center justify-between gap-1 p-2">
        <button ref={setActivatorNodeRef} type="button" aria-label={`Reordenar foto ${position}`} className="grid size-10 cursor-grab touch-none place-items-center rounded text-muted-foreground hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring" {...attributes} {...listeners}>
          <GripVertical className="size-5" />
        </button>
        <div className="flex gap-1">
          <IconButton variant="outline" label={`Editar foto ${position}`} onClick={onEdit}><Edit /></IconButton>
          <IconButton variant="ghost" label={only ? "A seção precisa de ao menos uma foto" : `Excluir foto ${position}`} disabled={only} onClick={onDelete}><Trash2 className="text-red-400" /></IconButton>
        </div>
      </div>
    </li>
  );
}

export function PortraitsManager() {
  const { data, setData, error, loading, refreshing, updatedAt, reload } = useLoad(getOwnerPortraits);
  const [editing, setEditing] = useState<OwnerPortrait | "new" | null>(null);
  const [deleting, setDeleting] = useState<OwnerPortrait | null>(null);
  const sensors = useSensors(useSensor(PointerSensor), useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }));

  const onDragEnd = async ({ active, over }: DragEndEvent) => {
    if (!data || !over || active.id === over.id) return;
    const sorted = arrayMove(data, data.findIndex(({ id }) => id === active.id), data.findIndex(({ id }) => id === over.id));
    setData(sorted);
    try {
      await reorderPortraits(sorted.map(({ id }) => id));
    } catch (reason) {
      toast.error(errorMessage(reason));
      await reload();
    }
  };

  const full = (data?.length ?? 0) >= MAX_PHOTOS;
  return (
    <OwnerPage
      title="Fotos" description="As fotos de “Metade código, metade música”. Arraste para ordenar; a primeira abre a seção."
      onRefresh={reload} refreshing={refreshing} updatedAt={updatedAt}
      help={<p>Aparecem na landing, na seção “Metade código, metade música”. Arraste para ordenar; a primeira abre a seção, e a última que restar não pode ser apagada.</p>}
      actions={<Button variant="primary" disabled={!data || full} title={full ? `O limite é de ${MAX_PHOTOS} fotos` : undefined} onClick={() => setEditing("new")}><Plus />Nova foto</Button>}
    >
      {error && <LoadError full={!data} message={error} onRetry={reload} />}
      {!data && loading && <Skeleton className="h-80 w-full" />}
      {data?.length === 0 && <EmptyState figure="vazio" title="Nenhuma foto cadastrada">Use “Nova foto” para começar.</EmptyState>}
      {data && (
        <DndContext id="portraits" accessibility={sortableTexts(new Map(data.map(({ id }, index) => [id, `Foto ${index + 1}`])))} sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
          <SortableContext items={data} strategy={rectSortingStrategy}>
            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
              {data.map((photo, index) => (
                <PhotoCard key={photo.id} photo={photo} position={index + 1} only={data.length === 1} onEdit={() => setEditing(photo)} onDelete={() => setDeleting(photo)} />
              ))}
            </ul>
          </SortableContext>
        </DndContext>
      )}
      {editing && <PortraitForm photo={editing === "new" ? undefined : editing} onClose={() => setEditing(null)} onSaved={reload} />}
      <ConfirmDialog
        open={!!deleting} title="Excluir foto" onClose={() => setDeleting(null)}
        onConfirm={async () => { if (deleting) await deletePortrait(deleting.id); toast.success("Foto excluída"); await reload(); }}
      >
        “{deleting?.alt}” sai do site.
      </ConfirmDialog>
    </OwnerPage>
  );
}
