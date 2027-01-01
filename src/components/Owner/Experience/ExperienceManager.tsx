"use client";

import { useState } from "react";
import { Edit, Eye, EyeOff, Plus, Star, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { EXPERIENCE_TYPES, formatPeriod, MODALITIES } from "@/lib/validations/experience";
import { cn } from "@/lib/utils";
import { deleteExperience, getExperiences, saveExperience } from "@/services/experienceApi";
import { errorMessage } from "@/services/ownerRequest";
import type { Experience } from "@/types/experience";
import { ConfirmDialog, EmptyState, IconButton, LoadError, OwnerPage } from "../owner-kit";
import { useLoad } from "../use-load";
import { ExperienceForm } from "./experience-form";

function ExperienceCard({ item, onEdit, onDelete, onToggle }: {
  item: Experience; onEdit: () => void; onDelete: () => void; onToggle: (patch: Partial<Experience>) => void;
}) {
  return (
    <Card className={cn("owner-vidro", !item.active && "opacity-60")}>
      <CardHeader className="flex flex-row flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 flex-1 basis-60">
          <CardTitle className="flex flex-wrap items-center gap-2">
            <span className="break-words">{item.role}</span>
            <Badge variant="secondary">{EXPERIENCE_TYPES[item.type]}</Badge>
            {item.featured && <Badge><Star />Destaque</Badge>}
            {!item.active && <Badge variant="outline">Oculta</Badge>}
          </CardTitle>
          <p className="mt-1 text-sm text-muted-foreground">
            {[item.org, formatPeriod(item.start, item.end), item.modality && MODALITIES[item.modality]].filter(Boolean).join(" · ")}
          </p>
        </div>
        <div className="flex gap-2">
          <IconButton variant="outline" label={item.featured ? "Tirar do destaque" : "Destacar na landing"} aria-pressed={item.featured} onClick={() => onToggle({ featured: !item.featured })}>
            <Star className={item.featured ? "fill-current" : ""} />
          </IconButton>
          <IconButton variant="outline" label={item.active ? "Ocultar do portfólio" : "Mostrar no portfólio"} onClick={() => onToggle({ active: !item.active })}>
            {item.active ? <EyeOff /> : <Eye />}
          </IconButton>
          <IconButton variant="outline" label={`Editar ${item.role}`} onClick={onEdit}><Edit /></IconButton>
          <IconButton variant="ghost" label={`Excluir ${item.role}`} onClick={onDelete}><Trash2 className="text-red-400" /></IconButton>
        </div>
      </CardHeader>
      <CardContent className="space-y-3 text-sm">
        <p className="whitespace-pre-wrap break-words text-muted-foreground">{item.description}</p>
        {item.highlights.length > 0 && <ul className="list-disc space-y-1 pl-5">{item.highlights.map((text) => <li key={text} className="break-words">{text}</li>)}</ul>}
        {item.techs.length > 0 && <div className="flex flex-wrap gap-2">{item.techs.map((tech) => <Badge key={tech} variant="outline">{tech}</Badge>)}</div>}
      </CardContent>
    </Card>
  );
}

export function ExperienceManager() {
  const { data, error, loading, refreshing, updatedAt, reload } = useLoad(getExperiences);
  const [editing, setEditing] = useState<Experience | "new" | null>(null);
  const [deleting, setDeleting] = useState<Experience | null>(null);

  const toggle = async (item: Experience, patch: Partial<Experience>) => {
    try {
      await saveExperience(patch, item.id);
      await reload();
    } catch (reason) {
      toast.error(errorMessage(reason));
    }
  };

  return (
    <OwnerPage
      title="Experiência" description="Trabalhos, freelas e projetos da linha do tempo."
      onRefresh={reload} refreshing={refreshing} updatedAt={updatedAt}
      help={<p>Aparecem na trajetória da landing e na página Experiência. A estrela destaca na landing; as ocultas ficam só aqui.</p>}
      actions={<Button variant="primary" onClick={() => setEditing("new")}><Plus />Nova experiência</Button>}
    >
      {error && <LoadError full={!data} message={error} onRetry={reload} />}
      {!data && loading && <div className="space-y-4"><Skeleton className="h-40 w-full" /><Skeleton className="h-40 w-full" /></div>}
      {data?.length === 0 && (
        <EmptyState figure="vazio" title="Nenhuma experiência cadastrada">
          Escreva em português; a tradução para os outros idiomas é automática.
        </EmptyState>
      )}
      <div className="space-y-4">
        {data?.map((item) => (
          <ExperienceCard key={item.id} item={item} onEdit={() => setEditing(item)} onDelete={() => setDeleting(item)} onToggle={(patch) => toggle(item, patch)} />
        ))}
      </div>
      {editing && <ExperienceForm item={editing === "new" ? undefined : editing} onClose={() => setEditing(null)} onSaved={reload} />}
      <ConfirmDialog
        open={!!deleting} title="Excluir experiência" onClose={() => setDeleting(null)}
        onConfirm={async () => { if (deleting) await deleteExperience(deleting.id); toast.success("Experiência excluída"); await reload(); }}
      >
        “{deleting?.role}” e suas traduções serão apagadas. Para tirar do ar sem perder o texto, use ocultar.
      </ConfirmDialog>
    </OwnerPage>
  );
}
