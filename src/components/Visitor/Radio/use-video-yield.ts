import { useCallback, useEffect, useRef } from "react";
import { yieldTo } from "./radio";

const PLAYING = 1;
const STOPPED = [0, 2];

/**
 * A rádio dá a vez ao vídeo: silencia enquanto ele toca e volta quando pausa ou termina.
 * Use com `enablejsapi=1` no endereço do player e passe o retorno ao `ref` do iframe.
 */
export function useVideoYield() {
  const frame = useRef<HTMLIFrameElement | null>(null);
  useEffect(() => {
    const listen = ({ source, origin, data }: MessageEvent) => {
      if (origin !== "https://www.youtube.com" || source !== frame.current?.contentWindow || typeof data !== "string") return;
      try {
        const state = JSON.parse(data).info?.playerState;
        if (state === PLAYING) yieldTo(true);
        else if (STOPPED.includes(state)) yieldTo(false);
      } catch {
        // Mensagem de outro formato: não é sobre o estado do vídeo.
      }
    };
    addEventListener("message", listen);
    return () => {
      removeEventListener("message", listen);
      yieldTo(false);
    };
  }, []);
  return useCallback((el: HTMLIFrameElement | null) => {
    frame.current = el;
    if (!el) return;
    el.addEventListener("load", () => el.contentWindow?.postMessage(JSON.stringify({ event: "listening", id: 1 }), "https://www.youtube.com"));
  }, []);
}
