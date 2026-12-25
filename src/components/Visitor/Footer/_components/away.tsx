"use client";
import { useRef } from "react";
import { useAway } from "@/hooks/use-away";

/** Pausa as animações do elemento em que está enquanto ele não aparece. O pai já sai do servidor com `data-away`. */
export function Away() {
  const parent = useRef<HTMLElement | null>(null);
  useAway(parent);
  return <span hidden ref={(el) => { parent.current = el?.parentElement ?? null; }} />;
}
