"use client";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useRouter } from "next/navigation";
import { Input } from "@/components/ui/input";
import { loginOwner } from "@/services/authApi";
import { useOwner } from "@/contexts/OwnerContext";
import { Field, SubmitButton } from "../../owner-kit";
import { PasswordInput } from "./password-input";
import { useDoorCheck } from "./door-check";
import { TURNSTILE_ACTIONS } from "@/hooks/use-turnstile";

const loginSchema = z.object({
  email: z.string().min(1, "Informe o e-mail").email("E-mail inválido"),
  password: z.string().min(6, "A senha tem pelo menos 6 caracteres").max(50, "Senha muito longa"),
});

type LoginFormData = z.infer<typeof loginSchema>;

export function LoginForm({ next, onEnter }: { next: string | null; onEnter: () => Promise<void> }) {
  const [isLoading, setIsLoading] = useState(false);
  const { login, isLoading: isOwnerLoading } = useOwner();
  const router = useRouter();
  const door = useDoorCheck(TURNSTILE_ACTIONS.ownerLogin);
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<LoginFormData>({ resolver: zodResolver(loginSchema) });

  const onSubmit = async (data: LoginFormData) => {
    if (door.held) return;
    setIsLoading(true);
    try {
      const result = await loginOwner(data.email, data.password, door.take());
      login(result.token);
      await onEnter();
      // O botão segue carregando até a próxima tela abrir.
      router.replace(next ?? "/owner/dashboard", { scroll: false });
    } catch (error) {
      setIsLoading(false);
      door.renew();
      setError("password", { message: error instanceof Error ? error.message : "Erro ao fazer login" }, { shouldFocus: true });
    }
  };

  return (
    <form method="post" noValidate onSubmit={handleSubmit(onSubmit)} className="space-y-5">
      <div className="space-y-1">
        <h1 className="studio-title font-principal">A casa é sua</h1>
        <p className="text-sm text-muted-foreground">Entre no painel com o e-mail e a senha da sua conta.</p>
      </div>
      <Field label="E-mail" error={errors.email?.message}>
        <Input type="email" autoComplete="username" autoFocus className="h-11" {...register("email")} />
      </Field>
      <Field label="Senha" error={errors.password?.message}>
        <PasswordInput toggleLabel="Mostrar senha" autoComplete="current-password" {...register("password")} />
      </Field>
      <div>
        {door.view}
        <SubmitButton type="submit" variant="primary" className="h-11 w-full" pending={isLoading} disabled={isOwnerLoading || door.held} aria-busy={isLoading}>
          {isLoading ? "Entrando…" : "Entrar"}
        </SubmitButton>
      </div>
    </form>
  );
}
