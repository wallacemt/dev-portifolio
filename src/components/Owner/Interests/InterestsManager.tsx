"use client";

import { useState } from "react";
import { closestCenter, DndContext, type DragEndEvent, KeyboardSensor, PointerSensor, useSensor, useSensors } from "@dnd-kit/core";
import { restrictToParentElement, restrictToVerticalAxis } from "@dnd-kit/modifiers";
import { arrayMove, SortableContext, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Edit, Eye, EyeOff, GripVertical, Heart, Music, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CATEGORIES, INTEREST_STATUS } from "@/lib/validations/interest";
import { cn } from "@/lib/utils";
import { deleteInterest, getInterests, reorderInterests, saveInterest } from "@/services/interestsApi";
import { errorMessage } from "@/services/ownerRequest";
import type { Interest, InterestCategory } from "@/types/interest";
import { ConfirmDialog, EmptyState, IconButton, LoadError, OwnerPage } from "../owner-kit";
import { useLoad } from "../use-load";
import { InterestForm } from "./interest-form";

/** Textos do leitor de tela; os padrões do dnd-kit são em inglês e leem os ids. */
const accessibility = (titles: Map<string, string>) => {
  const name = (id: string | number) => titles.get(String(id)) ?? "item";
  return {
    screenReaderInstructions: { draggable: "Espaço pega o item, as setas movem, espaço solta e Esc cancela." },
    announcements: {
      onDragStart: ({ active }: { active: { id: string | number } }) => `${name(active.id)} selecionado.`,
      onDragOver: ({ active, over }: { active: { id: string | number }; over: { id: string | number } | null }) => (over ? `${name(active.id)} sobre ${name(over.id)}.` : undefined),
      onDragEnd: ({ active }: { active: { id: string | number } }) => `${name(active.id)} solto.`,
      onDragCancel: ({ active }: { active: { id: string | number } }) => `Movimento de ${name(active.id)} cancelado.`,
    },
  };
};

function InterestRow({ item, onEdit, onDelete, onToggle }: { item: Interest; onEdit: () => void; onDelete: () => void; onToggle: () => void }) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({ id: item.id });
  return (
    <li
      ref={setNodeRef} style={{ transform: CSS.Translate.toString(transform), transition }}
      className={cn("flex items-center gap-3 rounded-lg border border-white/10 bg-roxo600 p-3", isDragging && "relative z-10 border-role-action shadow-lg", !item.active && "opacity-60")}
    >
      <button ref={setActivatorNodeRef} type="button" aria-label={`Reordenar ${item.title}`} className="cursor-grab touch-none rounded p-1 text-muted-foreground hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring" {...attributes} {...listeners}>
        <GripVertical className="size-5" />
      </button>
      <div className="min-w-0 flex-1">
        <p className="flex flex-wrap items-center gap-2">
          <span className="break-words font-medium">{item.title}</span>
          {item.byline && <span className="text-sm text-muted-foreground">{item.byline}</span>}
          {item.status && <Badge variant="secondary">{INTEREST_STATUS[item.status]}</Badge>}
          {item.embedUrl && <Badge variant="outline"><Music />Player</Badge>}
          {!item.active && <Badge variant="outline">Oculto</Badge>}
        </p>
        {item.note && <p className="break-words text-sm text-muted-foreground">{item.note}</p>}
      </div>
      <div className="flex shrink-0 gap-1 sm:gap-2">
        <IconButton variant="outline" label={item.active ? `Ocultar ${item.title}` : `Mostrar ${item.title}`} onClick={onToggle}>{item.active ? <EyeOff /> : <Eye />}</IconButton>
        <IconButton variant="outline" label={`Editar ${item.title}`} onClick={onEdit}><Edit /></IconButton>
        <IconButton variant="ghost" label={`Excluir ${item.title}`} onClick={onDelete}><Trash2 className="text-red-400" /></IconButton>
      </div>
    </li>
  );
}

export function InterestsManager() {
  const { data, setData, error, loading, reload } = useLoad(getInterests);
  const [category, setCategory] = useState<InterestCategory>("music");
  const [editing, setEditing] = useState<Interest | "new" | null>(null);
  const [deleting, setDeleting] = useState<Interest | null>(null);
  const sensors = useSensors(useSensor(PointerSensor), useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }));
  const itemsOf = (key: InterestCategory) => data?.filter((item) => item.category === key) ?? [];

  const onDragEnd = async ({ active, over }: DragEndEvent) => {
    if (!over || active.id === over.id || !data) return;
    const items = itemsOf(category);
    const from = items.findIndex(({ id }) => id === active.id);
    const to = items.findIndex(({ id }) => id === over.id);
    if (from < 0 || to < 0) return;
    const sorted = arrayMove(items, from, to);
    setData([...data.filter((item) => item.category !== category), ...sorted]);
    try {
      await reorderInterests(category, sorted.map(({ id }) => id));
    } catch (reason) {
      toast.error(errorMessage(reason));
      await reload();
    }
  };
  const toggle = async (item: Interest) => {
    try {
      await saveInterest({ active: !item.active }, item.id);
      await reload();
    } catch (reason) {
      toast.error(errorMessage(reason));
    }
  };

  return (
    <OwnerPage
      title="Além do código" icon={<Heart className="size-6" />} description="Interesses exibidos na landing. Arraste para ordenar."
      actions={<Button variant="primary" onClick={() => setEditing("new")}><Plus />Novo interesse</Button>}
    >
      {error && <LoadError message={error} onRetry={reload} />}
      {!data && loading && <Skeleton className="h-60 w-full" />}
      {data && (
        <Tabs value={category} onValueChange={(value) => setCategory(value as InterestCategory)}>
          <TabsList className="h-auto w-full flex-wrap">
            {Object.entries(CATEGORIES).map(([key, label]) => (
              <TabsTrigger key={key} value={key} className="h-8">{label}<span className="text-xs text-muted-foreground tabular-nums">{itemsOf(key as InterestCategory).length}</span></TabsTrigger>
            ))}
          </TabsList>
          <TabsContent value={category} className="pt-2">
            {itemsOf(category).length === 0 ? (
              <EmptyState icon={<Heart />} title={`Nada em ${CATEGORIES[category]}`}>Categorias vazias não aparecem no portfólio.</EmptyState>
            ) : (
              <DndContext id="interests" accessibility={accessibility(new Map(data.map(({ id, title }) => [id, title])))} sensors={sensors} collisionDetection={closestCenter} modifiers={[restrictToVerticalAxis, restrictToParentElement]} onDragEnd={onDragEnd}>
                <SortableContext items={itemsOf(category)} strategy={verticalListSortingStrategy}>
                  <ul className="space-y-2">
                    {itemsOf(category).map((item) => (
                      <InterestRow key={item.id} item={item} onEdit={() => setEditing(item)} onDelete={() => setDeleting(item)} onToggle={() => toggle(item)} />
                    ))}
                  </ul>
                </SortableContext>
              </DndContext>
            )}
          </TabsContent>
        </Tabs>
      )}
      {editing && (
        <InterestForm
          category={category} item={editing === "new" ? undefined : editing} onClose={() => setEditing(null)}
          onSaved={async (saved) => { setCategory(saved); await reload(); }}
        />
      )}
      <ConfirmDialog
        open={!!deleting} title="Excluir interesse" onClose={() => setDeleting(null)}
        onConfirm={async () => { if (deleting) await deleteInterest(deleting.id); toast.success("Interesse excluído"); await reload(); }}
      >
        “{deleting?.title}” e suas traduções serão apagados.
      </ConfirmDialog>
    </OwnerPage>
  );
}
