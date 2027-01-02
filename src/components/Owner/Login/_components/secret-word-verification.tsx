"use client";

import { type FormEvent, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { verifySecretWord } from "@/services/ownerApi";
import { useOwner } from "@/contexts/OwnerContext";
import { Field, SubmitButton } from "../../owner-kit";
import { PasswordInput } from "./password-input";
import { useDoorCheck } from "./door-check";
import { TURNSTILE_ACTIONS } from "@/hooks/use-turnstile";

export function SecretWordVerification({ next, open }: { next: string | null; open: boolean }) {
  const [secretWord, setSecretWord] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  // Antes de o React assumir a página, o envio nativo não pode acontecer.
  const [ready, setReady] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const ownerContext = useOwner();
  const router = useRouter();
  const door = useDoorCheck(TURNSTILE_ACTIONS.ownerSecret);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (isLoading || door.held) return;
    setError("");
    if (!secretWord.trim()) {
      setError("Digite a palavra secreta");
      input.current?.focus();
      return;
    }
    setIsLoading(true);
    try {
      const result = await verifySecretWord(secretWord, door.take());
      if (result.isValid) return onVerified(result.message);
      setError(result.message || "Palavra secreta incorreta");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao verificar palavra secreta");
    }
    setIsLoading(false);
    door.renew();
    input.current?.focus();
  };
  function onVerified(message: string) {
    ownerContext.handleVerifySecret();
    const query = new URLSearchParams({ step: "login" });
    if (next) query.set("next", next);
    router.replace("/owner/auth?" + query);
    toast.success(message || "Verificado com sucesso!");
  }
  useEffect(() => {
    setReady(true);
    const query = new URLSearchParams({ step: "verify" });
    if (next) query.set("next", next);
    router.replace("/owner/auth?" + query);
  }, [next, router]);
  // O campo ganha o foco quando aparece, sem tomar o de quem já foi adiante.
  useEffect(() => {
    if (open && document.activeElement === document.body) input.current?.focus({ preventScroll: true });
  }, [open]);
  return (
    <form method="post" noValidate onSubmit={handleSubmit} className="space-y-5">
      <div className="space-y-1">
        <h1 className="studio-title font-principal">Quem bate à porta?</h1>
        <p className="text-sm text-muted-foreground">Área restrita. Digite a palavra secreta para continuar.</p>
      </div>
      <Field label="Palavra secreta" error={error}>
        <PasswordInput ref={input} toggleLabel="Mostrar palavra secreta" autoComplete="off" value={secretWord} onChange={(e) => setSecretWord(e.target.value)} />
      </Field>
      <div>
        {door.view}
        <SubmitButton type="submit" variant="primary" className="h-11 w-full" pending={isLoading} disabled={!ready || door.held} aria-busy={isLoading}>
          {isLoading ? "Verificando…" : "Verificar"}
        </SubmitButton>
        <Button asChild variant="ghost" className="mt-2 h-11 w-full">
          <Link href="/">Voltar ao site</Link>
        </Button>
      </div>
    </form>
  );
}
