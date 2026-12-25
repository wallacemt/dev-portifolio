"use client";
import { useEffect, useState } from "react";
import { CAT_SHEETS } from "./cat-moods";

/** O que a cortina espera, de 0 a 1. Cada item estica uma corda do violino. */
export interface Overture {
  /** Página inteira recebida e fontes prontas. */
  page: number;
  room: number;
  view: number;
  cat: number;
}

const image = (src: string) => {
  const img = new Image();
  img.src = src;
  return img.decode().catch(() => {});
};

/** Carrega o que a abertura promete. A rádio fica de fora: ela só sintoniza quando alguém liga o som. */
export function useOverture(active: boolean) {
  const [parts, setParts] = useState({ page: 0, cat: 0 });

  useEffect(() => {
    if (!active) return;
    let alive = true;
    const finish = (part: "page" | "cat") => () => alive && setParts((value) => ({ ...value, [part]: 1 }));
    const loaded = new Promise<void>((resolve) => {
      if (document.readyState === "complete") resolve();
      else addEventListener("load", () => resolve(), { once: true });
    });
    void Promise.all([loaded, document.fonts.ready]).then(finish("page"));
    void Promise.all(Object.values(CAT_SHEETS).map(({ src }) => image(src))).then(finish("cat"));
    return () => {
      alive = false;
    };
  }, [active]);

  return { parts };
}
