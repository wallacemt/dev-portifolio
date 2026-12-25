import { useEffect, useRef, useState, type KeyboardEvent, type MouseEvent, type PointerEvent, type RefObject } from "react";
import { defaultDock, DISC, dropAt, nudge, readDock, saveDock, type Dock } from "./dock";

/** Um toque curto ainda é clique; passou disso, é arrasto. */
const DRAG_PX = 6;

/** Deixa o disco ser arrastado para qualquer lado da tela, guardado ou trazido de volta. */
export function useDock(root: RefObject<HTMLElement | null>) {
  /** Só existe no navegador: depende da tela e do que ficou guardado. */
  const [dock, setDock] = useState<Dock | null>(null);
  const dropped = useRef(false);

  useEffect(() => setDock(readDock(defaultDock(matchMedia("(max-width: 1023px), (max-height: 480px)").matches))), []);

  /** Desliza do ponto em que o dedo soltou até o lugar novo. */
  const settle = (next: Dock) => {
    const el = root.current;
    const disc = el?.querySelector("button");
    const from = disc?.getBoundingClientRect();
    setDock(next);
    saveDock(next);
    if (!el || !from || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    requestAnimationFrame(() => {
      const to = (el.querySelector("button") ?? el).getBoundingClientRect();
      el.animate([{ translate: `${from.left - to.left}px ${from.top - to.top}px` }, { translate: "0 0" }], { duration: 520, easing: "cubic-bezier(0.2, 1.15, 0.3, 1)" });
    });
  };

  const handlers = {
    onPointerDown: (event: PointerEvent<HTMLElement>) => {
      dropped.current = false;
      const el = root.current;
      if (event.button || !el) return;
      const { pointerId, clientX, clientY } = event;
      const box = event.currentTarget.getBoundingClientRect();
      const fromCentre = { x: box.left + DISC / 2 - clientX, y: box.top + DISC / 2 - clientY };
      const listening = new AbortController();
      let moved = false;
      const finish = () => {
        listening.abort();
        delete el.dataset.dragging;
        el.style.translate = "";
      };
      // Na janela: um puxão rápido do mouse sai do disco antes do primeiro movimento.
      const on = (type: "pointermove" | "pointerup" | "pointercancel", listener: (event: globalThis.PointerEvent) => void) =>
        addEventListener(type, (e) => e.pointerId === pointerId && listener(e), { signal: listening.signal });
      on("pointermove", (e) => {
        const x = e.clientX - clientX;
        const y = e.clientY - clientY;
        if (!moved && Math.hypot(x, y) < DRAG_PX) return;
        moved = true;
        el.dataset.dragging = "";
        el.style.translate = `${x}px ${y}px`;
      });
      on("pointercancel", finish);
      on("pointerup", (e) => {
        if (moved) {
          // Engole só o clique deste arrasto.
          dropped.current = true;
          setTimeout(() => (dropped.current = false), 60);
          settle(dropAt(e.clientX + fromCentre.x, e.clientY + fromCentre.y, document.documentElement.clientWidth, innerHeight));
        }
        finish();
      });
    },
    onClickCapture: (event: MouseEvent) => {
      if (!dropped.current) return;
      dropped.current = false;
      event.stopPropagation();
      event.preventDefault();
    },
    onKeyDown: (event: KeyboardEvent) => {
      const next = dock && nudge(dock, event.key);
      if (!next) return;
      event.preventDefault();
      settle(next);
    },
  };
  return {
    dock,
    handlers,
    /** O painel abre para cima ou para baixo, onde couber. */
    opensDown: dock !== null && dock.y < 0.5,
    hide: () => dock && settle({ ...dock, hidden: true }),
    show: () => dock && settle({ ...dock, hidden: false }),
  };
}
