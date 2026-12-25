"use client";
import { useEffect, useState } from "react";
import { hasTrack, keepTrack } from "../Radio/radio";
import { CAT_SHEETS } from "./cat-moods";

/** O que a cortina espera, de 0 a 1. Cada item estica uma corda do violino. */
export interface Overture {
  /** Página inteira recebida e fontes prontas. */
  page: number;
  scene: number;
  cat: number;
  /** Faixa do período baixada até o fim. */
  music: number;
}

const image = (src: string) => {
  const img = new Image();
  img.src = src;
  return img.decode().catch(() => {});
};

async function download(src: string, signal: AbortSignal, onProgress: (value: number) => void) {
  const response = await fetch(src, { signal });
  if (!response.ok || !response.body) throw new Error(`HTTP ${response.status}`);
  const total = Number(response.headers.get("content-length")) || 2_000_000;
  const chunks: BlobPart[] = [];
  let received = 0;
  for (const reader = response.body.getReader(); ; ) {
    const { done, value } = await reader.read();
    if (done) break;
    chunks.push(value);
    received += value.length;
    onProgress(Math.min(0.95, received / total));
  }
  return URL.createObjectURL(new Blob(chunks, { type: "audio/mpeg" }));
}

/**
 * Carrega o que a abertura promete. `song` é a faixa que vai tocar; ela fica na
 * memória para começar no instante do clique. São quase 2 MB: só desce depois da cena, e no celular
 * só quando alguém liga o som. Falha ou economia de dados não seguram a cortina.
 */
export function useOverture(active: boolean, song: string | null, sceneReady: boolean) {
  const [parts, setParts] = useState({ page: 0, cat: 0, music: 0 });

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

  useEffect(() => {
    if (!active || !song || !sceneReady) return;
    const music = (value: number) => setParts((current) => ({ ...current, music: value }));
    const { connection } = navigator as Navigator & { connection?: { saveData?: boolean } };
    if (hasTrack(song) || connection?.saveData || matchMedia("(pointer: coarse)").matches) return music(1);
    const controller = new AbortController();
    download(song, controller.signal, music).then(
      (url) => {
        keepTrack(song, url);
        music(1);
      },
      () => controller.signal.aborted || music(1),
    );
    return () => controller.abort();
  }, [active, song, sceneReady]);

  return { parts };
}
