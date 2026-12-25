"use client";
import Lenis from "lenis";
import "lenis/dist/lenis.css";
import { useEffect } from "react";
import { cursorTip } from "./cursor-tip";
import { dragRails } from "./drag-rails";
import { scroller } from "./scroller";

/** Rolagem suave, dicas junto ao ponteiro, luz que segue o ponteiro em botões e cartões, e a estrela do clique. */
export function Atmosphere() {
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const lenis = new Lenis({
      autoRaf: true,
      anchors: true,
      lerp: 0.11,
      // Janela ou menu aberto: quem rola é o conteúdo dele.
      prevent: () => document.body.hasAttribute("data-scroll-locked"),
    });
    scroller.current = lenis;
    return () => {
      scroller.current = null;
      lenis.destroy();
    };
  }, []);

  useEffect(() => cursorTip(), []);
  useEffect(() => dragRails(), []);

  useEffect(() => {
    const light = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      const el = (event.target as Element).closest?.<HTMLElement>(".btn, .lit");
      if (!el) return;
      const box = el.getBoundingClientRect();
      el.style.setProperty("--mx", `${event.clientX - box.left}px`);
      el.style.setProperty("--my", `${event.clientY - box.top}px`);
    };
    const star = (event: PointerEvent) => {
      if (event.pointerType !== "mouse" || event.button) return;
      const el = document.createElement("span");
      el.className = "click-star";
      el.ariaHidden = "true";
      el.style.left = `${event.clientX}px`;
      el.style.top = `${event.clientY}px`;
      document.body.append(el);
      setTimeout(() => el.remove(), 600);
    };
    addEventListener("pointermove", light, { passive: true });
    addEventListener("pointerdown", star, { passive: true });
    return () => {
      removeEventListener("pointermove", light);
      removeEventListener("pointerdown", star);
    };
  }, []);
  return null;
}
