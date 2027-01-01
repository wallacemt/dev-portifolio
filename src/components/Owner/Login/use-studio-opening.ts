"use client";
import { type RefObject, useEffect, useState } from "react";

const SEEN_KEY = "owner:door";

/** Quanto falta para a luz se espalhar, contando do pedido da página. */
export function openingDelay(ready: boolean, elapsed: number, seen: boolean) {
  const at = ready ? (seen ? 150 : 700) : 4000;
  return Math.max(0, at - elapsed);
}

/** A lanterna cresce com o que já chegou (`progress`, de 0 a 1); `open` revela a fachada. */
export function useStudioOpening(painting: RefObject<HTMLImageElement | null>) {
  const [state, setState] = useState({ progress: 0.2, open: false, seen: false });

  useEffect(() => {
    let alive = true;
    let done = 0;
    let seen = false;
    try {
      seen = sessionStorage.getItem(SEEN_KEY) === "1";
    } catch {
      // Armazenamento bloqueado: vale a abertura completa.
    }
    const open = () => {
      if (!alive) return;
      try {
        sessionStorage.setItem(SEEN_KEY, "1");
      } catch {}
      setState((value) => ({ ...value, open: true, seen }));
    };
    const step = () => {
      done++;
      if (alive) setState((value) => ({ ...value, progress: 0.2 + done * 0.4 }));
    };
    // Rede lenta: abre com a prévia borrada.
    let timer = setTimeout(open, openingDelay(false, performance.now(), seen));
    const art = painting.current?.decode().catch(() => {}) ?? Promise.resolve();
    void Promise.all([document.fonts.ready.then(step), art.then(step)]).then(() => {
      clearTimeout(timer);
      timer = setTimeout(open, openingDelay(true, performance.now(), seen));
    });
    return () => {
      alive = false;
      clearTimeout(timer);
    };
  }, [painting]);

  return state;
}
