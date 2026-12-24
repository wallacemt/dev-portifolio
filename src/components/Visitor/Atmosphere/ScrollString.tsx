"use client";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type PointerEvent } from "react";
import { nearestStop } from "@/lib/panel-stops";
import { scroller } from "./scroller";
import "./scroll-string.css";

/** Altura do trecho da corda que se curva em volta do cursor de rolagem. */
const REACH = 90;

/**
 * Barra de rolagem do site: uma corda de violino que vibra com a velocidade.
 * Os trastes marcam as telas da landing. Teclado, roda e toque continuam sendo do navegador;
 * por isso ela é só visual para leitores de tela.
 */
export function ScrollString() {
  const track = useRef<HTMLDivElement>(null);
  const string = useRef<SVGPathElement>(null);
  const bead = useRef<HTMLSpanElement>(null);
  const drag = useRef(false);
  const [frets, setFrets] = useState<number[]>([]);
  const path = usePathname();

  useEffect(() => {
    const el = track.current;
    if (!el) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let frame = 0;
    let last = scrollY;
    let energy = 0;
    let height = 0;
    let max = 0;
    const draw = (now: number) => {
      frame = 0;
      const at = max > 0 ? Math.min(1, Math.max(0, scrollY / max)) : 0;
      const y = at * height;
      const speed = scrollY - last;
      last = scrollY;
      energy = still ? 0 : Math.min(9, energy * 0.9 + Math.abs(speed) * 0.05);
      const bend = energy * Math.sin(now / 21);
      string.current?.setAttribute("d", `M12 0L12 ${Math.max(0, y - REACH)}Q${12 + bend * 2} ${y} 12 ${Math.min(height, y + REACH)}L12 ${height}`);
      if (bead.current) bead.current.style.transform = `translate(${bend}px, ${y}px)`;
      if (energy > 0.15) schedule();
    };
    const schedule = () => {
      frame ||= requestAnimationFrame(draw);
    };
    const measure = () => {
      height = el.clientHeight;
      max = document.documentElement.scrollHeight - innerHeight;
      el.dataset.on = String(max > 40);
      const panels = [...document.querySelectorAll<HTMLElement>("[data-panel]")].filter((panel) => panel.offsetHeight);
      const next = panels.map((panel) => Math.min(1, (panel.getBoundingClientRect().top + scrollY) / max)).map((at) => Math.round(at * 1000) / 1000);
      setFrets((old) => (old.join() === next.join() ? old : next));
      schedule();
    };
    const observer = new ResizeObserver(measure);
    observer.observe(document.body);
    observer.observe(el);
    addEventListener("scroll", schedule, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      removeEventListener("scroll", schedule);
    };
  }, [path]);

  const go = (event: PointerEvent, jump: boolean) => {
    const box = track.current?.getBoundingClientRect();
    if (!box) return;
    const at = Math.min(1, Math.max(0, (event.clientY - box.top) / box.height));
    const top = at * (document.documentElement.scrollHeight - innerHeight);
    if (scroller.current) scroller.current.scrollTo(top, { immediate: !jump, duration: 0.8, force: true });
    else scrollTo(0, top);
  };

  /** Na landing, soltar entre duas telas leva à mais próxima. Dentro de uma tela mais alta que a janela, fica onde parou. */
  const settle = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    const stops = [...document.querySelectorAll<HTMLElement>("[data-panel]")].filter((panel) => panel.offsetHeight).map((panel) => panel.getBoundingClientRect().top + scrollY);
    const near = nearestStop(stops, scrollY, innerHeight, max);
    if (near !== null) scroller.current?.scrollTo(near, { duration: 0.7, force: true });
  };

  return (
    <div
      ref={track}
      className="scroll-string"
      aria-hidden="true"
      onPointerDown={(event) => {
        if (event.button) return;
        drag.current = true;
        event.currentTarget.setPointerCapture(event.pointerId);
        event.currentTarget.dataset.held = "true";
        go(event, true);
      }}
      onPointerMove={(event) => drag.current && go(event, false)}
      onLostPointerCapture={(event) => {
        drag.current = false;
        delete event.currentTarget.dataset.held;
        settle();
      }}
    >
      {frets.map((at) => <i key={at} style={{ top: `${at * 100}%` }} />)}
      <svg><path ref={string} /></svg>
      <span ref={bead} className="scroll-bead" />
    </div>
  );
}
