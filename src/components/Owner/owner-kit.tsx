"use client";

import { cloneElement, type HTMLAttributes, isValidElement, type ReactNode, useId, useLayoutEffect, useRef, useState } from "react";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import { Loader2, Plus, RefreshCw, X } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { HelpTip } from "./help-tip";
import { SiteHeader } from "@/components/ui/site-header";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import { errorMessage, NO_RESPONSE } from "@/services/ownerRequest";

export const selectClass =
  "h-9 w-full rounded-md border border-input owner-vidro-leve px-3 text-sm text-foreground focus-visible:outline-2 focus-visible:outline-ring disabled:opacity-50";

const readingTime = new Intl.DateTimeFormat("pt-BR", { hour: "2-digit", minute: "2-digit" });

export function OwnerPage({ title, description, actions, children, onRefresh, refreshing, updatedAt, help }: {
  title: string; description: string; actions?: ReactNode; children: ReactNode;
  onRefresh?: () => void | Promise<unknown>; refreshing?: boolean; updatedAt?: number | null; help?: ReactNode;
}) {
  const [pending, setPending] = useState(false);
  const [lastRefresh, setLastRefresh] = useState<number | null>(null);
  const inFlight = useRef(false);
  const busy = pending || refreshing;
  const lastRead = updatedAt === undefined ? lastRefresh : updatedAt;
  const refresh = async () => {
    if (!onRefresh || busy || inFlight.current) return;
    inFlight.current = true;
    setPending(true);
    try {
      await onRefresh();
      if (updatedAt === undefined) setLastRefresh(Date.now());
    } catch (reason) {
      toast.error(errorMessage(reason, "Não foi possível atualizar a tela."));
    } finally {
      inFlight.current = false;
      setPending(false);
    }
  };

  return (
    <div className="owner-page">
      <SiteHeader title={title} description={description} actions={
        <>
          {onRefresh && (
            <>
              <span role="status" className="sr-only lg:not-sr-only lg:text-xs lg:text-muted-foreground">
                {busy ? "Atualizando…" : lastRead === null ? "Sem leitura concluída" : (
                  <>Última leitura às <time dateTime={new Date(lastRead).toISOString()}>{readingTime.format(lastRead)}</time></>
                )}
              </span>
              <IconButton label="Atualizar" variant="ghost" aria-busy={!!busy} aria-disabled={!!busy} onClick={refresh}>
                <RefreshCw aria-hidden="true" className={busy ? "motion-safe:animate-spin" : undefined} />
              </IconButton>
            </>
          )}
          {help != null && <HelpTip label="Sobre esta tela">{help}</HelpTip>}
          {actions}
        </>
      } />
      <div className="owner-page-content owner-entry-4 mx-auto w-full min-w-0 max-w-[100rem] px-3 pb-3 sm:px-5 sm:pb-4">{children}</div>
    </div>
  );
}

export function Field({ label, hint, error, className, children }: {
  label: string; hint?: ReactNode; error?: string; className?: string; children: ReactNode;
}) {
  const id = useId();
  // Dica e erro ficam fora do <label> para não virar parte do nome do campo.
  const describedBy = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(" ") || undefined;
  const control = isValidElement<HTMLAttributes<HTMLElement>>(children)
    ? cloneElement(children, { id, "aria-describedby": describedBy, "aria-invalid": error ? true : undefined })
    : children;
  return (
    <div className={cn("flex flex-col gap-1.5 text-sm [color-scheme:dark]", className)}>
      <label htmlFor={id} className="font-medium">{label}</label>
      {control}
      {hint && <span id={`${id}-hint`} className="text-xs text-muted-foreground">{hint}</span>}
      {error && <span id={`${id}-error`} role="alert" className="text-sm text-red-400">{error}</span>}
    </div>
  );
}

export function SwitchField({ label, hint, checked, onChange, disabled }: {
  label: string; hint?: string; checked: boolean; onChange: (checked: boolean) => void; disabled?: boolean;
}) {
  const id = useId();
  return (
    <div className="flex items-start gap-3">
      <Switch id={id} checked={checked} onCheckedChange={onChange} disabled={disabled} className="mt-0.5" />
      <label htmlFor={id} className="text-sm">
        <span className="font-medium">{label}</span>
        {hint && <span className="block text-xs text-muted-foreground">{hint}</span>}
      </label>
    </div>
  );
}

/** Lista de textos curtos: Enter ou "+" adiciona, × remove. */
export function ChipsInput({ label, hint, error, values, onChange, suggestions = [], placeholder, lowercase }: {
  label: string; hint?: string; error?: string; values: string[]; onChange: (values: string[]) => void;
  suggestions?: string[]; placeholder?: string; lowercase?: boolean;
}) {
  const id = useId();
  const [draft, setDraft] = useState("");
  const add = () => {
    const text = lowercase ? draft.trim().toLowerCase() : draft.trim();
    // Aceita colar uma lista no formato ["a", "b"].
    const added = /^\[[\s\S]*\]$/.test(text) ? text.slice(1, -1).split(",").map((item) => item.trim().replace(/^["']|["']$/g, "")) : [text];
    const next = [...new Set([...values, ...added.filter(Boolean)])];
    if (next.length > values.length) onChange(next);
    setDraft("");
  };
  return (
    <div className="flex flex-col gap-1.5 text-sm">
      <label htmlFor={id} className="font-medium">{label}</label>
      <div className="flex gap-2">
        <Input
          id={id} value={draft} placeholder={placeholder} list={suggestions.length ? `${id}-list` : undefined}
          onChange={(event) => setDraft(event.target.value)}
          // Texto digitado e não confirmado não pode sumir ao salvar.
          onBlur={add}
          onKeyDown={(event) => { if (event.key === "Enter") { event.preventDefault(); add(); } }}
        />
        <Button type="button" variant="outline" size="icon" aria-label={`Adicionar em ${label}`} onClick={add}><Plus /></Button>
      </div>
      {suggestions.length > 0 && (
        <datalist id={`${id}-list`}>{suggestions.map((value) => <option key={value} value={value} />)}</datalist>
      )}
      {values.length > 0 && (
        <ul className="flex flex-wrap gap-2">
          {values.map((value) => (
            <li key={value} className="max-w-full">
              <Badge variant="secondary" className="max-w-full whitespace-normal break-words py-1">
                {value}
                <button type="button" className="cursor-pointer rounded-sm p-0.5 hover:bg-white/15" aria-label={`Remover ${value}`} onClick={() => onChange(values.filter((item) => item !== value))}>
                  <X className="size-3" />
                </button>
              </Badge>
            </li>
          ))}
        </ul>
      )}
      {hint && <span className="text-xs text-muted-foreground">{hint}</span>}
      {error && <span role="alert" className="text-sm text-red-400">{error}</span>}
    </div>
  );
}

/** Botão só com ícone: o nome vai para o leitor de tela e para a dica. */
export function IconButton({ label, className, ...props }: React.ComponentProps<typeof Button> & { label: string }) {
  return (
    <Tooltip>
      <TooltipTrigger asChild><Button size="icon" aria-label={label} className={cn("size-11", className)} {...props} /></TooltipTrigger>
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  );
}

export interface OwnerTab { value: string; label: string; content: ReactNode }

export function OwnerTabStrip({ value, className, children }: {
  value: string; className?: string; children: ReactNode;
}) {
  const stripRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const strip = stripRef.current;
    const list = listRef.current;
    const active = list?.querySelector('[role="tab"][aria-selected="true"]');
    if (!strip || !list || !active) return;

    const reveal = () => {
      const viewport = strip.getBoundingClientRect();
      const tab = active.getBoundingClientRect();
      if (tab.left < viewport.left) strip.scrollLeft += tab.left - viewport.left;
      else if (tab.right > viewport.right) strip.scrollLeft += tab.right - viewport.right;
    };

    reveal();
    const observer = new ResizeObserver(reveal);
    observer.observe(strip);
    observer.observe(list);
    return () => observer.disconnect();
  }, [value]);

  return (
    <div ref={stripRef} className="owner-tab-strip min-w-0 max-w-full">
      <TabsList ref={listRef} className={cn("h-auto w-max flex-nowrap [&>[role=tab]]:min-h-11 [&>[role=tab]]:shrink-0 [&>[role=tab]]:focus-visible:-outline-offset-2", className)}>
        {children}
      </TabsList>
    </div>
  );
}

/** Abas com link próprio (?tab=). `keepMounted` preserva formulários com alterações ao trocar de aba. */
export function OwnerTabs({ tabs, keepMounted }: { tabs: OwnerTab[]; keepMounted?: boolean }) {
  const requested = useSearchParams().get("tab");
  const value = tabs.some((tab) => tab.value === requested) ? (requested as string) : tabs[0].value;
  const select = (next: string) => {
    const params = new URLSearchParams(window.location.search);
    params.set("tab", next);
    window.history.replaceState(null, "", `?${params}`);
  };
  return (
    <Tabs value={value} onValueChange={select} className="gap-6">
      <div className="owner-vidro min-w-0 rounded-xl border px-2">
        <OwnerTabStrip value={value} className="rounded-none bg-transparent p-0">
          {tabs.map((tab) => (
            <TabsTrigger key={tab.value} value={tab.value} className="cursor-pointer rounded-none border-0 border-b-2 px-4 py-2.5 text-muted-foreground data-[state=active]:border-role-action data-[state=active]:bg-transparent data-[state=active]:text-foreground data-[state=active]:shadow-none dark:data-[state=active]:border-role-action dark:data-[state=active]:bg-transparent">
              {tab.label}
            </TabsTrigger>
          ))}
        </OwnerTabStrip>
      </div>
      {tabs.map((tab) => (
        <TabsContent key={tab.value} value={tab.value} forceMount={keepMounted || undefined} className="data-[state=inactive]:hidden">{tab.content}</TabsContent>
      ))}
    </Tabs>
  );
}

/** Barra de salvar sempre à vista nos formulários de página inteira. */
export function SaveBar({ dirty, pending, onDiscard, children }: { dirty: boolean; pending: boolean; onDiscard: () => void; children: ReactNode }) {
  return (
    <div className="owner-save-bar sticky bottom-0 z-10 -mx-6 -mb-6 flex flex-wrap items-center justify-end gap-2 rounded-b-xl border-t border-white/10 owner-vidro px-6 py-3">
      <p role="status" className="mr-auto text-xs text-muted-foreground">{dirty ? "Alterações não salvas" : ""}</p>
      {dirty && <Button type="button" variant="outline" disabled={pending} onClick={onDiscard}>Descartar</Button>}
      <SubmitButton type="submit" variant="primary" pending={pending} disabled={!dirty}>{children}</SubmitButton>
    </div>
  );
}

export type FigureName = "vazio" | "caixa-vazia" | "tudo-em-ordem" | "erro" | "sem-conexao" | "sem-resultado" | "nao-configurado";

/** Pintura decorativa de um estado. `small` é para espaços apertados, como o sino. */
export function Figure({ name, small }: { name: FigureName; small?: boolean }) {
  return (
    <Image
      src={`/owner/estados/${name}.webp`} alt="" width={560} height={560} unoptimized
      className={cn("shrink-0", small ? "size-28" : "size-40 lg:size-[13.75rem]")}
    />
  );
}

export function EmptyState({ icon, figure, small, title, children }: {
  icon?: ReactNode; figure?: FigureName; small?: boolean; title: string; children?: ReactNode;
}) {
  return (
    <div className={cn("owner-vidro flex flex-col items-center gap-2 rounded-lg border border-dashed border-white/15 px-4 text-center [&>svg]:size-8 [&>svg]:text-muted-foreground", figure ? "py-5" : "py-10")}>
      {figure ? <Figure name={figure} small={small} /> : icon}
      <p className="font-medium">{title}</p>
      {children && <div className="max-w-prose text-sm text-muted-foreground">{children}</div>}
    </div>
  );
}

/** Com `full`, o erro ocupa a tela ou a seção e ganha figura; senão é só a barra. */
export function LoadError({ message, onRetry, className, full, small }: {
  message: string; onRetry: () => void; className?: string; full?: boolean; small?: boolean;
}) {
  const offline = message.includes(NO_RESPONSE) || (typeof navigator !== "undefined" && navigator.onLine === false);
  return (
    <div role="alert" className={cn("owner-vidro flex items-center gap-3 rounded-lg border border-destructive/50 px-4 text-sm", full ? "flex-col py-5 text-center" : "flex-wrap py-3", className)}>
      {full && <Figure name={offline ? "sem-conexao" : "erro"} small={small} />}
      <span className={full ? "max-w-prose" : "flex-1"}>{message}</span>
      <Button variant="outline" className="min-h-11" onClick={onRetry}>Tentar novamente</Button>
    </div>
  );
}

export function SubmitButton({ pending, children, ...props }: React.ComponentProps<typeof Button> & { pending: boolean }) {
  return <Button {...props} disabled={pending || props.disabled}>{pending && <Loader2 className="animate-spin" />}{children}</Button>;
}

/** O diálogo só fecha quando `onConfirm` termina bem; o erro vira toast. */
export function ConfirmDialog({ open, title, confirmLabel = "Excluir", buttonClassName, onConfirm, onClose, children }: {
  open: boolean; title: string; confirmLabel?: string; buttonClassName?: string; onConfirm: () => Promise<void>; onClose: () => void; children: ReactNode;
}) {
  const [pending, setPending] = useState(false);
  const confirm = async () => {
    setPending(true);
    try {
      await onConfirm();
      onClose();
    } catch (error) {
      toast.error(errorMessage(error));
    } finally {
      setPending(false);
    }
  };
  return (
    <Dialog open={open} onOpenChange={(next) => { if (!next && !pending) onClose(); }}>
      <DialogContent className={cn("w-full flex-col", buttonClassName && "[&>button]:grid [&>button]:size-11 [&>button]:place-items-center")}>
        <DialogHeader>
          <DialogTitle className="font-principal">{title}</DialogTitle>
          <DialogDescription asChild><div>{children}</div></DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="outline" className={buttonClassName} onClick={onClose} disabled={pending}>Cancelar</Button>
          <SubmitButton variant="destructive" className={buttonClassName} pending={pending} onClick={confirm}>{confirmLabel}</SubmitButton>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
