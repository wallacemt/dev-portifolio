import { useCallback, useEffect, useRef } from "react";
import { volumeNow, yieldTo } from "./radio";

const PLAYING = 1;
const STOPPED = [0, 2];
const YOUTUBE = "https://www.youtube.com";

/**
 * A rádio dá a vez ao vídeo: silencia enquanto ele toca e volta quando pausa ou termina.
 * Use com `enablejsapi=1` no endereço do player e passe o retorno ao `ref` do iframe.
 * `onPlaying` avisa quando o vídeo começa a tocar ou para.
 */
export function useVideoYield(onPlaying?: (playing: boolean) => void) {
  const frame = useRef<HTMLIFrameElement | null>(null);
  /** O vídeo começa no volume do site; depois, quem manda é o controle dele. */
  const levelled = useRef(false);
  const report = useRef(onPlaying);
  useEffect(() => {
    report.current = onPlaying;
  });
  useEffect(() => {
    const listen = ({ source, origin, data }: MessageEvent) => {
      if (origin !== YOUTUBE || source !== frame.current?.contentWindow || typeof data !== "string") return;
      if (!levelled.current) {
        levelled.current = true;
        frame.current?.contentWindow?.postMessage(JSON.stringify({ event: "command", func: "setVolume", args: [Math.round(volumeNow() * 80)] }), YOUTUBE);
      }
      try {
        const state = JSON.parse(data).info?.playerState;
        if (state !== PLAYING && !STOPPED.includes(state)) return;
        yieldTo(state === PLAYING);
        report.current?.(state === PLAYING);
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
    levelled.current = false;
    if (!el) return;
    el.addEventListener("load", () => el.contentWindow?.postMessage(JSON.stringify({ event: "listening", id: 1 }), YOUTUBE));
  }, []);
}
