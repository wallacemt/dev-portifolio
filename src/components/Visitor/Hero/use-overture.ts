"use client";
import { useEffect, useState } from "react";
import { CAT_MOODS, CAT_SHEETS, catMoodOf } from "./cat-moods";

/** O que a cortina espera, de 0 a 1. Cada item estica uma corda do violino. */
export interface Overture {
  /** HTML recebido e fontes prontas. */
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

/**
 * Carrega só o que aparece quando a cortina abre: numa conexão lenta, cada extra é tempo de cortina fechada.
 * As outras poses do gato, a gente na praia e as telas de baixo chegam depois; a rádio, quando alguém liga o som.
 */
export function useOverture(active: boolean, hour: number) {
  const [firstHour] = useState(hour);
  const [parts, setParts] = useState({ page: 0, cat: 0 });

  useEffect(() => {
    if (!active) return;
    let alive = true;
    const finish = (part: "page" | "cat") => () => alive && setParts((value) => ({ ...value, [part]: 1 }));
    const read = new Promise<void>((resolve) => {
      if (document.readyState !== "loading") resolve();
      else addEventListener("DOMContentLoaded", () => resolve(), { once: true });
    });
    void Promise.all([read, document.fonts.ready]).then(finish("page"));
    void image(CAT_SHEETS[CAT_MOODS[catMoodOf(firstHour)].sheet].src).then(finish("cat"));
    return () => {
      alive = false;
    };
  }, [active, firstHour]);

  return { parts };
}
