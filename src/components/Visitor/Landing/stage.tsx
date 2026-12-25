"use client";
import { useEffect, useRef, type ReactNode } from "react";
import { useAway } from "@/hooks/use-away";
import { nextStop } from "@/lib/panel-stops";
import { scroller } from "../Atmosphere/scroller";
import { playCue, type Cue } from "../Radio/cues";
import "./stage.css";

/** Um gesto por seção só onde cada uma cabe na tela. No toque, o encaixe é do próprio navegador (stage.css). */
const GUIDED = "(min-width: 1024px) and (min-height: 600px) and (pointer: fine) and (prefers-reduced-motion: no-preference)";
const TRAVEL_S = 1.15;
const ease = (t: number) => (t < 0.5 ? 8 * t ** 4 : 1 - (-2 * t + 2) ** 4 / 2);

const boxOf = (el: HTMLElement) => ({ top: el.getBoundingClientRect().top + scrollY, height: el.offsetHeight });

/** Conduz a rolagem do site público: uma tela por gesto da roda, do trackpad ou do teclado. */
export function StageScroll() {
  useEffect(() => {
    const guided = matchMedia(GUIDED);
    let moving = false;
    let lastTime = 0;
    let lastForce = 0;
    let release: ReturnType<typeof setTimeout>;

    /** Devolve `true` quando assumiu o gesto. */
    const step = (direction: 1 | -1) => {
      const lenis = scroller.current;
      if (!lenis) return false;
      const panels = [...document.querySelectorAll<HTMLElement>("[data-panel]")]
        .filter((panel) => panel.offsetHeight)
        .map((panel) => ({ ...boxOf(panel), steps: [...panel.querySelectorAll<HTMLElement>("[data-step]")].filter((step) => step.offsetHeight).map(boxOf) }));
      if (!panels.length) return false;
      const max = document.documentElement.scrollHeight - innerHeight;
      const target = nextStop(panels, scrollY, direction, innerHeight, max);
      if (target === null) return false;
      moving = true;
      const done = () => {
        clearTimeout(release);
        moving = false;
      };
      // Se a viagem for interrompida, o gesto volta a valer.
      release = setTimeout(done, TRAVEL_S * 1000 + 250);
      lenis.scrollTo(target, { duration: TRAVEL_S, easing: ease, lock: true, force: true, onComplete: done });
      return true;
    };

    const busy = (target: EventTarget | null) =>
      !guided.matches ||
      document.body.hasAttribute("data-scroll-locked") ||
      (target instanceof Element && target.closest("[role=dialog], [role=listbox], [role=menu], [data-lenis-prevent], textarea, select"));

    const wheel = (event: WheelEvent) => {
      if (event.ctrlKey || busy(event.target) || Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;
      const force = Math.abs(event.deltaY);
      // A inércia do trackpad só diminui: um gesto novo vem depois de uma pausa ou com mais força.
      const fresh = event.timeStamp - lastTime > 140 || (force >= 60 && force >= lastForce);
      lastTime = event.timeStamp;
      lastForce = force;
      if (!force) return;
      if (moving || !fresh || step(event.deltaY > 0 ? 1 : -1)) {
        event.preventDefault();
        event.stopImmediatePropagation();
      }
    };

    const keydown = (event: KeyboardEvent) => {
      const down = event.key === "PageDown" || event.key === "ArrowDown" || (event.key === " " && !event.shiftKey);
      const up = event.key === "PageUp" || event.key === "ArrowUp" || (event.key === " " && event.shiftKey);
      if (!(down || up) || event.defaultPrevented || busy(event.target)) return;
      const target = event.target as HTMLElement;
      if (target.isContentEditable || target.closest("input, iframe") || (event.key === " " && target.closest("button, a, summary"))) return;
      if (moving || step(down ? 1 : -1)) event.preventDefault();
    };

    // Na captura, antes da rolagem suave ver o gesto.
    addEventListener("wheel", wheel, { passive: false, capture: true });
    addEventListener("keydown", keydown);
    return () => {
      clearTimeout(release);
      removeEventListener("wheel", wheel, { capture: true });
      removeEventListener("keydown", keydown);
    };
  }, []);
  return null;
}

/**
 * Uma tela do site. Marca `data-on` quando está em cena; os filhos com `.act`
 * entram na ordem de `--i`, e toca o som do lugar (`cue`). Vazio (seção sem conteúdo), não ocupa espaço.
 * `top` é a abertura das páginas internas: a arte passa por baixo do menu. Lista mais alta que a tela:
 * marque os itens com `data-step` e a rolagem para de item em item.
 */
export function Panel({ id, bleed, top, cue, children }: { id?: string; bleed?: boolean; top?: boolean; cue?: Cue; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useAway(ref);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const guided = matchMedia(GUIDED);
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          if (cue && !el.dataset.on) playCue(cue);
          el.dataset.on = "true";
        }
        // Só some ao sair quando a tela inteira troca de uma vez.
        else if (guided.matches && el.offsetHeight <= innerHeight + 4) delete el.dataset.on;
      },
      { rootMargin: "-28% 0px -28% 0px" },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [cue]);
  // Nasce longe da vista (hooks/use-away.ts): figuras e animações só começam quando a tela se aproxima.
  return <div ref={ref} id={id} data-away="" data-panel="" className={`panel ${bleed ? "panel-bleed" : ""} ${top ? "page-top" : ""}`}>{children}</div>;
}
