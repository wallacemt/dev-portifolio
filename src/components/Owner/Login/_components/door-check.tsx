"use client";
import { canSend, type Check, type TurnstileAction, useTurnstile } from "@/hooks/use-turnstile";
import { Button } from "@/components/ui/button";

const HELD_TEXT: Record<Exclude<Check, "ready">, string> = {
  wait: "Conferindo se é você mesmo…",
  click: "Marque a verificação acima para continuar.",
  failed: "A verificação de segurança não respondeu.",
};

/**
 * Turnstile de cada etapa da entrada. `held` segura o botão até haver token; o token vale um envio,
 * então chame `renew` depois de uma recusa. Sem a chave pública, nada aparece e nada é segurado.
 */
export function useDoorCheck(action: TurnstileAction) {
  const { box, check, token, renew } = useTurnstile(true, "pt-BR", action);
  const held = canSend && check !== "ready";
  const view = canSend && (
    <div>
      <div ref={box} className={check === "click" ? "mb-2" : undefined} />
      <p role="status" className="text-sm text-muted-foreground not-empty:mb-2">
        {held ? HELD_TEXT[check as keyof typeof HELD_TEXT] : ""}
      </p>
      {check === "failed" && (
        <Button type="button" variant="outline" className="mb-2 h-11 w-full" onClick={renew}>
          Tentar de novo
        </Button>
      )}
    </div>
  );
  /** O token do envio atual; sem a chave pública, `undefined` e o campo não vai. */
  const take = () => token.current || undefined;
  return { held, view, take, renew };
}
