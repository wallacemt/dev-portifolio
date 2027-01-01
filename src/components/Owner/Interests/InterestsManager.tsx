"use client";

import { useEffect, useState } from "react";
import { closestCenter, DndContext, type DragEndEvent, KeyboardSensor, PointerSensor, useSensor, useSensors } from "@dnd-kit/core";
import { restrictToParentElement, restrictToVerticalAxis } from "@dnd-kit/modifiers";
import { arrayMove, SortableContext, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Edit, Eye, EyeOff, GripVertical, Music, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsTrigger } from "@/components/ui/tabs";
import { CATEGORIES, INTEREST_STATUS } from "@/lib/validations/interest";
import { cn } from "@/lib/utils";
import { deleteInterest, getInterests, reorderInterests, saveInterest } from "@/services/interestsApi";
import { errorMessage } from "@/services/ownerRequest";
import type { Interest, InterestCategory } from "@/types/interest";
import { sortableTexts } from "../dnd-texts";
import { HelpTip } from "../help-tip";
import { ConfirmDialog, EmptyState, IconButton, LoadError, OwnerPage, OwnerTabStrip } from "../owner-kit";
import { useLoad } from "../use-load";
import { InterestForm } from "./interest-form";

function InterestRow({ item, onEdit, onDelete, onToggle }: { item: Interest; onEdit: () => void; onDelete: () => void; onToggle: () => void }) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({ id: item.id });
  return (
    <li
      ref={setNodeRef} style={{ transform: CSS.Translate.toString(transform), transition }}
      className={cn("flex items-center gap-3 rounded-lg border border-white/10 owner-vidro p-3", isDragging && "relative z-10 border-role-action shadow-lg", !item.active && "opacity-60")}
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
  const { data, setData, error, loading, refreshing, updatedAt, reload } = useLoad(getInterests);
  const hasData = data !== null;
  const [entering, setEntering] = useState(true);
  const [category, setCategory] = useState<InterestCategory>("music");
  const [editing, setEditing] = useState<Interest | "new" | null>(null);
  const [deleting, setDeleting] = useState<Interest | null>(null);
  const sensors = useSensors(useSensor(PointerSensor), useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }));
  const itemsOf = (key: InterestCategory) => data?.filter((item) => item.category === key) ?? [];

  useEffect(() => {
    if (!hasData) return;
    // 560 ms de entrada depois do último atraso de 8 × 70 ms.
    const timer = window.setTimeout(() => setEntering(false), 1120);
    return () => window.clearTimeout(timer);
  }, [hasData]);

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
      title="Além do código" description="Interesses exibidos na landing."
      actions={<Button variant="primary" className="min-h-11" onClick={() => setEditing("new")}><Plus />Novo interesse</Button>}
      onRefresh={reload}
      refreshing={refreshing}
      updatedAt={updatedAt}
      help={(
        <div className="flex items-center gap-2">
          <p>Aparecem na landing, em “Além do código”. Escolha uma categoria e arraste os itens para mudar a ordem; o ícone de olho mostra ou oculta.</p>
          <HelpTip label="Como ordenar pelo teclado">Na alça do item, pressione Espaço para pegar, use as setas para mover e pressione Espaço para soltar.</HelpTip>
        </div>
      )}
    >
      {error && <LoadError full={!data} message={error} onRetry={reload} />}
      {!data && loading && <Skeleton className="h-60 w-full" />}
      {data && (
        <Tabs value={category} onValueChange={(value) => setCategory(value as InterestCategory)}>
          <OwnerTabStrip value={category} className="owner-vidro min-w-full">
            {Object.entries(CATEGORIES).map(([key, label]) => (
              <TabsTrigger key={key} value={key}>{label}<span className="text-xs text-muted-foreground tabular-nums">{itemsOf(key as InterestCategory).length}</span></TabsTrigger>
            ))}
          </OwnerTabStrip>
          <TabsContent value={category} className="pt-2">
            {itemsOf(category).length === 0 ? (
              <EmptyState figure="vazio" title={`Nada em ${CATEGORIES[category]}`}>Categorias vazias não aparecem no portfólio.</EmptyState>
            ) : (
              <DndContext id="interests" accessibility={sortableTexts(new Map(data.map(({ id, title }) => [id, title])))} sensors={sensors} collisionDetection={closestCenter} modifiers={[restrictToVerticalAxis, restrictToParentElement]} onDragEnd={onDragEnd}>
                <SortableContext items={itemsOf(category)} strategy={verticalListSortingStrategy}>
                  <ul className={cn("space-y-2", entering && "owner-entry-list")}>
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
