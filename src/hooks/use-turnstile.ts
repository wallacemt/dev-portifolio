"use client";
import { useCallback, useEffect, useRef, useState } from "react";

const SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ?? "";
const SCRIPT = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
/** A API recusa verificação feita com outra ação. As chaves de teste da Cloudflare não acusam a falta dela. */
export const TURNSTILE_ACTIONS = { lead: "lead", ownerSecret: "owner-secret", ownerLogin: "owner-login" } as const;
export type TurnstileAction = (typeof TURNSTILE_ACTIONS)[keyof typeof TURNSTILE_ACTIONS];
/** Sem resposta nesse tempo, quem escreve recebe outra saída; se ela chegar depois, o envio libera. */
const WAIT_MS = 15000;

interface TurnstileApi {
  render: (el: HTMLElement, options: Record<string, unknown>) => string | undefined;
  remove: (id: string) => void;
}
declare global {
  interface Window { turnstile?: TurnstileApi }
}

let loading: Promise<TurnstileApi> | null = null;
function load(): Promise<TurnstileApi> {
  loading ??= new Promise<TurnstileApi>((resolve, reject) => {
    if (window.turnstile) return resolve(window.turnstile);
    const script = document.createElement("script");
    script.src = SCRIPT;
    script.async = true;
    script.onload = () => (window.turnstile ? resolve(window.turnstile) : reject(new Error("turnstile")));
    script.onerror = () => reject(new Error("turnstile"));
    document.head.append(script);
  }).catch((error) => {
    // Bloqueado ou sem rede: a próxima tentativa carrega de novo.
    loading = null;
    throw error;
  });
  return loading;
}

/** Sem a chave pública não há verificação: o contato oferece o e-mail e a entrada do painel segue sem ela. */
export const canSend = Boolean(SITE_KEY);

/** wait: a Cloudflare decide sozinha; click: ela pediu um clique; ready: pode enviar; failed: não respondeu ou recusou. */
export type Check = "wait" | "click" | "ready" | "failed";

/** Proteção contra robôs. Só aparece na tela se a Cloudflare precisar de um clique. Sem `ready`, não há token e o envio é recusado. */
export function useTurnstile(active: boolean, language: string, action: TurnstileAction) {
  const box = useRef<HTMLDivElement>(null);
  const token = useRef("");
  const [check, setCheck] = useState<Check>("wait");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!active || !canSend) return;
    let gone = false;
    let widget: string | undefined;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const move = (next: Check, value = "") => {
      if (gone) return;
      clearTimeout(timer);
      token.current = value;
      setCheck(next);
      // Vale também quando o token expira e a Cloudflare não manda outro.
      if (next === "wait") timer = setTimeout(giveUp, WAIT_MS);
    };
    const giveUp = () => {
      // Script preso, sem carregar nem falhar: a próxima tentativa pede outro.
      if (!window.turnstile) loading = null;
      move("failed");
    };
    move("wait");
    load().then((api) => {
      if (gone || !box.current) return;
      widget = api.render(box.current, {
        sitekey: SITE_KEY, action, theme: "dark", size: "flexible", language: language.toLowerCase(), appearance: "interaction-only",
        callback: (value: string) => move("ready", value),
        "before-interactive-callback": () => move("click"),
        "expired-callback": () => move("wait"),
        "error-callback": () => { move("failed"); return true; },
        "unsupported-callback": () => move("failed"),
      });
    }).catch(() => move("failed"));
    return () => {
      gone = true;
      clearTimeout(timer);
      token.current = "";
      if (widget) window.turnstile?.remove(widget);
    };
  }, [active, language, action, attempt]);

  /** Cada token vale um envio: monta a verificação de novo. */
  const renew = useCallback(() => setAttempt((current) => current + 1), []);
  return { box, check, token, renew };
}
