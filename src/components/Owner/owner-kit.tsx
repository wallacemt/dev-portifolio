"use client";

import { cloneElement, type HTMLAttributes, isValidElement, type ReactNode, useId, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Loader2, Plus, X } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { SiteHeader } from "@/components/ui/site-header";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import { errorMessage } from "@/services/ownerRequest";

export const selectClass =
  "h-9 w-full rounded-md border border-input bg-background px-3 text-sm text-foreground focus-visible:outline-2 focus-visible:outline-ring disabled:opacity-50";

export function OwnerPage({ title, icon, description, actions, children }: {
  title: string; icon: ReactNode; description: string; actions?: ReactNode; children: ReactNode;
}) {
  return (
    <div className="container mx-auto px-4 py-4">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <SiteHeader title={title} icon={icon} />
          <p className="px-4 text-sm text-muted-foreground lg:px-6">{description}</p>
        </div>
        {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
      </div>
      {children}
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
export function IconButton({ label, ...props }: React.ComponentProps<typeof Button> & { label: string }) {
  return (
    <Tooltip>
      <TooltipTrigger asChild><Button size="icon" aria-label={label} {...props} /></TooltipTrigger>
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  );
}

export interface OwnerTab { value: string; label: string; content: ReactNode }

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
      <div className="overflow-x-auto border-b border-white/10">
        <TabsList className="h-auto rounded-none bg-transparent p-0">
          {tabs.map((tab) => (
            <TabsTrigger key={tab.value} value={tab.value} className="cursor-pointer rounded-none border-0 border-b-2 px-4 py-2.5 text-muted-foreground data-[state=active]:border-role-action data-[state=active]:bg-transparent data-[state=active]:text-foreground data-[state=active]:shadow-none dark:data-[state=active]:border-role-action dark:data-[state=active]:bg-transparent">
              {tab.label}
            </TabsTrigger>
          ))}
        </TabsList>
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
    <div className="sticky bottom-0 z-10 -mx-6 -mb-6 flex flex-wrap items-center justify-end gap-2 rounded-b-xl border-t border-white/10 bg-roxo600 px-6 py-3">
      <p role="status" className="mr-auto text-xs text-muted-foreground">{dirty ? "Alterações não salvas" : ""}</p>
      {dirty && <Button type="button" variant="outline" disabled={pending} onClick={onDiscard}>Descartar</Button>}
      <SubmitButton type="submit" variant="primary" pending={pending} disabled={!dirty}>{children}</SubmitButton>
    </div>
  );
}

export function EmptyState({ icon, title, children }: { icon?: ReactNode; title: string; children?: ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-2 rounded-lg border border-dashed border-white/15 px-4 py-10 text-center [&>svg]:size-8 [&>svg]:text-muted-foreground">
      {icon}
      <p className="font-medium">{title}</p>
      {children && <div className="max-w-prose text-sm text-muted-foreground">{children}</div>}
    </div>
  );
}

export function LoadError({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div role="alert" className="flex flex-wrap items-center gap-3 rounded-lg border border-red-400/40 bg-red-400/10 px-4 py-3 text-sm">
      <span className="flex-1">{message}</span>
      <Button variant="outline" size="sm" onClick={onRetry}>Tentar novamente</Button>
    </div>
  );
}

export function SubmitButton({ pending, children, ...props }: React.ComponentProps<typeof Button> & { pending: boolean }) {
  return <Button {...props} disabled={pending || props.disabled}>{pending && <Loader2 className="animate-spin" />}{children}</Button>;
}

/** O diálogo só fecha quando `onConfirm` termina bem; o erro vira toast. */
export function ConfirmDialog({ open, title, confirmLabel = "Excluir", onConfirm, onClose, children }: {
  open: boolean; title: string; confirmLabel?: string; onConfirm: () => Promise<void>; onClose: () => void; children: ReactNode;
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
      <DialogContent className="w-full flex-col">
        <DialogHeader>
          <DialogTitle className="font-principal">{title}</DialogTitle>
          <DialogDescription asChild><div>{children}</div></DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={pending}>Cancelar</Button>
          <SubmitButton variant="destructive" pending={pending} onClick={confirm}>{confirmLabel}</SubmitButton>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
