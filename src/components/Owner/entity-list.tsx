"use client";

import { type ReactNode, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ImageOff, type LucideIcon, MoreVertical, Plus } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { ConfirmDialog, EmptyState } from "./owner-kit";
import { OwnerListControls } from "./owner-list-controls";
import type { OwnerCollection, useOwnerList } from "./use-owner-list";

type Item = { id: string; title: string };
type View = "grid" | "list";
export interface CardActions { view: View; onEdit: () => void; onDelete: () => void; refresh: () => void }

/**
 * Lista com busca, criação, edição e exclusão. `initial` abre o formulário vindo
 * da URL (?state=create | edit&id=); ao fechar, a URL volta para `path`.
 */
export function EntityList<T extends Item>({ list, collection, newLabel, noun, path, initial = null, onDelete, renderCard, renderForm }: {
  /** Vem da tela, que usa a mesma leitura no "Atualizar" do topo. */
  list: ReturnType<typeof useOwnerList<T>>;
  collection: OwnerCollection; newLabel: string; noun: string; path: string; initial?: T | "new" | null;
  onDelete: (id: string) => Promise<unknown>;
  renderCard: (item: T, actions: CardActions) => ReactNode;
  renderForm: (props: { item?: T; onClose: () => void; onSaved: () => void }) => ReactNode;
}) {
  const router = useRouter();
  const [editing, setEditing] = useState<T | "new" | null>(initial);
  const [deleting, setDeleting] = useState<T | null>(null);
  // O link do menu ou de outra tela muda a URL com a lista já montada.
  useEffect(() => { if (initial) setEditing(initial); }, [initial]);
  const close = () => {
    setEditing(null);
    if (initial) router.replace(path);
  };
  const filtered = Object.entries(list.query).some(([name, value]) => name !== "page" && value);

  return (
    <>
      <OwnerListControls list={list} collection={collection} action={<Button variant="primary" onClick={() => setEditing("new")}><Plus />{newLabel}</Button>} />
      {list.loading && list.items.length === 0 && <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{[1, 2, 3].map((key) => <Skeleton key={key} className="h-64" />)}</div>}
      {!list.loading && !list.error && list.items.length === 0 && (
        <EmptyState figure={filtered ? "sem-resultado" : "vazio"} title={filtered ? "Nenhum resultado com esses filtros" : "Nada cadastrado ainda"}>
          {!filtered && `Use “${newLabel}” para começar.`}
        </EmptyState>
      )}
      <ul aria-busy={list.loading} className={cn("grid gap-4", list.loading && "opacity-60", list.view === "grid" && "sm:grid-cols-2 xl:grid-cols-3")}>
        {list.items.map((item) => (
          <li key={item.id} className="min-w-0">
            {renderCard(item, { view: list.view, onEdit: () => setEditing(item), onDelete: () => setDeleting(item), refresh: list.refresh })}
          </li>
        ))}
      </ul>
      {editing && renderForm({ item: editing === "new" ? undefined : editing, onClose: close, onSaved: () => { list.refresh(); close(); } })}
      <ConfirmDialog
        open={!!deleting} title={`Excluir ${noun}`} onClose={() => setDeleting(null)}
        onConfirm={async () => { if (deleting) await onDelete(deleting.id); toast.success("Excluído"); list.refresh(); }}
      >
        “{deleting?.title}” e suas traduções serão apagados. Não dá para desfazer.
      </ConfirmDialog>
    </>
  );
}

export function EntityCard({ view, title, href, image, contain, badges, facts, dimmed, actions, children }: {
  view: View; title: string; href?: string; image?: string | null;
  /** Logos e selos aparecem inteiros; capas preenchem o espaço. */
  contain?: boolean;
  badges?: ReactNode; facts: ReactNode[]; dimmed?: boolean; actions: ReactNode; children?: ReactNode;
}) {
  const row = view === "list";
  return (
    <article className={cn("flex h-full overflow-hidden rounded-lg border border-white/10 owner-vidro", !row && "flex-col", href && "owner-clickable")}>
      <div className={cn("relative shrink-0 bg-black/25", row ? "w-24 sm:w-44" : contain ? "h-32" : "aspect-video", dimmed && "opacity-50")}>
        {image
          ? <Image src={image} alt="" fill unoptimized className={contain ? "object-contain p-3" : "object-cover object-top"} />
          : <ImageOff className="absolute inset-0 m-auto size-6 text-muted-foreground" />}
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-2 p-4">
        <h2 className="line-clamp-2 break-words font-semibold leading-snug">
          {href ? <Link href={href} className="text-role-link underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-ring">{title}</Link> : title}
        </h2>
        {badges && <div className="flex flex-wrap gap-1.5">{badges}</div>}
        {children}
        <div className="mt-auto flex flex-wrap items-end justify-between gap-2 pt-1">
          <p className="min-w-0 text-xs text-muted-foreground">{facts.filter(Boolean).map((fact, index) => <span key={index} className="block">{fact}</span>)}</p>
          <div className="ml-auto flex shrink-0 gap-1">{actions}</div>
        </div>
      </div>
    </article>
  );
}

export interface MenuAction { label: string; icon: LucideIcon; disabled?: boolean; href?: string | null; onSelect?: () => void; destructive?: boolean; hidden?: boolean }

/** Ações raras ou destrutivas ficam aqui, longe do clique distraído. */
export function ActionsMenu({ title, actions }: { title: string; actions: MenuAction[] }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="size-11" aria-label={`Mais ações de ${title}`}><MoreVertical /></Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        {actions.filter(({ hidden }) => !hidden).map(({ label, icon: Icon, href, onSelect, destructive, disabled }) => (
          <div key={label}>
            {destructive && <DropdownMenuSeparator />}
            {href
              ? <DropdownMenuItem asChild><a href={href} target="_blank" rel="noopener noreferrer"><Icon />{label}</a></DropdownMenuItem>
              : <DropdownMenuItem disabled={disabled} variant={destructive ? "destructive" : "default"} onSelect={onSelect}><Icon />{label}</DropdownMenuItem>}
          </div>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
