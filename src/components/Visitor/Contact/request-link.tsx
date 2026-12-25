"use client";
import Link from "next/link";
import type { MouseEvent, ReactNode } from "react";
import { scroller } from "../Atmosphere/scroller";

export const LEAD_EVENT = "lead:open";
/** Onde o formulário mora na página. */
export const LEAD_ANCHOR = "pedido";
export interface LeadRequest {
  kind?: "project" | "recruiter";
  service?: string;
  /** Primeira linha da descrição, por exemplo o projeto que a pessoa quer parecido. */
  about?: string;
}

/** Leva ao pedido já preenchido: ao formulário desta página, se houver, ou à página de contato. Funciona sem JavaScript. */
export function RequestLink({ language, request, className, onOpen, children }: { language: string; request: LeadRequest; className?: string; /** Antes de sair, por exemplo para fechar uma janela. */ onOpen?: () => void; children: ReactNode }) {
  const query = new URLSearchParams(Object.entries({ type: request.kind, service: request.service, about: request.about }).filter((entry): entry is [string, string] => Boolean(entry[1])));
  const open = (event: MouseEvent) => {
    const form = document.getElementById(LEAD_ANCHOR);
    if (!form || event.metaKey || event.ctrlKey || event.shiftKey) return;
    event.preventDefault();
    onOpen?.();
    dispatchEvent(new CustomEvent<LeadRequest>(LEAD_EVENT, { detail: request }));
    if (scroller.current) scroller.current.scrollTo(form, { offset: -72, duration: 1.2 });
    else form.scrollIntoView();
  };
  return <Link href={`/watch/${language}/contact?${query}`} onClick={open} className={className}>{children}</Link>;
}
