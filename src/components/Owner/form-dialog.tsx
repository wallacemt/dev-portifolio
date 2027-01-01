"use client";

import { createContext, type ComponentProps, type ReactNode, useContext, useId, useRef, useState } from "react";
import Image from "next/image";
import { zodResolver } from "@hookform/resolvers/zod";
import { FileText, ImagePlus, Loader2, Trash2, Upload } from "lucide-react";
import { type DefaultValues, type FieldValues, type Path, type PathValue, useForm } from "react-hook-form";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { errorMessage } from "@/services/ownerRequest";
import { fileToBase64, uploadSingleFile } from "@/services/uploadApi";
import { Field, IconButton, SubmitButton } from "./owner-kit";

/** Impede salvar enquanto um arquivo ainda está subindo. */
const UploadContext = createContext<(delta: number) => void>(() => {});

/** Aviso e foco no primeiro erro: num formulário longo ele pode estar fora da tela. */
export const onInvalid = () => {
  toast.error("Revise os campos destacados");
  setTimeout(() => document.querySelector('form [role="alert"]')?.scrollIntoView({ block: "center" }));
};

/** Estado comum aos formulários do admin. Monte o componente só quando for abrir: `defaultValues` é lido uma vez. */
export function useOwnerForm<T extends FieldValues>({ schema, defaultValues, save, onDone }: {
  schema: unknown; defaultValues: T; save: (data: T) => Promise<unknown>; onDone: () => Promise<void> | void;
}) {
  const form = useForm<T>({
    resolver: zodResolver(schema as never) as never,
    defaultValues: defaultValues as DefaultValues<T>,
  });
  const { errors, isDirty, isSubmitting } = form.formState;
  const set = <K extends Path<T>>(name: K, value: PathValue<T, K>) =>
    form.setValue(name, value, { shouldDirty: true, shouldValidate: Boolean(errors[name]) });
  const error = (name: keyof T): string | undefined => {
    const { message, ...items } = (errors[name as string] ?? {}) as { message?: string } & Record<string, { message?: string } | undefined>;
    return message ?? Object.values(items).find((item) => item?.message)?.message;
  };
  const submit = form.handleSubmit(async (data) => {
    try {
      await save(data as unknown as T);
      await onDone();
    } catch (reason) {
      toast.error(errorMessage(reason));
    }
  }, onInvalid);
  /** Preenche só o que veio com valor (JSON ou sugestão da IA). */
  const fill = (values: Partial<T>) => {
    for (const [name, value] of Object.entries(values)) {
      if (value !== undefined && value !== "") form.setValue(name as Path<T>, value, { shouldDirty: true });
    }
  };
  return { ...form, values: form.watch(), set, error, submit, fill, dirty: isDirty, pending: isSubmitting };
}

/** Cabeçalho e rodapé fixos; só o corpo rola. Fechar com alterações pede confirmação. */
export function FormDialog({ title, description, dirty, pending, onSubmit, onClose, children, className, onCloseAutoFocus }: {
  title: string; description: string; dirty: boolean; pending: boolean; onSubmit: () => void; onClose: () => void; children: ReactNode; className?: string;
  onCloseAutoFocus?: ComponentProps<typeof DialogContent>["onCloseAutoFocus"];
}) {
  const [leaving, setLeaving] = useState(false);
  const [uploads, setUploads] = useState(0);
  const close = () => {
    if (pending) return;
    if (dirty || uploads) setLeaving(true);
    else onClose();
  };
  return (
    <Dialog open onOpenChange={(open) => { if (!open) close(); }}>
      <DialogContent className={cn("max-h-[92dvh] w-full flex-col gap-0 overflow-hidden p-0 sm:max-w-3xl", className)} onCloseAutoFocus={onCloseAutoFocus}>
        <div className="border-b border-white/10 px-5 py-4 pr-14 text-left">
          <DialogTitle className="break-words font-principal text-xl leading-tight">{title}</DialogTitle>
          <DialogDescription className="mt-1">{description}</DialogDescription>
        </div>
        <UploadContext.Provider value={(delta) => setUploads((count) => count + delta)}>
          <form className="flex min-h-0 flex-1 flex-col" noValidate onSubmit={(event) => { event.preventDefault(); if (!uploads) onSubmit(); }}>
            <div className="min-h-0 flex-1 space-y-8 overflow-y-auto px-5 py-5">{children}</div>
            <div className="flex flex-wrap items-center justify-end gap-2 border-t border-white/10 owner-vidro-leve px-5 py-3">
              {leaving ? (
                <>
                  <p role="status" className="mr-auto text-sm">Descartar as alterações?</p>
                  <Button type="button" variant="outline" autoFocus onClick={() => setLeaving(false)}>Continuar editando</Button>
                  <Button type="button" variant="destructive" onClick={onClose}>Descartar</Button>
                </>
              ) : (
                <>
                  <p role="status" className="mr-auto text-xs text-muted-foreground">{uploads ? "Enviando arquivo…" : dirty ? "Alterações não salvas" : ""}</p>
                  <Button type="button" variant="outline" onClick={close} disabled={pending}>Cancelar</Button>
                  <SubmitButton type="submit" variant="primary" pending={pending} disabled={uploads > 0}>Salvar</SubmitButton>
                </>
              )}
            </div>
          </form>
        </UploadContext.Provider>
      </DialogContent>
    </Dialog>
  );
}

export function FormSection({ title, hint, children }: { title: string; hint?: string; children: ReactNode }) {
  return (
    <fieldset>
      <legend className="mb-3 w-full border-b border-white/10 pb-2">
        <span className="font-semibold">{title}</span>
        {hint && <span className="block text-xs text-muted-foreground">{hint}</span>}
      </legend>
      <div className="grid items-start gap-4 sm:grid-cols-2">{children}</div>
    </fieldset>
  );
}

const MAX_MB = 10;

/** Envia ao escolher ou soltar o arquivo; o valor é sempre a lista de URLs salvas. */
export function UploadField({ label, hint, error, folder, value, onChange, multiple, pdf, className }: {
  label: string; hint?: string; error?: string; folder: string; value: string[]; onChange: (urls: string[]) => void;
  multiple?: boolean; pdf?: boolean; className?: string;
}) {
  const id = useId();
  const input = useRef<HTMLInputElement>(null);
  const track = useContext(UploadContext);
  const [pending, setPending] = useState(false);

  const upload = async (files: File[]) => {
    const valid = files.filter((file) => (pdf ? file.type === "application/pdf" : file.type.startsWith("image/")) && file.size <= MAX_MB * 1024 * 1024);
    if (valid.length < files.length) toast.error(`Use ${pdf ? "um PDF" : "imagens"} de até ${MAX_MB} MB.`);
    if (!valid.length) return;
    setPending(true);
    track(1);
    try {
      const urls: string[] = [];
      try {
        for (const file of multiple ? valid : valid.slice(0, 1)) {
          const { result } = await uploadSingleFile(await fileToBase64(file), { folder: `portifolio/${folder}`, resourceType: pdf ? "raw" : "image" });
          urls.push(result.url);
        }
      } finally {
        // Se um arquivo falhar no meio, os que já subiram continuam no formulário.
        if (urls.length) onChange(multiple ? [...value, ...urls] : urls);
      }
    } catch (reason) {
      toast.error(errorMessage(reason));
    } finally {
      setPending(false);
      track(-1);
    }
  };
  const pick = () => input.current?.click();

  return (
    <div className={cn("flex flex-col gap-1.5 text-sm", className)}>
      <span id={id} className="font-medium">{label}</span>
      <input
        ref={input} type="file" hidden multiple={multiple} accept={pdf ? "application/pdf" : "image/*"}
        onChange={(event) => { upload([...(event.target.files ?? [])]); event.target.value = ""; }}
      />
      {value.length > 0 && (
        <ul className={cn("grid gap-2", multiple && "grid-cols-2 sm:grid-cols-3")}>
          {value.map((url, index) => (
            <li key={url} className="group relative overflow-hidden rounded-md border border-white/15 bg-black/20">
              {pdf
                ? <a href={url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 p-3 pr-12 underline-offset-4 hover:underline"><FileText className="size-4" />Abrir arquivo atual</a>
                : <Image src={url} alt={multiple ? `Imagem ${index + 1}` : label} width={480} height={270} unoptimized className={cn("w-full object-contain", multiple ? "aspect-video" : "h-36")} />}
              <IconButton type="button" variant="secondary" className="absolute top-1 right-1" label={multiple ? `Remover imagem ${index + 1}` : `Remover ${label.toLowerCase()}`} onClick={() => onChange(value.filter((item) => item !== url))}>
                <Trash2 />
              </IconButton>
            </li>
          ))}
        </ul>
      )}
      <button
        type="button" aria-describedby={id} disabled={pending} onClick={pick}
        onDragOver={(event) => event.preventDefault()}
        onDrop={(event) => { event.preventDefault(); upload([...event.dataTransfer.files]); }}
        className={cn(
          "flex cursor-pointer items-center justify-center gap-2 rounded-md border border-dashed border-white/25 px-3 text-muted-foreground transition-colors hover:border-role-action hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring disabled:cursor-wait",
          value.length || pdf ? "py-2" : "h-36 flex-col", error && "border-red-400",
        )}
      >
        {pending ? <Loader2 className="size-5 animate-spin" /> : value.length || pdf ? <Upload className="size-4" /> : <ImagePlus className="size-6" />}
        {pending ? "Enviando…" : multiple ? "Adicionar imagens" : value.length ? "Trocar" : pdf ? "Enviar PDF" : "Escolher ou soltar imagem"}
      </button>
      {hint && <span className="text-xs text-muted-foreground">{hint}</span>}
      {error && <span role="alert" className="text-sm text-red-400">{error}</span>}
    </div>
  );
}

/** Atalho para colar os dados de uma vez ao criar. */
export function JsonFill({ example, onFill }: { example: string; onFill: (json: Record<string, unknown>) => void }) {
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const apply = () => {
    try {
      const json: unknown = JSON.parse(text);
      if (!json || typeof json !== "object" || Array.isArray(json)) throw new Error("formato");
      onFill(json as Record<string, unknown>);
      setText("");
      setError("");
      toast.success("Campos preenchidos. Revise antes de salvar.");
    } catch {
      setError("JSON inválido. Confira o formato do exemplo.");
    }
  };
  return (
    <details className="rounded-md border border-white/10 owner-vidro-leve px-4 py-3 text-sm">
      <summary className="cursor-pointer font-medium">Preencher por JSON</summary>
      <div className="mt-3 space-y-3">
        <Field label="JSON" error={error}><Textarea rows={5} className="font-mono text-xs" placeholder={example} value={text} onChange={(event) => setText(event.target.value)} /></Field>
        <Button type="button" variant="outline" size="sm" disabled={!text.trim()} onClick={apply}>Preencher campos</Button>
      </div>
    </details>
  );
}

/** Opções de um select a partir do mapa valor → rótulo. */
export function Options({ options, placeholder }: { options: Record<string, string>; placeholder?: string }) {
  return (
    <>
      {placeholder && <option value="">{placeholder}</option>}
      {Object.entries(options).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
    </>
  );
}
