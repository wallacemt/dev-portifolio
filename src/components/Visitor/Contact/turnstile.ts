"use client";
import { useCallback, useEffect, useRef } from "react";

const SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ?? "";
const SCRIPT = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
const WAIT_MS = 8000;

interface TurnstileApi {
  render: (el: HTMLElement, options: Record<string, unknown>) => string | undefined;
  reset: (id: string) => void;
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

/** Sem a chave pública não há como enviar pelo site: o formulário oferece o e-mail. */
export const canSend = Boolean(SITE_KEY);

/** Proteção contra robôs. Só aparece na tela se a Cloudflare precisar de um clique. */
export function useTurnstile(active: boolean, language: string) {
  const box = useRef<HTMLDivElement>(null);
  const widget = useRef<string | undefined>(undefined);
  const token = useRef("");
  const waiting = useRef<((token: string) => void) | null>(null);

  useEffect(() => {
    if (!active || !canSend) return;
    let gone = false;
    load().then((api) => {
      if (gone || !box.current) return;
      widget.current = api.render(box.current, {
        sitekey: SITE_KEY, theme: "dark", size: "flexible", language, appearance: "interaction-only",
        callback: (value: string) => { token.current = value; waiting.current?.(value); },
        "expired-callback": () => { token.current = ""; },
        "error-callback": () => { token.current = ""; return true; },
      });
    }).catch(() => {});
    return () => {
      gone = true;
      token.current = "";
      if (widget.current) window.turnstile?.remove(widget.current);
      widget.current = undefined;
    };
  }, [active, language]);

  /** O token atual ou o próximo que chegar; vazio se a Cloudflare não responder. */
  const getToken = useCallback(() => {
    if (token.current) return Promise.resolve(token.current);
    return new Promise<string>((resolve) => {
      const timer = setTimeout(() => done(""), WAIT_MS);
      const done = (value: string) => { clearTimeout(timer); waiting.current = null; resolve(value); };
      waiting.current = done;
    });
  }, []);
  /** Cada token vale um envio. */
  const renew = useCallback(() => {
    token.current = "";
    if (widget.current) window.turnstile?.reset(widget.current);
  }, []);
  return { box, getToken, renew };
}
