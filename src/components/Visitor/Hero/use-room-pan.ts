import { useCallback, useEffect, useLayoutEffect, useRef, type RefObject } from "react";
import { ART, WINDOW } from "./scene.config";

const PEEK_MS = 2600;
const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Em celular e tablet o quarto é mais largo que a tela e se percorre de lado: abre com a janela no centro.
 * O dedo usa a rolagem nativa e o mouse arrasta (Atmosphere/drag-rails.ts); aqui ficam o enquadramento e a espiada da chegada.
 */
export function useRoomPan(entered: boolean, returning: boolean): RefObject<HTMLDivElement | null> {
  const room = useRef<HTMLDivElement>(null);
  const touched = useRef(false);

  const home = useCallback(() => {
    const el = room.current;
    return el ? ((WINDOW.x + WINDOW.w / 2) / ART.width) * el.scrollWidth - el.clientWidth / 2 : 0;
  }, []);

  useLayoutEffect(() => {
    const el = room.current;
    if (!el) return;
    // O quarto também muda de largura sozinho: quando o estilo chega e quando a altura da tela muda.
    const observer = new ResizeObserver(() => { el.scrollLeft = home(); });
    observer.observe(el);
    if (el.firstElementChild) observer.observe(el.firstElementChild);
    return () => observer.disconnect();
  }, [home]);

  // Onde a tela está no quarto, para o marcador embaixo.
  useEffect(() => {
    const el = room.current;
    if (!el) return;
    const mark = () => el.parentElement?.style.setProperty("--pan", (el.scrollLeft / Math.max(1, el.scrollWidth - el.clientWidth)).toFixed(3));
    mark();
    el.addEventListener("scroll", mark, { passive: true });
    return () => el.removeEventListener("scroll", mark);
  }, []);

  useEffect(() => {
    const el = room.current;
    const down = () => { touched.current = true; };
    el?.addEventListener("pointerdown", down);
    return () => el?.removeEventListener("pointerdown", down);
  }, []);

  // Uma espiada para o lado da mesa conta que o quarto continua.
  useEffect(() => {
    const el = room.current;
    if (!el || !entered || returning || calm() || el.scrollWidth <= el.clientWidth + 1) return;
    let frame = 0;
    const timer = setTimeout(() => {
      const start = performance.now();
      const left = el.scrollLeft;
      const reach = Math.min(el.clientWidth * 0.45, el.scrollWidth - el.clientWidth - left);
      const step = (now: number) => {
        if (touched.current || scrollY > 40) return;
        const t = Math.min(1, (now - start) / PEEK_MS);
        el.scrollLeft = left + reach * Math.sin(Math.PI * t) ** 2;
        if (t < 1) frame = requestAnimationFrame(step);
      };
      frame = requestAnimationFrame(step);
    }, 3200);
    return () => {
      clearTimeout(timer);
      cancelAnimationFrame(frame);
    };
  }, [entered, returning]);

  return room;
}
