"use client";
import { useEffect, useMemo, useRef, type MouseEvent, type PointerEvent } from "react";
import { rubber, springStep } from "@/lib/elastic";

const DRAG_PX = 5;

/**
 * Puxa e solta, como um elástico: `apply` recebe a distância do repouso a cada quadro.
 * Espalhe o retorno no elemento que a pessoa segura; arrastar não conta como clique no link em volta (`onClickCapture`).
 */
export function useElastic(apply: (x: number, y: number) => void, onRelease?: (force: number) => void) {
  const run = useRef({ apply, onRelease });
  run.current = { apply, onRelease };
  const stop = useRef(() => {});
  useEffect(() => () => stop.current(), []);

  return useMemo(() => {
    let from: { x: number; y: number } | null = null;
    let at = { x: 0, y: 0, vx: 0, vy: 0 };
    let frame = 0;
    let dragged = false;
    stop.current = () => cancelAnimationFrame(frame);

    const settle = () => {
      let last = performance.now();
      const tick = (now: number) => {
        at = springStep(at, Math.min(0.032, (now - last) / 1000));
        last = now;
        if (Math.hypot(at.x, at.y) < 0.3 && Math.hypot(at.vx, at.vy) < 4) return run.current.apply(0, 0);
        run.current.apply(at.x, at.y);
        frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    };
    const release = () => {
      if (!from) return;
      from = null;
      if (!dragged) return;
      run.current.onRelease?.(Math.hypot(at.x, at.y));
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) return run.current.apply(0, 0);
      settle();
    };
    return {
      grip: {
        onPointerDown: (event: PointerEvent) => {
          if (event.button) return;
          cancelAnimationFrame(frame);
          dragged = false;
          from = { x: event.clientX - at.x, y: event.clientY - at.y };
        },
        onPointerMove: (event: PointerEvent) => {
          if (!from) return;
          const x = event.clientX - from.x;
          const y = event.clientY - from.y;
          if (!dragged && Math.hypot(x, y) < DRAG_PX) return;
          if (!dragged) event.currentTarget.setPointerCapture(event.pointerId);
          dragged = true;
          at = { ...rubber(x, y), vx: 0, vy: 0 };
          run.current.apply(at.x, at.y);
        },
        onPointerUp: release,
        onPointerCancel: release,
        // O navegador não deve arrastar a imagem ou o link.
        onDragStart: (event: { preventDefault: () => void }) => event.preventDefault(),
      },
      onClickCapture: (event: MouseEvent) => {
        if (dragged) event.preventDefault();
        dragged = false;
      },
    };
  }, []);
}
